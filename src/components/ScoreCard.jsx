import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AGORA_LOGO from "../assets/agora_logo.png";

const MeowTastic = () => {
  const [isClicked, setIsClicked] = useState(false);

  // NAVIGATE
  const navigate = useNavigate();

  return (
    <section id="scorecard" className="relative py-24 px-6 overflow-hidden min-h-screen flex flex-col items-center justify-center">
      
      {/* Top Line */}
      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent mb-16"></div>

      {/* Background Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-5%] left-[-5%] w-[50%] h-[50%] bg-rose-300/20 blur-[130px] rounded-full" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[50%] h-[50%] bg-orange-200/10 blur-[130px] rounded-full" />

        {[...Array(6)].map((_, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 0.18 }}
            animate={{ y: [0, -40, 0], rotate: [0, 10, -10, 0] }}
            transition={{ duration: 8 + i, repeat: Infinity }}
            className="absolute text-9xl text-[#2D1610]"
            style={{
              top: `${20 * i}%`,
              left: i % 2 === 0 ? "2%" : "90%",
            }}
          >
            🐾
          </motion.span>
        ))}
      </div>

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="text-center mb-12 relative z-10"
      >
        <h1 className="text-6xl md:text-7xl font-black text-[#2D1610] italic uppercase tracking-tighter leading-none">
          MEOW-
          <span className="text-rose-600 font-black">TASTIC</span>
        </h1>
      </motion.div>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.3 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-4xl bg-white/80 backdrop-blur-2xl border-[6px] border-white rounded-[60px] p-10 md:p-20 shadow-[0_50px_100px_-20px_rgba(45,22,16,0.1)] overflow-hidden"
      >
        {/* Paw Decoration */}
        <div className="absolute top-10 right-10 opacity-10 pointer-events-none">
          <span className="text-9xl">🐾</span>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center gap-12 md:gap-24">

          {/* Logo Container */}
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-full max-w-[320px] aspect-[9/16] rounded-[50px] overflow-hidden border-[10px] border-rose-500/10 bg-[#2D1610] shadow-2xl relative flex items-center justify-center"
          >
            <img
              src={AGORA_LOGO}
              alt="Agora Logo"
              className="w-full h-full object-contain p-4"
            />
          </motion.div>

          {/* Content */}
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-4xl md:text-5xl font-black text-[#2D1610] mb-6 uppercase italic tracking-tighter leading-none">
              Check your Score
            </h2>

            <p className="text-gray-500 text-xl font-bold mb-12 leading-relaxed max-w-sm">
              Your speech has been refined into{" "}
              <span className="text-rose-600 italic">
                Pure Strategy.
              </span>{" "}
              Ready to see your impact?
            </p>

            {/* Button */}
            <button
              onMouseDown={() => setIsClicked(true)}
              onMouseUp={() => setIsClicked(false)}
              onMouseLeave={() => setIsClicked(false)}
              onClick={() => navigate("/score-dashboard")}
              className="group relative w-full md:w-auto"
            >
              <div className="absolute inset-0 bg-[#2D1610] rounded-3xl translate-y-2 opacity-10" />

              <div
                className={`relative flex items-center justify-center gap-4 px-14 py-7 bg-rose-600 rounded-[30px] transition-all duration-150 ${
                  isClicked
                    ? "translate-y-2"
                    : "-translate-y-1 group-hover:-translate-y-2 shadow-xl shadow-rose-900/20"
                }`}
              >
                <AnimatePresence mode="wait">
                  {isClicked ? (
                    <motion.span
                      key="paw"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1.6 }}
                      className="text-white text-3xl"
                    >
                      🐾
                    </motion.span>
                  ) : (
                    <div key="text" className="flex items-center gap-4">
                      <span className="text-white font-black text-2xl uppercase italic tracking-tight">
                        View your Score
                      </span>

                      <ArrowUpRight className="text-white w-8 h-8 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default MeowTastic;