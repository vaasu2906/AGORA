import React from 'react';
import { Instagram, Linkedin, Github, Twitter, Mail } from 'lucide-react';

const AgoraFooter = () => {
  return (
    <footer className="relative  pt-20 pb-10 px-6 overflow-hidden">
      {/* Starry Background Effect */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-10 left-1/4 w-1 h-1 bg-white rounded-full animate-pulse"></div>
        <div className="absolute top-40 left-1/2 w-1 h-1 bg-white rounded-full animate-pulse delay-700"></div>
        <div className="absolute top-20 right-1/4 w-0.5 h-0.5 bg-white rounded-full"></div>
        <div className="absolute bottom-40 right-10 w-1 h-1 bg-white rounded-full animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Top Border line */}
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent mb-16"></div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
          {/* Logo Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-rose-300 backdrop-blur-sm">
                <span className="text-rose-400 font-black text-xl italic ">A</span>
              </div>
              <h2 className="text-2xl font-black text-rose-400 tracking-tighter uppercase">AGORA</h2>
            </div>
            <p className="text-slate-400 text-sm max-w-xs font-medium leading-relaxed">
              Empowering the next generation of voices at ABES Engineering College.
            </p>
          </div>

          {/* Links */}
          <div className="flex gap-8  font-bold text-sm uppercase tracking-widest">
            <a href="#events" className="hover:text-blue-400 transition-colors">Events</a>
            <a href="#blogs" className="hover:text-blue-400 transition-colors">Blogs</a>
            <a href="#contact" className="hover:text-blue-400 transition-colors">Contact</a>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-20 flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5">
          <p className="text-slate-500 text-xs font-mono">
            © 2026 AGORA. All rights reserved. 
          </p>
          
{/* Icons        */}
   <div className="flex gap-6 mt-6 md:mt-0">
            <a href="#" className="text-slate-400 hover:text-white transition-all transform hover:scale-110">
              <Twitter size={20} />
            </a>
            <a href="#" className="text-slate-400 hover:text-white transition-all transform hover:scale-110">
              <Linkedin size={20} />
            </a>
            <a href="#" className="text-slate-400 hover:text-white transition-all transform hover:scale-110">
              <Github size={20} />
            </a>
            <a href="mailto:contact@agora.com" className="text-slate-400 hover:text-white transition-all transform hover:scale-110">
              <Mail size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default AgoraFooter;