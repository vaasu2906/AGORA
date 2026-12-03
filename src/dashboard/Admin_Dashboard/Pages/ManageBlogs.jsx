import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldAlert, CheckCircle, Clock, ChevronRight, RefreshCw, AlertTriangle } from "lucide-react";
import api from "../../../lib/api";

const ManageBlogs = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/api/blogs?all=true");
      setBlogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Critical Connection Failure:", err);
      setError("Failed to sync with Atlas. Ensure the server is on port 4005.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredBlogs = blogs.filter((b) => {
    if (filter === "pending") return !b.published;
    if (filter === "live") return b.published;
    return true;
  });

  return (
    <div className="animate-in fade-in duration-700 p-4 md:p-6">
      <header className="mb-8 flex flex-wrap justify-between items-end gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#a82a33] font-black tracking-widest text-[10px] uppercase mb-2">
            <ShieldAlert size={14} /> Admin Command Center
          </div>
          <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter text-white uppercase">
            Manage Blogs.
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
            {["all", "pending", "live"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition ${
                  filter === tab ? "bg-[#a82a33] text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            onClick={fetchAll}
            className="p-3 bg-white/5 rounded-full hover:bg-white/10 text-gray-400 transition-all border border-white/5"
            title="Manual Sync"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 font-medium italic">
          <AlertTriangle size={20} /> {error}
        </div>
      )}

      <div className="grid gap-4">
        {loading ? (
          <div className="flex flex-col items-center py-24 text-gray-500 gap-4">
            <div className="w-10 h-10 border-4 border-[#a82a33] border-t-transparent rounded-full animate-spin" />
            <p className="italic font-bold tracking-widest text-xs uppercase">
              Connecting to Agora Database...
            </p>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="text-center py-24 bg-white/5 rounded-[3rem] border border-dashed border-white/10">
            <p className="text-gray-500 italic text-lg font-medium">
              No blog transmissions found in this view.
            </p>
          </div>
        ) : (
          filteredBlogs.map((blog) => (
            <div
              key={blog._id}
              onClick={() => navigate(`/admin/blogs/${blog._id}`)}
              className="group bg-gray-900/40 backdrop-blur-3xl border border-white/10 p-6 rounded-[2.5rem] flex items-center justify-between hover:border-[#a82a33]/50 transition-all cursor-pointer shadow-2xl gap-4"
            >
              <div className="flex items-center gap-6 min-w-0">
                <div
                  className={`p-5 rounded-3xl shrink-0 ${
                    blog.published
                      ? "bg-green-500/10 text-green-400"
                      : "bg-yellow-500/10 text-yellow-400 shadow-inner"
                  }`}
                >
                  {blog.published ? <CheckCircle size={28} /> : <Clock size={28} />}
                </div>

                <div className="space-y-1 min-w-0">
                  <h3 className="text-2xl font-black text-white group-hover:text-[#a82a33] transition-colors tracking-tight truncate">
                    {blog.title || "Untitled Entry"}
                  </h3>
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em]">
                      BY {blog.author?.username || "Unknown Author"}
                    </p>
                    <span className="w-1 h-1 bg-white/10 rounded-full" />
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em]">
                      {new Date(blog.createdAt).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-5 shrink-0">
                <div
                  className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                    blog.published
                      ? "bg-green-500/10 text-green-400 border-green-500/20"
                      : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                  }`}
                >
                  {blog.published ? "Live" : "Pending Approval"}
                </div>
                <ChevronRight
                  size={20}
                  className="text-gray-600 group-hover:text-[#a82a33] group-hover:translate-x-1 transition-all"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageBlogs;
