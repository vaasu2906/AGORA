import React, { useMemo, useState } from "react";
import { FaChartLine, FaUsers, FaUser } from "react-icons/fa";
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
} from "./TabbycatUI";

const TeamTabView = ({
  tournament = "open",
  category = "open",
  title = "Team Tab",
  emoji = "👯",
  activeTab = "Team Tab",
  headerType = "tournament",
}) => {
  const { data, loading, error, refetch } = useTabbycatQuery(
    `/api/tabbycat/${tournament}/tabs/teams/${category}`
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDebateId, setSelectedDebateId] = useState(null);

  const rows = useMemo(() => data?.rows || [], [data]);
  const roundKeys = useMemo(() => data?.roundKeys || [], [data]);
  const hasSpeaks = Boolean(data?.hasSpeaksColumn);
  const showCategories = rows.some((r) => r.categories && r.categories.length > 0);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => {
      const hay = [
        row.team?.shortName,
        row.team?.fullName,
        ...(row.team?.speakers || []),
        ...(row.categories || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, searchTerm]);

  const handleCopy = () => {
    const header = ["Rank", "Team", "Full Institution", ...roundKeys, "Points", ...(hasSpeaks ? ["Speaks"] : [])].join("\t");
    const body = filtered.map((r) => {
      const roundCols = roundKeys.map((rk) => {
        const cell = r.rounds?.[rk];
        if (!cell) return "-";
        return cell.speaks !== null && cell.speaks !== undefined ? `${cell.result} (${cell.speaks})` : cell.result || "-";
      });
      return [
        r.rank,
        r.team?.shortName || "",
        r.team?.fullName || "",
        ...roundCols,
        r.totalPoints,
        ...(hasSpeaks ? [r.totalSpeaks ?? "-"] : []),
      ].join("\t");
    });
    navigator.clipboard?.writeText([header, ...body].join("\n")).catch(() => {});
  };

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-slate-900">
      <StarBG />
      {headerType === "masters" ? (
        <MastersHeader activeTab={activeTab} />
      ) : (
        <TournamentHeader activeTab={activeTab} />
      )}

      <main className="max-w-[1600px] mx-auto py-8 px-4 sm:px-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{emoji}</span>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">{title}</h1>
              <p className="text-xs text-purple-200/80 font-medium mt-0.5">
                {tournament === "masters" ? "WUDC 2025 Masters" : "Panama WUDC 2025 Open"} • Click any prelim round cell to inspect its scoresheet ballot
              </p>
            </div>
          </div>
        </div>

        <TableToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClear={searchTerm ? () => setSearchTerm("") : null}
          onCopy={handleCopy}
          onRefresh={refetch}
          loading={loading}
          countLabel={`${filtered.length} teams`}
          placeholder="Search team, institution, or speaker..."
        />

        {loading && rows.length === 0 ? (
          <LoadingState />
        ) : error && rows.length === 0 ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <div className="overflow-x-auto border border-gray-200 rounded-lg bg-white/95 backdrop-blur-sm shadow-2xl">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-white border-b border-gray-200 text-gray-500 font-semibold">
                  <th className="px-3 py-3.5 w-14 text-center" title="Rank">
                    <FaChartLine className="mx-auto opacity-70" />
                  </th>
                  <th className="px-4 py-3.5 min-w-[230px]">
                    <span className="inline-flex items-center gap-1.5">
                      <FaUsers className="opacity-70" /> Team
                    </span>
                  </th>
                  {showCategories && (
                    <th className="px-3 py-3.5 text-center whitespace-nowrap">
                      <FaUser className="inline opacity-70 mr-1" /> Category
                    </th>
                  )}
                  {roundKeys.map((rk) => (
                    <th key={rk} className="px-2 py-3.5 text-center font-semibold min-w-[58px]">
                      {rk}
                    </th>
                  ))}
                  <th className="px-3 py-3.5 font-bold text-slate-800 text-center w-16 bg-slate-50/70">
                    Pts
                  </th>
                  {hasSpeaks && (
                    <>
                      <th className="px-3 py-3.5 font-bold text-slate-800 text-center w-20 bg-slate-50/70">
                        Spk
                      </th>
                      <th className="px-2.5 py-3.5 text-center w-14 text-gray-500">1sts</th>
                      <th className="px-2.5 py-3.5 text-center w-14 text-gray-500">2nds</th>
                      <th className="px-2.5 py-3.5 text-center w-14 text-gray-500">3rds</th>
                      <th className="px-2.5 py-3.5 text-center w-14 text-gray-500">Irons</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={roundKeys.length + 10} className="px-6 py-12 text-center text-slate-400 italic">
                      No teams matched your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row, idx) => (
                    <tr
                      key={row.team?.id || `${row.team?.shortName}-${idx}`}
                      className="hover:bg-purple-50/40 transition-colors"
                    >
                      <td className="px-3 py-3 text-center font-bold text-slate-500 tabular-nums">
                        {row.rank}
                      </td>
                      <td className="px-4 py-3">
                        <TeamNameCell team={row.team} />
                      </td>
                      {showCategories && (
                        <td className="px-3 py-3 text-center">
                          <div className="flex flex-wrap justify-center gap-1">
                            {row.categories.map((c) => (
                              <span
                                key={c}
                                className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-bold uppercase"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        </td>
                      )}
                      {roundKeys.map((rk) => {
                        const cell = row.rounds?.[rk];
                        if (!cell || !cell.result) {
                          return (
                            <td key={rk} className="px-2 py-3 text-center border-x border-gray-50 text-gray-300">
                              —
                            </td>
                          );
                        }
                        return (
                          <td key={rk} className="px-2 py-2.5 text-center border-x border-gray-50">
                            {cell.debateId ? (
                              <button
                                type="button"
                                onClick={() => setSelectedDebateId(cell.debateId)}
                                className="w-full py-0.5 rounded hover:bg-purple-100/70 transition-colors"
                                title={cell.debateTeams?.map((d) => `${d.name} (${d.side})`).join(" vs ")}
                              >
                                <RankBadge result={cell.result} speaks={cell.speaks} compact clickable />
                              </button>
                            ) : (
                              <div title={cell.debateTeams?.map((d) => `${d.name} (${d.side})`).join(" vs ")}>
                                <RankBadge result={cell.result} speaks={cell.speaks} compact />
                              </div>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-3 py-3 text-center font-extrabold text-slate-900 bg-slate-50/50 tabular-nums">
                        {row.totalPoints}
                      </td>
                      {hasSpeaks && (
                        <>
                          <td className="px-3 py-3 text-center font-semibold text-purple-800 bg-slate-50/50 tabular-nums">
                            {row.totalSpeaks !== null && row.totalSpeaks !== undefined
                              ? Number(row.totalSpeaks).toFixed(2).replace(/\.00$/, "")
                              : "—"}
                          </td>
                          <td className="px-2.5 py-3 text-center text-slate-600 tabular-nums">{row.firsts}</td>
                          <td className="px-2.5 py-3 text-center text-slate-500 tabular-nums">{row.seconds}</td>
                          <td className="px-2.5 py-3 text-center text-slate-400 tabular-nums">{row.thirds}</td>
                          <td className="px-2.5 py-3 text-center text-slate-400 tabular-nums">{row.irons}</td>
                        </>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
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

export default TeamTabView;
