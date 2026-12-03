import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Clock } from "lucide-react";
import api from "../../../lib/api";

const UserMeetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [waitingId, setWaitingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchMeetings = useCallback(async () => {
    try {
      const res = await api.get("/api/meetings/all");
      setMeetings(Array.isArray(res.data) ? res.data : []);
    } catch {
      console.error("Failed to sync briefings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMeetings();
    }, 0);
    const refreshInterval = setInterval(fetchMeetings, 10000);
    return () => {
      clearTimeout(timer);
      clearInterval(refreshInterval);
    };
  }, [fetchMeetings]);

  useEffect(() => {
    let checkAdmission;
    if (waitingId) {
      checkAdmission = setInterval(async () => {
        try {
          const res = await api.get(`/api/meetings/join/${waitingId}`);
          clearInterval(checkAdmission);
          navigate(`/active-meeting/${res.data.channelName}`, { state: res.data });
        } catch (err) {
          if (err.response?.status === 400) {
            setWaitingId(null);
            alert("This briefing has ended.");
          } else if (err.response?.status === 403 && err.response?.data?.rejected) {
            setWaitingId(null);
            alert("Your admission request was declined by the host.");
          }
        }
      }, 3000);
    }
    return () => clearInterval(checkAdmission);
  }, [waitingId, navigate]);

  const handleJoin = async (id) => {
    try {
      const res = await api.post(`/api/meetings/join-lobby/${id}`, {});
      if (res.data?.message === "Already admitted") {
        const joinRes = await api.get(`/api/meetings/join/${id}`);
        navigate(`/active-meeting/${joinRes.data.channelName}`, { state: joinRes.data });
        return;
      }
      setWaitingId(id);
    } catch (err) {
      alert(err.response?.data?.message || "Could not join lobby. Host may have ended the session.");
    }
  };

  if (waitingId) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center text-white bg-slate-950 rounded-[3rem] border border-white/5 mx-4 mt-10">
        <div className="relative mb-8">
          <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          </div>
        </div>
        <h2 className="text-2xl font-black uppercase italic tracking-tighter text-center">
          Host admission pending
        </h2>
        <p className="text-slate-500 text-[10px] uppercase font-bold tracking-[0.3em] mt-4">
          Please let the host admit you
        </p>
        <button
          onClick={() => setWaitingId(null)}
          className="mt-10 text-rose-500 text-[10px] font-black uppercase tracking-widest hover:bg-rose-500/10 px-6 py-3 rounded-2xl transition-all"
        >
          Cancel Request
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black italic uppercase tracking-tighter text-white">
          Society Briefings
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Join live debate sessions once the host opens the room.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-500 font-mono text-xs uppercase tracking-widest">
          Loading Briefings...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {meetings.length > 0 ? (
            meetings.map((m) => (
              <div
                key={m._id}
                className="bg-slate-900/60 p-8 rounded-[2.5rem] border border-white/10 flex flex-col justify-between min-h-[16rem] hover:border-indigo-500/30 transition-all"
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <h3 className="text-white font-bold text-xl">{m.title}</h3>
                    {m.isStarted && (
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
                        Live
                      </span>
                    )}
                  </div>
                  <p className="text-slate-400 text-xs line-clamp-2 mb-4">
                    {m.description || "Secure briefing for AGORA society members."}
                  </p>
                  {m.date && (
                    <div className="flex items-center gap-4 text-[11px] text-slate-400 font-mono mb-4">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} /> {new Date(m.date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} />{" "}
                        {new Date(m.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleJoin(m._id)}
                  disabled={!m.isStarted}
                  className={`w-full py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all ${
                    m.isStarted
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:scale-[1.02]"
                      : "bg-white/5 text-slate-500 cursor-not-allowed opacity-60"
                  }`}
                >
                  {m.isStarted ? "Enter Lobby" : "Briefing Offline"}
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center border border-dashed border-white/10 rounded-[3rem]">
              <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">
                No active briefings found
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserMeetings;
