import React from "react";

const Analytics = () => {
  const metrics = [
    { label: "Logic Score", value: "88/100", trend: "+5%", color: "text-indigo-600" },
    { label: "Confidence", value: "92/100", trend: "+2%", color: "text-emerald-600" },
    { label: "Vocabulary", value: "74/100", trend: "-1%", color: "text-amber-600" },
    { label: "Rebuttal Speed", value: "1.2s", trend: "+12%", color: "text-rose-600" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Performance Analytics</h2>
        <p className="text-slate-500">Track your growth as a speaker over time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{m.label}</p>
            <div className="flex justify-between items-end mt-2">
              <h3 className={`text-2xl font-black ${m.color}`}>{m.value}</h3>
              <span className="text-[10px] font-bold bg-slate-50 px-2 py-1 rounded-md text-slate-500">{m.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Chart Placeholder */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 h-80 flex flex-col items-center justify-center">
        <div className="w-full flex items-end justify-around h-40 gap-2 px-10">
          {[40, 70, 45, 90, 65, 80, 95].map((h, i) => (
            <div key={i} style={{ height: `${h}%` }} className="w-full bg-indigo-100 rounded-t-lg hover:bg-indigo-500 transition-colors cursor-pointer relative group">
                <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">Week {i+1}</span>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm font-semibold text-slate-400">Weekly Speaker Rating Growth</p>
      </div>
    </div>
  );
};

export default Analytics;