import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import api from "../../../lib/api";

const SingleBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await api.get(`/api/blogs/${id}`);
        setBlog(res.data);
      } catch (err) {
        console.error("Error fetching blog:", err);
        setError("Blog not found or unable to load.");
      }
    };
    fetchBlog();
  }, [id]);

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-10 text-center text-white space-y-4">
        <p className="text-red-400 font-bold">{error}</p>
        <button
          onClick={() => navigate("/dashboard/blogs")}
          className="px-5 py-2.5 bg-white/10 rounded-xl text-sm font-bold hover:bg-white/20"
        >
          Back to Blogs
        </button>
      </div>
    );
  }

  if (!blog) return <div className="text-white p-20 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 text-white">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-400 hover:text-white text-xs font-bold uppercase tracking-widest mb-8"
      >
        <ArrowLeft size={16} /> Back
      </button>

      {blog.image && (
        <img
          src={blog.image}
          alt={blog.title}
          className="w-full max-h-96 object-cover rounded-3xl mb-8 border border-white/10"
        />
      )}

      <h1 className="text-4xl md:text-5xl font-black italic uppercase mb-6">{blog.title}</h1>
      <div className="border-b border-white/10 mb-8 pb-4 text-gray-400 font-mono text-xs flex flex-wrap justify-between items-center gap-4">
        <span>
          BY {blog.author?.username || "Member"} | {new Date(blog.createdAt).toLocaleDateString()}
        </span>
        {blog.link && (
          <a
            href={blog.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-400 hover:underline flex items-center gap-1"
          >
            Reference Link <ExternalLink size={12} />
          </a>
        )}
      </div>

      <div className="text-lg leading-relaxed whitespace-pre-line text-gray-300">
        {blog.content}
      </div>
    </div>
  );
};

export default SingleBlog;
