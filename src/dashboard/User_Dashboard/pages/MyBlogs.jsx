import React, { useState, useEffect } from "react";
import axios from "axios";
import { Plus, CheckCircle, Clock, Send, Link as LinkIcon, Image as ImageIcon, List, X, Info } from "lucide-react";
import DarkBackground from "../../../components/DarkBackground";

const MyBlogsEditor = () => {
  const [myBlogs, setMyBlogs] = useState([]);
  const [view, setView] = useState("list"); 
  const [loading, setLoading] = useState(true);
  
  // Editor State
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [link, setLink] = useState("");
  const [fontStyle, setFontStyle] = useState("font-sans");
  const [fontSize, setFontSize] = useState("text-base");
  const [submitting, setSubmitting] = useState(false);

  // Syncing with the correct ID field from your Auth Controller
  const user = JSON.parse(localStorage.getItem("user")) || { id: "", username: "Vasu" };

  const fetchMyData = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:4005/api/blogs");
      
      // Filter blogs where author matches current logged-in user
      const currentUserId = user.id || user._id;
      const filtered = res.data.filter(b => 
        (b.author === currentUserId) || (b.author?._id === currentUserId)
      );
      
      setMyBlogs(filtered);
    } catch (err) { 
      console.error("Fetch Error:", err); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    if (user.id || user._id) fetchMyData(); 
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) return alert("❌ Title and Content required");
    
    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");
      const userId = user.id || user._id;

      await axios.post("http://localhost:4005/api/blogs", 
        {
          title, 
          content, 
          image, 
          link, 
          author: userId, 
          published: false 
        },
        {
          headers: {
            Authorization: `Bearer ${token}` // Critical for backend verification
          }
        }
      );

      alert("✅ Transmission Sent for Admin Approval!");
      setTitle(""); setContent(""); setImage(""); setLink(""); setView("list");
      fetchMyData();
    } catch (err) { 
      console.error("Submission Error:", err.response?.data);
      alert(`❌ Error: ${err.response?.data?.message || "Failed to save."}`); 
    } finally { 
      setSubmitting(false); 
    }
  };

  return (
    <div className="relative min-h-screen text-white font-sans">
      <DarkBackground /> 
      
      <div className="relative z-10 p-4 lg:p-6 max-w-6xl mx-auto">
        {view === "list" ? (
          <div className="animate-in fade-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold border-l-4 border-[#a82a33] pl-3 italic uppercase">My Transmissions</h1>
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
                <h2 className="text-xl font-bold italic">Empty Database</h2>
                <p className="text-gray-500 text-sm">Draft your first transmission to see it here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myBlogs.map(blog => (
                  <div key={blog._id} className="bg-gray-900/60 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex justify-between items-center group hover:border-[#a82a33]/50 transition-all">
                    <div className="truncate pr-4">
                      <h3 className="font-bold text-lg group-hover:text-[#a82a33] transition-colors truncate">{blog.title}</h3>
                      <p className="text-[10px] text-gray-500 font-mono">{new Date(blog.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${blog.published ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'}`}>
                      {blog.published ? "Live" : "Pending"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-140px)] animate-in slide-in-from-bottom-2 duration-300">
            {/* EDITOR SIDE */}
            <div className="flex-[1.2] bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col overflow-hidden">
              <div className="flex justify-between mb-6">
                <button onClick={() => setView("list")} className="text-xs font-bold text-gray-500 hover:text-white flex items-center gap-2">
                  <List size={14} /> EXIT EDITOR
                </button>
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
                  <span className="text-[10px] font-bold uppercase truncate">{image ? "Image Ready" : "Add Image"}</span>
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
                className={`flex-1 w-full bg-transparent outline-none resize-none leading-relaxed ${fontStyle} ${fontSize}`}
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

            {/* PREVIEW SIDE */}
            <div className="flex-1 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 overflow-y-auto">
              <div className="max-w-md mx-auto">
                {image && <img src={image} className="w-full h-40 object-cover rounded-2xl mb-6 shadow-2xl border border-white/10" alt="Preview" />}
                <h1 className="text-3xl font-black mb-4 italic uppercase">{title || "Untitled Transmission"}</h1>
                <div className="flex gap-3 items-center mb-8 border-b border-white/5 pb-6">
                  <div className="h-8 w-8 rounded-lg bg-[#a82a33] text-[10px] flex items-center justify-center font-bold">VS</div>
                  <span className="text-xs font-bold text-gray-500 uppercase">{user.username} • Draft</span>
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