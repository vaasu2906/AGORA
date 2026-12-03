import React from "react";

const AdminTopbar = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-10 sticky top-0 z-40">
      <div className="flex flex-col">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Vasu Singhal</h3>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">System Administrator</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex flex-col text-right hidden md:block">
          <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest leading-none">Access Level</span>
          <span className="text-xs font-bold text-slate-400">Root / Full Control</span>
        </div>
        <div className="w-10 h-10 bg-slate-100 rounded-full border-2 border-white shadow-sm flex items-center justify-center font-black text-slate-400">
          VS
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;