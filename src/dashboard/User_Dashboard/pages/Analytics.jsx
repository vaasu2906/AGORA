import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import api from "../../../lib/api";

const Analytics = () => {
  const { user } = useOutletContext() || {};
  const [blogs, setBlogs] = useState([]);
  const [eventsCount, setEventsCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [myBlogsRes, eventsRes] = await Promise.allSettled([
          api.get("/api/blogs/my"),
          api.get("/api/events/all"),
        ]);
        if (!active) return;
        if (myBlogsRes.status === "fulfilled" && Array.isArray(myBlogsRes.value.data)) {
          setBlogs(myBlogsRes.value.data);
        }
        if (eventsRes.status === "fulfilled" && Array.isArray(eventsRes.value.data)) {
          setEventsCount(eventsRes.value.data.length);
        }
      } catch {
        // Fallback safely
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const publishedBlogs = blogs.filter((b) => b.published).length;
  const pendingBlogs = blogs.filter((b) => !b.published).length;
  const registeredEvents = user?.stats?.eventsRegistered ?? 0;
  const debatesAttended = user?.stats?.debatesAttended ?? 0;
  const societyPoints = user?.stats?.points ?? publishedBlogs * 50 + registeredEvents * 30;

  const metrics = [
    {
      label: "Society Points",
      value: societyPoints,
      sub: "Earned from blogs & events",
      color: "text-indigo-600",
    },
    {
      label: "Published Blogs",
      value: publishedBlogs,
      sub: `${pendingBlogs} pending review`,
      color: "text-emerald-600",
    },
    {
      label: "Events Joined",
      value: registeredEvents,
      sub: `of ${eventsCount} live events`,
      color: "text-amber-600",
    },
    {
      label: "Briefings Attended",
      value: debatesAttended,
      sub: "Live AGORA rooms",
      color: "text-rose-600",
    },
  ];

  const chartData = [
    { name: "Published", count: publishedBlogs },
    { name: "Pending", count: pendingBlogs },
    { name: "Events", count: registeredEvents },
    { name: "Meetings", count: debatesAttended },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">Performance Analytics</h2>
        <p className="text-slate-400">Track your live AGORA contributions and participation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{m.label}</p>
            <div className="flex justify-between items-end mt-2 gap-2">
              <h3 className={`text-2xl font-black ${m.color}`}>{m.value}</h3>
              <span className="text-[10px] font-bold bg-slate-50 px-2 py-1 rounded-md text-slate-500">
                {m.sub}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 h-80 flex flex-col">
        <p className="text-sm font-bold text-slate-700 mb-4">Activity Breakdown</p>
        <div className="flex-1 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
              <YAxis allowDecimals={false} stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
