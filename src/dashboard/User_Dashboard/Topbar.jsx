import React from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, PlusCircle } from "lucide-react";

const Topbar = () => {
  const navigate = useNavigate();

  return (
    <header className="h-16 flex items-center justify-between px-8 border-b border-gray-800/50 backdrop-blur-md sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <div className="p-1.5 bg-gray-900 border border-gray-800 rounded-md text-gray-500">
          <LayoutDashboard size={14} />
        </div>
        <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">
          Student Dashboard
        </span>
      </div>

      <button
        onClick={() => navigate("/dashboard/events")}
        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-indigo-600/20"
      >
        <PlusCircle size={16} />
        <span>Browse Events</span>
      </button>
    </header>
  );
};

export default Topbar;
