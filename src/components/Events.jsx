import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TbGavel, TbMessage2, TbTrophy, TbCalendarEvent } from "react-icons/tb";
import { X, Calendar, MapPin, Ticket, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import api from "../lib/api";

const FALLBACK_EVENTS = [
  {
    _id: "showcase-1",
    title: "The Asian Parliamentary Debate 2026",
    dateText: "To be announced",
    category: "Flagship Event",
    venue: "ABES Engineering College",
    price: "Open to Teams",
    description:
      "Flagship 3v3 Asian Parliamentary debate tournament bringing together speakers across institutions for high-stakes motions and adjudication.",
    icon: <TbGavel className="text-4xl" />,
    size: "col-span-1 md:col-span-2 row-span-2",
    bg: "bg-gradient-to-br from-indigo-600 to-blue-700",
  },
  {
    _id: "showcase-2",
    title: "Weekly Mock Session",
    dateText: "Every Saturday",
    category: "Activity",
    venue: "Seminar Hall / AGORA Live",
    price: "Free for Members",
    description:
      "Weekly structured BP & AP sparring rounds with feedback from experienced adjudicators and society mentors.",
    icon: <TbMessage2 className="text-2xl" />,
    size: "col-span-1 row-span-1",
    bg: "bg-slate-900",
  },
  {
    _id: "showcase-3",
    title: "ATHENAEUM 1.0",
    dateText: "17th February 2025",
    category: "Conventional Debate",
    venue: "ABES Auditorium",
    price: "Society Pass",
    description:
      "Conventional format inter-departmental debate championship featuring policy, ethics, and technology motions.",
    icon: <TbTrophy className="text-2xl" />,
    size: "col-span-1 row-span-1",
    bg: "bg-slate-900",
  },
  {
    _id: "showcase-4",
    title: "Symposium — The Debate Workshop",
    dateText: "14th December 2025",
    category: "Workshop",
    venue: "ABES Engineering College",
    price: "Free Entry",
    description:
      "Hands-on bootcamp covering case construction, POI timing, whip speeches, and rebuttal frameworks.",
    icon: <TbCalendarEvent className="text-2xl" />,
    size: "col-span-1 md:col-span-2 row-span-1",
    bg: "bg-slate-800",
  },
];

const CARD_THEMES = [
  {
    size: "col-span-1 md:col-span-2 row-span-2",
    bg: "bg-gradient-to-br from-indigo-600 to-blue-700",
    icon: <TbGavel className="text-4xl" />,
  },
  {
    size: "col-span-1 row-span-1",
    bg: "bg-slate-900",
    icon: <TbMessage2 className="text-2xl" />,
  },
  {
    size: "col-span-1 row-span-1",
    bg: "bg-slate-900",
    icon: <TbTrophy className="text-2xl" />,
  },
  {
    size: "col-span-1 md:col-span-2 row-span-1",
    bg: "bg-slate-800",
    icon: <TbCalendarEvent className="text-2xl" />,
  },
];

const EventCard = ({ event, onSelect }) => {
  const formattedDate =
    event.dateText ||
    (event.date
      ? new Date(event.date).toLocaleDateString(undefined, {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "TBA");

  return (
    <motion.div
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className={`relative overflow-hidden rounded-[2rem] p-8 border border-white/10 flex flex-col justify-between group ${event.size} ${event.bg}`}
    >
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 blur-3xl rounded-full group-hover:bg-white/20 transition-all" />
      <div className="z-10">
        <div className="flex items-center gap-3 text-white">
          <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">{event.icon}</div>
          <span className="text-xs font-bold tracking-[0.2em] uppercase text-white/60">
            {event.category || "Live Event"}
          </span>
        </div>
        <h3
          className={`mt-6 font-bold text-white leading-tight ${
            event.size.includes("col-span-2") ? "text-3xl md:text-4xl" : "text-2xl"
          }`}
        >
          {event.title}
        </h3>
      </div>
      <div className="z-10 mt-4 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-white/50 uppercase font-medium text-[10px]">Date</span>
          <span className="text-white font-semibold">{formattedDate}</span>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect({ ...event, formattedDate })}
          className="px-5 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-blue-400 hover:text-white transition-colors"
        >
          Details
        </motion.button>
      </div>
    </motion.div>
  );
};

export default function Events() {
  const [events, setEvents] = useState(FALLBACK_EVENTS);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get("/api/events/all")
      .then((res) => {
        if (!active || !Array.isArray(res.data) || res.data.length === 0) return;
        const merged = res.data.slice(0, 4).map((ev, idx) => ({
          ...ev,
          category: ev.price || "Society Event",
          ...CARD_THEMES[idx % CARD_THEMES.length],
        }));
        if (merged.length < 4) {
          const extras = FALLBACK_EVENTS.slice(merged.length).map((fb, idx) => ({
            ...fb,
            ...CARD_THEMES[(merged.length + idx) % CARD_THEMES.length],
          }));
          setEvents([...merged, ...extras]);
        } else {
          setEvents(merged);
        }
      })
      .catch(() => {
        // Keep curated showcase events if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="events" className="py-24 px-6 min-h-screen rounded-xl mb-9">
      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent mb-16" />

      <div className="max-w-7xl mx-auto">
        <header className="mb-16">
          <h2 className="text-5xl md:text-7xl font-bold text-rose-600 tracking-tighter">
            Events & <br /> <span className="text-black underline decoration-blue-500/30">Activities</span>
          </h2>
          <p className="mt-6 text-slate-600 max-w-lg text-lg italic">
            "Join the motion. From high-stakes national tournaments to weekly skill-building sessions."
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 auto-rows-[250px] gap-6">
          {events.map((event) => (
            <EventCard key={event._id} event={event} onSelect={setSelectedEvent} />
          ))}
        </div>
      </div>

      {selectedEvent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setSelectedEvent(null)}
          />
          <div className="relative bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl border border-slate-200 z-10">
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
            <span className="text-[11px] font-black uppercase tracking-widest text-rose-600">
              {selectedEvent.category}
            </span>
            <h3 className="text-2xl font-black text-slate-900 mt-2 mb-4">{selectedEvent.title}</h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-6 whitespace-pre-wrap">
              {selectedEvent.description}
            </p>
            <div className="space-y-2 text-xs font-semibold text-slate-700 bg-slate-50 p-4 rounded-2xl mb-6">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-rose-600" />
                <span>Date: {selectedEvent.formattedDate}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-rose-600" />
                <span>Venue: {selectedEvent.venue || "ABES Engineering College"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Ticket size={14} className="text-rose-600" />
                <span>Entry: {selectedEvent.price || "Free"}</span>
              </div>
            </div>

            <div className="flex gap-3">
              {selectedEvent.registrationLink ? (
                <a
                  href={selectedEvent.registrationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-rose-600 text-white py-3 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-rose-700 transition"
                >
                  Register Now <ExternalLink size={16} />
                </a>
              ) : (
                <Link
                  to={
                    String(selectedEvent._id).startsWith("showcase-")
                      ? "/dashboard/events"
                      : `/dashboard/events/${selectedEvent._id}`
                  }
                  className="flex-1 bg-rose-600 text-white py-3 px-5 rounded-xl font-bold text-sm text-center hover:bg-rose-700 transition"
                >
                  View in Member Dashboard
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
