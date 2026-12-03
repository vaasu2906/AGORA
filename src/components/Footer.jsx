import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Linkedin, Github, Mail } from "lucide-react";

const AgoraFooter = () => {
  return (
    <footer className="relative pt-20 pb-10 px-6 overflow-hidden">
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-10 left-1/4 w-1 h-1 bg-white rounded-full animate-pulse" />
        <div className="absolute top-40 left-1/2 w-1 h-1 bg-white rounded-full animate-pulse delay-700" />
        <div className="absolute top-20 right-1/4 w-0.5 h-0.5 bg-white rounded-full" />
        <div className="absolute bottom-40 right-10 w-1 h-1 bg-white rounded-full animate-pulse delay-1000" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent mb-16" />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-rose-300 backdrop-blur-sm">
                <span className="text-rose-400 font-black text-xl italic">A</span>
              </div>
              <h2 className="text-2xl font-black text-rose-400 tracking-tighter uppercase">AGORA</h2>
            </div>
            <p className="text-slate-600 text-sm max-w-xs font-medium leading-relaxed">
              Empowering the next generation of voices at ABES Engineering College.
            </p>
          </div>

          <div className="flex flex-wrap gap-8 font-bold text-sm uppercase tracking-widest text-slate-700">
            <a href="#events" className="hover:text-rose-600 transition-colors">Events</a>
            <Link to="/dashboard/blogs" className="hover:text-rose-600 transition-colors">Blogs</Link>
            <Link to="/score-dashboard" className="hover:text-rose-600 transition-colors">Scoreboard</Link>
            <a href="#contact" className="hover:text-rose-600 transition-colors">Contact</a>
          </div>
        </div>

        <div className="mt-20 flex flex-col md:flex-row justify-between items-center pt-8 border-t border-black/10">
          <p className="text-slate-500 text-xs font-mono">
            © 2026 AGORA. All rights reserved.
          </p>

          <div className="flex gap-6 mt-6 md:mt-0">
            <a
              href="https://www.instagram.com/abesec.agora/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-rose-600 transition-all transform hover:scale-110"
              aria-label="AGORA Instagram"
            >
              <Instagram size={20} />
            </a>
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-rose-600 transition-all transform hover:scale-110"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} />
            </a>
            <a
              href="https://github.com/vaasu2906/AGORA"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-rose-600 transition-all transform hover:scale-110"
              aria-label="GitHub"
            >
              <Github size={20} />
            </a>
            <a
              href="mailto:vasusinghal2906@gmail.com"
              className="text-slate-500 hover:text-rose-600 transition-all transform hover:scale-110"
              aria-label="Email"
            >
              <Mail size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default AgoraFooter;
