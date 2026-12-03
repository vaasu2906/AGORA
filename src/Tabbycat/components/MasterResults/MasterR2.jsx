import React from "react";
import { Link } from "react-router-dom";
import { FaChevronRight, FaChartLine } from "react-icons/fa";
import MastersHeader from "../MastersHeader";
import StarBG from "../StarBG";
import { useTabbycatQuery } from "../../lib/useTabbycatQuery";
import { LoadingState, ErrorState } from "../shared/TabbycatUI";

const SEQ_PATHS = {
  1: "/score-dashboard/MasterResults/round-1",
  2: "/score-dashboard/MasterResults/round-2",
  4: "/score-dashboard/MasterResults/grand-final",
};

const ResultsIndex = () => {
  const { data: roundsData, loading, error, refetch } = useTabbycatQuery(
    "/api/tabbycat/masters/rounds"
  );
  const { data: motionsData } = useTabbycatQuery("/api/tabbycat/masters/motions");

  const rounds = roundsData?.rounds || [];
  const motionBySeq = new Map(
    (motionsData?.motions || []).map((m) => [m.roundSeq, m])
  );

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-slate-900">
      <StarBG />
      <MastersHeader activeTab="Results" />

      <main className="max-w-[1200px] mx-auto py-12 px-6 relative z-10">
        <div className="flex items-center gap-3 mb-8">
          <span className="text-3xl text-rose-500">💥</span>
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-white uppercase italic">
              Masters Results
            </h1>
            <p className="text-xs text-purple-200/80 font-medium mt-1">
              WUDC 2025 Masters • Select a round to view room results and adjudicator panels
            </p>
          </div>
        </div>

        {loading && rounds.length === 0 ? (
          <LoadingState />
        ) : error && rounds.length === 0 ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 shadow-xl overflow-hidden divide-y divide-gray-100">
            {rounds.map((r) => {
              const path = SEQ_PATHS[r.seq] || "/score-dashboard/MasterResults/round-1";
              const m = motionBySeq.get(r.seq);
              return (
                <Link
                  key={r.seq}
                  to={path}
                  className="flex items-center justify-between p-6 hover:bg-purple-50 group transition-all gap-4"
                >
                  <div className="flex items-start gap-4 text-purple-700 min-w-0">
                    <FaChartLine className="text-lg opacity-70 group-hover:opacity-100 transition-opacity mt-1 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[16px] font-bold text-slate-800 group-hover:text-purple-900 block">
                        Results for {r.name}
                      </span>
                      {m?.text && (
                        <span className="text-xs text-slate-500 block mt-1 truncate">
                          Motion: {m.text}
                        </span>
                      )}
                    </div>
                  </div>
                  <FaChevronRight className="text-gray-300 group-hover:text-purple-600 transition-colors text-sm shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default ResultsIndex;
