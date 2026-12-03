import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2, CheckCircle, ExternalLink } from "lucide-react";
import api from "../../../lib/api";

const BlogReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await api.get(`/api/blogs/${id}`);
        setBlog(res.data);
      } catch (err) {
        console.error("Fetch Error:", err);
        setError("Blog not found or unable to load.");
      }
    };
    fetchBlog();
  }, [id]);

  const handlePublish = async () => {
    setLoading(true);
    try {
      await api.put(`/api/blogs/publish/${id}`, {});
      alert("Blog Published Successfully!");
      navigate("/admin/blogs");
    } catch (err) {
      const msg = err.response?.data?.message || "Error publishing";
      alert(`Failed: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Permanent Delete? This cannot be undone.")) return;
    try {
      await api.delete(`/api/blogs/${id}`);
      navigate("/admin/blogs");
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed. Check Admin permissions.");
    }
  };

  if (error) {
    return (
      <div className="p-20 text-center text-white space-y-4">
        <p className="text-red-400 font-bold">{error}</p>
        <button
          onClick={() => navigate("/admin/blogs")}
          className="px-6 py-3 bg-white/10 rounded-xl text-xs font-bold uppercase"
        >
          Back to Blogs
        </button>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="text-white p-20 text-center italic font-mono uppercase tracking-widest">
        Scanning database...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 animate-in slide-in-from-right-10 duration-500">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-400 hover:text-[#a82a33] mb-10 font-bold text-xs uppercase tracking-tighter transition-colors"
      >
        <ArrowLeft size={16} /> Abort Review
      </button>

      <article className="space-y-8 text-white">
        {blog.image && (
          <img
            src={blog.image}
            alt={blog.title}
            className="w-full max-h-96 object-cover rounded-3xl border border-white/10"
          />
        )}

        <h1 className="text-4xl md:text-6xl font-black italic uppercase leading-none tracking-tighter">
          {blog.title}
        </h1>

        <div className="flex flex-wrap justify-between items-center gap-4 py-4 border-y border-white/5">
          <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">
            AUTHOR: <span className="text-white">{blog.author?.username || "Unknown"}</span> | EMAIL:{" "}
            <span className="text-white">{blog.author?.email || "N/A"}</span>
          </p>
          <div className="flex items-center gap-3">
            {blog.link && (
              <a
                href={blog.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-indigo-400 hover:underline flex items-center gap-1"
              >
                External Link <ExternalLink size={12} />
              </a>
            )}
            <span
              className={`text-[10px] font-bold px-3 py-1 rounded-full ${
                blog.published ? "bg-green-500/20 text-green-500" : "bg-yellow-500/20 text-yellow-500"
              }`}
            >
              {blog.published ? "LIVE" : "PENDING REVIEW"}
            </span>
          </div>
        </div>

        <div className="text-xl text-gray-300 whitespace-pre-line leading-relaxed font-light">
          {blog.content}
        </div>

        <div className="pt-12 flex flex-wrap gap-4">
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
            title="Delete blog"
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
