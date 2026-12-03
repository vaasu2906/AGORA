import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdVideoCall,
  MdDelete,
  MdCalendarToday,
  MdAccessTime,
  MdRefresh,
  MdErrorOutline,
  MdRadioButtonChecked,
  MdStopCircle,
} from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../../lib/api";

const ManageMeetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/api/meetings/all");
      const meetingData = Array.isArray(data) ? data : data.meetings || [];
      setMeetings(meetingData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Connectivity lost. Ensure backend is running on port 4005."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  const handleStart = async (id) => {
    try {
      const { data } = await api.patch(`/api/meetings/start/${id}`, {});
      navigate(`/active-meeting/${data.channelName}`, {
        state: {
          token: data.token,
          appId: data.appId,
          uid: data.uid ?? 0,
        },
      });
    } catch (err) {
      alert(err.response?.data?.message || err.response?.data?.error || "Could not initialize session");
    }
  };

  const handleEnd = async (id) => {
    if (!window.confirm("End this live briefing for all participants?")) return;
    try {
      await api.patch(`/api/meetings/end/${id}`, {});
      setMeetings((prev) =>
        prev.map((m) => (m._id === id ? { ...m, isStarted: false, status: "ended" } : m))
      );
    } catch (err) {
      alert(err.response?.data?.error || "Failed to end briefing.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanent action: Remove this briefing from the secure database?")) return;
    try {
      await api.delete(`/api/meetings/delete/${id}`);
      setMeetings((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Deletion failed.");
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4">
      <div className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white">
            Active <span className="text-indigo-500">Briefings</span>
          </h1>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em] mt-2">
            Secure Governance & Communication Hub
          </p>
        </div>
        <button
          onClick={fetchMeetings}
          disabled={loading}
          className="p-3 bg-indigo-600/10 text-indigo-400 rounded-2xl border border-indigo-500/20 hover:bg-indigo-600/20 transition-all active:scale-95"
        >
          <MdRefresh className={`text-xl ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-32 gap-4"
          >
            <div className="w-10 h-10 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
              Syncing Protocol...
            </span>
          </motion.div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-rose-500/5 border border-rose-500/20 p-10 rounded-[2rem] text-center"
          >
            <MdErrorOutline className="text-4xl text-rose-500 mx-auto mb-4" />
            <p className="text-rose-400 font-bold uppercase tracking-widest text-xs">{error}</p>
            <button
              onClick={fetchMeetings}
              className="mt-6 text-white bg-rose-600 px-6 py-2 rounded-xl text-[10px] font-bold uppercase"
            >
              Retry Connection
            </button>
          </motion.div>
        ) : meetings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white/5 border border-dashed border-white/10 rounded-[3rem] py-32 text-center"
          >
            <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-xs">
              No Scheduled Briefings in Registry
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {meetings.map((meeting) => (
              <motion.div
                layout
                key={meeting._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/40 border border-white/5 p-8 rounded-[2.5rem] backdrop-blur-2xl flex flex-col justify-between hover:border-indigo-500/40 transition-all group shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none" />

                <div>
                  <div className="flex justify-between items-start mb-8">
                    <div className="flex gap-3">
                      <div className="w-14 h-14 bg-indigo-600/20 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                        <MdVideoCall className="text-3xl text-indigo-400" />
                      </div>
                      {meeting.isStarted && (
                        <div className="bg-rose-500/20 border border-rose-500/20 rounded-lg px-2 py-1 h-fit flex items-center gap-1 animate-pulse">
                          <MdRadioButtonChecked className="text-rose-500 text-[10px]" />
                          <span className="text-[8px] font-black text-rose-500 uppercase">Live</span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleDelete(meeting._id)}
                      className="p-2 text-slate-500 hover:text-rose-500 transition-colors bg-white/5 rounded-xl border border-white/5"
                      title="Delete briefing"
                    >
                      <MdDelete size={20} />
                    </button>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-3 tracking-tight group-hover:text-indigo-400 transition-colors">
                    {meeting.title}
                  </h3>
                  <p className="text-slate-400 text-sm mb-8 line-clamp-2 leading-relaxed font-medium">
                    {meeting.description || "Session protocol and strategic society briefing."}
                  </p>

                  <div className="flex flex-wrap gap-4 mb-10 border-t border-white/5 pt-6">
                    <div className="flex items-center gap-2 text-slate-400 text-[9px] font-black uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                      <MdCalendarToday className="text-indigo-500" />
                      {new Date(meeting.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-[9px] font-black uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                      <MdAccessTime className="text-indigo-500" />
                      {new Date(meeting.date).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleStart(meeting._id)}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] text-white transition-all shadow-xl shadow-indigo-600/30 active:scale-[0.96]"
                  >
                    {meeting.isStarted ? "Re-Join Briefing" : "Initiate Session"}
                  </button>
                  {meeting.isStarted && (
                    <button
                      type="button"
                      onClick={() => handleEnd(meeting._id)}
                      className="px-4 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded-2xl border border-rose-500/30 transition-all"
                      title="End live session"
                    >
                      <MdStopCircle size={20} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageMeetings;
