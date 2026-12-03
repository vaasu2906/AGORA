import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Trash2, CheckCircle } from "lucide-react";

const BlogReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`http://localhost:4005/api/blogs/${id}`);
        setBlog(res.data);
      } catch (err) { 
        console.error("Fetch Error:", err); 
      }
    };
    fetchBlog();
  }, [id]);

  const handlePublish = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.put(`http://localhost:4005/api/blogs/publish/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("🚀 Blog Published Successfully!");
      navigate("/admin/blogs"); // Ensure this route exists in your App.js
    } catch (err) { 
      // This will show you exactly why it failed (e.g., "Access Denied")
      const msg = err.response?.data?.message || "Error publishing";
      alert(`Failed: ${msg}`); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Permanent Delete? This cannot be undone.")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:4005/api/blogs/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate("/admin/blogs");
    } catch (err) {
      alert("Delete failed. Check Admin permissions.");
    }
  };

  if (!blog) return <div className="text-white p-20 text-center italic font-mono uppercase tracking-widest">Scanning database...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 animate-in slide-in-from-right-10 duration-500">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-[#a82a33] mb-10 font-bold text-xs uppercase tracking-tighter transition-colors">
        <ArrowLeft size={16} /> Abort Review
      </button>

      <article className="space-y-8 text-white">
        <h1 className="text-6xl font-black italic uppercase leading-none tracking-tighter">
          {blog.title}
        </h1>
        
        <div className="flex justify-between items-center py-4 border-y border-white/5">
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
            AUTHOR: <span className="text-white">{blog.author?.username || "Unknown"}</span> | 
            EMAIL: <span className="text-white">{blog.author?.email || "N/A"}</span>
          </p>
          <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${blog.published ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
            {blog.published ? "LIVE" : "PENDING REVIEW"}
          </span>
        </div>

        <div className="text-xl text-gray-300 whitespace-pre-line leading-relaxed font-light">
          {blog.content}
        </div>

        <div className="pt-12 flex gap-4">
          {!blog.published && (
            <button 
              onClick={handlePublish} 
              disabled={loading}
              className="flex-1 bg-green-600 hover:bg-green-500 text-white py-6 rounded-3xl font-black uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <CheckCircle size={20} />
              {loading ? "PROCESSING..." : "CLEAR FOR PUBLISH"}
            </button>
          )}
          
          <button 
            onClick={handleDelete}
            className="bg-red-600/10 hover:bg-red-600 text-red-600 hover:text-white p-6 rounded-3xl transition-all border border-red-600/20"
          >
            <Trash2 size={24} />
          </button>

          <button 
            onClick={() => navigate(-1)} 
            className="flex-1 bg-white/5 hover:bg-white/10 py-6 rounded-3xl font-black border border-white/10 text-white uppercase tracking-widest transition-all"
          >
            CLOSE PREVIEW
          </button>
        </div>
      </article>
    </div>
  );
};

export default BlogReview;