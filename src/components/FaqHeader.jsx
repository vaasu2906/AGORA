import React from 'react';
import { motion } from 'framer-motion';
import { HiSparkles } from "react-icons/hi2";
import { TbPodium, TbUsers, TbCalendarEvent, TbBrain } from "react-icons/tb";


function FAQHeader() {
  return (

    <section className="relative w-full py-20 bg-transparent overflow-hidden flex flex-col items-center justify-center text-white">
                    <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent mb-16"></div>

           <div className="absolute inset-0 z-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
             <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full opacity-20"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.1, 0.6, 0.1],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/5 backdrop-blur-sm text-sm font-medium mb-8"
        >
                  <div className="flex items-center gap-3 mb-6 px-5 py-2 border border-stone-400/60 rounded-full bg-white/40 backdrop-blur-md">
          <TbPodium className="text-3xl text-orange-600" />
          <h1 className="font-bold text-lg tracking-wide text-black">
            Need Help?
          </h1>
        </div>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-4xl md:text-6xl font-semibold tracking-tight mb-6 text-black font-bold"
        >
          Frequently asked questions
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-neutral-400 text-lg max-w-2xl mx-auto"
        >
          Everything you need to know about Agora events, mentorship, and discussions.
        </motion.p>
      </div>
    </section>
  );
}
export default FAQHeader;