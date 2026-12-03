import React, { useState } from "react";
import { useMeetings } from "../../../hooks/useMeetings";
import { Video, Plus, Trash2, Clock, Calendar, Loader2, XCircle, ShieldCheck } from "lucide-react";

const AdminMeetings = () => {
  const token = localStorage.getItem("token");
  const { meetings, createMeeting, deleteMeeting, loading } = useMeetings(token);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newMeeting, setNewMeeting] = useState({ title: "", date: "" });
  const [activeRoom, setActiveRoom] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await createMeeting(newMeeting);
      if (res.success) {
        alert("🚀 AGORA Meeting Scheduled!");
        setShowForm(false);
        setNewMeeting({ title: "", date: "" });
      } else {
        alert(`Failed: ${res.error}`);
      }
    } catch (err) {
      alert("Backend Connection Error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // UPDATED OVERLAY LOGIC
  if (activeRoom) {
    return (
      /* FIX: left-72 ensures the meeting starts AFTER the sidebar.
         z-[100] keeps it above the dashboard but allows the sidebar to stay visible if needed.
      */
      <div className="fixed top-0 right-0 bottom-0 left-72 z-[100] bg-black flex flex-col animate-in fade-in duration-300">
        {/* MEETING HEADER */}
        <div className="p-4 bg-indigo-600 flex justify-between items-center shadow-2xl relative z-10">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-2 rounded-xl">
              <ShieldCheck className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-white font-black uppercase italic tracking-tighter text-lg leading-none">Admin Host Mode</h2>
              <p className="text-[10px] text-indigo-100 font-bold uppercase tracking-[0.2em] mt-1">{activeRoom.title}</p>
            </div>
          </div>
          <button 
            onClick={() => setActiveRoom(null)} 
            className="group text-white flex items-center gap-2 font-black uppercase text-[10px] tracking-widest bg-black/20 px-6 py-3 rounded-2xl hover:bg-red-600 transition-all active:scale-95"
          >
            END SESSION <XCircle size={16} className="group-hover:rotate-90 transition-transform" />
          </button>
        </div>
        
        {/* LIVE IFRAME */}
        <div className="flex-1 w-full bg-gray-950">
          <iframe
            src={`https://meet.jit.si/AGORA_ROOM_${activeRoom._id}#config.prejoinPageEnabled=false&config.enableLobby=true&config.startWithAudioMuted=true`} 
            allow="camera; microphone; display-capture; fullscreen"
            className="w-full h-full border-none"
            title="Agora Meeting Frame"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter text-white">Live Controls</h1>
          <p className="text-indigo-400 font-mono text-[10px] uppercase tracking-widest mt-1">Agora Society Management</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
        >
          {showForm ? "Cancel" : "Schedule Debate"}
        </button>
      </div>

      {/* CREATE FORM */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 p-8 rounded-[40px] grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-4 duration-300">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4">Debate Topic</label>
            <input 
              placeholder="Enter Topic..." 
              className="w-full bg-black/20 border border-white/10 p-5 rounded-2xl text-white outline-none focus:border-indigo-500 transition-all"
              value={newMeeting.title}
              onChange={(e) => setNewMeeting({...newMeeting, title: e.target.value})}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4">Date & Time</label>
            <input 
              type="datetime-local" 
              className="w-full bg-black/20 border border-white/10 p-5 rounded-2xl text-gray-400 outline-none focus:border-indigo-500 transition-all"
              value={newMeeting.date}
              onChange={(e) => setNewMeeting({...newMeeting, date: e.target.value})}
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="md:col-span-2 bg-white text-black py-5 rounded-2xl font-black uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-2 hover:bg-gray-200 transition-all active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? <><Loader2 className="animate-spin" /> SAVING...</> : "Create Internal Room"}
          </button>
        </form>
      )}

      {/* MEETINGS LIST */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="text-gray-500 font-mono text-xs uppercase tracking-widest p-10 text-center">Syncing with Server...</div>
        ) : meetings.length === 0 ? (
          <div className="text-gray-600 font-mono text-[10px] uppercase tracking-[0.2em] p-16 text-center border-2 border-dashed border-white/5 rounded-[40px]">
            No debates scheduled yet.
          </div>
        ) : (
          meetings.map((m) => (
            <div key={m._id} className="bg-white/[0.03] border border-white/10 p-6 rounded-[30px] flex items-center justify-between group hover:bg-white/[0.06] transition-all">
              <div className="flex items-center gap-6">
                <div className="h-14 w-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400">
                  <Video size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight leading-none">{m.title}</h3>
                  <div className="flex gap-4 mt-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(m.date).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><Clock size={12}/> {new Date(m.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveRoom(m)}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20"
                >
                  Start Session
                </button>
                
                <button 
                  onClick={() => { if(window.confirm("Delete this room?")) deleteMeeting(m._id); }} 
                  className="p-4 bg-red-500/10 text-red-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminMeetings;