import React from "react";
import { Link } from "react-router-dom";
import {
  FaChevronRight,
  FaUsers,
  FaMicrophone,
  FaFileAlt,
  FaTrophy,
  FaHistory,
  FaUniversity,
} from "react-icons/fa";
import TournamentHeader from "./TournamentHeader";
import StarBG from "./StarBG";
import { useTabbycatQuery } from "../lib/useTabbycatQuery";

const WUDCInternal = () => {
  const { data: overview } = useTabbycatQuery("/api/tabbycat/overview");
  const openMeta = overview?.tournaments?.open;
  const counts = openMeta?.counts;

  const internalTabs = [
    { name: "Team Tab", detail: counts ? `${counts.teams} Teams` : "", icon: <FaUsers />, path: "/score-dashboard/tab/teams" },
    { name: "ESL Team Tab", detail: "English as a Second Language", icon: <FaUsers />, path: "/score-dashboard/tab/esl" },
    { name: "EFL Team Tab", detail: "English as a Foreign Language", icon: <FaUsers />, path: "/score-dashboard/tab/efl" },
    { name: "Speaker Tab", detail: counts ? `${counts.speakers} Speakers` : "", icon: <FaMicrophone />, path: "/score-dashboard/tab/speakers" },
    { name: "ESL Speakers", detail: "Second Language Speaker Tab", icon: <FaMicrophone />, path: "/score-dashboard/tab/english" },
    { name: "EFL Speakers", detail: "Foreign Language Speaker Tab", icon: <FaMicrophone />, path: "/score-dashboard/tab/foreign" },
    { name: "Motions Tab", detail: counts ? `${counts.motions} Motions & Statistics` : "", icon: <FaFileAlt />, path: "/score-dashboard/motions-tab" },
    { name: "Results (Rounds 1–9 & Outrounds)", detail: counts ? `${counts.rounds} Rounds` : "", icon: <FaTrophy />, path: "/score-dashboard/results/round-1" },
    { name: "Open Break & Outround Bracket", detail: "Top 48 Breaking Teams", icon: <FaHistory />, path: "/score-dashboard/break/open" },
    { name: "ESL Break & Bracket", detail: "ESL Breaking Teams", icon: <FaHistory />, path: "/score-dashboard/break/esl" },
    { name: "EFL Break & Bracket", detail: "EFL Breaking Teams", icon: <FaHistory />, path: "/score-dashboard/break/efl" },
    { name: "Breaking Adjudicators", detail: "Official Adjudicator Break", icon: <FaHistory />, path: "/score-dashboard/break/adjudicators" },
    { name: "Participants", detail: counts ? `${counts.speakers} Speakers · ${counts.adjudicators} Adjudicators` : "", icon: <FaUsers />, path: "/score-dashboard/participants" },
    { name: "Institutions", detail: "Participating Delegations", icon: <FaUniversity />, path: "/score-dashboard/institutions" },
  ];

  return (
    <div className="relative min-h-screen bg-transparent">
      <StarBG />
      <TournamentHeader activeTab="Overview" />

      <main className="max-w-6xl mx-auto py-12 px-6 sm:px-8 relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-4 italic uppercase">
            <span className="text-3xl">👋</span>{" "}
            {openMeta?.name || "Panama World Universities Debating Championships 2025"}
          </h1>
          {counts && (
            <p className="text-xs font-bold uppercase tracking-widest text-purple-200/80 mt-2">
              {counts.teams} Teams · {counts.speakers} Speakers · {counts.adjudicators} Adjudicators · {counts.rounds} Rounds
            </p>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xl divide-y divide-gray-100">
          {internalTabs.map((tab) => (
            <Link
              key={tab.path}
              to={tab.path}
              className="flex items-center justify-between px-6 sm:px-8 py-4 sm:py-5 hover:bg-slate-50 transition-all group gap-4"
            >
              <div className="flex items-center gap-5 min-w-0">
                <span className="text-indigo-600 text-lg opacity-60 group-hover:opacity-100 transition-opacity shrink-0">
                  {tab.icon}
                </span>
                <div className="min-w-0">
                  <span className="font-semibold text-base sm:text-lg text-slate-700 tracking-tight block">
                    {tab.name}
                  </span>
                  {tab.detail && (
                    <span className="text-xs text-slate-400 block">{tab.detail}</span>
                  )}
                </div>
              </div>
              <FaChevronRight className="text-gray-300 group-hover:text-indigo-600 transition-transform group-hover:translate-x-2 shrink-0" />
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
};

export default WUDCInternal;
