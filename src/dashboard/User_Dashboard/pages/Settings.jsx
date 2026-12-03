import React from "react";

const Settings = () => {
  return (
    <div className="max-w-2xl bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
      <h2 className="text-xl font-bold text-slate-800 mb-6">Profile Settings</h2>
      <div className="space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-50">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">V</div>
          <button className="text-sm font-bold text-indigo-600 hover:underline">Change Avatar</button>
        </div>
        <div className="grid gap-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
            <input type="text" defaultValue="Vasu Singhal" className="w-full mt-2 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
            <input type="email" defaultValue="vasusinghal@example.com" className="w-full mt-2 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500" />
          </div>
        </div>
        <button className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl">Save Changes</button>
      </div>
    </div>
  );
};

export default Settings;