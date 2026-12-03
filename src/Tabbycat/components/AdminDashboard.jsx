import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaPlay,
  FaUsers,
  FaGavel,
  FaPoll,
  FaCog,
  FaArrowLeft,
  FaSync,
  FaCheckCircle,
} from "react-icons/fa";
import api from "../../lib/api";
import { useTabbycatQuery, clearTabbycatClientCache } from "../lib/useTabbycatQuery";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("Overview");
  const { data: overview, loading, refetch } = useTabbycatQuery("/api/tabbycat/overview");
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState("");

  const openData = overview?.tournaments?.open;
  const mastersData = overview?.tournaments?.masters;

  const handleSync = async () => {
    setSyncing(true);
    setSyncNotice("");
    try {
      const res = await api.post("/api/tabbycat/sync");
      clearTabbycatClientCache();
      await refetch();
      setSyncNotice(
        res.data?.message ||
          "All WUDC 2025 Open & Masters tournament data refreshed from wudc2025.calicotab.com."
      );
    } catch (err) {
      setSyncNotice(err.response?.data?.error || "Failed to refresh live Calicotab cache.");
    } finally {
      setSyncing(false);
    }
  };

  const navItems = [
    { name: "Overview", icon: <FaPlay /> },
    { name: "Participants", icon: <FaUsers />, to: "/score-dashboard/participants" },
    { name: "Adjudicators", icon: <FaGavel />, to: "/score-dashboard/break/adjudicators" },
    { name: "Results", icon: <FaPoll />, to: "/score-dashboard/results/round-1" },
    { name: "Settings", icon: <FaCog />, to: "/admin" },
  ];

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <aside className="w-64 bg-[#1e293b] fixed h-full text-slate-300 flex flex-col">
        <div className="p-6 bg-[#0f172a] border-b border-slate-700">
          <h1 className="text-white font-black tracking-widest text-xl italic">AGORA TAB</h1>
        </div>
        <nav className="p-4 space-y-2 flex-1">
          {navItems.map((item) =>
            item.to ? (
              <Link
                key={item.name}
                to={item.to}
                className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 rounded-lg font-bold text-xs uppercase tracking-widest text-slate-300"
              >
                <span className="text-indigo-400">{item.icon}</span> {item.name}
              </Link>
            ) : (
              <button
                key={item.name}
                type="button"
                onClick={() => setActiveTab(item.name)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-bold text-xs uppercase tracking-widest ${
                  activeTab === item.name ? "bg-slate-800 text-white" : "hover:bg-slate-800"
                }`}
              >
                <span className="text-indigo-400">{item.icon}</span> {item.name}
              </button>
            )
          )}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <Link
            to="/score-dashboard"
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white font-bold uppercase tracking-wider"
          >
            <FaArrowLeft /> Back to Scoreboard
          </Link>
        </div>
      </aside>

      <main className="ml-64 flex-1 p-8 sm:p-10">
        <div className="max-w-5xl mx-auto">
          <header className="mb-8 flex flex-wrap justify-between items-end gap-4">
            <div>
              <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">
                Tabbycat Status
              </h2>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">
                Live Bridge • wudc2025.calicotab.com
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSync}
                disabled={syncing || loading}
                className="bg-purple-700 text-white px-5 py-2.5 rounded font-bold text-xs uppercase tracking-widest hover:bg-purple-800 disabled:opacity-60 flex items-center gap-2"
              >
                <FaSync className={syncing ? "animate-spin" : ""} />
                {syncing ? "Syncing..." : "Sync Live Data"}
              </button>
              <Link
                to="/score-dashboard/tab/teams"
                className="bg-indigo-600 text-white px-5 py-2.5 rounded font-bold text-xs uppercase tracking-widest hover:bg-indigo-700"
              >
                Open Team Tab
              </Link>
            </div>
          </header>

          {syncNotice && (
            <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
              <FaCheckCircle className="shrink-0" />
              <span>{syncNotice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-7 border border-slate-200 rounded-xl shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                WUDC 2025 Rounds
              </p>
              <p className="text-3xl font-black text-slate-800">
                {openData ? `${openData.counts.rounds} / ${openData.counts.rounds}` : "—"}
              </p>
              <p className="text-xs text-slate-400 mt-1">9 Prelims + 8 Outrounds Completed</p>
            </div>
            <div className="bg-white p-7 border border-slate-200 rounded-xl shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                Registered Competitors
              </p>
              <p className="text-3xl font-black text-indigo-600">
                {openData ? `${openData.counts.teams} Teams` : "—"}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {openData ? `${openData.counts.speakers} Speakers · ${openData.counts.adjudicators} Adjudicators` : ""}
              </p>
            </div>
            <div className="bg-white p-7 border border-slate-200 rounded-xl shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                Masters Tournament
              </p>
              <p className="text-3xl font-black text-slate-800">
                {mastersData ? `${mastersData.counts.teams} Teams` : "—"}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {mastersData
                  ? `${mastersData.counts.speakers} Speakers · ${mastersData.counts.rounds} Rounds`
                  : ""}
              </p>
            </div>
          </div>

          {overview?.syncedAt && (
            <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Calicotab Cache Telemetry</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Last synchronized: {new Date(overview.syncedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-3">
                <Link
                  to="/score-dashboard/agora-internal"
                  className="text-xs font-bold text-purple-700 hover:underline"
                >
                  Open WUDC Hub
                </Link>
                <Link
                  to="/score-dashboard/masters"
                  className="text-xs font-bold text-indigo-700 hover:underline"
                >
                  Open Masters Hub
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
