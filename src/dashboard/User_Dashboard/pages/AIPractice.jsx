import React, { useState, useRef, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MdSmartToy, MdSend, MdRefresh } from "react-icons/md";
import api from "../../../lib/api";

const SAMPLE_PROMPTS = [
  "This House would ban generative AI from grading university exams.",
  "This House believes universal basic income reduces workforce innovation.",
  "This House would replace single-winner elections with ranked-choice voting.",
];

const AIPractice = () => {
  const { user } = useOutletContext();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  const initialGreeting = {
    role: "ai",
    text: `Welcome ${
      user?.username || "Debater"
    }. I am your AGORA Debate Partner.\nPresent your motion or argument and I will challenge it with structured counter-arguments.`,
  };

  const [chat, setChat] = useState([initialGreeting]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const sendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const historySnapshot = chat.slice(1);
    setChat((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/api/ai/chat", {
        message: trimmed,
        history: historySnapshot,
      });

      setChat((prev) => [
        ...prev,
        { role: "ai", text: res.data.reply || "No response received." },
      ]);
    } catch (err) {
      let errorMessage = "Server error";
      if (err.response?.data) {
        errorMessage =
          err.response.data.error ||
          err.response.data.message ||
          JSON.stringify(err.response.data);
      } else if (err.request) {
        errorMessage = "No response from server. Check if backend is running on port 4005.";
      }

      setChat((prev) => [...prev, { role: "ai", text: `Error: ${errorMessage}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col max-w-5xl mx-auto px-6 py-6">
      <div className="mb-4 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-white">AGORA AI Arena</h1>
          <p className="text-gray-400 text-sm mt-1">
            Sharpen your governance logic with AI-powered debate.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setChat([initialGreeting])}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-gray-200 border border-white/10 transition"
        >
          <MdRefresh /> Reset Session
        </button>
      </div>

      {chat.length <= 1 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {SAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="text-left text-xs bg-white/5 hover:bg-indigo-600/30 border border-white/10 text-gray-300 px-3 py-2 rounded-xl transition"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-5 pr-2">
        <AnimatePresence>
          {chat.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[78%] px-6 py-4 rounded-2xl text-sm leading-relaxed shadow-lg whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-indigo-600 text-white rounded-br-none"
                    : "bg-white/10 backdrop-blur-md text-gray-200 border border-white/10 rounded-bl-none"
                }`}
              >
                {m.text}
              </div>
            </motion.div>
          ))}

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white/10 px-6 py-3 rounded-2xl flex gap-2 items-center border border-white/10">
                <MdSmartToy className="text-indigo-400" />
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-150" />
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-300" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={scrollRef} />
      </div>

      <div className="mt-6">
        <div className="flex items-center bg-white/10 backdrop-blur-xl border border-white/10 rounded-full px-6 py-3 shadow-lg">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
            placeholder="Present your argument..."
            className="flex-1 bg-transparent outline-none text-white placeholder-gray-500"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading}
            className="ml-4 bg-indigo-500 hover:bg-indigo-600 transition p-3 rounded-full text-white shadow-lg disabled:opacity-50"
          >
            <MdSend size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIPractice;
