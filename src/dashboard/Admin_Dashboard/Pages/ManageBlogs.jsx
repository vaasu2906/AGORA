import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ShieldAlert, CheckCircle, Clock, ChevronRight, RefreshCw, AlertTriangle } from "lucide-react";

const ManageBlogs = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = async () => {
    try {
      setLoading(true);
      setError(null);
      
      /** * CRITICAL FIX: Added ?all=true 
       * This tells your backend router.get("/") to bypass the 'published: true' filter
       * so you can actually see pending transmissions.
       */
      const res = await axios.get("http://localhost:4005/api/blogs?all=true");      
      console.log("Transmission Received from Atlas:", res.data);
      
      if (Array.isArray(res.data)) {
        setBlogs(res.data);
      } else {
        setBlogs([]);
      }
    } catch (err) { 
      console.error("Critical Connection Failure:", err);
      setError("Failed to sync with Atlas. Ensure the server is on port 4005 and your token is valid.");
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return (
    <div className="animate-in fade-in duration-700 p-6">
      {/* HEADER SECTION */}
      <header className="mb-10 flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 text-[#a82a33] font-black tracking-widest text-[10px] uppercase mb-2">
            <ShieldAlert size={14} /> Admin Command Center
          </div>
          <h1 className="text-5xl font-black italic tracking-tighter text-white uppercase">Manage Blogs.</h1>
        </div>
        
        <button 
          onClick={fetchAll} 
          className="p-3 bg-white/5 rounded-full hover:bg-white/10 text-gray-400 transition-all border border-white/5"
          title="Manual Sync"
        >
          <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
        </button>
      </header>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 font-medium italic">
          <AlertTriangle size={20} /> {error}
        </div>
      )}

      {/* BLOGS GRID */}
      <div className="grid gap-4">
        {loading ? (
          <div className="flex flex-col items-center py-24 text-gray-500 gap-4">
             <div className="w-10 h-10 border-4 border-[#a82a33] border-t-transparent rounded-full animate-spin"></div>
             <p className="italic font-bold tracking-widest text-xs uppercase">Connecting to Agora Database...</p>
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-24 bg-white/5 rounded-[3rem] border border-dashed border-white/10">
            <p className="text-gray-500 italic text-lg font-medium">No blog transmissions found in Atlas.</p>
            <p className="text-gray-600 text-xs mt-2 uppercase tracking-widest">Submit a blog from the User Dashboard to see it here.</p>
          </div>
        ) : (
          blogs.map((blog) => (
            <div 
              key={blog._id}
              // Navigates to the review page using the blog's ID
              onClick={() => navigate(`/admin/blogs/${blog._id}`)}
              className="group bg-gray-900/40 backdrop-blur-3xl border border-white/10 p-6 rounded-[2.5rem] flex items-center justify-between hover:border-[#a82a33]/50 transition-all cursor-pointer shadow-2xl"
            >
              <div className="flex items-center gap-6">
                <div className={`p-5 rounded-3xl ${blog.published ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400 shadow-inner'}`}>
                  {blog.published ? <CheckCircle size={28} /> : <Clock size={28} />}
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-2xl font-black text-white group-hover:text-[#a82a33] transition-colors tracking-tight">
                    {blog.title || "Untitled Entry"}
                  </h3>
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em]">
                      BY {blog.author?.username || "Unknown Author"} 
                    </p>
                    <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em]">
                      {new Date(blog.createdAt).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-5">
                <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                  blog.published 
                    ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                    : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                }`}>
                  {blog.published ? "Live" : "Pending Approval"}
                </div>
                <ChevronRight size={20} className="text-gray-600 group-hover:text-[#a82a33] group-hover:translate-x-1 transition-all" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageBlogs;