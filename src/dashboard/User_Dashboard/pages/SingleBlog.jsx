import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const SingleBlog = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`http://localhost:4005/api/blogs/${id}`);
        setBlog(res.data);
      } catch (err) {
        console.error("Error fetching blog:", err);
      }
    };
    fetchBlog();
  }, [id]);

  if (!blog) return <div className="text-white p-20 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 text-white">
      <h1 className="text-5xl font-black italic uppercase mb-6">{blog.title}</h1>
      <div className="border-b border-white/10 mb-8 pb-4 text-gray-500 font-mono text-xs">
        BY {blog.author?.username} | {new Date(blog.createdAt).toLocaleDateString()}
      </div>
      <div className="text-lg leading-relaxed whitespace-pre-line text-gray-300">
        {blog.content}
      </div>
    </div>
  );
};

export default SingleBlog;