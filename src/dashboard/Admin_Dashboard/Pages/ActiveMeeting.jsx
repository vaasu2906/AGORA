import React, { useEffect, useState, useRef } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import AgoraRTC from "agora-rtc-sdk-ng";
import {
  MdCallEnd,
  MdPeople,
  MdMic,
  MdMicOff,
  MdVideocam,
  MdVideocamOff,
  MdScreenShare,
  MdStopScreenShare,
  MdFrontHand,
  MdTimer,
  MdChat,
  MdSend,
  MdCheck,
  MdClose,
} from "react-icons/md";
import api, { getStoredUser } from "../../../lib/api";

const ActiveMeeting = () => {
  const { channelName } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const user = getStoredUser();
  const userId = user?.id || user?._id;
  const meetingId = channelName?.split("-")[1];

  const clientRef = useRef(null);
  const localTracksRef = useRef({ audio: null, video: null });
  const screenTrackRef = useRef(null);

  const [remoteUsers, setRemoteUsers] = useState([]);
  const [muted, setMuted] = useState({ video: false, audio: false });
  const [isSharing, setIsSharing] = useState(false);
  const [showLobby, setShowLobby] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [lobbyUsers, setLobbyUsers] = useState([]);
  const [raisedUsers, setRaisedUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentMsg, setCurrentMsg] = useState("");
  const [handRaised, setHandRaised] = useState(false);
  const [time, setTime] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [mediaNotice, setMediaNotice] = useState("");

  useEffect(() => {
    if (!timerActive) return;
    const interval = setInterval(() => setTime((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [timerActive]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    let mounted = true;
    const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    clientRef.current = client;

    const handleUserPublished = async (remoteUser, mediaType) => {
      await client.subscribe(remoteUser, mediaType);
      if (!mounted) return;
      if (mediaType === "video") {
        setRemoteUsers((prev) =>
          prev.some((p) => p.uid === remoteUser.uid) ? prev : [...prev, remoteUser]
        );
      }
      if (mediaType === "audio") {
        remoteUser.audioTrack?.play();
      }
    };

    const handleUserUnpublished = (remoteUser, mediaType) => {
      if (mediaType === "video") {
        setRemoteUsers((prev) => prev.filter((p) => p.uid !== remoteUser.uid));
      }
    };

    const init = async () => {
      try {
        let sessionToken = location.state?.token;
        let sessionAppId = location.state?.appId;
        let sessionUid = location.state?.uid;

        if (!sessionToken || !sessionAppId) {
          if (!meetingId) {
            navigate(-1);
            return;
          }
          const endpoint =
            user?.role === "admin"
              ? await api.patch(`/api/meetings/start/${meetingId}`, {})
              : await api.get(`/api/meetings/join/${meetingId}`);
          sessionToken = endpoint.data.token;
          sessionAppId = endpoint.data.appId;
          sessionUid = endpoint.data.uid;
        }

        client.on("user-published", handleUserPublished);
        client.on("user-unpublished", handleUserUnpublished);

        const uid = sessionUid ?? (user?.role === "admin" ? 0 : Math.floor(Math.random() * 100000) + 1);
        await client.join(sessionAppId, channelName, sessionToken, uid);
        if (!mounted) return;
        setTimerActive(true);

        try {
          const [audio, video] = await AgoraRTC.createMicrophoneAndCameraTracks();
          if (!mounted) {
            audio.close();
            video.close();
            return;
          }
          localTracksRef.current = { audio, video };
          const container = document.getElementById("local-video-container");
          if (container) video.play(container);
          await client.publish([audio, video]);
        } catch {
          setMediaNotice("Camera/microphone unavailable — connected in listen/chat mode.");
        }
      } catch (err) {
        console.error("Agora init failed:", err);
        setMediaNotice(err.response?.data?.message || "Unable to connect to live audio/video.");
      }
    };

    init();

    const syncRoomState = async () => {
      try {
        const res = await api.get("/api/meetings/all");
        if (!mounted || !Array.isArray(res.data)) return;
        const current = res.data.find((m) => m.channelName === channelName);
        if (current) {
          setLobbyUsers(current.lobby || []);
          setMessages(current.messages || []);
          const raised = current.handRaisedUsers || [];
          setRaisedUsers(raised);
          setHandRaised(raised.some((u) => (u._id || u) === userId));
        }
      } catch {
        // Ignore transient poll error
      }
    };

    syncRoomState();
    const syncInterval = setInterval(syncRoomState, 3000);

    return () => {
      mounted = false;
      clearInterval(syncInterval);
      client.off("user-published", handleUserPublished);
      client.off("user-unpublished", handleUserUnpublished);
      if (localTracksRef.current.audio) {
        localTracksRef.current.audio.stop();
        localTracksRef.current.audio.close();
      }
      if (localTracksRef.current.video) {
        localTracksRef.current.video.stop();
        localTracksRef.current.video.close();
      }
      if (screenTrackRef.current) {
        screenTrackRef.current.stop();
        screenTrackRef.current.close();
      }
      client.leave().catch(() => {});
    };
  }, [channelName, location.state, meetingId, navigate, user?.role, userId]);

  const toggleMedia = async (type) => {
    const track = type === "video" ? localTracksRef.current.video : localTracksRef.current.audio;
    if (!track) return;
    const newMuted = !muted[type];
    await track.setEnabled(!newMuted);
    setMuted((prev) => ({ ...prev, [type]: newMuted }));
  };

  const stopScreenShare = async (track = screenTrackRef.current) => {
    const client = clientRef.current;
    if (!track || !client) return;
    try {
      await client.unpublish(track);
    } catch {
      // Ignore if already unpublished
    }
    track.stop();
    track.close();
    screenTrackRef.current = null;
    if (localTracksRef.current.video) {
      await client.publish(localTracksRef.current.video);
      const container = document.getElementById("local-video-container");
      if (container) localTracksRef.current.video.play(container);
    }
    setIsSharing(false);
  };

  const handleScreenShare = async () => {
    const client = clientRef.current;
    if (!client) return;
    if (!isSharing) {
      try {
        const track = await AgoraRTC.createScreenVideoTrack();
        screenTrackRef.current = track;
        if (localTracksRef.current.video) {
          await client.unpublish(localTracksRef.current.video);
        }
        await client.publish(track);
        const container = document.getElementById("local-video-container");
        if (container) track.play(container);
        setIsSharing(true);
        track.on("track-ended", () => stopScreenShare(track));
      } catch {
        console.error("Screen share cancelled");
      }
    } else {
      await stopScreenShare();
    }
  };

  const handleAdmit = async (studentId) => {
    try {
      await api.patch(`/api/meetings/admit/${meetingId}/${studentId}`, {});
      setLobbyUsers((prev) => prev.filter((u) => u._id !== studentId));
    } catch {
      console.error("Admit failed");
    }
  };

  const handleReject = async (studentId) => {
    try {
      await api.patch(`/api/meetings/reject/${meetingId}/${studentId}`, {});
      setLobbyUsers((prev) => prev.filter((u) => u._id !== studentId));
    } catch {
      console.error("Reject failed");
    }
  };

  const handleRaiseHand = async () => {
    try {
      const { data } = await api.patch(`/api/meetings/raise-hand/${meetingId}`, {});
      setHandRaised(Boolean(data.handRaised));
    } catch {
      console.error("Raise hand failed");
    }
  };

  const handleLowerHand = async (targetUserId) => {
    try {
      await api.patch(`/api/meetings/lower-hand/${meetingId}/${targetUserId}`, {});
      setRaisedUsers((prev) => prev.filter((u) => (u._id || u) !== targetUserId));
    } catch {
      console.error("Lower hand failed");
    }
  };

  const handleSendMessage = async () => {
    if (!currentMsg.trim()) return;
    try {
      const { data } = await api.post(`/api/meetings/chat/${meetingId}`, { text: currentMsg });
      setMessages((prev) => [...prev, data]);
      setCurrentMsg("");
    } catch {
      console.error("Send failed");
    }
  };

  const handleLeaveOrEnd = async () => {
    if (user?.role === "admin" && meetingId) {
      if (window.confirm("End this briefing for all participants? (Cancel to just leave room)")) {
        try {
          await api.patch(`/api/meetings/end/${meetingId}`, {});
        } catch {
          // Proceed leaving
        }
      }
    }
    navigate(-1);
  };

  return (
    <div className="h-screen bg-slate-950 flex flex-col relative text-white overflow-hidden font-sans">
      <div className="p-4 flex justify-between items-center bg-black/40 border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-indigo-600/20 px-4 py-1.5 rounded-full border border-indigo-500/20">
            <MdTimer className="text-indigo-400" />
            <span className="text-xs font-mono font-bold">{formatTime(time)}</span>
          </div>
          <button
            onClick={() => setTimerActive(!timerActive)}
            className="text-[10px] uppercase font-black text-slate-400 hover:text-white"
          >
            {timerActive ? "Pause Timer" : "Resume Timer"}
          </button>
        </div>
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">
          Secure Governance Briefing
        </span>
      </div>

      {mediaNotice && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-300 text-xs text-center py-2 px-4">
          {mediaNotice}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto">
          <div className="bg-slate-900 rounded-[2.5rem] relative overflow-hidden aspect-video border-2 border-indigo-500 shadow-2xl">
            <div id="local-video-container" className="w-full h-full object-cover" />
            <div className="absolute bottom-6 left-6 bg-black/60 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-white">
                {user?.username || "Member"} (You)
              </span>
              {handRaised && <MdFrontHand className="text-yellow-500 animate-bounce" />}
            </div>
          </div>

          {remoteUsers.map((u) => (
            <div
              key={u.uid}
              className="bg-slate-900 rounded-[2.5rem] relative overflow-hidden aspect-video border border-white/5"
            >
              <div ref={(node) => node && u.videoTrack?.play(node)} className="w-full h-full object-cover" />
              <div className="absolute bottom-6 left-6 bg-black/60 backdrop-blur-md px-4 py-2 rounded-2xl text-[10px] font-bold">
                Member: {u.uid}
              </div>
            </div>
          ))}
        </div>

        {(showLobby || showChat) && (
          <div className="w-80 md:w-96 bg-slate-900/95 backdrop-blur-2xl border-l border-white/10 p-6 flex flex-col shadow-2xl">
            {showLobby && (
              <>
                <h2 className="text-indigo-400 text-[10px] font-black uppercase mb-4 tracking-[0.4em]">
                  Admission Lobby ({lobbyUsers.length})
                </h2>
                <div className="flex-1 overflow-y-auto space-y-3">
                  {lobbyUsers.length > 0 ? (
                    lobbyUsers.map((l) => (
                      <div
                        key={l._id}
                        className="flex justify-between items-center bg-white/5 p-4 rounded-2xl gap-2"
                      >
                        <span className="text-white text-xs font-bold truncate">{l.username}</span>
                        {user?.role === "admin" && (
                          <div className="flex gap-1.5 shrink-0">
                            <button
                              onClick={() => handleAdmit(l._id)}
                              className="bg-indigo-600 hover:bg-indigo-500 text-[9px] px-3 py-2 rounded-xl font-black uppercase flex items-center gap-1"
                            >
                              <MdCheck size={14} /> Admit
                            </button>
                            <button
                              onClick={() => handleReject(l._id)}
                              className="bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white p-2 rounded-xl transition"
                              title="Decline"
                            >
                              <MdClose size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500 text-[10px] font-bold text-center py-6">
                      No pending requests
                    </p>
                  )}

                  {raisedUsers.length > 0 && (
                    <div className="pt-4 border-t border-white/10">
                      <h3 className="text-yellow-400 text-[10px] font-black uppercase mb-3 tracking-[0.3em]">
                        Raised Hands ({raisedUsers.length})
                      </h3>
                      <div className="space-y-2">
                        {raisedUsers.map((ru) => (
                          <div
                            key={ru._id || ru}
                            className="flex justify-between items-center bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-xl"
                          >
                            <span className="text-xs font-bold text-yellow-200">
                              {ru.username || "Member"}
                            </span>
                            {user?.role === "admin" && (
                              <button
                                onClick={() => handleLowerHand(ru._id || ru)}
                                className="text-[9px] font-black uppercase px-2 py-1 bg-white/10 rounded-lg hover:bg-white/20"
                              >
                                Lower
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {showChat && (
              <>
                <h2 className="text-emerald-400 text-[10px] font-black uppercase mb-6 tracking-[0.4em]">
                  Society Chat
                </h2>
                <div className="flex-1 overflow-y-auto mb-6 space-y-4 pr-2">
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${
                        msg.sender === user?.username ? "items-end" : "items-start"
                      }`}
                    >
                      <span className="text-[9px] uppercase text-slate-400 mb-1">{msg.sender}</span>
                      <div
                        className={`p-3 rounded-2xl border ${
                          msg.sender === user?.username
                            ? "bg-indigo-600/20 border-indigo-500/20"
                            : "bg-white/5 border-white/5"
                        } max-w-[85%]`}
                      >
                        <p className="text-xs text-slate-200">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={currentMsg}
                    onChange={(e) => setCurrentMsg(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                    placeholder="Type message..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs outline-none"
                  />
                  <button onClick={handleSendMessage} className="bg-indigo-600 p-3 rounded-2xl">
                    <MdSend />
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div className="p-6 md:p-8 flex justify-center items-center gap-4 bg-black/40 backdrop-blur-2xl border-t border-white/5">
        <button
          onClick={() => toggleMedia("audio")}
          className={`p-4 rounded-2xl ${muted.audio ? "bg-rose-600" : "bg-white/5 hover:bg-white/10"}`}
          title={muted.audio ? "Unmute mic" : "Mute mic"}
        >
          {muted.audio ? <MdMicOff /> : <MdMic />}
        </button>
        <button
          onClick={() => toggleMedia("video")}
          className={`p-4 rounded-2xl ${muted.video ? "bg-rose-600" : "bg-white/5 hover:bg-white/10"}`}
          title={muted.video ? "Turn camera on" : "Turn camera off"}
        >
          {muted.video ? <MdVideocamOff /> : <MdVideocam />}
        </button>
        <button
          onClick={handleScreenShare}
          className={`p-4 rounded-2xl ${isSharing ? "bg-indigo-600" : "bg-white/5 hover:bg-white/10"}`}
          title={isSharing ? "Stop screen share" : "Share screen"}
        >
          {isSharing ? <MdStopScreenShare /> : <MdScreenShare />}
        </button>
        <button
          onClick={handleRaiseHand}
          className={`p-4 rounded-2xl ${
            handRaised ? "bg-yellow-500 text-black" : "bg-white/5 hover:bg-white/10"
          }`}
          title="Raise/Lower hand"
        >
          <MdFrontHand />
        </button>
        <div className="w-px h-10 bg-white/10 mx-2" />
        <button
          onClick={() => {
            setShowChat(false);
            setShowLobby(!showLobby);
          }}
          className={`p-4 rounded-2xl relative ${showLobby ? "bg-indigo-600" : "bg-white/5 hover:bg-white/10"}`}
          title="Lobby & Hands"
        >
          <MdPeople />
          {lobbyUsers.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center">
              {lobbyUsers.length}
            </span>
          )}
        </button>
        <button
          onClick={() => {
            setShowLobby(false);
            setShowChat(!showChat);
          }}
          className={`p-4 rounded-2xl ${showChat ? "bg-emerald-600" : "bg-white/5 hover:bg-white/10"}`}
          title="Chat"
        >
          <MdChat />
        </button>
        <button
          onClick={handleLeaveOrEnd}
          className="bg-rose-600 hover:bg-rose-500 p-5 rounded-full active:scale-90 ml-4"
          title="Leave / End Briefing"
        >
          <MdCallEnd size={28} />
        </button>
      </div>
    </div>
  );
};

export default ActiveMeeting;
