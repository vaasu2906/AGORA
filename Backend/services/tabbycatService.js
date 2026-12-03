import vm from "node:vm";
import * as cheerio from "cheerio";
import TabbycatCache from "../models/TabbycatCache.js";

export const CALICOTAB_BASE_URL = "https://wudc2025.calicotab.com";
const VALID_TOURNAMENTS = new Set(["open", "masters"]);
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours (completed WUDC 2025 archive + manual sync)

const memoryCache = new Map();
const inFlightRequests = new Map();

export function normalizeTournament(raw = "open") {
  const val = String(raw || "open").toLowerCase().trim();
  if (val === "wudc" || val === "panama") return "open";
  if (!VALID_TOURNAMENTS.has(val)) {
    throw new Error(`Unsupported tournament '${raw}'. Expected 'open' or 'masters'.`);
  }
  return val;
}

async function fetchRemote(path, expectJson = false) {
  const url = `${CALICOTAB_BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "AGORA-Debsoc-TabbycatBridge/1.0 (+https://wudc2025.calicotab.com)",
      Accept: expectJson ? "application/json" : "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) {
    const err = new Error(`Upstream Calicotab returned HTTP ${res.status} for ${path}`);
    err.statusCode = res.status;
    throw err;
  }
  return expectJson ? res.json() : res.text();
}

async function withCache(key, loader, forceRefresh = false) {
  const now = Date.now();

  if (!forceRefresh) {
    const mem = memoryCache.get(key);
    if (mem && now - mem.fetchedAt < CACHE_TTL_MS) {
      return mem.data;
    }

    try {
      const dbEntry = await TabbycatCache.findOne({ key }).lean();
      if (dbEntry && now - new Date(dbEntry.fetchedAt).getTime() < CACHE_TTL_MS) {
        memoryCache.set(key, {
          data: dbEntry.data,
          fetchedAt: new Date(dbEntry.fetchedAt).getTime(),
        });
        return dbEntry.data;
      }
    } catch {
      // If DB read fails transiently, continue to remote fetch
    }
  }

  if (inFlightRequests.has(key) && !forceRefresh) {
    return inFlightRequests.get(key);
  }

  const promise = (async () => {
    try {
      const data = await loader();
      const fetchedAt = new Date();
      memoryCache.set(key, { data, fetchedAt: fetchedAt.getTime() });
      try {
        await TabbycatCache.findOneAndUpdate(
          { key },
          { key, data, fetchedAt },
          { upsert: true, returnDocument: "after" }
        );
      } catch {
        // Ignore Mongo write errors if cache exceeds BSON or disconnects momentarily
      }
      return data;
    } catch (err) {
      // Fallback to stale cache if upstream fails temporarily
      const mem = memoryCache.get(key);
      if (mem) return mem.data;
      try {
        const dbEntry = await TabbycatCache.findOne({ key }).lean();
        if (dbEntry?.data) return dbEntry.data;
      } catch {
        // ignore
      }
      throw err;
    } finally {
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, promise);
  return promise;
}

/**
 * Balanced O(n) brace extractor for `vueData = { ... }` in large Calicotab HTML pages.
 */
function extractVueData(html) {
  const match = /(?:\bvar\s+|\bwindow\.)?vueData\s*=\s*/.exec(html);
  if (!match) return null;
  let idx = match.index + match[0].length;
  while (idx < html.length && /\s/.test(html[idx])) idx++;
  if (html[idx] !== "{") return null;

  let depth = 0;
  let quote = null;
  let escaped = false;
  let end = -1;

  for (let i = idx; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }

  if (end === -1) return null;
  const raw = html.slice(idx, end);
  try {
    return JSON.parse(raw);
  } catch {
    return vm.runInNewContext(`(${raw})`, Object.create(null), { timeout: 1500 });
  }
}

function decodeText(raw = "") {
  if (raw === null || raw === undefined) return "";
  const str = String(raw);
  if (!str.includes("<") && !str.includes("&")) return str.trim();
  const $ = cheerio.load(`<div>${str}</div>`);
  return $("div").text().replace(/\s+/g, " ").trim();
}

function parseNumeric(cell, preferSort = false) {
  if (!cell) return null;
  if (preferSort && cell.sort !== undefined && cell.sort !== null && cell.sort !== "") {
    const n = Number(cell.sort);
    if (!Number.isNaN(n)) return n;
  }
  const txt = decodeText(cell.text ?? "");
  if (!txt) return null;
  const cleaned = txt.replace(/[^0-9.-]/g, "");
  const n = Number(cleaned);
  return Number.isNaN(n) ? null : n;
}

function extractIdFromLink(link = "") {
  const m = String(link).match(/\/(\d+)\/?$/);
  return m ? Number(m[1]) : null;
}

function parseTeamCell(cell) {
  if (!cell) return { shortName: "", fullName: "", emoji: "", codeName: "", speakers: [], id: null };
  const shortName = decodeText(cell.text || cell.sort || "");
  const emoji = cell.emoji || "";
  const fullName = decodeText(cell.popover?.title || shortName);
  const content = Array.isArray(cell.popover?.content) ? cell.popover.content : [];

  let codeName = "";
  let speakers = [];
  let recordLink = "";

  for (const item of content) {
    if (item.link) {
      recordLink = item.link;
      continue;
    }
    const text = decodeText(item.text || "");
    if (!text) continue;
    if (text.toLowerCase().startsWith("code name:")) {
      codeName = text.replace(/^code name:\s*/i, "").trim();
    } else if (speakers.length === 0) {
      speakers = text
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  return {
    id: extractIdFromLink(recordLink),
    shortName,
    fullName,
    emoji,
    codeName,
    speakers,
    recordUrl: recordLink ? `${CALICOTAB_BASE_URL}${recordLink}` : null,
  };
}

function parseCategoriesCell(cell) {
  if (!cell) return [];
  const raw = decodeText(cell.text || "");
  if (!raw || raw === "—") return [];
  return raw
    .split(/[,/]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const SIDE_MAP = {
  OG: "Opening Government",
  OO: "Opening Opposition",
  CG: "Closing Government",
  CO: "Closing Opposition",
  "Opening Government": "OG",
  "Opening Opposition": "OO",
  "Closing Government": "CG",
  "Closing Opposition": "CO",
};

const RANK_POINTS = {
  "1st": 3,
  "2nd": 2,
  "3rd": 1,
  "4th": 0,
};

function parseDebateTeamsFromPopover(cell) {
  const content = Array.isArray(cell?.popover?.content) ? cell.popover.content : [];
  const teams = [];
  let debateId = null;

  for (const item of content) {
    if (item.link) {
      const m = String(item.link).match(/\/debate\/(\d+)\//);
      if (m) debateId = Number(m[1]);
    }
    const rawText = String(item.text || "");
    if (rawText.includes("Teams in debate:")) {
      const lines = rawText
        .replace(/^Teams in debate:<br\s*\/?>/i, "")
        .split(/<br\s*\/?>/i)
        .map((l) => decodeText(l))
        .filter(Boolean);

      for (const line of lines) {
        const m = line.match(/^(.*?)\s*\((OG|OO|CG|CO)\)\s*$/);
        if (m) {
          teams.push({ name: m[1].trim(), side: m[2] });
        } else {
          teams.push({ name: line, side: "" });
        }
      }
    }
  }

  return { debateId, teams };
}

function parseRoundCell(cell) {
  if (!cell) return null;
  const resultText = decodeText(cell.text || "");
  const speaks = cell.subtext !== undefined && cell.subtext !== null ? Number(decodeText(cell.subtext)) : null;
  const points = resultText in RANK_POINTS ? RANK_POINTS[resultText] : null;
  const { debateId, teams: debateTeams } = parseDebateTeamsFromPopover(cell);

  return {
    result: resultText || null,
    points,
    speaks: Number.isNaN(speaks) ? null : speaks,
    debateId,
    debateTeams,
  };
}

function parseAdjudicatorsCell(cell) {
  if (!cell) return [];
  const htmlText = String(cell.text || "");
  const content = Array.isArray(cell.popover?.content) ? cell.popover.content : [];
  const list = [];

  if (htmlText.includes("<span")) {
    const $ = cheerio.load(`<div>${htmlText}</div>`);
    $("span.d-inline").each((idx, el) => {
      const raw = $(el).text().trim();
      const isChair = raw.includes("Ⓒ") || $(el).html()?.includes("Ⓒ");
      const isTrainee = raw.includes("Ⓣ") || $(el).html()?.includes("Ⓣ");
      const name = raw.replace(/[ⒸⓉ]/g, "").trim();

      const pop = content[idx];
      let role = isChair ? "chair" : isTrainee ? "trainee" : "panellist";
      let institution = "";
      let id = null;

      if (pop) {
        id = extractIdFromLink(pop.link);
        const m = String(pop.text || "").match(/\(([^)]+)\)\s*Record/i);
        if (m) {
          const parts = m[1].split(",").map((p) => p.trim()).filter(Boolean);
          if (parts[0]) role = parts[0].toLowerCase();
          if (parts[1]) institution = parts[1];
        }
      }

      if (name) {
        list.push({ id, name, role, institution });
      }
    });
  }

  if (list.length === 0) {
    const plain = decodeText(htmlText);
    if (plain) {
      plain
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean)
        .forEach((name, idx) => {
          list.push({
            id: content[idx] ? extractIdFromLink(content[idx].link) : null,
            name: name.replace(/[ⒸⓉ]/g, "").trim(),
            role: name.includes("Ⓒ") ? "chair" : name.includes("Ⓣ") ? "trainee" : "panellist",
            institution: "",
          });
        });
    }
  }

  return list;
}

function mapRoundInfo(r) {
  return {
    id: r.id,
    seq: r.seq,
    slug: String(r.seq),
    name: r.name,
    abbreviation: r.abbreviation,
    stage: r.stage,
    stageLabel: r.stage === "E" ? "Elimination" : "Preliminary",
    completed: Boolean(r.completed),
    silent: Boolean(r.silent),
    startsAt: r.starts_at,
    motionsReleased: Boolean(r.motions_released),
    breakCategoryUrl: r.break_category || null,
  };
}

export async function getOverview(forceRefresh = false) {
  return withCache(
    "overview",
    async () => {
      const [
        tournaments,
        openRounds,
        openTeams,
        openSpeakers,
        openAdjs,
        openBreakCats,
        openMotions,
        mastersRounds,
        mastersTeams,
        mastersSpeakers,
        mastersAdjs,
        mastersBreakCats,
        mastersMotions,
      ] = await Promise.all([
        fetchRemote("/api/v1/tournaments", true),
        fetchRemote("/api/v1/tournaments/open/rounds", true),
        fetchRemote("/api/v1/tournaments/open/teams", true),
        fetchRemote("/api/v1/tournaments/open/speakers", true),
        fetchRemote("/api/v1/tournaments/open/adjudicators", true),
        fetchRemote("/api/v1/tournaments/open/break-categories", true),
        fetchRemote("/api/v1/tournaments/open/motions", true),
        fetchRemote("/api/v1/tournaments/masters/rounds", true),
        fetchRemote("/api/v1/tournaments/masters/teams", true),
        fetchRemote("/api/v1/tournaments/masters/speakers", true),
        fetchRemote("/api/v1/tournaments/masters/adjudicators", true),
        fetchRemote("/api/v1/tournaments/masters/break-categories", true),
        fetchRemote("/api/v1/tournaments/masters/motions", true),
      ]);

      const openMeta = tournaments.find((t) => t.slug === "open") || {};
      const mastersMeta = tournaments.find((t) => t.slug === "masters") || {};

      return {
        source: CALICOTAB_BASE_URL,
        syncedAt: new Date().toISOString(),
        tournaments: {
          open: {
            slug: "open",
            id: openMeta.id || 3496,
            name: openMeta.name || "Panama World Universities Debating Championships 2025",
            shortName: openMeta.short_name || "WUDC 2025",
            rounds: [...openRounds].sort((a, b) => a.seq - b.seq).map(mapRoundInfo),
            breakCategories: openBreakCats.map((b) => ({
              id: b.id,
              name: b.name,
              slug: b.slug,
              breakSize: b.break_size,
            })),
            counts: {
              teams: openTeams.length,
              speakers: openSpeakers.length,
              adjudicators: openAdjs.length,
              motions: openMotions.length,
              rounds: openRounds.length,
            },
          },
          masters: {
            slug: "masters",
            id: mastersMeta.id || 3497,
            name: mastersMeta.name || "Masters",
            shortName: mastersMeta.short_name || "Masters",
            rounds: [...mastersRounds].sort((a, b) => a.seq - b.seq).map(mapRoundInfo),
            breakCategories: mastersBreakCats.map((b) => ({
              id: b.id,
              name: b.name,
              slug: b.slug,
              breakSize: b.break_size,
            })),
            counts: {
              teams: mastersTeams.length,
              speakers: mastersSpeakers.length,
              adjudicators: mastersAdjs.length,
              motions: mastersMotions.length,
              rounds: mastersRounds.length,
            },
          },
        },
      };
    },
    forceRefresh
  );
}

export async function getTeamTab(rawTournament = "open", rawCategory = "open", forceRefresh = false) {
  const tournament = normalizeTournament(rawTournament);
  const category = String(rawCategory || "open").toLowerCase().trim();

  let pagePath = "";
  if (tournament === "masters") {
    pagePath = "/masters/tab/current-standings/";
  } else if (category === "esl") {
    pagePath = "/open/tab/team/esl/";
  } else if (category === "efl") {
    pagePath = "/open/tab/team/efl/";
  } else {
    pagePath = "/open/tab/team/";
  }

  return withCache(
    `team-tab:${tournament}:${category}`,
    async () => {
      const html = await fetchRemote(pagePath, false);
      const vue = extractVueData(html);
      const table = vue?.tablesData?.[0];
      if (!table) {
        throw new Error(`Unable to parse team tab table from ${pagePath}`);
      }

      const heads = table.head || [];
      const keyIndex = new Map();
      const roundKeys = [];
      heads.forEach((h, idx) => {
        const key = h.key || h.title || `col_${idx}`;
        keyIndex.set(key.toLowerCase(), idx);
        if (/^r\d+$/i.test(key)) {
          const displayKey = h.title || key.toUpperCase();
          roundKeys.push({ rawKey: key, label: displayKey, index: idx });
        }
      });

      const getCol = (row, name) => {
        const idx = keyIndex.get(name.toLowerCase());
        return idx !== undefined ? row[idx] : null;
      };

      const rows = (table.data || []).map((row, idx) => {
        const rkCell = getCol(row, "rk");
        const teamCell = getCol(row, "team");
        const catCell = getCol(row, "categories");
        const ptsCell = getCol(row, "pts") || getCol(row, "points");
        const spkCell = getCol(row, "spk");
        const firstsCell = getCol(row, "1sts");
        const secondsCell = getCol(row, "2nds");
        const thirdsCell = getCol(row, "3rds");
        const ironsCell = getCol(row, "irons");

        const rounds = {};
        let computedSpeaks = 0;
        let hasSpeaks = false;

        for (const rk of roundKeys) {
          const parsed = parseRoundCell(row[rk.index]);
          rounds[rk.label] = parsed;
          if (parsed?.speaks !== null && parsed?.speaks !== undefined) {
            computedSpeaks += parsed.speaks;
            hasSpeaks = true;
          }
        }

        const totalPoints = parseNumeric(ptsCell, true) ?? 0;
        const totalSpeaks = parseNumeric(spkCell, true) ?? (hasSpeaks ? computedSpeaks : null);

        return {
          rank: rkCell ? decodeText(rkCell.text) || String(idx + 1) : String(idx + 1),
          rankSort: parseNumeric(rkCell, true) ?? idx + 1,
          team: parseTeamCell(teamCell),
          categories: parseCategoriesCell(catCell),
          rounds,
          totalPoints,
          totalSpeaks,
          firsts: parseNumeric(firstsCell, true) ?? 0,
          seconds: parseNumeric(secondsCell, true) ?? 0,
          thirds: parseNumeric(thirdsCell, true) ?? 0,
          irons: parseNumeric(ironsCell, true) ?? 0,
        };
      });

      return {
        tournament,
        category,
        sourcePath: pagePath,
        roundKeys: roundKeys.map((r) => r.label),
        hasSpeaksColumn: keyIndex.has("spk"),
        rows,
      };
    },
    forceRefresh
  );
}

export async function getSpeakerTab(rawTournament = "open", rawCategory = "open", forceRefresh = false) {
  const tournament = normalizeTournament(rawTournament);
  const category = String(rawCategory || "open").toLowerCase().trim();

  if (tournament === "masters") {
    return {
      tournament,
      category,
      available: false,
      message: "Masters WUDC does not publish an individual speaker tab.",
      roundKeys: [],
      rows: [],
    };
  }

  let pagePath = "/open/tab/speaker/";
  if (category === "esl") pagePath = "/open/tab/speaker/esl/";
  else if (category === "efl") pagePath = "/open/tab/speaker/efl/";

  return withCache(
    `speaker-tab:${tournament}:${category}`,
    async () => {
      const html = await fetchRemote(pagePath, false);
      const vue = extractVueData(html);
      const table = vue?.tablesData?.[0];
      if (!table) {
        throw new Error(`Unable to parse speaker tab table from ${pagePath}`);
      }

      const heads = table.head || [];
      const keyIndex = new Map();
      const roundKeys = [];
      heads.forEach((h, idx) => {
        const key = h.key || h.title || `col_${idx}`;
        keyIndex.set(key.toLowerCase(), idx);
        if (/^r\d+$/i.test(key)) {
          roundKeys.push({ rawKey: key, label: h.title || key.toUpperCase(), index: idx });
        }
      });

      const getCol = (row, name) => {
        const idx = keyIndex.get(name.toLowerCase());
        return idx !== undefined ? row[idx] : null;
      };

      const rows = (table.data || []).map((row, idx) => {
        const rkCell = getCol(row, "rk");
        const nameCell = getCol(row, "name");
        const catCell = getCol(row, "category");
        const teamCell = getCol(row, "team");
        const totalCell = getCol(row, "total");
        const avgCell = getCol(row, "avg");
        const stdevCell = getCol(row, "stdev");

        const rounds = {};
        for (const rk of roundKeys) {
          const cell = row[rk.index];
          const val = cell ? decodeText(cell.text) : "";
          rounds[rk.label] = val === "" || val === "—" ? null : val;
        }

        const total = parseNumeric(totalCell, true) ?? 0;
        const avgSort = parseNumeric(avgCell, true);
        const avg = avgSort !== null ? Number(avgSort.toFixed(2)) : 0;
        const stdevSort = parseNumeric(stdevCell, true);
        const stdev = stdevSort !== null ? Number(stdevSort.toFixed(2)) : 0;

        return {
          rank: rkCell ? decodeText(rkCell.text) || String(idx + 1) : String(idx + 1),
          rankSort: parseNumeric(rkCell, true) ?? idx + 1,
          name: decodeText(nameCell?.text || ""),
          categories: parseCategoriesCell(catCell),
          team: parseTeamCell(teamCell),
          rounds,
          total,
          avg,
          stdev,
        };
      });

      return {
        tournament,
        category,
        available: true,
        sourcePath: pagePath,
        roundKeys: roundKeys.map((r) => r.label),
        rows,
      };
    },
    forceRefresh
  );
}

export async function getMotions(rawTournament = "open", forceRefresh = false) {
  const tournament = normalizeTournament(rawTournament);
  return withCache(
    `motions:${tournament}`,
    async () => {
      const [apiMotions, apiRounds, statsHtml] = await Promise.all([
        fetchRemote(`/api/v1/tournaments/${tournament}/motions`, true),
        fetchRemote(`/api/v1/tournaments/${tournament}/rounds`, true),
        fetchRemote(`/${tournament}/motions/statistics/`, false),
      ]);

      const roundBySeq = new Map();
      const roundByUrl = new Map();
      for (const r of apiRounds) {
        const mapped = mapRoundInfo(r);
        roundBySeq.set(mapped.seq, mapped);
        roundByUrl.set(r.url, mapped);
      }

      // Parse statistics page blocks paired inside `.list-group > *`
      const $ = cheerio.load(statsHtml);
      const statsByRoundName = new Map();
      const children = $(".list-group > .list-group-item").toArray();

      for (let i = 0; i < children.length; i += 2) {
        const roundName = $(children[i]).text().replace(/\s+/g, " ").trim();
        const bodyEl = $(children[i + 1]);
        if (!roundName || !bodyEl.length) continue;

        const headingEl = bodyEl.find("h4").first();
        const refText = headingEl.find("small").text().replace(/[()]/g, "").trim();
        const headingClone = headingEl.clone();
        headingClone.find("small").remove();
        const motionText = headingClone.text().replace(/\s+/g, " ").trim();
        const infoSlideHtml = bodyEl.find(".modal-body").html()?.trim() || "";

        const parseBarNum = (selector) => {
          const text = bodyEl.find(selector).first().text().replace(/\s+/g, " ").trim();
          const m = text.match(/([0-9]+(?:\.[0-9]+)?)/);
          return m ? Number(m[1]) : null;
        };

        const debatesText = bodyEl
          .find("h6")
          .filter((_, el) => $(el).text().toLowerCase().includes("debate"))
          .first()
          .text();
        const debateCountMatch = debatesText.match(/(\d+)\s+debate/i);

        const positionBreakdowns = {};
        bodyEl.find("[data-toggle='tooltip']").each((_, el) => {
          const title = $(el).attr("title") || "";
          const m = title.match(/(\d+)\s+results?\s+for\s+(OG|OO|CG|CO)\s+\(([\d.]+)%\)\s+were\s+for\s+(.+)/i);
          if (m) {
            const pos = m[2].toUpperCase();
            if (!positionBreakdowns[pos]) positionBreakdowns[pos] = [];
            positionBreakdowns[pos].push({
              count: Number(m[1]),
              percent: Number(m[3]),
              outcome: m[4].trim(),
            });
          }
        });

        statsByRoundName.set(roundName.toLowerCase(), {
          roundName,
          motionText,
          reference: refText,
          infoSlideHtml,
          govAvg: parseBarNum(".progress-bar-gov"),
          oppAvg: parseBarNum(".progress-bar-opp"),
          openingAvg: parseBarNum(".progress-bar-opening"),
          closingAvg: parseBarNum(".progress-bar-closing"),
          positions: {
            OG: parseBarNum(".progress-bar-og"),
            OO: parseBarNum(".progress-bar-oo"),
            CG: parseBarNum(".progress-bar-cg"),
            CO: parseBarNum(".progress-bar-co"),
          },
          debateCount: debateCountMatch ? Number(debateCountMatch[1]) : null,
          positionBreakdowns,
        });
      }

      const motions = [];
      for (const m of apiMotions) {
        const roundRefs = Array.isArray(m.rounds) ? m.rounds : [];
        for (const rr of roundRefs) {
          const round = roundByUrl.get(rr.round);
          const roundName = round?.name || "Round";
          const stats = statsByRoundName.get(roundName.toLowerCase()) || null;
          motions.push({
            id: m.id,
            roundSeq: round?.seq ?? 999,
            roundName,
            abbreviation: round?.abbreviation || "",
            stage: round?.stage || "P",
            stageLabel: round?.stageLabel || "Preliminary",
            startsAt: round?.startsAt || null,
            text: m.text || stats?.motionText || "",
            reference: m.reference || stats?.reference || "",
            infoSlide: m.info_slide || stats?.infoSlideHtml || "",
            infoSlidePlain: m.info_slide_plain || "",
            stats,
          });
        }
      }

      motions.sort((a, b) => a.roundSeq - b.roundSeq);
      return {
        tournament,
        count: motions.length,
        motions,
      };
    },
    forceRefresh
  );
}

export async function getRoundResults(rawTournament = "open", rawRoundSeq = "1", forceRefresh = false) {
  const tournament = normalizeTournament(rawTournament);
  const roundSeq = Number(rawRoundSeq);
  if (!Number.isInteger(roundSeq) || roundSeq <= 0) {
    throw new Error(`Invalid round sequence '${rawRoundSeq}'.`);
  }

  return withCache(
    `round-results:${tournament}:${roundSeq}`,
    async () => {
      const [overview, motionsData, html] = await Promise.all([
        getOverview(forceRefresh),
        getMotions(tournament, forceRefresh),
        fetchRemote(`/${tournament}/results/round/${roundSeq}/`, false),
      ]);

      const roundMeta = overview.tournaments[tournament]?.rounds?.find((r) => r.seq === roundSeq);
      if (!roundMeta) {
        throw new Error(`Round ${roundSeq} not found in tournament '${tournament}'.`);
      }

      const roundMotions = motionsData.motions.filter((m) => m.roundSeq === roundSeq);
      const vue = extractVueData(html);
      const table = vue?.tablesData?.[0];
      if (!table) {
        return {
          tournament,
          round: roundMeta,
          motions: roundMotions,
          hasBallots: false,
          rows: [],
          debates: [],
        };
      }

      const heads = table.head || [];
      const keyIndex = new Map();
      heads.forEach((h, idx) => {
        keyIndex.set((h.key || h.title || `col_${idx}`).toLowerCase(), idx);
      });

      const getCol = (row, name) => {
        const idx = keyIndex.get(name.toLowerCase());
        return idx !== undefined ? row[idx] : null;
      };

      const hasBallots = keyIndex.has("ballot");
      const debateMap = new Map();

      const rows = (table.data || []).map((row) => {
        const team = parseTeamCell(getCol(row, "team"));
        const resultCell = getCol(row, "result");
        const sideCell = getCol(row, "side");
        const ballotCell = getCol(row, "ballot");
        const adjCell = getCol(row, "adjudicators");

        const resultText = decodeText(resultCell?.text || "");
        const sideFull = decodeText(sideCell?.text || "");
        const sideShort = SIDE_MAP[sideFull] || sideFull;
        const points = resultText in RANK_POINTS ? RANK_POINTS[resultText] : null;
        const advancing = /advancing/i.test(resultText)
          ? true
          : /eliminated/i.test(resultText)
            ? false
            : null;

        let ballotId = ballotCell?.link ? extractIdFromLink(ballotCell.link.replace("/scoresheets/", "")) : null;
        if (!ballotId && ballotCell?.link) {
          const m = String(ballotCell.link).match(/\/debate\/(\d+)\//);
          if (m) ballotId = Number(m[1]);
        }

        const popInfo = parseDebateTeamsFromPopover(resultCell);
        if (!ballotId && popInfo.debateId) ballotId = popInfo.debateId;

        const adjudicators = parseAdjudicatorsCell(adjCell);

        const rowObj = {
          team,
          result: resultText,
          points,
          advancing,
          side: sideFull,
          sideShort,
          ballotId,
          adjudicators,
          debateTeams: popInfo.teams,
        };

        // Group rows into full 4-team debate rooms
        const roomKey = ballotId
          ? `debate:${ballotId}`
          : `set:${[...popInfo.teams].map((t) => `${t.side}:${t.name}`).sort().join("|")}`;

        if (!debateMap.has(roomKey)) {
          debateMap.set(roomKey, {
            id: ballotId || roomKey,
            debateId: ballotId,
            hasBallot: Boolean(ballotId),
            adjudicators,
            slots: {},
          });
        }
        const room = debateMap.get(roomKey);
        room.slots[sideShort || sideFull] = {
          team,
          result: resultText,
          points,
          advancing,
          side: sideFull,
          sideShort,
        };
        if (room.adjudicators.length === 0 && adjudicators.length > 0) {
          room.adjudicators = adjudicators;
        }

        return rowObj;
      });

      const debates = Array.from(debateMap.values()).map((room, idx) => ({
        index: idx + 1,
        ...room,
      }));

      return {
        tournament,
        round: roundMeta,
        motions: roundMotions,
        hasBallots,
        rows,
        debates,
      };
    },
    forceRefresh
  );
}

export async function getDebateScoresheet(rawTournament = "open", rawDebateId, forceRefresh = false) {
  const tournament = normalizeTournament(rawTournament);
  const debateId = Number(rawDebateId);
  if (!Number.isInteger(debateId) || debateId <= 0) {
    throw new Error(`Invalid debate ID '${rawDebateId}'.`);
  }

  return withCache(
    `scoresheet:${tournament}:${debateId}`,
    async () => {
      const path = `/${tournament}/results/debate/${debateId}/scoresheets/`;
      const html = await fetchRemote(path, false);
      const $ = cheerio.load(html);

      const title = $("head title").first().text().replace(/^.*?\|\s*/, "").trim();
      const subtitle = $("body")
        .find("p.lead, .page-header small, h5, .text-muted")
        .filter((_, el) => /@\s*/.test($(el).text()) || /Round\s+\d+/i.test($(el).text()))
        .first()
        .text()
        .replace(/\s+/g, " ")
        .trim();

      let motionText = "";
      const cards = $(".card").toArray();
      const teams = [];

      for (const cardEl of cards) {
        const cardTitle = $(cardEl).find(".card-title").first().text().trim().toLowerCase();
        if (cardTitle === "motion") {
          const clone = $(cardEl).find(".card-body, p, h4, h5").first();
          motionText = clone.text().replace(/\s+/g, " ").trim() || $(cardEl).text().replace(/^Motion\s*/i, "").trim();
        } else if (cardTitle === "scoresheet") {
          const items = $(cardEl).find("li.list-group-item").toArray();
          let currentSpeakers = [];

          for (const li of items) {
            const text = $(li).text().replace(/\s+/g, " ").trim();
            const totalMatch = text.match(/^Total for\s+(.*?)\s*\(([^)]+)\)\s+(\d+(?:\.\d+)?)$/i);
            if (totalMatch) {
              const teamName = totalMatch[1].trim();
              const side = totalMatch[2].trim();
              const total = Number(totalMatch[3]);
              teams.push({
                teamName,
                side,
                sideShort: SIDE_MAP[side] || side,
                total,
                speakers: currentSpeakers,
              });
              currentSpeakers = [];
            } else {
              const spkMatch = text.match(/^([A-Z]{2,3})\s+(.*?)\s+(\d+(?:\.\d+)?)$/);
              if (spkMatch) {
                currentSpeakers.push({
                  role: spkMatch[1],
                  speaker: spkMatch[2].trim(),
                  score: Number(spkMatch[3]),
                });
              }
            }
          }
        }
      }

      // Compute team placements from totals within this debate
      const sortedTotals = [...teams].sort((a, b) => b.total - a.total);
      teams.forEach((t) => {
        const pos = sortedTotals.findIndex((x) => x.side === t.side) + 1;
        t.rank = pos === 1 ? "1st" : pos === 2 ? "2nd" : pos === 3 ? "3rd" : "4th";
        t.points = 4 - pos;
      });

      return {
        tournament,
        debateId,
        title,
        subtitle,
        motion: motionText,
        teams,
      };
    },
    forceRefresh
  );
}

export async function getBreakData(rawTournament = "open", rawCategory = "open", forceRefresh = false) {
  const tournament = normalizeTournament(rawTournament);
  const category = String(rawCategory || "open").toLowerCase().trim();

  if (category === "adjudicators" || category === "adj") {
    return withCache(
      `break:${tournament}:adjudicators`,
      async () => {
        const path = `/${tournament}/break/adjudicators/`;
        const html = await fetchRemote(path, false);
        const vue = extractVueData(html);
        const table = vue?.tablesData?.[0];
        const adjudicators = (table?.data || []).map((row) => ({
          id: extractIdFromLink(row[0]?.popover?.content?.[0]?.link),
          name: decodeText(row[0]?.text || ""),
          institution: decodeText(row[1]?.text || ""),
          isAdjCore: row[2]?.icon === "check" || row[2]?.sort === 1,
          isIndependent: row[3]?.icon === "check" || row[3]?.sort === 1,
        }));
        return {
          tournament,
          category: "adjudicators",
          count: adjudicators.length,
          adjudicators,
          teams: [],
          bracket: null,
        };
      },
      forceRefresh
    );
  }

  return withCache(
    `break:${tournament}:${category}`,
    async () => {
      const teamPath = `/${tournament}/break/teams/${category}/`;
      const bracketPath = `/${tournament}/break/bracket/${category}/`;

      const teamHtml = await fetchRemote(teamPath, false);
      const vue = extractVueData(teamHtml);
      const table = vue?.tablesData?.[0];
      if (!table) {
        throw new Error(`Unable to parse breaking teams from ${teamPath}`);
      }

      const heads = table.head || [];
      const keyIndex = new Map();
      heads.forEach((h, idx) => keyIndex.set((h.key || h.title || `col_${idx}`).toLowerCase(), idx));
      const getCol = (row, name) => {
        const idx = keyIndex.get(name.toLowerCase());
        return idx !== undefined ? row[idx] : null;
      };

      const teamById = new Map();
      const teams = (table.data || []).map((row, idx) => {
        const rkCell = getCol(row, "rk");
        const breakCell = getCol(row, "break");
        const teamCell = getCol(row, "team");
        const ptsCell = getCol(row, "pts");
        const spkCell = getCol(row, "spk");
        const firstsCell = getCol(row, "1sts");
        const secondsCell = getCol(row, "2nds");
        const thirdsCell = getCol(row, "3rds");

        const team = parseTeamCell(teamCell);
        if (team.id) teamById.set(team.id, team);

        return {
          rank: rkCell ? decodeText(rkCell.text) || String(idx + 1) : String(idx + 1),
          breakOrder: breakCell ? decodeText(breakCell.text) : String(idx + 1),
          team,
          points: parseNumeric(ptsCell, true) ?? 0,
          speaks: parseNumeric(spkCell, true) ?? 0,
          firsts: parseNumeric(firstsCell, true) ?? 0,
          seconds: parseNumeric(secondsCell, true) ?? 0,
          thirds: parseNumeric(thirdsCell, true) ?? 0,
        };
      });

      let bracket = null;
      try {
        const bracketHtml = await fetchRemote(bracketPath, false);
        const bracketVue = extractVueData(bracketHtml);
        if (bracketVue?.rounds) {
          bracket = {
            breakCategory: bracketVue.breakCategory || { name: category.toUpperCase(), slug: category },
            teamsInDebate: bracketVue.teamsInDebate || 4,
            sideNames: bracketVue.sideNames || { 0: "OG", 1: "OO", 2: "CG", 3: "CO" },
            breakingTeams: (bracketVue.breakingTeams || []).map((bt) => ({
              breakRank: bt.break_rank,
              id: bt.team?.id,
              shortName: bt.team?.short_name,
              fullName: teamById.get(bt.team?.id)?.fullName || bt.team?.short_name,
              emoji: teamById.get(bt.team?.id)?.emoji || "",
            })),
            rounds: (bracketVue.rounds || []).map((r) => ({
              seq: r.seq,
              name: r.name,
              drawStatus: r.drawStatus,
              pairings: (r.pairings || []).map((p) => ({
                roomRank: p.room_rank,
                resultStatus: p.result_status,
                teams: (p.teams || []).map((t) => {
                  const found =
                    teamById.get(t.team_id) ||
                    bracketVue.breakingTeams?.find((bt) => bt.team?.id === t.team_id)?.team;
                  return {
                    teamId: t.team_id,
                    shortName: found?.shortName || found?.short_name || `Team #${t.team_id}`,
                    emoji: found?.emoji || "",
                    side: t.side,
                    sideShort: ["OG", "OO", "CG", "CO"][t.side] || String(t.side),
                    advancing: Boolean(t.advancing),
                  };
                }),
              })),
            })),
          };
        }
      } catch {
        // Bracket optional if category does not have a bracket page
      }

      return {
        tournament,
        category,
        count: teams.length,
        teams,
        adjudicators: [],
        bracket,
      };
    },
    forceRefresh
  );
}

export async function getParticipants(rawTournament = "open", forceRefresh = false) {
  const tournament = normalizeTournament(rawTournament);
  return withCache(
    `participants:${tournament}`,
    async () => {
      const [html, apiTeams] = await Promise.all([
        fetchRemote(`/${tournament}/participants/list/`, false),
        fetchRemote(`/api/v1/tournaments/${tournament}/teams`, true),
      ]);

      const vue = extractVueData(html);
      const tables = vue?.tablesData || [];

      const adjTable = tables.find((t) => String(t.title || "").toLowerCase().includes("adj")) || tables[0];
      const spkTable = tables.find((t) => String(t.title || "").toLowerCase().includes("speak")) || tables[1];

      const adjudicators = (adjTable?.data || []).map((row) => ({
        id: extractIdFromLink(row[0]?.popover?.content?.[0]?.link),
        name: decodeText(row[0]?.text || ""),
        institution: decodeText(row[1]?.text || ""),
        isAdjCore: row[2]?.icon === "check" || row[2]?.sort === 1,
        isIndependent: row[3]?.icon === "check" || row[3]?.sort === 1,
      }));

      const spkHeads = spkTable?.head || [];
      const spkHasCat = spkHeads.some((h) => (h.key || "").toLowerCase() === "category");

      const speakers = (spkTable?.data || []).map((row) => {
        const name = decodeText(row[0]?.text || "");
        const categories = spkHasCat ? parseCategoriesCell(row[1]) : [];
        const team = parseTeamCell(spkHasCat ? row[2] : row[1]);
        return { name, categories, team };
      });

      const teams = (apiTeams || []).map((t) => ({
        id: t.id,
        shortName: t.short_name,
        fullName: t.long_name,
        codeName: t.code_name || "",
        reference: t.reference || "",
        shortReference: t.short_reference || "",
        emoji: t.emoji || "",
      }));

      return {
        tournament,
        counts: {
          teams: teams.length,
          speakers: speakers.length,
          adjudicators: adjudicators.length,
        },
        teams,
        speakers,
        adjudicators,
      };
    },
    forceRefresh
  );
}

function stripTrailingRef(fullStr = "", ref = "") {
  const s = String(fullStr || "").trim();
  const r = String(ref || "").trim();
  if (!r || !s) return s;
  const suffix = ` ${r}`;
  if (s.endsWith(suffix)) {
    return s.slice(0, -suffix.length).trim();
  }
  return s;
}

export async function getInstitutions(rawTournament = "open", forceRefresh = false) {
  const tournament = normalizeTournament(rawTournament);
  return withCache(
    `institutions:${tournament}`,
    async () => {
      if (tournament === "masters") {
        const html = await fetchRemote("/masters/participants/institutions/", false);
        const vue = extractVueData(html);
        const table = vue?.tablesData?.[0];
        const institutions = (table?.data || []).map((row) => ({
          code: decodeText(row[0]?.text || ""),
          name: decodeText(row[1]?.text || ""),
          region: decodeText(row[2]?.text || "—"),
          teamsCount: parseNumeric(row[3], true) ?? 0,
          adjsCount: parseNumeric(row[4], true) ?? 0,
          independentCount: parseNumeric(row[5], true) ?? 0,
          sampleTeams: [],
        }));

        return {
          tournament,
          derivedFromPublicData: false,
          count: institutions.length,
          institutions,
        };
      }

      // For Open WUDC 2025, /participants/institutions/ requires admin auth (403),
      // so we aggregate strictly from public teams API and public participants list.
      const participants = await getParticipants("open", forceRefresh);
      const instMap = new Map();

      const speakersByTeamId = new Map();
      for (const spk of participants.speakers) {
        if (spk.team?.id) {
          speakersByTeamId.set(
            spk.team.id,
            (speakersByTeamId.get(spk.team.id) || 0) + 1
          );
        }
      }

      for (const t of participants.teams) {
        const code = stripTrailingRef(t.shortName, t.shortReference) || t.shortName;
        const name = stripTrailingRef(t.fullName, t.reference) || t.fullName;
        const key = code.toLowerCase();

        if (!instMap.has(key)) {
          instMap.set(key, {
            code,
            name,
            region: "—",
            teamsCount: 0,
            speakersCount: 0,
            adjsCount: 0,
            independentCount: 0,
            emojis: [],
            sampleTeams: [],
          });
        }
        const entry = instMap.get(key);
        if (name.length > entry.name.length) entry.name = name;
        entry.teamsCount += 1;
        entry.speakersCount += speakersByTeamId.get(t.id) || 2;
        if (t.emoji && entry.emojis.length < 4 && !entry.emojis.includes(t.emoji)) {
          entry.emojis.push(t.emoji);
        }
        if (entry.sampleTeams.length < 6) {
          entry.sampleTeams.push(`${t.emoji ? t.emoji + " " : ""}${t.shortName}`);
        }
      }

      for (const adj of participants.adjudicators) {
        const code = (adj.institution || "").trim();
        if (!code) continue;
        const key = code.toLowerCase();
        if (!instMap.has(key)) {
          instMap.set(key, {
            code,
            name: code,
            region: "—",
            teamsCount: 0,
            speakersCount: 0,
            adjsCount: 0,
            independentCount: 0,
            emojis: [],
            sampleTeams: [],
          });
        }
        const entry = instMap.get(key);
        if (adj.isIndependent) entry.independentCount += 1;
        else entry.adjsCount += 1;
      }

      const institutions = Array.from(instMap.values()).sort(
        (a, b) => b.teamsCount - a.teamsCount || b.adjsCount - a.adjsCount || a.code.localeCompare(b.code)
      );

      return {
        tournament,
        derivedFromPublicData: true,
        count: institutions.length,
        institutions,
      };
    },
    forceRefresh
  );
}

export async function syncAllTabbycat() {
  memoryCache.clear();
  try {
    await TabbycatCache.deleteMany({});
  } catch {
    // ignore
  }

  const overview = await getOverview(true);
  await Promise.all([
    getTeamTab("open", "open", true),
    getTeamTab("open", "esl", true),
    getTeamTab("open", "efl", true),
    getTeamTab("masters", "standings", true),
    getSpeakerTab("open", "open", true),
    getMotions("open", true),
    getMotions("masters", true),
    getBreakData("open", "open", true),
    getBreakData("open", "adjudicators", true),
    getBreakData("masters", "open", true),
    getParticipants("open", true),
    getParticipants("masters", true),
    getInstitutions("open", true),
    getInstitutions("masters", true),
  ]);

  return overview;
}
