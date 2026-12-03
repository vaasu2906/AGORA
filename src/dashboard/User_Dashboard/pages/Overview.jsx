import React, { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Mic2, BookOpen, Calendar, Star } from "lucide-react";
import api from "../../../lib/api";

const Overview = () => {
  const { user } = useOutletContext();
  const navigate = useNavigate();
  const [recentEvents, setRecentEvents] = useState([]);
  const [myBlogs, setMyBlogs] = useState([]);

  useEffect(() => {
    let active = true;
    const loadUpdates = async () => {
      try {
        const [eventsRes, blogsRes] = await Promise.allSettled([
          api.get("/api/events/all"),
          api.get("/api/blogs/my"),
        ]);
        if (!active) return;
        if (eventsRes.status === "fulfilled" && Array.isArray(eventsRes.value.data)) {
          setRecentEvents(eventsRes.value.data.slice(0, 3));
        }
        if (blogsRes.status === "fulfilled" && Array.isArray(blogsRes.value.data)) {
          setMyBlogs(blogsRes.value.data);
        }
      } catch {
        // Silent fallback
      }
    };
    loadUpdates();
    return () => {
      active = false;
    };
  }, []);

  const userName = user?.username?.split(" ")[0] || "Member";

  const publishedCount = myBlogs.filter((b) => b.published).length || user?.stats?.blogsPublished || 0;
  const pendingCount = myBlogs.filter((b) => !b.published).length || user?.stats?.pendingBlogs || 0;

  const stats = [
    {
      label: "Debates Attended",
      value: user?.stats?.debatesAttended ?? 0,
      icon: <Mic2 className="text-[#a82a33]" />,
      color: "bg-red-50",
    },
    {
      label: "Blogs Published",
      value: publishedCount,
      icon: <BookOpen className="text-blue-600" />,
      color: "bg-blue-50",
    },
    {
      label: "Events Registered",
      value: user?.stats?.eventsRegistered ?? 0,
      icon: <Calendar className="text-yellow-600" />,
      color: "bg-yellow-50",
    },
    {
      label: "Society Points",
      value: (user?.stats?.points ?? 0).toLocaleString(),
      icon: <Star className="text-purple-600" />,
      color: "bg-purple-50",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-10 rounded-3xl shadow-sm border border-black/5 relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-4xl font-black italic tracking-tighter text-gray-900 mb-2">
            Welcome back, {userName}
          </h1>
          <p className="text-gray-500 font-medium">
            Member of AGORA Debating Society • {user?.email || "ABESEC Student"}
          </p>
        </div>
        <div className="absolute top-[-20px] right-[-20px] w-64 h-64 bg-[#a82a33]/5 rounded-full blur-3xl" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 hover:shadow-md transition-shadow"
          >
            <div className={`h-12 w-12 rounded-2xl ${stat.color} flex items-center justify-center mb-4`}>
              {stat.icon}
            </div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
              {stat.label}
            </p>
            <h3 className="text-2xl font-black text-gray-900">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-black/5">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-black italic uppercase tracking-tight">
              Recent Society Updates
            </h2>
            <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">
              Live Feed
            </span>
          </div>

          <div className="space-y-4">
            {recentEvents.length > 0 ? (
              recentEvents.map((ev) => (
                <div
                  key={ev._id}
                  onClick={() => navigate(`/dashboard/events/${ev._id}`)}
                  className="p-4 bg-gray-50 rounded-2xl flex items-center justify-between border border-transparent hover:border-gray-200 transition-all cursor-pointer"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-800">{ev.title}</span>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                      {ev.venue || "ABES Engineering College"} • {new Date(ev.date).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-xs text-[#a82a33] font-black uppercase tracking-widest hover:underline">
                    View
                  </span>
                </div>
              ))
            ) : (
              <div className="p-4 bg-gray-50 rounded-2xl flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">No upcoming events scheduled yet.</span>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard/events")}
                  className="text-xs text-[#a82a33] font-black uppercase tracking-widest hover:underline"
                >
                  Explore
                </button>
              </div>
            )}

            <div
              onClick={() => navigate("/dashboard/myblogs")}
              className="p-4 bg-gray-50 rounded-2xl flex items-center justify-between border border-transparent hover:border-gray-200 transition-all cursor-pointer"
            >
              <div className="flex flex-col">
                <span className="text-sm font-bold text-gray-800">Your Blog Submissions</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                  {publishedCount} Live • {pendingCount} Pending Review
                </span>
              </div>
              <span className="text-xs text-blue-600 font-black uppercase tracking-widest">
                Manage
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#a82a33] p-8 rounded-3xl shadow-lg shadow-[#a82a33]/20 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-xl font-black italic uppercase tracking-tight mb-2">
              Ready to Speak?
            </h2>
            <p className="text-white/80 text-sm font-medium leading-relaxed">
              Submit your latest blog or debate stance for review by the AGORA board.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/dashboard/myblogs")}
            className="mt-6 w-full py-4 bg-white text-[#a82a33] rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-gray-100 transition-all active:scale-95 relative z-10 shadow-xl shadow-black/10"
          >
            Create Post
          </button>
          <div className="absolute bottom-[-20px] right-[-20px] opacity-10 rotate-12 pointer-events-none">
            <Mic2 size={120} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
