import React, { useEffect, useState } from "react";
import axios from "axios";
import { Calendar, MapPin, Ticket, ExternalLink, Clock } from "lucide-react";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get("http://localhost:4005/api/events");
        setEvents(res.data);
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  if (loading) return <div className="text-white p-10 font-mono italic">LOADING AGORA EVENTS...</div>;

  return (
    <div className="p-8 text-white min-h-screen">
      <header className="mb-12">
        <h1 className="text-5xl font-black italic uppercase tracking-tighter">Live Events</h1>
        <p className="text-blue-400 font-mono text-sm tracking-[0.3em] mt-2">SOCIETY ROUNDS & SESSIONS</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {events.map((event) => (
          <div key={event._id} className="bg-white/5 border border-white/10 rounded-[40px] overflow-hidden group hover:border-blue-500/50 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10">
            {/* Poster Section */}
            <div className="h-60 w-full relative overflow-hidden">
              <img 
                src={event.poster || "https://via.placeholder.com/400x300?text=AGORA+EVENT"} 
                alt={event.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute top-5 right-5 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                <span className="flex items-center gap-2 text-xs font-bold text-blue-400 italic">
                  <Ticket size={14} /> {event.price || "Free"}
                </span>
              </div>
            </div>

            {/* Content Section */}
            <div className="p-8 space-y-4">
              <h2 className="text-2xl font-black uppercase tracking-tight leading-none">{event.title}</h2>
              
              <div className="space-y-2 text-gray-400 text-sm font-medium">
                <div className="flex items-center gap-3">
                  <Calendar size={16} className="text-blue-500" />
                  <span>{new Date(event.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-blue-500" />
                  <span>{new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={16} className="text-blue-500" />
                  <span>{event.venue || "ABES Engineering College"}</span>
                </div>
              </div>

              <p className="text-gray-500 text-sm line-clamp-3 leading-relaxed italic">
                {event.description}
              </p>

              <div className="pt-4">
                <a 
                  href={event.registrationLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full bg-white text-black py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-blue-500 hover:text-white transition-all active:scale-95"
                >
                  Register Now <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Events;