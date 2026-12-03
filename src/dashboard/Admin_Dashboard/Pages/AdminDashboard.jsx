import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaUsers, FaCalendarAlt, FaPenNib, FaCheckCircle, FaChartLine } from "react-icons/fa";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import DarkBackground from "../../../components/DarkBackground"; 

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEvents: 0,
    totalBlogs: 0,
    totalPendingBlogs: 0, // Now tracking from admin.js
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRealStats = async () => {
      try {
        const token = localStorage.getItem("token");
        // FETCHING FROM THE NEW ADMIN ROUTE
        const res = await axios.get("http://localhost:4005/api/admin/stats", {
          headers: { Authorization: `Bearer ${token}` }
        });

        // The keys below must match your res.json in routes/admin.js
        setStats({
          totalUsers: res.data.totalUsers,
          totalEvents: res.data.totalEvents,
          totalBlogs: res.data.totalBlogs,
          totalPendingBlogs: res.data.totalPendingBlogs,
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

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="fixed inset-0 z-[-10]">
        <DarkBackground />
      </div>

      <div className="relative z-10 p-8 text-white">
        <header className="mb-12">
          <h1 className="text-5xl font-black italic uppercase tracking-tighter">AGORA Admin Suite</h1>
          <p className="text-gray-500 font-mono text-xs uppercase tracking-[0.4em] mt-2">Live Society Intelligence</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {statCards.map((card, index) => (
            <div key={index} className="bg-white/5 backdrop-blur-xl p-8 rounded-[35px] border border-white/10 hover:border-[#a82a33]/50 transition-all flex items-center group shadow-2xl">
              <div className={`p-5 rounded-2xl bg-black/40 ${card.color} mr-6 text-3xl group-hover:scale-110 transition-transform`}>
                {card.icon}
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{card.label}</p>
                <p className="text-4xl font-bold tracking-tighter italic">{card.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-2xl p-10 rounded-[50px] border border-white/10 shadow-2xl">
          <h2 className="text-2xl font-bold mb-10 italic flex items-center gap-4 uppercase tracking-tight">
            <FaChartLine className="text-blue-500" /> Platform Engagement
          </h2>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[{day: 'Mon', val: 40}, {day: 'Tue', val: 70}, {day: 'Wed', val: 50}, {day: 'Thu', val: 90}]}>
                <Tooltip contentStyle={{backgroundColor: '#000', borderRadius: '20px', border: '1px solid #ffffff20', color: '#fff'}} />
                <Area type="monotone" dataKey="val" stroke="#2563eb" fillOpacity={0.15} strokeWidth={4} fill="#2563eb" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;