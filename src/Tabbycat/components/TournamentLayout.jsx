import React from "react";
import { Link } from "react-router-dom";

const TournamentLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-white font-sans">
      <nav className="border-b border-gray-100 px-8 py-3 flex items-center justify-between sticky top-0 bg-white z-50">
        <div className="flex items-center gap-8">
          <Link to="/score-dashboard" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-purple-700 rounded-full flex items-center justify-center text-white font-black italic group-hover:bg-purple-800">
              T
            </div>
            <span className="font-bold text-lg tracking-tight">WUDC 2025</span>
          </Link>

          <div className="hidden lg:flex gap-6 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
            <Link to="/score-dashboard/tab/teams" className="hover:text-purple-700">
              Team Tab
            </Link>
            <Link to="/score-dashboard/tab/speakers" className="hover:text-purple-700">
              Speaker Tab
            </Link>
            <Link to="/score-dashboard/motions-tab" className="hover:text-purple-700">
              Motions
            </Link>
            <Link to="/score-dashboard/results/round-1" className="hover:text-purple-700">
              Results
            </Link>
          </div>
        </div>
        <Link to="/admin" className="text-sm font-bold text-gray-400 hover:text-purple-700">
          Admin
        </Link>
      </nav>

      <main>{children}</main>
    </div>
  );
};

export default TournamentLayout;
