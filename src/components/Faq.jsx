import React, { useState, useEffect } from 'react';
import { Plus, Sparkles, MessageSquare, Target, Trophy, Clock, HelpCircle, X, Send, Instagram } from 'lucide-react';

const RibbonItem = ({ faq, index }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), index * 150);
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <div className={`relative [perspective:1000px] mb-4 w-full transition-all duration-1000 transform ${
      isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'
    }`}
    onMouseEnter={() => setIsHovered(true)}
    onMouseLeave={() => setIsHovered(false)}
    >
      <div 
        className={`relative h-20 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [transform-style:preserve-3d] ${
          isHovered ? '[transform:rotateX(8deg)_translateZ(30px)] h-44' : '[transform:rotateX(0deg)]'
        }`}
      >
        <div className={`absolute inset-0 rounded-2xl border transition-all duration-500 ${
          isHovered
          ? 'bg-white border-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3)]'
          : 'bg-[#eedac0] border-black/5 shadow-lg' 
        }`}>

          <div className='flex items-center gap-6 w-full h-full px-8'>
            <div className={`p-3 rounded-xl transition-all duration-500 ${isHovered ? 'bg-rose-600 text-white rotate-[360deg]' : 'bg-black/10 text-rose-500'}`}>
              {faq.icon}
            </div>
            
            <div className="flex-1 overflow-hidden">    
              <h3 className={`text-lg font-black uppercase tracking-tight transition-colors duration-300 ${isHovered ? 'text-slate-900' : 'text-rose-500'}`}>
                {faq.q}
              </h3>
              <p className={`text-sm font-medium leading-relaxed transition-all duration-500 ${
                isHovered ? 'max-h-24 opacity-80 text-slate-700 mt-2' : 'max-h-0 opacity-0'
              }`}>
                {faq.a}
              </p>
            </div>

            <div className={`transition-all duration-500 ${isHovered ? 'rotate-45 text-rose-600 scale-125' : 'text-rose-600/40'}`}>
              <Plus size={24}/>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AgoraFinalFAQ = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const faqs = [
    { icon: <Sparkles size={20}/>, q: "No Prior Experience?", a: "We don't need experts; we need thinkers. Our bootcamps turn raw curiosity into sharp eloquence." },
    { icon: <Clock size={20}/>, q: "Managing B.Tech Labs?", a: "Sessions are strictly post-college to avoid academic clashes with your labs or sessionals." },
    { icon: <MessageSquare size={20}/>, q: "Why AGORA specifically?", a: "It's about logic and owning the room—skills that are critical for placement interviews." },
    { icon: <Target size={20}/>, q: "Competitive Formats?", a: "We master British Parliamentary (BP)—the gold standard for international circuits." },
    { icon: <Trophy size={20}/>, q: "Tournament Circuit?", a: "Travel with the team to compete at prestigious fests across IITs and the DU circuit." },
    { icon: <HelpCircle size={20}/>, q: "How to get started?", a: "Walk into our next session. No registration, no pressure, just come and watch." }
  ];

  return (
    <div id="contact" className="min-h-screen py-20 px-4 flex flex-col items-center justify-center relative">
      
      {/* Main Layout */}
      <div className="max-w-2xl w-full">
        <div className="mb-16 text-left relative">
          <div className="absolute -left-6 top-0 w-1 h-full bg-slate-900 rounded-full"></div>
          <h2 className="text-slate-900 font-mono text-xs font-black tracking-[0.4em] uppercase mb-1">Intellectual Exchange</h2>
          <h1 className="text-6xl font-black text-rose-500 leading-none tracking-tighter">AGORA <br /><span className="text-slate-900">INSIGHTS.</span></h1>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <RibbonItem key={i} faq={faq} index={i} />
          ))}
        </div>

        {/* Footer */}
{/* Footer */}
<div className="mt-12 p-8 rounded-[2rem] bg-[#eedac0] border border-black/5 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg">
  <div className="flex items-center gap-4">
    <div className="p-3 bg-rose-500/10 rounded-2xl">
      <HelpCircle className="text-rose-600" size={24} />
    </div>
    <div>
      <p className="text-rose-950 text-lg font-bold">Still curious?</p>
      <p className="text-rose-800/70 text-sm font-medium">Our executive board is just a message away.</p>
    </div>
  </div>
  
  <button 
    onClick={() => setIsModalOpen(true)}
    className="w-full sm:w-auto px-8 py-4 bg-rose-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-rose-700 transition-all shadow-[0_10px_20px_-10px_rgba(225,29,72,0.5)] active:scale-95 flex items-center justify-center gap-2"
  >
    <MessageSquare size={18} />
    Drop a Message
  </button>
</div>
      </div>

      {/* Functional Contact Us */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          ></div>
          <div className="relative bg-white rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X size={20} className="text-slate-400" />
            </button>
            
            <h3 className="text-3xl font-black text-slate-900 mb-2">Let's Talk.</h3>
            <p className="text-black mb-8 font-medium">Have a specific doubt? Our board is ready to help.</p>
            
            <div className="space-y-4">
              <a href="https://wa.me/7017641954" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-2xl bg-green-50 border border-green-100 hover:scale-[1.02] transition-transform">
                <div className="bg-green-500 p-2 rounded-lg text-white"><Send size={20} /></div>
                <span className="font-bold text-green-900 text-sm">WhatsApp Executive Board</span>
              </a>
              <a href="https://instagram.com/abesec.agora" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-2xl bg-pink-50 border border-pink-100 hover:scale-[1.02] transition-transform">
                <div className="bg-gradient-to-tr from-yellow-500 to-purple-600 p-2 rounded-lg text-white"><Instagram size={20} /></div>
                <span className="font-bold text-pink-900 text-sm">DM us on Instagram</span>
              </a>
            </div>
            
            <p className="mt-8 text-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">AGORA • ABES Engineering College</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgoraFinalFAQ;