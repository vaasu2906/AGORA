import React from 'react';
import { motion } from 'framer-motion';
import { TbPodium, TbUsers, TbCalendarEvent, TbBrain } from "react-icons/tb";

const features = [
  { icon: <TbPodium />, title: "Structured Debates", desc: "Engage in formal and informal debate formats that challenge ideas, not individuals.", x: -80, y: 0 },
  { icon: <TbUsers />, title: "Diverse Community", desc: "Connect with students who bring different perspectives, opinions, and ways of thinking.", x: 0, y: 80 },
  { icon: <TbCalendarEvent />, title: "Regular Workshops", desc: "Participate in debates, discussions, and workshops conducted throughout the academic year.", x: 80, y: 0 },
  { icon: <TbBrain />, title: "Critical Thinking", desc: "Learn to analyze arguments, question assumptions, and articulate ideas with clarity and confidence.", x: -80, y: 0 },
  { icon: <TbPodium />, title: "Competitive Exposure", desc: "Represent AGORA in inter-college debates and competitive tournaments.", x: 0, y: 80 },
  { icon: <TbUsers />, title: "Learn by Dialogue", desc: "Debate as a tool for growth — listening, responding, and evolving your views.", x: 80, y: 0 }
];

function Features() {
  return (
    <section className='relative py-24 font-serif tracking-wider overflow-x-hidden'>
              <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent mb-16"></div>

      <div className='max-w-7xl mx-auto px-6'>
        
        <div className='text-center mb-16'>
          <h1 className='text-3xl sm:text-4xl font-semibold text-rose-700'>Why Agora?</h1>
          <p className='mt-4 text-neutral-600'>A Space built for discussion, disagreement, and deliberate thinking.</p>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8'>
          {features.map((feature, index) => (
            <motion.div
              key={index}
              // Initial state (where they start off-screen)
              initial={{ opacity: 0, x: feature.x, y: feature.y }}
              // Target state (where they settle)
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              // This makes it trigger every time you scroll back
              viewport={{ once: false, amount: 0.2 }} 
              transition={{ 
                duration: 0.6, 
                delay: 0.1, // Small delay for a snappy feel
                ease: "easeOut" 
              }}
              whileHover={{ y: -8 }}
              className="group relative overflow-hidden rounded-2xl border border-black/10 bg-[#eedac0] p-8 transition-shadow duration-500 hover:shadow-2xl hover:shadow-rose-500/10"
            >
              {/* THE RED CIRCLE (Stays exactly as you liked it) */}
              <div className="absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-rose-500/5 transition-all duration-700 ease-out group-hover:scale-[3.5] group-hover:bg-rose-500/10" />

              <div className="relative z-10">
                <div className="inline-block transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                  {React.cloneElement(feature.icon, { className: 'text-4xl text-orange-500 mb-5' })}
                </div>
                <h3 className='text-lg font-semibold mb-2 text-rose-700'>{feature.title}</h3>      
                <p className='text-sm text-neutral-600 leading-relaxed'>{feature.desc}</p>
                <div className="mt-4 h-0.5 w-0 bg-rose-500 transition-all duration-500 group-hover:w-full" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;