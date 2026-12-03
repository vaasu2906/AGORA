import React from 'react';
import { Bell, LayoutDashboard, PlusCircle } from 'lucide-react';

const Topbar = () => {
  return (
    <header className="h-16 flex items-center justify-between px-8 border-b border-gray-800/50 backdrop-blur-md  sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <div className="p-1.5 bg-gray-900 border border-gray-800 rounded-md text-gray-500">
          <LayoutDashboard size={14} />
        </div>
        <span className="text-xs font-semibold uppercase tracking-widest text-gray-500">Student Dashboard</span>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
          <Bell size={20} />
          <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border-2 border-[#0B0E14]"></span>
        </button>
        
        <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-indigo-600/20">
          <PlusCircle size={16} />
          <span>Browse Events</span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;