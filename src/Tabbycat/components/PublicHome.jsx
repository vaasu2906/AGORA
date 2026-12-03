import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronRight, FaChevronDown, FaAward, FaCog, FaExternalLinkAlt } from "react-icons/fa";
import StarBG from "./StarBG";
import agoraLogo from "../assets/agora_logo.png";
import { useTabbycatQuery } from "../lib/useTabbycatQuery";

const PublicHome = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { data: overview, loading } = useTabbycatQuery("/api/tabbycat/overview");

  const openStats = overview?.tournaments?.open;
  const mastersStats = overview?.tournaments?.masters;

  const eventLinks = [
    {
      name: openStats?.name || "Panama World Universities Debating Championships 2025",
      subtitle: openStats?.counts
        ? `${openStats.counts.teams} Teams · ${openStats.counts.speakers} Speakers · ${openStats.counts.adjudicators} Adjudicators · ${openStats.counts.rounds} Rounds`
        : "Loading Panama WUDC 2025 standings & results...",
      path: "/score-dashboard/agora-internal",
      icon: <FaAward />,
    },
    {
      name: mastersStats?.name || "Masters",
      subtitle: mastersStats?.counts
        ? `${mastersStats.counts.teams} Teams · ${mastersStats.counts.speakers} Speakers · ${mastersStats.counts.adjudicators} Adjudicators · ${mastersStats.counts.rounds} Rounds`
        : "Loading Masters tournament standings & results...",
      path: "/score-dashboard/masters",
      icon: <FaAward />,
    },
    {
      name: "Tab Command Center",
      subtitle: "Live telemetry, sync control & tournament diagnostics",
      path: "/score-dashboard/tournament-admin",
      icon: <FaCog />,
      special: true,
    },
  ];

  return (
    <div className="relative min-h-screen bg-transparent">
      <StarBG />

      <nav className="bg-white border-b border-gray-200 px-6 sm:px-8 py-3 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            onBlur={() => setTimeout(() => setIsOpen(false), 300)}
            className="flex items-center gap-2 hover:bg-gray-50 px-2 py-1 rounded transition-colors focus:outline-none"
          >
            <img
              src={agoraLogo}
              alt="Logo"
              className="w-7 h-7 rounded-full object-contain shadow-sm border border-gray-100"
            />
            <span className="font-bold text-gray-700 text-sm tracking-tight">AGORA • WUDC 2025</span>
            <FaChevronDown
              className={`text-[10px] text-gray-400 mt-0.5 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isOpen && (
            <div
              className="absolute top-10 left-0 w-64 bg-white border border-gray-200 rounded-lg shadow-2xl overflow-hidden py-1 z-50"
              onMouseDown={(e) => e.preventDefault()}
            >
              <div className="px-4 py-2 text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 bg-gray-50/50">
                Available Tournaments
              </div>
              <Link
                to="/score-dashboard/agora-internal"
                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 font-bold border-b border-gray-50"
              >
                <FaAward className="text-indigo-500" /> WUDC 2025 Open
              </Link>
              <Link
                to="/score-dashboard/masters"
                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 border-b border-gray-50"
              >
                <FaAward className="text-indigo-400" /> Masters
              </Link>
              <div className="border-t border-gray-100 my-1" />
              <Link
                to="/"
                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-500 hover:bg-gray-50"
              >
                🏠 AGORA Site Home
              </Link>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/score-dashboard/tournament-admin"
            className="text-xs font-bold text-gray-500 hover:text-indigo-600 transition-colors"
          >
            Tab Command
          </Link>
          <Link
            to="/"
            className="text-xs font-bold text-gray-500 hover:text-indigo-600 transition-colors"
          >
            AGORA Home
          </Link>
          <Link
            to="/admin"
            className="text-sm font-bold text-gray-400 hover:text-indigo-600 transition-colors"
          >
            Admin
          </Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto py-20 px-6 relative z-10">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-4xl">👋</span>
            <div>
              <h1 className="text-5xl font-black text-white tracking-tighter italic drop-shadow-lg">
                Welcome!
              </h1>
              <p className="text-xs text-purple-200/80 font-semibold uppercase tracking-widest mt-1">
                {loading && !overview
                  ? "Connecting to live Calicotab feed..."
                  : "Live WUDC 2025 Tabbycat Scoreboard"}
              </p>
            </div>
          </div>

          <a
            href="https://wudc2025.calicotab.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 border border-white/20 text-purple-100 text-xs font-bold hover:bg-white/20 transition-colors"
          >
            wudc2025.calicotab.com <FaExternalLinkAlt className="text-[10px]" />
          </a>
        </div>

        <div className="bg-white/95 backdrop-blur-md border border-gray-200 rounded-xl overflow-hidden shadow-2xl divide-y divide-gray-100">
          {eventLinks.map((item, i) => (
            <Link
              key={i}
              to={item.path}
              className="flex items-center justify-between px-8 py-6 hover:bg-slate-50 transition-all group gap-4"
            >
              <div className="flex items-center gap-6 min-w-0">
                <span
                  className={`text-xl shrink-0 ${
                    item.special ? "text-indigo-600" : "text-indigo-500 opacity-75"
                  }`}
                >
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <div
                    className={`text-lg sm:text-xl font-bold tracking-tight ${
                      item.special ? "text-indigo-600" : "text-slate-800"
                    }`}
                  >
                    {item.name}
                  </div>
                  <div className="text-xs text-slate-400 font-medium mt-1 truncate">
                    {item.subtitle}
                  </div>
                </div>
              </div>
              <FaChevronRight className="text-gray-300 group-hover:text-indigo-500 transition-transform group-hover:translate-x-2 shrink-0" />
            </Link>
          ))}
        </div>

        <footer className="mt-20 pt-10 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-10 text-gray-300">
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
              AGORA Tabbycat Bridge
            </p>
            <p className="text-[12px] leading-relaxed font-medium text-gray-400">
              Synchronized live with the public WUDC 2025 Calicotab archive (Open & Masters), including round ballots, speaker scores, motion statistics, and elimination brackets.
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
              AGORA Debate Society
            </p>
            <p className="text-[12px] leading-relaxed font-medium text-gray-400">
              Powered by AGORA for the ABES-EC Debate Society open debate technology suite.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default PublicHome;
