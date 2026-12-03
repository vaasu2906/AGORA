import React, { useMemo, useState } from "react";
import TournamentHeader from "../TournamentHeader";
import MastersHeader from "../MastersHeader";
import StarBG from "../StarBG";
import { useTabbycatQuery } from "../../lib/useTabbycatQuery";
import { TableToolbar, TeamNameCell, LoadingState, ErrorState } from "./TabbycatUI";

const CATEGORY_META = {
  open: { title: "Open Break", emoji: "👑" },
  esl: { title: "ESL Break", emoji: "🌍" },
  efl: { title: "EFL Break", emoji: "🗣️" },
  adjudicators: { title: "Breaking Adjudicators", emoji: "⚖️" },
};

const BreakView = ({
  tournament = "open",
  category = "open",
  headerType = "tournament",
  activeTab = "Break",
}) => {
  const catKey = String(category || "open").toLowerCase();
  const meta = CATEGORY_META[catKey] || { title: "Tournament Break", emoji: "👑" };
  const { data, loading, error, refetch } = useTabbycatQuery(
    `/api/tabbycat/${tournament}/break/${catKey}`
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [showBracket, setShowBracket] = useState(false);

  const isAdj = catKey === "adjudicators" || catKey === "adj";
  const teams = useMemo(() => data?.teams || [], [data]);
  const adjudicators = useMemo(() => data?.adjudicators || [], [data]);
  const bracket = data?.bracket || null;

  const filteredTeams = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((row) =>
      `${row.team?.shortName} ${row.team?.fullName} ${(row.team?.speakers || []).join(" ")}`
        .toLowerCase()
        .includes(q)
    );
  }, [teams, searchTerm]);

  const filteredAdj = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return adjudicators;
    return adjudicators.filter((adj) =>
      `${adj.name} ${adj.institution}`.toLowerCase().includes(q)
    );
  }, [adjudicators, searchTerm]);

  const handleCopy = () => {
    const lines = isAdj
      ? filteredAdj.map((a, idx) => `${idx + 1}\t${a.name}\t${a.institution}`)
      : filteredTeams.map(
          (t) => `${t.rank}\t${t.team?.shortName}\t${t.team?.fullName}\t${t.points} pts\t${t.speaks}`
        );
    navigator.clipboard?.writeText(lines.join("\n")).catch(() => {});
  };

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-slate-900">
      <StarBG />
      {headerType === "masters" ? (
        <MastersHeader activeTab={activeTab} />
      ) : (
        <TournamentHeader activeTab={activeTab} />
      )}

      <main className="max-w-[1500px] mx-auto py-8 px-4 sm:px-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{meta.emoji}</span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white uppercase italic">
                {meta.title}
              </h1>
              <p className="text-xs text-purple-200/80 font-medium mt-0.5">
                {tournament === "masters" ? "WUDC 2025 Masters" : "Panama WUDC 2025 Open"} • Official Break List
              </p>
            </div>
          </div>

          {!isAdj && bracket?.rounds?.length > 0 && (
            <div className="flex gap-1 bg-white/10 p-1 rounded-lg border border-white/15 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setShowBracket(false)}
                className={`px-3.5 py-1.5 rounded text-xs font-bold transition-colors ${
                  !showBracket ? "bg-purple-700 text-white" : "text-purple-100 hover:bg-white/10"
                }`}
              >
                Break Standings ({teams.length})
              </button>
              <button
                type="button"
                onClick={() => setShowBracket(true)}
                className={`px-3.5 py-1.5 rounded text-xs font-bold transition-colors ${
                  showBracket ? "bg-purple-700 text-white" : "text-purple-100 hover:bg-white/10"
                }`}
              >
                Elimination Bracket ({bracket.rounds.length} rounds)
              </button>
            </div>
          )}
        </div>

        <TableToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClear={searchTerm ? () => setSearchTerm("") : null}
          onCopy={handleCopy}
          onRefresh={refetch}
          loading={loading}
          countLabel={
            isAdj
              ? `${filteredAdj.length} adjudicators`
              : `${filteredTeams.length} breaking teams`
          }
          placeholder={isAdj ? "Search adjudicator or institution..." : "Search breaking team or speaker..."}
        />

        {loading && !data ? (
          <LoadingState />
        ) : error && !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : showBracket && bracket ? (
          <div className="space-y-6">
            {bracket.rounds.map((r) => (
              <div
                key={r.seq}
                className="bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 shadow-xl overflow-hidden"
              >
                <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-800">{r.name}</h2>
                  <span className="text-xs font-bold text-purple-700 uppercase tracking-wider">
                    {r.pairings.length} Room{r.pairings.length === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-5">
                  {r.pairings.map((pairing, pIdx) => (
                    <div
                      key={pIdx}
                      className="border border-gray-200 rounded-lg p-3.5 bg-white shadow-sm"
                    >
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                        Room #{pIdx + 1} (Seed #{pairing.roomRank})
                      </div>
                      <div className="space-y-1.5">
                        {pairing.teams.map((t) => (
                          <div
                            key={t.teamId}
                            className={`flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-semibold ${
                              t.advancing
                                ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                                : "bg-slate-50 border border-gray-100 text-slate-500"
                            }`}
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              <span className="text-[10px] font-black text-slate-400 w-6">
                                {t.sideShort}
                              </span>
                              {t.emoji && <span>{t.emoji}</span>}
                              <span className="truncate">{t.shortName}</span>
                            </span>
                            {t.advancing && (
                              <span className="text-[10px] font-black uppercase text-emerald-700 ml-2 shrink-0">
                                ADV
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 shadow-2xl overflow-x-auto">
            {isAdj ? (
              <table className="w-full text-left text-[14px] border-collapse">
                <thead>
                  <tr className="bg-white border-b border-gray-200 text-gray-500 font-semibold">
                    <th className="px-4 py-4 w-16 text-center">#</th>
                    <th className="px-4 py-4">Adjudicator</th>
                    <th className="px-4 py-4">Institution</th>
                    <th className="px-4 py-4 text-center">Adj Core</th>
                    <th className="px-4 py-4 text-center">Independent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredAdj.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-slate-400 italic">
                        No breaking adjudicators found.
                      </td>
                    </tr>
                  ) : (
                    filteredAdj.map((adj, idx) => (
                      <tr key={adj.id || idx} className="hover:bg-purple-50/40 transition-colors">
                        <td className="px-4 py-3.5 text-center font-bold text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3.5 font-bold text-slate-800">{adj.name}</td>
                        <td className="px-4 py-3.5 text-purple-800 font-semibold">
                          {adj.institution || "—"}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          {adj.isAdjCore ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              Adj Core
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          {adj.isIndependent ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                              Independent
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-[14px] border-collapse">
                <thead>
                  <tr className="bg-white border-b border-gray-200 text-gray-500 font-semibold">
                    <th className="px-4 py-4 w-16 text-center">Tab Rk</th>
                    <th className="px-4 py-4 w-20 text-center">Break</th>
                    <th className="px-4 py-4">Team</th>
                    <th className="px-4 py-4 w-24 text-center">Pts</th>
                    <th className="px-4 py-4 w-28 text-center">Speaks</th>
                    <th className="px-4 py-4 w-20 text-center">1sts</th>
                    <th className="px-4 py-4 w-20 text-center">2nds</th>
                    <th className="px-4 py-4 w-20 text-center">3rds</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTeams.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center text-slate-400 italic">
                        No breaking teams matched your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredTeams.map((row, idx) => (
                      <tr
                        key={row.team?.id || idx}
                        className="hover:bg-purple-50/40 transition-colors"
                      >
                        <td className="px-4 py-3.5 text-center font-bold text-slate-500 tabular-nums">
                          {row.rank}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                            #{row.breakOrder}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <TeamNameCell team={row.team} />
                        </td>
                        <td className="px-4 py-3.5 text-center font-extrabold text-slate-900 tabular-nums">
                          {row.points}
                        </td>
                        <td className="px-4 py-3.5 text-center font-semibold text-purple-800 tabular-nums">
                          {Number(row.speaks).toFixed(2).replace(/\.00$/, "")}
                        </td>
                        <td className="px-4 py-3.5 text-center text-slate-600 tabular-nums">
                          {row.firsts}
                        </td>
                        <td className="px-4 py-3.5 text-center text-slate-500 tabular-nums">
                          {row.seconds}
                        </td>
                        <td className="px-4 py-3.5 text-center text-slate-400 tabular-nums">
                          {row.thirds}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default BreakView;
