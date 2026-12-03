import React, { useState } from "react";
import { useMeetings } from "../../../hooks/useMeetings";
import { Video, XCircle, Clock, Calendar } from "lucide-react";

const UserMeetings = () => {
  const { meetings, loading } = useMeetings();
  const [activeRoom, setActiveRoom] = useState(null);

  if (activeRoom) {
    return (
      <div className="fixed inset-0 z-[200] bg-black flex flex-col">
        <div className="p-4 bg-[#a82a33] flex justify-between items-center shadow-xl">
          <div className="flex items-center gap-4">
            <h2 className="text-white font-black uppercase italic tracking-tighter text-xl">AGORA LIVE ROOM</h2>
            <span className="text-[10px] bg-white/20 px-3 py-1 rounded-full text-white font-bold uppercase tracking-widest">{activeRoom.title}</span>
          </div>
          <button onClick={() => setActiveRoom(null)} className="text-white flex items-center gap-2 font-black uppercase text-xs tracking-widest bg-black/20 px-5 py-2 rounded-xl hover:bg-black/40 transition-all">
            EXIT MEETING <XCircle size={18} />
          </button>
        </div>
        
        {/* Jitsi Integrated Iframe */}
        <iframe
          src={`https://meet.jit.si/AGORA_ROOM_${activeRoom._id}`} 
          allow="camera; microphone; display-capture; fullscreen"
          className="w-full flex-1 border-none"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-gray-900">Available Sessions</h1>
        <p className="text-gray-500 font-medium">Join the debate directly from your browser.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {meetings.map((m) => (
          <div key={m._id} className="bg-white p-8 rounded-[40px] shadow-sm border border-black/5 flex flex-col justify-between hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-6">
              <div className="h-12 w-12 bg-red-50 rounded-2xl flex items-center justify-center text-[#a82a33]"><Video size={24} /></div>
              <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full flex items-center gap-1">
                <Clock size={10} /> {new Date(m.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            
            <div className="mb-8">
              <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-2">{m.title}</h3>
              <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2"><Calendar size={12} /> {new Date(m.date).toDateString()}</p>
            </div>

            <button 
              onClick={() => setActiveRoom(m)}
              className="w-full bg-[#a82a33] text-white py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 hover:bg-[#8b2229] transition-all shadow-lg shadow-red-500/20"
            >
              Enter Meeting Room
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserMeetings;