import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";
import agoraLogo from "../assets/agora_logo.png";

const MastersHeader = ({ activeTab }) => {
  const [isMastersOpen, setIsMastersOpen] = useState(false);
  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const [isBreakOpen, setIsBreakOpen] = useState(false);

  const navLinks = [
    { name: "Motions Tab", path: "/score-dashboard/motion2-tab" },
    { name: "Standings", path: "/score-dashboard/MasterResults/MasterStandings" },
    { name: "Participants", path: "/score-dashboard/MasterResults/Participation" },
    { name: "Institutions", path: "/score-dashboard/MasterResults/Institutions" },
  ];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 w-full font-sans shadow-sm">
      <div className="max-w-[1550px] mx-auto px-6 flex flex-wrap items-center justify-between min-h-[64px] gap-y-1">
        <div className="flex flex-wrap items-center h-full gap-2">
          <div className="relative mr-6">
            <button
              type="button"
              onClick={() => setIsMastersOpen(!isMastersOpen)}
              onBlur={() => setTimeout(() => setIsMastersOpen(false), 300)}
              className="flex items-center gap-2 py-2 hover:opacity-80 transition-opacity focus:outline-none"
            >
              <img
                src={agoraLogo}
                alt="Agora Logo"
                className="w-8 h-8 rounded-full object-contain shadow-sm border border-gray-100 bg-white"
              />
              <span className="text-slate-800 font-semibold text-[15px] tracking-tight">
                Masters 2025
              </span>
              <FaChevronDown
                className={`text-[10px] text-gray-400 mt-0.5 transition-transform ${
                  isMastersOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isMastersOpen && (
              <div
                className="absolute top-12 left-0 w-56 bg-white border border-gray-200 rounded shadow-xl py-1 z-[60]"
                onMouseDown={(e) => e.preventDefault()}
              >
                <Link
                  to="/score-dashboard/agora-internal"
                  className="block px-4 py-2 text-[13px] text-gray-600 hover:bg-purple-50"
                >
                  WUDC 2025 Open
                </Link>
                <Link
                  to="/score-dashboard/masters"
                  className="block px-4 py-2 text-[13px] text-purple-800 hover:bg-purple-50 font-bold"
                >
                  Masters Hub
                </Link>
                <Link
                  to="/score-dashboard/tournament-admin"
                  className="block px-4 py-2 text-[13px] text-gray-600 hover:bg-purple-50"
                >
                  Tab Command
                </Link>
                <Link
                  to="/score-dashboard"
                  className="block px-4 py-2 text-[13px] text-gray-600 hover:bg-gray-50 border-t border-gray-50"
                >
                  Scoreboard Home
                </Link>
                <Link
                  to="/"
                  className="block px-4 py-2 text-[13px] text-gray-600 hover:bg-gray-50 border-t border-gray-50"
                >
                  AGORA Site Home
                </Link>
              </div>
            )}
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            <Link
              to="/score-dashboard/motion2-tab"
              className={`px-3 py-2 text-[14px] font-medium transition-colors ${
                activeTab === "Motions Tab"
                  ? "text-purple-700 font-semibold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Motions Tab
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsResultsOpen(!isResultsOpen);
                  setIsBreakOpen(false);
                }}
                onBlur={() => setTimeout(() => setIsResultsOpen(false), 300)}
                className={`px-3 py-2 flex items-center gap-1 text-[14px] font-medium hover:text-slate-800 focus:outline-none ${
                  activeTab === "Results" ? "text-purple-700 font-semibold" : "text-slate-500"
                }`}
              >
                Results <FaChevronDown className="text-[8px] mt-0.5" />
              </button>
              {isResultsOpen && (
                <div
                  className="absolute top-10 left-0 w-48 bg-white border border-gray-200 rounded shadow-xl py-1 z-[60]"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <Link
                    to="/score-dashboard/MasterResults/round-1"
                    className="block px-4 py-2.5 text-[13px] text-gray-600 hover:bg-purple-50 hover:text-purple-700 transition-colors border-b border-gray-50"
                  >
                    Round 1
                  </Link>
                  <Link
                    to="/score-dashboard/MasterResults/round-2"
                    className="block px-4 py-2.5 text-[13px] text-gray-600 hover:bg-purple-50 hover:text-purple-700 transition-colors border-b border-gray-50"
                  >
                    Round 2
                  </Link>
                  <Link
                    to="/score-dashboard/MasterResults/grand-final"
                    className="block px-4 py-2.5 text-[13px] text-gray-600 hover:bg-purple-50 hover:text-purple-700 transition-colors"
                  >
                    Grand Final
                  </Link>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsBreakOpen(!isBreakOpen);
                  setIsResultsOpen(false);
                }}
                onBlur={() => setTimeout(() => setIsBreakOpen(false), 300)}
                className={`px-3 py-2 flex items-center gap-1 text-[14px] font-medium hover:text-slate-800 focus:outline-none ${
                  activeTab === "Break" ? "text-purple-700 font-semibold" : "text-slate-500"
                }`}
              >
                Break <FaChevronDown className="text-[8px] mt-0.5" />
              </button>
              {isBreakOpen && (
                <div
                  className="absolute top-10 left-0 w-44 bg-white border border-gray-200 rounded shadow-xl py-1 z-[60]"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <Link
                    to="/score-dashboard/MasterResults/OpenBreak"
                    className="block px-4 py-2 text-[13px] text-gray-600 hover:bg-purple-50"
                  >
                    Open Break
                  </Link>
                  <Link
                    to="/score-dashboard/MasterResults/OpenAdj"
                    className="block px-4 py-2 text-[13px] text-gray-600 hover:bg-purple-50"
                  >
                    Adjudicators
                  </Link>
                </div>
              )}
            </div>

            {navLinks.slice(1).map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-3 py-2 text-[14px] font-medium transition-colors ${
                  activeTab === link.name
                    ? "text-purple-700 font-semibold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/score-dashboard/agora-internal"
            className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded hover:bg-purple-100 transition-colors"
          >
            WUDC Open
          </Link>
          <Link
            to="/admin"
            className="text-[14px] text-slate-400 hover:text-purple-600 font-medium transition-colors"
          >
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
};

export default MastersHeader;
