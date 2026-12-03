import React from 'react';
import { TbGavel, TbMessage2, TbUsers, TbTrophy, TbCalendarEvent } from 'react-icons/tb';
import { motion } from 'framer-motion';

const events = [
  {
    id: 1,
    title: "The Asian Parliamentary Debate 2026",
    date: "To be announced",
    category: "Flagship Event",
    icon: <TbGavel className='text-4xl' />,
    size: "col-span-1 md:col-span-2 row-span-2",
    bg: "bg-gradient-to-br from-indigo-600 to-blue-700", // Fixed hyphen
  },
  {
    id: 2,
    title: "Weekly Mock Session",
    date: "Every Saturday",
    category: "Activity",
    icon: <TbMessage2 className='text-2xl' />, // Fixed name
    size: "col-span-1 row-span-1",
    bg: "bg-slate-900",
  },
  {
    id: 3,
    title: "ATHENAEUM 1.0",
    date: "17th February 2025",
    category: "Conventional Debate",
    icon: <TbTrophy className='text-2xl' />, // Changed icon for variety
    size: "col-span-1 row-span-1",
    bg: "bg-slate-900",
  },
  {
    id: 4,
    title: "Symposium-The Debate Workshop",
    date: "14th December 2025",
    category: "Workshop",
    icon: <TbCalendarEvent className='text-2xl' />, // Changed icon for variety
    size: "col-span-1 md:col-span-2 row-span-1",
    bg: "bg-slate-800",
  },
];

const EventCard = ({ event }) => {
  return (
    <motion.div
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className={`relative overflow-hidden rounded-[2rem] p-8 border border-white/10 flex flex-col justify-between group ${event.size} ${event.bg}`}>
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 blur-3xl rounded-full group-hover:bg-white/20 transition-all" />
      <div className='z-10'>
        <div className='flex items-center gap-3'>
          <div className='p-3 bg-white/10 rounded-2xl backdrop-blur-md'>
            {event.icon}
          </div>
          <span className='text-xs font-bold tracking-[0.2em] uppercase text-white/60'>
            {event.category}
          </span>
        </div>
        <h3 className={`mt-6 font-bold text-white leading-tight ${event.size.includes('col-span-2') ? 'text-4xl' : 'text-2xl'}`}>
          {event.title}
        </h3>
      </div>
      <div className='z-10 mt-4 flex items-center justify-between'>
        <div className='flex flex-col'>
          <span className='text-white/50 text-xs uppercase font-medium text-[10px]'>Date</span>
          <span className='text-white font-semibold'>{event.date}</span>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          className='px-5 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-blue-400 hover:text-white transition-colors'>
          Details
        </motion.button>
      </div>
    </motion.div>
  );
};

export default function Events() {
  return (
    <section className=" py-24 px-6 min-h-screen rounded-xl mb-9">
      {/* Blue line */}
              <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent mb-16"></div>

      <div className='max-w-7xl mx-auto'>
        <header className='mb-16'>
          <h2 className="text-5xl md:text-7xl font-bold text-rose-600 tracking-tighter">
            Events & <br /> <span className='text-black underline decoration-blue-500/30'>Activities</span>
          </h2>
          <p className='mt-6 text-slate-400 max-w-lg text-lg italic'>
            "Join the motion. From high-stakes national tournaments to weekly skill-building sessions."
          </p>
        </header>
        
        {/* Fixed grid breakpoints */}
        <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 auto-rows-[250px] gap-6'>
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </div>
    </section>
  );
}