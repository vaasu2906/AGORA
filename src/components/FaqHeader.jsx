import React from "react";
import { motion } from "framer-motion";
import { TbPodium } from "react-icons/tb";

const FAQ_STARS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  top: `${(i * 41) % 100}%`,
  left: `${(i * 67) % 100}%`,
  duration: ((i * 11) % 3) + 2,
}));

function FAQHeader() {
  return (
    <section
      id="faq"
      className="relative w-full py-20 bg-transparent overflow-hidden flex flex-col items-center justify-center text-white"
    >
      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent mb-16" />

      <div className="absolute inset-0 z-0 pointer-events-none">
        {FAQ_STARS.map((star) => (
          <motion.div
            key={star.id}
            className="absolute w-1 h-1 bg-white rounded-full opacity-20"
            style={{ top: star.top, left: star.left }}
            animate={{ opacity: [0.1, 0.6, 0.1], scale: [1, 1.2, 1] }}
            transition={{
              duration: star.duration,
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
          <div className="flex items-center gap-3 px-5 py-2 border border-stone-400/60 rounded-full bg-white/40 backdrop-blur-md">
            <TbPodium className="text-3xl text-orange-600" />
            <h1 className="font-bold text-lg tracking-wide text-black">Need Help?</h1>
          </div>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-black"
        >
          Frequently asked questions
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-neutral-600 text-lg max-w-2xl mx-auto"
        >
          Everything you need to know about Agora events, mentorship, and discussions.
        </motion.p>
      </div>
    </section>
  );
}

export default FAQHeader;
