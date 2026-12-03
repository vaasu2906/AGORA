import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import TournamentHeader from "../TournamentHeader";
import MastersHeader from "../MastersHeader";
import StarBG from "../StarBG";
import { useTabbycatQuery } from "../../lib/useTabbycatQuery";
import {
  TableToolbar,
  TeamNameCell,
  RankBadge,
  LoadingState,
  ErrorState,
  ScoresheetModal,
  SafeParagraphs,
} from "../shared/TabbycatUI";

const OPEN_TITLE_TO_SEQ = {
  "round 1": 1,
  "round 2": 2,
  "round 3": 3,
  "round 4": 4,
  "round 5": 5,
  "round 6": 6,
  "round 7": 7,
  "round 8": 8,
  "round 9": 9,
  "partial double-octo finals": 10,
  "octo finals": 11,
  "quarter finals": 12,
  "semi finals": 13,
  "grand final": 14,
  "esl semi finals": 16,
  "esl grand final": 17,
  "efl grand final": 19,
};

const MASTERS_TITLE_TO_SEQ = {
  "round 1": 1,
  "round 2": 2,
  "grand final": 4,
};

const OPEN_SEQ_TO_PATH = {
  1: "/score-dashboard/results/round-1",
  2: "/score-dashboard/results/round-2",
  3: "/score-dashboard/results/round-3",
  4: "/score-dashboard/results/round-4",
  5: "/score-dashboard/results/round-5",
  6: "/score-dashboard/results/round-6",
  7: "/score-dashboard/results/round-7",
  8: "/score-dashboard/results/round-8",
  9: "/score-dashboard/results/round-9",
  10: "/score-dashboard/results/partial-double-octo-finals",
  11: "/score-dashboard/results/octo-finals",
  12: "/score-dashboard/results/quarter-finals",
  13: "/score-dashboard/results/semi-finals",
  14: "/score-dashboard/results/grand-final",
  16: "/score-dashboard/results/esl-semi-finals",
  17: "/score-dashboard/results/esl-grand-final",
  19: "/score-dashboard/results/efl-grand-final",
};

const MASTERS_SEQ_TO_PATH = {
  1: "/score-dashboard/MasterResults/round-1",
  2: "/score-dashboard/MasterResults/round-2",
  4: "/score-dashboard/MasterResults/grand-final",
};

function resolveRoundSeq(tournament, roundSeq, roundTitle) {
  if (roundSeq) return Number(roundSeq);
  const key = String(roundTitle || "").trim().toLowerCase();
  if (tournament === "masters") {
    return MASTERS_TITLE_TO_SEQ[key] || 1;
  }
  return OPEN_TITLE_TO_SEQ[key] || 1;
}

const SLOTS = [
  { key: "OG", label: "Opening Government" },
  { key: "OO", label: "Opening Opposition" },
  { key: "CG", label: "Closing Government" },
  { key: "CO", label: "Closing Opposition" },
];

const AdjudicatorBadges = ({ adjudicators }) => {
  if (!adjudicators || adjudicators.length === 0) {
    return <span className="text-gray-400 text-xs">—</span>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {adjudicators.map((adj, idx) => (
        <span
          key={adj.id || `${adj.name}-${idx}`}
          title={
            adj.institution
              ? `${adj.name} (${adj.role}, ${adj.institution})`
              : `${adj.name} (${adj.role})`
          }
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${
            adj.role === "chair"
              ? "bg-purple-50 text-purple-900 border-purple-200 font-bold"
              : adj.role === "trainee"
                ? "bg-slate-50 text-slate-500 border-slate-200"
                : "bg-white text-slate-700 border-gray-200"
          }`}
        >
          <span>{adj.name}</span>
          {adj.role === "chair" && (
            <span className="text-[10px] font-black text-purple-700" title="Chair">
              Ⓒ
            </span>
          )}
          {adj.role === "trainee" && (
            <span className="text-[10px] font-bold text-slate-400" title="Trainee">
              Ⓣ
            </span>
          )}
          {adj.institution && (
            <span className="text-[10px] text-slate-400">({adj.institution})</span>
          )}
        </span>
      ))}
    </div>
  );
};

const RoundResultsView = ({
  tournament = "open",
  roundSeq = null,
  roundTitle = "Round 1",
  headerType = "tournament",
}) => {
  const seq = resolveRoundSeq(tournament, roundSeq, roundTitle);
  const { data: overviewData } = useTabbycatQuery("/api/tabbycat/overview");
  const { data, loading, error, refetch } = useTabbycatQuery(
    `/api/tabbycat/${tournament}/rounds/${seq}`
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("team");
  const [selectedDebateId, setSelectedDebateId] = useState(null);
  const [showInfoSlide, setShowInfoSlide] = useState(false);

  const roundsNav = useMemo(
    () => overviewData?.tournaments?.[tournament]?.rounds || [],
    [overviewData, tournament]
  );

  const rows = useMemo(() => data?.rows || [], [data]);
  const debates = useMemo(() => data?.debates || [], [data]);
  const motion = data?.motions?.[0] || null;
  const hasBallots = Boolean(data?.hasBallots);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const hay = [
        r.team?.shortName,
        r.team?.fullName,
        ...(r.team?.speakers || []),
        r.result,
        r.side,
        ...(r.adjudicators || []).map((a) => `${a.name} ${a.institution}`),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, searchTerm]);

  const filteredDebates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return debates;
    return debates.filter((d) => {
      const slotText = SLOTS.map((s) => {
        const sl = d.slots?.[s.key];
        return `${sl?.team?.shortName || ""} ${sl?.team?.fullName || ""} ${(sl?.team?.speakers || []).join(" ")} ${sl?.result || ""}`;
      }).join(" ");
      const adjText = (d.adjudicators || [])
        .map((a) => `${a.name} ${a.institution}`)
        .join(" ");
      return `${slotText} ${adjText}`.toLowerCase().includes(q);
    });
  }, [debates, searchTerm]);

  const handleCopy = () => {
    const lines =
      viewMode === "team"
        ? filteredRows.map(
            (r) =>
              `${r.team?.shortName}\t${r.result}\t${r.side}\t${(r.adjudicators || [])
                .map((a) => a.name)
                .join(", ")}`
          )
        : filteredDebates.map(
            (d, idx) =>
              `Room ${idx + 1}: ` +
              SLOTS.map((s) => `${s.key}: ${d.slots?.[s.key]?.team?.shortName || "-"} (${d.slots?.[s.key]?.result || "-"})`).join(" | ")
          );
    navigator.clipboard?.writeText(lines.join("\n")).catch(() => {});
  };

  const seqPathMap = tournament === "masters" ? MASTERS_SEQ_TO_PATH : OPEN_SEQ_TO_PATH;
  const displayRoundTitle = data?.round?.name || roundTitle;

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-slate-900">
      <StarBG />
      {headerType === "masters" ? (
        <MastersHeader activeTab="Results" />
      ) : (
        <TournamentHeader activeTab="Results" />
      )}

      <main className="max-w-[1600px] mx-auto py-8 px-4 sm:px-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <span className="text-2xl text-rose-500">💥</span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white">
                Results <span className="text-purple-200 font-normal">for {displayRoundTitle}</span>
              </h1>
              <p className="text-xs text-purple-200/80 font-medium mt-0.5">
                {tournament === "masters" ? "WUDC 2025 Masters" : "Panama WUDC 2025 Open"} • {debates.length} Debate Rooms
              </p>
            </div>
          </div>

          <div className="flex gap-1 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode("team")}
              className={`px-4 py-2 rounded-l-md text-xs sm:text-sm font-bold transition ${
                viewMode === "team"
                  ? "bg-purple-700 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              View by Team
            </button>
            <button
              type="button"
              onClick={() => setViewMode("debate")}
              className={`px-4 py-2 rounded-r-md text-xs sm:text-sm font-bold transition ${
                viewMode === "debate"
                  ? "bg-purple-700 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              View by Debate ({debates.length})
            </button>
          </div>
        </div>

        {roundsNav.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {roundsNav.map((r) => {
              const targetPath = seqPathMap[r.seq];
              if (!targetPath) return null;
              const isActive = r.seq === seq;
              return (
                <Link
                  key={r.seq}
                  to={targetPath}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                    isActive
                      ? "bg-purple-600 text-white shadow"
                      : "bg-white/10 text-purple-100 hover:bg-white/20 border border-white/15"
                  }`}
                >
                  {r.abbreviation || r.name}
                </Link>
              );
            })}
          </div>
        )}

        {motion && (
          <div className="mb-5 bg-white/95 backdrop-blur-sm border border-purple-100 rounded-lg p-5 shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-purple-700">
                    Motion Debated
                  </span>
                  {motion.reference && (
                    <span className="text-[10px] font-bold text-slate-400">
                      ({motion.reference})
                    </span>
                  )}
                </div>
                <p className="text-base sm:text-lg font-bold text-slate-800">{motion.text}</p>
              </div>
              {motion.infoSlidePlain && (
                <button
                  type="button"
                  onClick={() => setShowInfoSlide(!showInfoSlide)}
                  className="px-3 py-1.5 rounded text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 shrink-0"
                >
                  {showInfoSlide ? "Hide Info Slide" : "View Info Slide"}
                </button>
              )}
            </div>
            {showInfoSlide && motion.infoSlidePlain && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <SafeParagraphs text={motion.infoSlidePlain} />
              </div>
            )}
          </div>
        )}

        <TableToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClear={searchTerm ? () => setSearchTerm("") : null}
          onCopy={handleCopy}
          onRefresh={refetch}
          loading={loading}
          countLabel={
            viewMode === "team"
              ? `${filteredRows.length} entries`
              : `${filteredDebates.length} rooms`
          }
          placeholder="Find team, speaker, adjudicator, or result..."
        />

        {loading && !data ? (
          <LoadingState />
        ) : error && !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : viewMode === "team" ? (
          <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 shadow-2xl overflow-x-auto">
            <table className="w-full text-left text-[13.5px] border-collapse">
              <thead>
                <tr className="bg-white border-b border-gray-200 text-slate-500 font-semibold">
                  <th className="px-5 py-4 min-w-[210px]">Team</th>
                  <th className="px-4 py-4 w-32">Result</th>
                  <th className="px-4 py-4 min-w-[160px]">Side</th>
                  {hasBallots && <th className="px-4 py-4 w-28 text-center">Ballot</th>}
                  <th className="px-5 py-4 min-w-[260px]">Adjudicators</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={hasBallots ? 5 : 4}
                      className="px-6 py-12 text-center text-slate-400 italic"
                    >
                      No team results matched your search.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, idx) => (
                    <tr
                      key={`${row.team?.id || idx}-${row.sideShort}`}
                      className="hover:bg-purple-50/40 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <TeamNameCell team={row.team} />
                      </td>
                      <td className="px-4 py-3.5">
                        <RankBadge result={row.result} />
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 font-medium whitespace-nowrap">
                        {row.side}
                      </td>
                      {hasBallots && (
                        <td className="px-4 py-3.5 text-center">
                          {row.ballotId ? (
                            <button
                              type="button"
                              onClick={() => setSelectedDebateId(row.ballotId)}
                              className="px-3 py-1 rounded text-xs font-bold text-purple-700 bg-purple-50 border border-purple-200 hover:bg-purple-100 transition-colors whitespace-nowrap"
                            >
                              View Ballot
                            </button>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      )}
                      <td className="px-5 py-3.5">
                        <AdjudicatorBadges adjudicators={row.adjudicators} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredDebates.length === 0 ? (
              <div className="col-span-full bg-white/95 rounded-lg p-12 text-center text-slate-400 italic">
                No debate rooms matched your search.
              </div>
            ) : (
              filteredDebates.map((room, rIdx) => (
                <div
                  key={room.id || rIdx}
                  className="bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 shadow-xl overflow-hidden flex flex-col"
                >
                  <div className="px-5 py-3 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                      Room #{room.index || rIdx + 1}
                    </span>
                    {room.hasBallot && room.debateId && (
                      <button
                        type="button"
                        onClick={() => setSelectedDebateId(room.debateId)}
                        className="px-3 py-1 rounded text-xs font-bold text-purple-700 bg-white border border-purple-200 hover:bg-purple-50 transition-colors"
                      >
                        View Scoresheet
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4">
                    {SLOTS.map((slot) => {
                      const entry = room.slots?.[slot.key];
                      return (
                        <div
                          key={slot.key}
                          className="border border-gray-100 rounded-md p-3 bg-slate-50/50 flex flex-col justify-between gap-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-purple-700">
                              {slot.key} · {slot.label}
                            </span>
                            {entry && <RankBadge result={entry.result} />}
                          </div>
                          {entry ? (
                            <TeamNameCell team={entry.team} />
                          ) : (
                            <span className="text-xs text-slate-400 italic">Slot unavailable</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="px-5 py-3 bg-slate-50/60 border-t border-gray-100 mt-auto">
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">
                      Adjudication Panel
                    </div>
                    <AdjudicatorBadges adjudicators={room.adjudicators} />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {selectedDebateId && (
        <ScoresheetModal
          tournament={tournament}
          debateId={selectedDebateId}
          onClose={() => setSelectedDebateId(null)}
        />
      )}
    </div>
  );
};

export default RoundResultsView;
