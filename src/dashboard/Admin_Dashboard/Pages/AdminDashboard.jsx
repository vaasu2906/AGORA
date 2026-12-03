import React, { useEffect, useState } from "react";
import { FaUsers, FaCalendarAlt, FaPenNib, FaCheckCircle, FaChartLine } from "react-icons/fa";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import DarkBackground from "../../../components/DarkBackground";
import api from "../../../lib/api";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEvents: 0,
    totalBlogs: 0,
    totalPendingBlogs: 0,
    totalMeetings: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRealStats = async () => {
      try {
        const res = await api.get("/api/admin/stats");
        setStats({
          totalUsers: res.data.totalUsers || 0,
          totalEvents: res.data.totalEvents || 0,
          totalBlogs: res.data.totalBlogs || 0,
          totalPendingBlogs: res.data.totalPendingBlogs || 0,
          totalMeetings: res.data.totalMeetings || 0,
        });
      } catch (err) {
        console.error("Dashboard Stats Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRealStats();
  }, []);

  const statCards = [
    { label: "Total Members", value: stats.totalUsers, icon: <FaUsers />, color: "text-blue-400" },
    { label: "Active Events", value: stats.totalEvents, icon: <FaCalendarAlt />, color: "text-purple-400" },
    { label: "Total Blogs", value: stats.totalBlogs, icon: <FaPenNib />, color: "text-orange-400" },
    { label: "Pending Review", value: stats.totalPendingBlogs, icon: <FaCheckCircle />, color: "text-emerald-400" },
  ];

  const chartData = [
    { name: "Members", count: stats.totalUsers },
    { name: "Events", count: stats.totalEvents },
    { name: "Blogs", count: stats.totalBlogs },
    { name: "Pending", count: stats.totalPendingBlogs },
    { name: "Meetings", count: stats.totalMeetings },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="fixed inset-0 z-[-10]">
        <DarkBackground />
      </div>

      <div className="relative z-10 p-4 md:p-8 text-white">
        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter">
            AGORA Admin Suite
          </h1>
          <p className="text-gray-400 font-mono text-xs uppercase tracking-[0.4em] mt-2">
            Live Society Intelligence
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {statCards.map((card, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-xl p-8 rounded-[35px] border border-white/10 hover:border-[#a82a33]/50 transition-all flex items-center group shadow-2xl"
            >
              <div
                className={`p-5 rounded-2xl bg-black/40 ${card.color} mr-6 text-3xl group-hover:scale-110 transition-transform`}
              >
                {card.icon}
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">
                  {card.label}
                </p>
                <p className="text-4xl font-bold tracking-tighter italic">
                  {loading ? "…" : card.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-2xl p-10 rounded-[50px] border border-white/10 shadow-2xl">
          <h2 className="text-2xl font-bold mb-10 italic flex items-center gap-4 uppercase tracking-tight">
            <FaChartLine className="text-blue-500" /> Platform Overview
          </h2>
          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#000",
                    borderRadius: "20px",
                    border: "1px solid #ffffff20",
                    color: "#fff",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#2563eb"
                  fillOpacity={0.2}
                  strokeWidth={4}
                  fill="#2563eb"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
