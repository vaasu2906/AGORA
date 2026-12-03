import React, { useMemo, useState } from "react";
import TournamentHeader from "../TournamentHeader";
import MastersHeader from "../MastersHeader";
import StarBG from "../StarBG";
import { useTabbycatQuery } from "../../lib/useTabbycatQuery";
import { TableToolbar, TeamNameCell, LoadingState, ErrorState } from "./TabbycatUI";

const ParticipantsView = ({ tournament = "open", headerType = "tournament" }) => {
  const { data, loading, error, refetch } = useTabbycatQuery(
    `/api/tabbycat/${tournament}/participants`
  );
  const [activeSection, setActiveSection] = useState("speakers");
  const [searchTerm, setSearchTerm] = useState("");

  const speakers = useMemo(() => data?.speakers || [], [data]);
  const teams = useMemo(() => data?.teams || [], [data]);
  const adjudicators = useMemo(() => data?.adjudicators || [], [data]);

  const filteredSpeakers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return speakers;
    return speakers.filter((s) =>
      `${s.name} ${s.team?.shortName} ${s.team?.fullName} ${(s.categories || []).join(" ")}`
        .toLowerCase()
        .includes(q)
    );
  }, [speakers, searchTerm]);

  const filteredTeams = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((t) =>
      `${t.shortName} ${t.fullName} ${t.codeName}`.toLowerCase().includes(q)
    );
  }, [teams, searchTerm]);

  const filteredAdj = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return adjudicators;
    return adjudicators.filter((a) =>
      `${a.name} ${a.institution}`.toLowerCase().includes(q)
    );
  }, [adjudicators, searchTerm]);

  const activeCount =
    activeSection === "speakers"
      ? filteredSpeakers.length
      : activeSection === "teams"
        ? filteredTeams.length
        : filteredAdj.length;

  const handleCopy = () => {
    let lines = [];
    if (activeSection === "speakers") {
      lines = filteredSpeakers.map(
        (s) => `${s.name}\t${s.team?.shortName || ""}\t${(s.categories || []).join(", ")}`
      );
    } else if (activeSection === "teams") {
      lines = filteredTeams.map((t) => `${t.shortName}\t${t.fullName}\t${t.codeName}`);
    } else {
      lines = filteredAdj.map((a) => `${a.name}\t${a.institution}`);
    }
    navigator.clipboard?.writeText(lines.join("\n")).catch(() => {});
  };

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-slate-900">
      <StarBG />
      {headerType === "masters" ? (
        <MastersHeader activeTab="Participants" />
      ) : (
        <TournamentHeader activeTab="Participants" />
      )}

      <main className="max-w-[1500px] mx-auto py-8 px-4 sm:px-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🗣️</span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white uppercase italic">
                Participants
              </h1>
              <p className="text-xs text-purple-200/80 font-medium mt-0.5">
                {tournament === "masters" ? "WUDC 2025 Masters" : "Panama WUDC 2025 Open"} • Official Delegation Roster
              </p>
            </div>
          </div>

          <div className="flex gap-1 bg-white/10 p-1 rounded-lg border border-white/15 backdrop-blur-sm">
            {[
              { id: "speakers", label: `Speakers (${speakers.length})` },
              { id: "teams", label: `Teams (${teams.length})` },
              { id: "adjudicators", label: `Adjudicators (${adjudicators.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`px-3.5 py-1.5 rounded text-xs font-bold transition-colors ${
                  activeSection === tab.id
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
          countLabel={`${activeCount} listed`}
          placeholder={`Search ${activeSection}...`}
        />

        {loading && !data ? (
          <LoadingState />
        ) : error && !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 shadow-2xl overflow-x-auto">
            {activeSection === "speakers" && (
              <table className="w-full text-left text-[14px] border-collapse">
                <thead>
                  <tr className="bg-white border-b border-gray-200 text-gray-500 font-semibold">
                    <th className="px-4 py-4 w-16 text-center">#</th>
                    <th className="px-4 py-4">Speaker</th>
                    <th className="px-4 py-4">Team</th>
                    <th className="px-4 py-4">Categories</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredSpeakers.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-slate-400 italic">
                        No speakers found.
                      </td>
                    </tr>
                  ) : (
                    filteredSpeakers.map((spk, idx) => (
                      <tr key={`${spk.name}-${idx}`} className="hover:bg-purple-50/40 transition-colors">
                        <td className="px-4 py-3.5 text-center font-bold text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3.5 font-bold text-slate-800">{spk.name}</td>
                        <td className="px-4 py-3.5">
                          <TeamNameCell team={spk.team} showSpeakers={false} />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {(spk.categories || []).length > 0 ? (
                              spk.categories.map((c) => (
                                <span
                                  key={c}
                                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100"
                                >
                                  {c}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400">Open</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {activeSection === "teams" && (
              <table className="w-full text-left text-[14px] border-collapse">
                <thead>
                  <tr className="bg-white border-b border-gray-200 text-gray-500 font-semibold">
                    <th className="px-4 py-4 w-16 text-center">#</th>
                    <th className="px-4 py-4">Short Name</th>
                    <th className="px-4 py-4">Full Institution Name</th>
                    <th className="px-4 py-4">Code Name</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTeams.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-slate-400 italic">
                        No teams found.
                      </td>
                    </tr>
                  ) : (
                    filteredTeams.map((t, idx) => (
                      <tr key={t.id || idx} className="hover:bg-purple-50/40 transition-colors">
                        <td className="px-4 py-3.5 text-center font-bold text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3.5 font-bold text-indigo-900">
                          {t.emoji && <span className="mr-2">{t.emoji}</span>}
                          {t.shortName}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 font-medium">{t.fullName}</td>
                        <td className="px-4 py-3.5 text-slate-500 text-xs">{t.codeName || "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {activeSection === "adjudicators" && (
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
                        No adjudicators found.
                      </td>
                    </tr>
                  ) : (
                    filteredAdj.map((adj, idx) => (
                      <tr key={adj.id || idx} className="hover:bg-purple-50/40 transition-colors">
                        <td className="px-4 py-3.5 text-center font-bold text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3.5 font-bold text-slate-800">{adj.name}</td>
                        <td className="px-4 py-3.5 font-semibold text-purple-800">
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
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default ParticipantsView;
