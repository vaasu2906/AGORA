import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, Video, Bot, Calendar, MessageSquare, Instagram } from "lucide-react";

function Help() {
  const guides = [
    {
      title: "Submitting Community Blogs",
      desc: "Write and preview your article in My Blogs. Submissions stay in Pending state until approved by the Executive Board.",
      link: "/dashboard/myblogs",
      cta: "Open Blog Editor",
      icon: <BookOpen className="text-rose-500" size={22} />,
    },
    {
      title: "Joining Live Briefings",
      desc: "Open Meetings to enter the admission lobby of any live session. Once the host admits you, your audio/video room opens automatically.",
      link: "/dashboard/meetings",
      cta: "Go to Meetings",
      icon: <Video className="text-indigo-500" size={22} />,
    },
    {
      title: "AI Debate Partner",
      desc: "Practice Motions and rebuttals 24/7 in the AI Practice Arena with structured counter-arguments.",
      link: "/dashboard/ai-practice",
      cta: "Launch AI Arena",
      icon: <Bot className="text-emerald-500" size={22} />,
    },
    {
      title: "Events & Tournaments",
      desc: "Browse upcoming AGORA rounds, register in-app, and open the Tabbycat Scoreboard for live tournament standings.",
      link: "/dashboard/events",
      cta: "Browse Events",
      icon: <Calendar className="text-amber-500" size={22} />,
    },
  ];

  return (
    <div className="p-4 md:p-8 text-white max-w-5xl mx-auto space-y-8">
      <header>
        <h1 className="text-4xl font-black italic uppercase tracking-tighter">Help & Guide</h1>
        <p className="text-gray-400 text-sm mt-2">
          Everything you need to navigate the AGORA Debating Society platform.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {guides.map((g) => (
          <div
            key={g.title}
            className="bg-white/5 border border-white/10 rounded-3xl p-7 flex flex-col justify-between gap-6"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                {g.icon}
              </div>
              <h2 className="text-xl font-bold mb-2">{g.title}</h2>
              <p className="text-gray-400 text-sm leading-relaxed">{g.desc}</p>
            </div>
            <Link
              to={g.link}
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white/10 hover:bg-white text-white hover:text-black font-bold text-xs uppercase tracking-widest transition"
            >
              {g.cta}
            </Link>
          </div>
        ))}
      </div>

      <div className="bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-lg font-bold">Need direct support from the Executive Board?</h3>
          <p className="text-gray-400 text-sm mt-1">
            Reach out via WhatsApp or Instagram for adjudication or account help.
          </p>
        </div>
        <div className="flex gap-3">
          <a
            href="https://wa.me/7017641954"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold uppercase tracking-wider"
          >
            <MessageSquare size={16} /> WhatsApp
          </a>
          <a
            href="https://www.instagram.com/abesec.agora/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold uppercase tracking-wider"
          >
            <Instagram size={16} /> Instagram
          </a>
        </div>
      </div>
    </div>
  );
}

export default Help;
