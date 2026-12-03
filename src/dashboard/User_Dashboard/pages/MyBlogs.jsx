import React, { useState, useEffect, useCallback } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { Plus, Link as LinkIcon, Image as ImageIcon, List, Info, Trash2 } from "lucide-react";
import DarkBackground from "../../../components/DarkBackground";
import api from "../../../lib/api";
import { compressImageFile } from "../../../lib/imageUtils";

const MyBlogsEditor = () => {
  const { user } = useOutletContext();
  const [myBlogs, setMyBlogs] = useState([]);
  const [view, setView] = useState("list");
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [link, setLink] = useState("");
  const [fontStyle, setFontStyle] = useState("font-sans");
  const [fontSize, setFontSize] = useState("text-base");
  const [submitting, setSubmitting] = useState(false);

  const fetchMyData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/blogs/my");
      setMyBlogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyData();
  }, [fetchMyData]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 900, 0.75);
      setImage(compressed);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return alert("Title and Content required");

    try {
      setSubmitting(true);
      await api.post("/api/blogs", {
        title: title.trim(),
        content: content.trim(),
        image,
        link: link.trim(),
      });

      alert("Transmission sent for Admin Approval!");
      setTitle("");
      setContent("");
      setImage("");
      setLink("");
      setView("list");
      fetchMyData();
    } catch (err) {
      console.error("Submission Error:", err.response?.data);
      alert(`Error: ${err.response?.data?.message || "Failed to save."}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOwn = async (id) => {
    if (!window.confirm("Delete this blog submission?")) return;
    try {
      await api.delete(`/api/blogs/my/${id}`);
      setMyBlogs((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete blog.");
    }
  };

  const initials = (user?.username || "Member")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative min-h-screen text-white font-sans">
      <DarkBackground />

      <div className="relative z-10 p-4 lg:p-6 max-w-6xl mx-auto">
        {view === "list" ? (
          <div className="animate-in fade-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold border-l-4 border-[#a82a33] pl-3 italic uppercase">
                My Transmissions
              </h1>
              <button
                onClick={() => setView("editor")}
                className="bg-[#a82a33] px-6 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-[#8b2229] transition-all shadow-lg"
              >
                <Plus size={18} /> NEW ENTRY
              </button>
            </div>

            {loading ? (
              <div className="p-20 text-center text-gray-500 italic">Syncing with Atlas...</div>
            ) : myBlogs.length === 0 ? (
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-16 text-center flex flex-col items-center gap-4">
                <Info size={40} className="text-[#a82a33]" />
                <h2 className="text-xl font-bold italic">No Submissions Yet</h2>
                <p className="text-gray-400 text-sm">Draft your first transmission to see it here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myBlogs.map((blog) => (
                  <div
                    key={blog._id}
                    className="bg-gray-900/60 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex justify-between items-center group hover:border-[#a82a33]/50 transition-all gap-4"
                  >
                    <Link to={`/dashboard/blogs/${blog._id}`} className="truncate flex-1">
                      <h3 className="font-bold text-lg group-hover:text-[#a82a33] transition-colors truncate">
                        {blog.title}
                      </h3>
                      <p className="text-[10px] text-gray-500 font-mono">
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </p>
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                          blog.published
                            ? "bg-green-500/10 text-green-400 border border-green-500/20"
                            : "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"
                        }`}
                      >
                        {blog.published ? "Live" : "Pending"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteOwn(blog._id)}
                        className="p-2 text-gray-500 hover:text-red-500 rounded-lg hover:bg-red-500/10 transition"
                        title="Delete submission"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-4 min-h-[calc(100vh-140px)] animate-in slide-in-from-bottom-2 duration-300">
            <div className="flex-[1.2] bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col overflow-hidden">
              <div className="flex justify-between items-center mb-6 gap-2 flex-wrap">
                <button
                  onClick={() => setView("list")}
                  className="text-xs font-bold text-gray-400 hover:text-white flex items-center gap-2"
                >
                  <List size={14} /> EXIT EDITOR
                </button>
                <div className="flex gap-2">
                  <select
                    value={fontStyle}
                    onChange={(e) => setFontStyle(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-300 outline-none"
                  >
                    <option value="font-sans" className="bg-slate-900">Sans</option>
                    <option value="font-serif" className="bg-slate-900">Serif</option>
                    <option value="font-mono" className="bg-slate-900">Mono</option>
                  </select>
                  <select
                    value={fontSize}
                    onChange={(e) => setFontSize(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-300 outline-none"
                  >
                    <option value="text-sm" className="bg-slate-900">Small</option>
                    <option value="text-base" className="bg-slate-900">Normal</option>
                    <option value="text-lg" className="bg-slate-900">Large</option>
                  </select>
                </div>
              </div>

              <input
                type="text"
                placeholder="Transmission Title..."
                className="w-full bg-transparent border-b border-white/10 py-3 text-2xl font-black italic outline-none mb-6 focus:border-[#a82a33] transition-colors"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <div className="grid grid-cols-2 gap-3 mb-6">
                <label className="flex items-center gap-3 bg-white/5 p-3 rounded-xl cursor-pointer border border-white/10 hover:border-[#a82a33]">
                  <ImageIcon size={18} className="text-[#a82a33]" />
                  <span className="text-[10px] font-bold uppercase truncate">
                    {image ? "Image Ready" : "Add Image"}
                  </span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
                <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10 focus-within:border-[#a82a33]">
                  <LinkIcon size={18} className="text-[#a82a33]" />
                  <input
                    type="text"
                    placeholder="External Link"
                    className="bg-transparent text-[10px] font-bold outline-none w-full"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                  />
                </div>
              </div>

              <textarea
                placeholder="Start typing your transmission content..."
                className={`flex-1 min-h-[220px] w-full bg-transparent outline-none resize-none leading-relaxed ${fontStyle} ${fontSize}`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="mt-6 w-full py-4 bg-[#a82a33] rounded-2xl font-black text-lg hover:bg-[#8b2229] transition-all disabled:opacity-50"
              >
                {submitting ? "TRANSMITTING..." : "SUBMIT FOR REVIEW"}
              </button>
            </div>

            <div className="flex-1 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 overflow-y-auto">
              <div className="max-w-md mx-auto">
                {image && (
                  <img
                    src={image}
                    className="w-full h-40 object-cover rounded-2xl mb-6 shadow-2xl border border-white/10"
                    alt="Preview"
                  />
                )}
                <h1 className="text-3xl font-black mb-4 italic uppercase">
                  {title || "Untitled Transmission"}
                </h1>
                <div className="flex gap-3 items-center mb-8 border-b border-white/5 pb-6">
                  <div className="h-8 w-8 rounded-lg bg-[#a82a33] text-[10px] flex items-center justify-center font-bold">
                    {initials}
                  </div>
                  <span className="text-xs font-bold text-gray-500 uppercase">
                    {user?.username || "Member"} • Draft
                  </span>
                </div>
                <div className={`whitespace-pre-line text-gray-300 leading-relaxed ${fontStyle} ${fontSize}`}>
                  {content || "Preview text will appear here..."}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBlogsEditor;
