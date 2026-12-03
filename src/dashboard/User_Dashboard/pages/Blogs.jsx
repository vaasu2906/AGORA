import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../lib/api";

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await api.get("/api/blogs");
        setBlogs(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching blogs:", err);
        setError("Failed to load community blogs.");
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  if (loading) {
    return (
      <div className="text-center p-10 text-gray-400 italic font-mono uppercase tracking-widest">
        Loading Community Blogs...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 animate-in fade-in duration-700">
      <h1 className="text-4xl font-black mb-12 italic uppercase tracking-tighter text-white border-l-4 border-[#a82a33] pl-4">
        Agora Community Blogs
      </h1>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {blogs.length === 0 ? (
        <div className="bg-white/5 border border-dashed border-white/10 rounded-3xl p-16 text-center text-gray-400">
          No published blogs yet. Submit yours from My Blogs!
        </div>
      ) : (
        <div className="grid gap-12">
          {blogs.map((blog) => (
            <article
              key={blog._id}
              className="bg-white/5 p-8 rounded-3xl border border-white/10 hover:border-[#a82a33]/50 transition-all group relative"
            >
              <div className="relative z-10">
                {blog.image && (
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="w-full h-56 object-cover rounded-2xl mb-6 border border-white/10"
                  />
                )}
                <Link to={`/dashboard/blogs/${blog._id}`}>
                  <h2 className="text-3xl font-bold text-white group-hover:text-[#a82a33] transition-colors mb-4 uppercase italic cursor-pointer tracking-tighter">
                    {blog.title}
                  </h2>
                </Link>

                <p className="text-gray-400 line-clamp-3 mb-8 leading-relaxed font-light text-lg">
                  {blog.content}
                </p>

                <div className="flex justify-between items-end border-t border-white/5 pt-6">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-gray-500">
                    <span>
                      BY <span className="text-white">{blog.author?.username || "ANONYMOUS"}</span>
                    </span>
                    <span className="block mt-1">
                      {new Date(blog.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <Link
                    to={`/dashboard/blogs/${blog._id}`}
                    className="text-[10px] font-black uppercase tracking-widest text-white bg-white/5 px-6 py-3 rounded-full border border-white/10 hover:bg-[#a82a33] hover:border-[#a82a33] transition-all"
                  >
                    Read Full Story
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Blogs;
