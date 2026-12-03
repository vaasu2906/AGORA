import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronDown, FaHome, FaAward, FaCog } from "react-icons/fa";
import agoraLogo from "../assets/agora_logo.png";

const TournamentHeader = ({ activeTab }) => {
  const [isTournamentOpen, setIsTournamentOpen] = useState(false);
  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const [isBreakOpen, setIsBreakOpen] = useState(false);

  const navLinks = [
    { name: "Team Tab", path: "/score-dashboard/tab/teams" },
    { name: "ESL Teams", path: "/score-dashboard/tab/esl" },
    { name: "EFL Teams", path: "/score-dashboard/tab/efl" },
    { name: "Speaker Tab", path: "/score-dashboard/tab/speakers" },
    { name: "ESL Speakers", matchNames: ["ESL Speakers", "English as a Second Language Speakers"], path: "/score-dashboard/tab/english" },
    { name: "EFL Speakers", matchNames: ["EFL Speakers", "English as a Foreign Language Speakers"], path: "/score-dashboard/tab/foreign" },
    { name: "Motions Tab", path: "/score-dashboard/motions-tab" },
  ];

  const resultsRounds = [
    "Round 1",
    "Round 2",
    "Round 3",
    "Round 4",
    "Round 5",
    "Round 6",
    "Round 7",
    "Round 8",
    "Round 9",
    "Partial Double-Octo Finals",
    "Octo Finals",
    "Quarter Finals",
    "Semi Finals",
    "Grand Final",
    "ESL Semi Finals",
    "ESL Grand Final",
    "EFL Grand Final",
  ];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 w-full font-sans">
      <div className="max-w-[1550px] mx-auto px-4 flex flex-wrap items-center justify-between min-h-[58px] gap-y-1">
        <div className="flex flex-wrap items-center h-full gap-1">
          <div className="relative mr-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsTournamentOpen(!isTournamentOpen)}
              onBlur={() => setTimeout(() => setIsTournamentOpen(false), 300)}
              className="flex items-center gap-2 border border-purple-100 rounded-md px-2.5 py-1.5 hover:bg-purple-50 transition-colors focus:outline-none"
            >
              <img
                src={agoraLogo}
                alt="Agora Logo"
                className="w-7 h-7 rounded-full object-contain shadow-sm border border-gray-100 bg-white"
              />
              <span className="text-gray-700 font-semibold text-[13px] whitespace-nowrap">
                WUDC 2025
              </span>
              <FaChevronDown
                className={`text-[9px] text-gray-400 mt-0.5 transition-transform ${
                  isTournamentOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isTournamentOpen && (
              <div
                className="absolute top-11 left-0 w-60 bg-white border border-gray-200 rounded shadow-xl py-1 z-[60]"
                onMouseDown={(e) => e.preventDefault()}
              >
                <Link
                  to="/score-dashboard/agora-internal"
                  className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-purple-800 font-bold hover:bg-purple-50"
                >
                  <FaAward className="text-purple-500" /> WUDC 2025 Panama
                </Link>
                <Link
                  to="/score-dashboard/masters"
                  className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-gray-600 hover:bg-purple-50 hover:text-purple-700"
                >
                  <FaAward className="text-purple-300" /> Masters Hub
                </Link>
                <Link
                  to="/score-dashboard/tournament-admin"
                  className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-gray-600 hover:bg-purple-50 hover:text-purple-700"
                >
                  <FaCog className="text-gray-400" /> Tab Command
                </Link>
                <Link
                  to="/score-dashboard"
                  className="flex items-center gap-3 px-4 py-2 text-[13px] text-gray-600 hover:bg-gray-50"
                >
                  <FaHome className="text-gray-300" /> Scoreboard Home
                </Link>
                <div className="border-t border-gray-100 my-1" />
                <Link
                  to="/"
                  className="flex items-center gap-3 px-4 py-2 text-[13px] text-gray-500 hover:bg-gray-50"
                >
                  <FaHome className="text-gray-300" /> AGORA Site Home
                </Link>
              </div>
            )}
          </div>

          <nav className="flex flex-wrap items-center h-full">
            {navLinks.map((link) => {
              const isActive =
                activeTab === link.name || link.matchNames?.includes(activeTab);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-2.5 h-[58px] flex items-center text-[13px] transition-colors whitespace-nowrap border-b-2 font-medium ${
                    isActive
                      ? "text-purple-700 border-purple-600"
                      : "text-gray-500 border-transparent hover:text-purple-600"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <div className="relative h-[58px]">
              <button
                type="button"
                onClick={() => {
                  setIsResultsOpen(!isResultsOpen);
                  setIsBreakOpen(false);
                }}
                onBlur={() => setTimeout(() => setIsResultsOpen(false), 300)}
                className={`px-2.5 h-full flex items-center gap-1 text-[13px] font-medium hover:text-purple-600 focus:outline-none whitespace-nowrap border-b-2 ${
                  activeTab === "Results"
                    ? "text-purple-700 border-purple-600"
                    : "text-gray-500 border-transparent"
                }`}
              >
                Results <FaChevronDown className="text-[8px] mt-0.5" />
              </button>
              {isResultsOpen && (
                <div
                  className="absolute top-[58px] left-0 w-60 bg-white border border-gray-200 rounded shadow-xl py-1 z-[60] max-h-[450px] overflow-y-auto"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  {resultsRounds.map((round) => (
                    <Link
                      key={round}
                      to={`/score-dashboard/results/${round.toLowerCase().replace(/\s+/g, "-")}`}
                      className="block px-4 py-2.5 text-[13px] text-gray-600 hover:bg-gray-50 hover:text-purple-700 transition-colors border-b border-gray-50 last:border-0"
                    >
                      {round}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="relative h-[58px]">
              <button
                type="button"
                onClick={() => {
                  setIsBreakOpen(!isBreakOpen);
                  setIsResultsOpen(false);
                }}
                onBlur={() => setTimeout(() => setIsBreakOpen(false), 300)}
                className={`px-2.5 h-full flex items-center gap-1 text-[13px] font-medium hover:text-purple-600 focus:outline-none whitespace-nowrap border-b-2 ${
                  activeTab === "Break"
                    ? "text-purple-700 border-purple-600"
                    : "text-gray-500 border-transparent"
                }`}
              >
                Break <FaChevronDown className="text-[8px] mt-0.5" />
              </button>
              {isBreakOpen && (
                <div
                  className="absolute top-[58px] left-0 w-44 bg-white border border-gray-200 rounded shadow-xl py-1 z-[60]"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  {["Open", "ESL", "EFL", "Adjudicators"].map((cat) => (
                    <Link
                      key={cat}
                      to={`/score-dashboard/break/${cat.toLowerCase()}`}
                      className="block px-4 py-2.5 text-[13px] text-gray-600 hover:bg-gray-50 hover:text-purple-700"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/score-dashboard/participants"
              className={`px-2.5 h-[58px] flex items-center text-[13px] font-medium whitespace-nowrap border-b-2 ${
                activeTab === "Participants"
                  ? "text-purple-700 border-purple-600"
                  : "text-gray-500 border-transparent hover:text-purple-600"
              }`}
            >
              Participants
            </Link>

            <Link
              to="/score-dashboard/institutions"
              className={`px-2.5 h-[58px] flex items-center text-[13px] font-medium whitespace-nowrap border-b-2 ${
                activeTab === "Institutions"
                  ? "text-purple-700 border-purple-600"
                  : "text-gray-500 border-transparent hover:text-purple-600"
              }`}
            >
              Institutions
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3 px-2 shrink-0">
          <Link
            to="/score-dashboard/masters"
            className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded hover:bg-purple-100 transition-colors"
          >
            Masters
          </Link>
          <Link
            to="/admin"
            className="text-[13px] text-gray-400 hover:text-purple-600 font-medium transition-colors"
          >
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
};

export default TournamentHeader;
