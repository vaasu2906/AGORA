import React, { useMemo, useState } from "react";
import TournamentHeader from "../TournamentHeader";
import MastersHeader from "../MastersHeader";
import StarBG from "../StarBG";
import { useTabbycatQuery } from "../../lib/useTabbycatQuery";
import { TableToolbar, LoadingState, ErrorState } from "./TabbycatUI";

const InstitutionsView = ({
  defaultTournament = "open",
  headerType = "tournament",
}) => {
  const [tournament, setTournament] = useState(defaultTournament);
  const { data, loading, error, refetch } = useTabbycatQuery(
    `/api/tabbycat/${tournament}/institutions`
  );
  const [searchTerm, setSearchTerm] = useState("");

  const institutions = useMemo(() => data?.institutions || [], [data]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return institutions;
    return institutions.filter((inst) =>
      `${inst.code} ${inst.name} ${inst.region} ${(inst.sampleTeams || []).join(" ")}`
        .toLowerCase()
        .includes(q)
    );
  }, [institutions, searchTerm]);

  const handleCopy = () => {
    const header = ["Code", "Full Name", "Region", "Teams", "Adjs", "IAs"].join("\t");
    const lines = filtered.map((i) =>
      [i.code, i.name, i.region || "—", i.teamsCount, i.adjsCount, i.independentCount].join("\t")
    );
    navigator.clipboard?.writeText([header, ...lines].join("\n")).catch(() => {});
  };

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-slate-900">
      <StarBG />
      {headerType === "masters" ? (
        <MastersHeader activeTab="Institutions" />
      ) : (
        <TournamentHeader activeTab="Institutions" />
      )}

      <main className="max-w-[1600px] mx-auto py-8 px-4 sm:px-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏫</span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white uppercase italic">
                Institutions
              </h1>
              <p className="text-xs text-purple-200/80 font-medium mt-0.5">
                {tournament === "masters"
                  ? "Official WUDC 2025 Masters Participating Institutions"
                  : "Panama WUDC 2025 Participating Institutions (aggregated from public teams & adjudicators)"}
              </p>
            </div>
          </div>

          <div className="flex gap-1 bg-white/10 p-1 rounded-lg border border-white/15 backdrop-blur-sm">
            {[
              { id: "open", label: "WUDC Open" },
              { id: "masters", label: "Masters" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTournament(tab.id)}
                className={`px-3.5 py-1.5 rounded text-xs font-bold transition-colors ${
                  tournament === tab.id
                    ? "bg-purple-700 text-white"
                    : "text-purple-100 hover:bg-white/10"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <TableToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClear={searchTerm ? () => setSearchTerm("") : null}
          onCopy={handleCopy}
          onRefresh={refetch}
          loading={loading}
          countLabel={`${filtered.length} institutions`}
          placeholder="Search institution code, university name, or team..."
        />

        {loading && institutions.length === 0 ? (
          <LoadingState />
        ) : error && institutions.length === 0 ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 shadow-2xl overflow-x-auto">
            <table className="w-full text-left text-[13.5px] border-collapse">
              <thead>
                <tr className="bg-white border-b border-gray-200 text-slate-600 font-semibold">
                  <th className="px-5 py-4 border-r border-gray-100">Code</th>
                  <th className="px-5 py-4 border-r border-gray-100">Full Name</th>
                  <th className="px-5 py-4 border-r border-gray-100">Region</th>
                  <th className="px-4 py-4 border-r border-gray-100 text-center">Teams</th>
                  <th className="px-4 py-4 border-r border-gray-100 text-center">Adjs</th>
                  <th className="px-4 py-4 text-center">IAs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-400 italic">
                      No institutions matched your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((inst, idx) => (
                    <tr key={`${inst.code}-${idx}`} className="hover:bg-purple-50/40 transition-colors">
                      <td className="px-5 py-3.5 border-r border-gray-50 font-bold text-purple-800 whitespace-nowrap">
                        {inst.emojis?.[0] && <span className="mr-1.5">{inst.emojis[0]}</span>}
                        {inst.code}
                      </td>
                      <td className="px-5 py-3.5 border-r border-gray-50 text-slate-800 font-medium">
                        <div>{inst.name}</div>
                        {inst.sampleTeams?.length > 0 && (
                          <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-md">
                            {inst.sampleTeams.join(" · ")}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 border-r border-gray-50 text-slate-500">
                        {inst.region || "—"}
                      </td>
                      <td className="px-4 py-3.5 border-r border-gray-50 text-center font-bold text-slate-800 tabular-nums">
                        {inst.teamsCount}
                      </td>
                      <td className="px-4 py-3.5 border-r border-gray-50 text-center text-slate-600 tabular-nums">
                        {inst.adjsCount}
                      </td>
                      <td className="px-4 py-3.5 text-center text-slate-500 tabular-nums">
                        {inst.independentCount}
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

export default InstitutionsView;
