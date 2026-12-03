import React from "react";
import { Link } from "react-router-dom";
import {
  FaChevronRight,
  FaFileAlt,
  FaChartLine,
  FaUnlockAlt,
  FaUsers,
  FaUniversity,
  FaUserCheck,
  FaTrophy,
} from "react-icons/fa";
import MastersHeader from "./MastersHeader";
import StarBG from "./StarBG";
import { useTabbycatQuery } from "../lib/useTabbycatQuery";

const WUDCMasters = () => {
  const { data: overview } = useTabbycatQuery("/api/tabbycat/overview");
  const { data: adjBreak } = useTabbycatQuery("/api/tabbycat/masters/break/adjudicators");
  const counts = overview?.tournaments?.masters?.counts;

  const menuItems = [
    {
      name: "Motions Tab",
      detail: counts ? `${counts.motions} Official Motions & Statistics` : "Motions & Statistics",
      path: "/score-dashboard/motion2-tab",
      icon: <FaFileAlt className="text-purple-500" />,
    },
    {
      name: "Results (Round 1, Round 2, Grand Final)",
      detail: counts ? `${counts.rounds} Rounds Completed` : "View Round Results",
      path: "/score-dashboard/MasterResults",
      icon: <FaTrophy className="text-purple-500" />,
    },
    {
      name: "Team Standings",
      detail: counts ? `${counts.teams} Masters Teams` : "Current Standings",
      path: "/score-dashboard/MasterResults/MasterStandings",
      icon: <FaChartLine className="text-purple-500" />,
    },
    {
      name: "Open Break",
      detail: "Breaking Grand Finalists",
      path: "/score-dashboard/MasterResults/OpenBreak",
      icon: <FaUnlockAlt className="text-purple-500" />,
    },
    {
      name: "Breaking Adjudicators",
      detail: "Masters Grand Final & Breaking Judges",
      path: "/score-dashboard/MasterResults/OpenAdj",
      icon: <FaUserCheck className="text-purple-500" />,
    },
    {
      name: "Participants",
      detail: counts ? `${counts.speakers} Speakers · ${counts.adjudicators} Adjudicators` : "",
      path: "/score-dashboard/MasterResults/Participation",
      icon: <FaUsers className="text-purple-500" />,
    },
    {
      name: "Institutions",
      detail: "Participating Nations & Delegations",
      path: "/score-dashboard/MasterResults/Institutions",
      icon: <FaUniversity className="text-purple-500" />,
    },
  ];

  const featuredAdjs = (adjBreak?.adjudicators || []).slice(0, 6);

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-slate-900">
      <StarBG />
      <MastersHeader activeTab="Masters" />

      <main className="max-w-[1200px] mx-auto py-12 px-6 relative z-10">
        <div className="bg-white/95 backdrop-blur-sm rounded-t-lg border border-gray-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">👋</span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-800">
              Welcome to WUDC 2025 Masters
            </h1>
          </div>
          <p className="text-[15px] text-slate-600 leading-relaxed mb-2">
            Official Masters Competition results from Panama World Universities Debating Championships 2025 (wudc2025.calicotab.com).
          </p>
          {counts && (
            <p className="text-xs font-bold uppercase tracking-widest text-purple-700 mt-3">
              {counts.teams} Teams · {counts.speakers} Speakers · {counts.adjudicators} Adjudicators · {counts.rounds} Rounds Completed
            </p>
          )}
        </div>

        <div className="border-x border-b border-gray-200 rounded-b-lg overflow-hidden shadow-xl bg-white/95 backdrop-blur-sm divide-y divide-gray-100">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center justify-between p-5 transition-all hover:bg-purple-50 group gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="text-lg shrink-0">{item.icon}</span>
                <div className="min-w-0">
                  <span className="text-[15px] font-semibold text-purple-900 block">
                    {item.name}
                  </span>
                  {item.detail && (
                    <span className="text-xs text-slate-400 block">{item.detail}</span>
                  )}
                </div>
              </div>
              <FaChevronRight className="text-purple-300 group-hover:text-purple-600 transition-colors text-xs shrink-0" />
            </Link>
          ))}
        </div>

        {featuredAdjs.length > 0 && (
          <div className="mt-12">
            <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-white/80 mb-5">
              Masters Breaking Adjudication Panel
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredAdjs.map((adj, idx) => {
                const initials = adj.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div
                    key={adj.id || idx}
                    className="bg-white/95 backdrop-blur-sm p-4 rounded-lg border border-gray-100 shadow-lg flex items-center gap-4"
                  >
                    <div className="w-11 h-11 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold text-sm shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{adj.name}</p>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold truncate">
                        {adj.institution || "Masters Panel"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default WUDCMasters;
