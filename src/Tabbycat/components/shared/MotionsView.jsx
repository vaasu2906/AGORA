import React, { useMemo, useState } from "react";
import TournamentHeader from "../TournamentHeader";
import MastersHeader from "../MastersHeader";
import StarBG from "../StarBG";
import { useTabbycatQuery } from "../../lib/useTabbycatQuery";
import { TableToolbar, LoadingState, ErrorState, SafeParagraphs } from "./TabbycatUI";

const POSITION_STYLES = [
  { key: "OG", label: "OG", cls: "bg-[#65a30d]" },
  { key: "OO", label: "OO", cls: "bg-[#0284c7]" },
  { key: "CG", label: "CG", cls: "bg-[#d97706]" },
  { key: "CO", label: "CO", cls: "bg-[#be123c]" },
];

const OUTCOME_COLORS = [
  "bg-emerald-600",
  "bg-cyan-600",
  "bg-amber-500",
  "bg-rose-600",
];

const MotionsView = ({ tournament = "open", headerType = "tournament" }) => {
  const { data, loading, error, refetch } = useTabbycatQuery(
    `/api/tabbycat/${tournament}/motions`
  );
  const [openInfoSlide, setOpenInfoSlide] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  const motions = useMemo(() => data?.motions || [], [data]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return motions.filter((m) => {
      if (stageFilter !== "all" && m.stage !== stageFilter) return false;
      if (!q) return true;
      return `${m.roundName} ${m.text} ${m.reference} ${m.infoSlidePlain}`
        .toLowerCase()
        .includes(q);
    });
  }, [motions, searchTerm, stageFilter]);

  const handleCopy = () => {
    const text = filtered
      .map((m) => `${m.roundName} (${m.reference || "Motion"}): ${m.text}`)
      .join("\n\n");
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-slate-900">
      <StarBG />
      {headerType === "masters" ? (
        <MastersHeader activeTab="Motions Tab" />
      ) : (
        <TournamentHeader activeTab="Motions Tab" />
      )}

      <main className="max-w-[1200px] mx-auto py-8 px-4 sm:px-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💭</span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white uppercase italic">
                Motions & Statistics
              </h1>
              <p className="text-xs text-purple-200/80 font-medium mt-0.5">
                {tournament === "masters" ? "WUDC 2025 Masters" : "Panama WUDC 2025 Open"} • {motions.length} official tournament motions
              </p>
            </div>
          </div>

          <div className="flex gap-1 bg-white/10 p-1 rounded-lg backdrop-blur-sm border border-white/15">
            {[
              { id: "all", label: "All Rounds" },
              { id: "P", label: "Prelims" },
              { id: "E", label: "Elims" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStageFilter(tab.id)}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${
                  stageFilter === tab.id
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
          countLabel={`${filtered.length} motions`}
          placeholder="Search motion text, round, theme, or info slide..."
        />

        {loading && motions.length === 0 ? (
          <LoadingState />
        ) : error && motions.length === 0 ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : filtered.length === 0 ? (
          <div className="bg-white/95 rounded-lg p-12 text-center text-slate-400 italic">
            No motions matched your filter.
          </div>
        ) : (
          filtered.map((m) => {
            const st = m.stats;
            const totalGovOpp = (st?.govAvg || 0) + (st?.oppAvg || 0);
            const govPct = totalGovOpp > 0 ? (st.govAvg / totalGovOpp) * 100 : 50;
            const oppPct = 100 - govPct;

            const totalOpenClose = (st?.openingAvg || 0) + (st?.closingAvg || 0);
            const openPct = totalOpenClose > 0 ? (st.openingAvg / totalOpenClose) * 100 : 50;
            const closePct = 100 - openPct;

            const posVals = POSITION_STYLES.map((p) => ({
              ...p,
              val: st?.positions?.[p.key] ?? null,
            }));
            const posSum = posVals.reduce((acc, p) => acc + (p.val || 0), 0);

            return (
              <div
                key={`${m.roundSeq}-${m.id}`}
                className="mb-8 bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 shadow-xl overflow-hidden"
              >
                <div className="flex items-center justify-center gap-2 pt-6 px-6">
                  <span
                    className={`text-white text-[10px] font-black uppercase px-3 py-1 rounded-md tracking-widest ${
                      m.stage === "E" ? "bg-amber-600" : "bg-slate-600"
                    }`}
                  >
                    {m.roundName}
                  </span>
                  {st?.debateCount && (
                    <span className="bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold px-2.5 py-1 rounded-md">
                      {st.debateCount} Debates
                    </span>
                  )}
                </div>

                <div className="p-6 sm:p-8 text-center">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2 leading-snug">
                    {m.text}
                  </h2>
                  {m.reference && (
                    <p className="text-slate-400 italic text-sm mb-4">({m.reference})</p>
                  )}

                  {m.infoSlidePlain && (
                    <div className="mb-6">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenInfoSlide(openInfoSlide === m.id ? null : m.id)
                        }
                        className="text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-700 border border-slate-200 px-4 py-1.5 rounded hover:bg-slate-200 transition-colors"
                      >
                        {openInfoSlide === m.id ? "Hide Info Slide" : "View Info Slide"}
                      </button>

                      {openInfoSlide === m.id && (
                        <div className="max-w-3xl mx-auto mt-4 p-5 bg-slate-50 border border-slate-200 rounded-lg">
                          <SafeParagraphs text={m.infoSlidePlain} />
                        </div>
                      )}
                    </div>
                  )}

                  {st && (st.govAvg !== null || posSum > 0) ? (
                    <div className="mt-6 space-y-6">
                      {st.govAvg !== null && st.openingAvg !== null && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <div className="flex h-7 rounded overflow-hidden shadow-inner text-white text-[11px] font-bold">
                              <div
                                style={{ width: `${govPct}%` }}
                                className="bg-[#78930e] flex items-center justify-center px-2 whitespace-nowrap"
                              >
                                Government {st.govAvg.toFixed(2)}
                              </div>
                              <div
                                style={{ width: `${oppPct}%` }}
                                className="bg-[#5f6b7d] flex items-center justify-center px-2 whitespace-nowrap"
                              >
                                Opposition {st.oppAvg.toFixed(2)}
                              </div>
                            </div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase mt-2">
                              Average Points per Bench
                            </p>
                          </div>

                          <div>
                            <div className="flex h-7 rounded overflow-hidden shadow-inner text-white text-[11px] font-bold">
                              <div
                                style={{ width: `${openPct}%` }}
                                className="bg-[#a68c74] flex items-center justify-center px-2 whitespace-nowrap"
                              >
                                Opening {st.openingAvg.toFixed(2)}
                              </div>
                              <div
                                style={{ width: `${closePct}%` }}
                                className="bg-[#1b4b72] flex items-center justify-center px-2 whitespace-nowrap"
                              >
                                Closing {st.closingAvg.toFixed(2)}
                              </div>
                            </div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase mt-2">
                              Average Points per Half
                            </p>
                          </div>
                        </div>
                      )}

                      {posSum > 0 && (
                        <div>
                          <div className="flex h-7 rounded overflow-hidden shadow-inner text-white text-[11px] font-bold">
                            {posVals.map((p) => {
                              const pct = ((p.val || 0) / posSum) * 100;
                              return (
                                <div
                                  key={p.key}
                                  style={{ width: `${pct}%` }}
                                  className={`${p.cls} flex items-center justify-center px-1 whitespace-nowrap`}
                                >
                                  {p.label} {p.val?.toFixed(2)}
                                </div>
                              );
                            })}
                          </div>
                          <p className="text-[11px] font-bold text-slate-400 uppercase mt-2">
                            Average Points per Position
                          </p>
                        </div>
                      )}

                      {Object.keys(st.positionBreakdowns || {}).length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                          {POSITION_STYLES.map((p) => {
                            const items = st.positionBreakdowns?.[p.key] || [];
                            if (!items.length) return null;
                            return (
                              <div key={p.key} className="text-left">
                                <div className="flex h-5 rounded overflow-hidden text-[10px] font-bold text-white shadow-inner">
                                  {items.map((item, idx) => (
                                    <div
                                      key={idx}
                                      style={{ width: `${item.percent}%` }}
                                      title={`${item.count} results (${item.percent}%) — ${item.outcome}`}
                                      className={`${OUTCOME_COLORS[idx % OUTCOME_COLORS.length]} flex items-center justify-center overflow-hidden`}
                                    >
                                      {item.percent >= 14 ? item.count : ""}
                                    </div>
                                  ))}
                                </div>
                                <div className="text-[10px] font-bold text-slate-500 mt-1 flex justify-between">
                                  <span>{p.label} results</span>
                                  <span className="text-slate-400">
                                    {items.map((it) => `${it.count}`).join(" / ")}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 text-xs text-slate-400 italic">
                      Elimination round motion — advancement brackets determine winners.
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </main>
    </div>
  );
};

export default MotionsView;
