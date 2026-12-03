import React, { useEffect, useState } from "react";
import axios from "axios";
import { Trash2, Edit3, Search, X, Upload, Calendar, MapPin, Loader2, Info } from "lucide-react";

function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingEvent, setEditingEvent] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Retrieve token for authenticated requests
  const token = localStorage.getItem("token");

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    try {
      // Points to the full API path defined in index.js
      const res = await axios.get("http://localhost:4005/api/events/all");
      setEvents(res.data);
    } catch (err) { console.error("Fetch Error:", err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event from AGORA?")) return;
    try {
      await axios.delete(`http://localhost:4005/api/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` } // Added Bearer prefix for Auth
      });
      setEvents(events.filter(e => e._id !== id));
      alert("Event Removed Successfully.");
    } catch (err) { alert("Delete failed. Check permissions."); }
  };

  const handleImageEdit = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800; 
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setEditingEvent({ ...editingEvent, poster: compressedBase64 });
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingEvent?._id) return alert("Error: Event ID missing.");
    
    setIsUpdating(true);
    try {
      // Ensure date is present before sending
      if (!editingEvent.date) throw new Error("A valid date and time is required");

      const res = await axios.put(
        `http://localhost:4005/api/events/${editingEvent._id}`, 
        editingEvent, 
        {
          headers: { 
            // Fixes 403 error by providing correct Bearer token
            Authorization: `Bearer ${token}` 
          }
        }
      );
      
      if (res.data.success) {
        alert("🚀 AGORA Event Updated!");
        setEditingEvent(null);
        fetchEvents();
      }
    } catch (err) {
      console.error("Update Error:", err.response?.data || err.message);
      // Detailed error messages based on status codes
      const errorMsg = err.response?.status === 403 
        ? "Access Denied (403): Session expired. Please log in again." 
        : err.response?.status === 404
        ? "Route not found (404). Check backend URL."
        : (err.response?.data?.error || err.message);
      alert(`Update failed: ${errorMsg}`);
    } finally { setIsUpdating(false); }
  };

  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative z-10 space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter text-white">Manage Events</h1>
          <p className="text-indigo-400 font-mono text-xs uppercase tracking-widest mt-1">Society Control Panel</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input 
            type="text" 
            placeholder="Search events..." 
            className="w-full bg-white/5 border border-white/10 py-3 pl-12 pr-4 rounded-2xl focus:border-indigo-500 text-white outline-none transition-all"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Event Cards List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredEvents.map((event) => (
          <div key={event._id} className="bg-white/[0.03] border border-white/10 p-4 rounded-[30px] flex flex-col md:flex-row items-center gap-6 hover:bg-white/[0.06] transition-all group">
            <img src={event.poster} className="w-full md:w-40 h-24 object-cover rounded-2xl border border-white/10 shadow-xl" alt="" />
            <div className="flex-1 text-center md:text-left min-w-0">
              <h2 className="text-xl font-bold uppercase truncate text-white">{event.title}</h2>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-2 text-gray-500 font-mono text-[10px] uppercase">
                <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(event.date).toLocaleDateString()}</span>
                <span className="flex items-center gap-1"><MapPin size={12}/> {event.venue}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditingEvent(event)} className="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl hover:bg-indigo-500 hover:text-white transition-all"><Edit3 size={20}/></button>
              <button onClick={() => handleDelete(event._id)} className="p-4 bg-red-500/10 text-red-400 rounded-2xl hover:bg-red-600 hover:text-white transition-all"><Trash2 size={20}/></button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingEvent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-end p-4 md:p-8 bg-black/90 backdrop-blur-md">
          <div className="bg-[#0a0a0a] border border-white/10 w-full max-w-5xl rounded-[40px] p-6 md:p-10 relative max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl mr-4">
            <button onClick={() => setEditingEvent(null)} className="absolute top-6 right-6 p-2 text-gray-400 hover:text-white transition-colors z-[110]">
              <X size={32}/>
            </button>
            <div className="mb-10">
              <h2 className="text-3xl font-black italic uppercase text-white tracking-tighter">Edit Event</h2>
              <p className="text-indigo-400 font-mono text-[10px] uppercase tracking-[0.3em] mt-1">Agora Society Management</p>
            </div>
            <form onSubmit={handleUpdate} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-6">
                <label className="block w-full aspect-[4/5] border-2 border-dashed border-white/10 rounded-[30px] cursor-pointer overflow-hidden relative group bg-white/5 transition-all hover:border-indigo-500/50">
                  <img src={editingEvent.poster} className="w-full h-full object-cover" alt="preview" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all">
                    <Upload className="text-white mb-2" size={32} />
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">Change Poster</span>
                  </div>
                  <input type="file" className="hidden" onChange={handleImageEdit} />
                </label>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4">Event Title</label>
                  <input type="text" value={editingEvent.title} className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold focus:border-indigo-500 outline-none" onChange={(e) => setEditingEvent({...editingEvent, title: e.target.value})} required />
                </div>
              </div>
              <div className="lg:col-span-7 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4">Price (Multi-line)</label>
                    <textarea value={editingEvent.price} className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl resize-none whitespace-pre-wrap text-white focus:border-indigo-500 outline-none h-24" onChange={(e) => setEditingEvent({...editingEvent, price: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4">Date & Time</label>
                    <input 
                      type="datetime-local" 
                      className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-gray-400 focus:border-indigo-500 outline-none" 
                      // Formats the ISO string to browser-readable format: YYYY-MM-DDTHH:mm
                      value={editingEvent.date ? new Date(editingEvent.date).toLocaleString('sv-SE').replace(' ', 'T').slice(0, 16) : ""} 
                      onChange={(e) => setEditingEvent({...editingEvent, date: e.target.value})} 
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4">Venue</label>
                  <input type="text" value={editingEvent.venue} className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white focus:border-indigo-500 outline-none" onChange={(e) => setEditingEvent({...editingEvent, venue: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4">Description</label>
                  <textarea rows="6" value={editingEvent.description} className="w-full bg-white/5 border border-white/10 p-5 rounded-3xl resize-none whitespace-pre-wrap text-white focus:border-indigo-500 outline-none" onChange={(e) => setEditingEvent({...editingEvent, description: e.target.value})} required />
                </div>
                <button type="submit" disabled={isUpdating} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl shadow-indigo-600/20">
                  {isUpdating ? <><Loader2 className="animate-spin" /> UPDATING...</> : "SAVE CHANGES"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageEvents;