import React, { useMemo, useState } from "react";
import { FaChartLine, FaUser, FaUsers, FaIdCard } from "react-icons/fa";
import TournamentHeader from "../TournamentHeader";
import StarBG from "../StarBG";
import { useTabbycatQuery } from "../../lib/useTabbycatQuery";
import { TableToolbar, TeamNameCell, LoadingState, ErrorState } from "./TabbycatUI";

const SpeakerTabView = ({
  category = "open",
  title = "Speaker Tab",
  emoji = "💯",
  activeTab = "Speaker Tab",
}) => {
  const { data, loading, error, refetch } = useTabbycatQuery(
    `/api/tabbycat/open/tabs/speakers/${category}`
  );
  const [searchTerm, setSearchTerm] = useState("");

  const rows = useMemo(() => data?.rows || [], [data]);
  const roundKeys = useMemo(() => data?.roundKeys || [], [data]);
  const showCategories = rows.some((r) => r.categories && r.categories.length > 0);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => {
      const hay = [
        row.name,
        row.team?.shortName,
        row.team?.fullName,
        ...(row.categories || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, searchTerm]);

  const handleCopy = () => {
    const header = ["Rank", "Speaker", "Team", ...roundKeys, "Total", "Avg", "Stdev"].join("\t");
    const body = filtered.map((r) =>
      [
        r.rank,
        r.name,
        r.team?.shortName || "",
        ...roundKeys.map((rk) => r.rounds?.[rk] ?? "-"),
        r.total,
        r.avg,
        r.stdev,
      ].join("\t")
    );
    navigator.clipboard?.writeText([header, ...body].join("\n")).catch(() => {});
  };

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-slate-900">
      <StarBG />
      <TournamentHeader activeTab={activeTab} />

      <main className="max-w-[1600px] mx-auto py-8 px-4 sm:px-6 relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-2xl">{emoji}</span>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
            <p className="text-xs text-purple-200/80 font-medium mt-0.5">
              Panama WUDC 2025 Official Individual Speaker Standings
            </p>
          </div>
        </div>

        <TableToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClear={searchTerm ? () => setSearchTerm("") : null}
          onCopy={handleCopy}
          onRefresh={refetch}
          loading={loading}
          countLabel={`${filtered.length} speakers`}
          placeholder="Search speaker, team, or university..."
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
                  <th className="px-3 py-3.5 w-14 text-center">
                    <FaChartLine className="mx-auto opacity-70" />
                  </th>
                  <th className="px-4 py-3.5 min-w-[200px]">
                    <span className="inline-flex items-center gap-1.5">
                      <FaUser className="opacity-70" /> Speaker
                    </span>
                  </th>
                  {showCategories && (
                    <th className="px-3 py-3.5 text-center whitespace-nowrap">
                      <FaIdCard className="inline opacity-70 mr-1" /> Category
                    </th>
                  )}
                  <th className="px-4 py-3.5 min-w-[200px]">
                    <span className="inline-flex items-center gap-1.5">
                      <FaUsers className="opacity-70" /> Team
                    </span>
                  </th>
                  {roundKeys.map((rk) => (
                    <th key={rk} className="px-2 py-3.5 text-center w-12 font-semibold">
                      {rk}
                    </th>
                  ))}
                  <th className="px-3 py-3.5 font-bold text-slate-800 text-center w-16 bg-slate-50/70">
                    Total
                  </th>
                  <th className="px-3 py-3.5 text-center w-16 bg-slate-50/70 font-semibold text-purple-800">
                    Avg
                  </th>
                  <th className="px-3 py-3.5 text-center w-16 text-gray-500">Stdev</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={roundKeys.length + 8} className="px-6 py-12 text-center text-slate-400 italic">
                      No speakers matched your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((spk, idx) => (
                    <tr key={`${spk.name}-${idx}`} className="hover:bg-purple-50/40 transition-colors">
                      <td className="px-3 py-3 text-center font-bold text-slate-500 tabular-nums">
                        {spk.rank}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">
                        {spk.name}
                      </td>
                      {showCategories && (
                        <td className="px-3 py-3 text-center">
                          <div className="flex flex-wrap justify-center gap-1">
                            {spk.categories.map((c) => (
                              <span
                                key={c}
                                className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold uppercase"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <TeamNameCell team={spk.team} showSpeakers={false} />
                      </td>
                      {roundKeys.map((rk) => (
                        <td
                          key={rk}
                          className="px-2 py-3 text-center border-x border-gray-50 text-slate-700 tabular-nums font-medium"
                        >
                          {spk.rounds?.[rk] ?? <span className="text-gray-300">—</span>}
                        </td>
                      ))}
                      <td className="px-3 py-3 font-extrabold text-center text-slate-900 bg-slate-50/50 tabular-nums">
                        {spk.total}
                      </td>
                      <td className="px-3 py-3 text-center text-purple-800 font-bold bg-slate-50/50 tabular-nums">
                        {Number(spk.avg).toFixed(2)}
                      </td>
                      <td className="px-3 py-3 text-center text-slate-400 tabular-nums text-xs">
                        {Number(spk.stdev).toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default SpeakerTabView;
