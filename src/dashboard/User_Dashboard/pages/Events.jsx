import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { MapPin, ArrowRight, Loader2, ImageOff, AlignLeft } from "lucide-react";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get("http://localhost:4005/api/events/all")
      .then(res => {
        setEvents(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching events:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-white gap-4">
        <Loader2 className="animate-spin text-blue-500" size={40} />
        <p className="font-mono italic uppercase tracking-widest">Fetching Society Events...</p>
      </div>
    );
  }

  return (
    <div className="p-8 text-white min-h-screen">
      <header className="mb-10">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter">AGORA Events</h1>
        <p className="text-blue-400 font-mono text-xs tracking-widest mt-2 uppercase">Live Society Rounds</p>
      </header>
      
      <div className="grid grid-cols-1 gap-6">
        {events && events.length > 0 ? (
          events.map((event) => (
            <div key={event._id} className="bg-white/5 border border-white/10 rounded-[30px] p-6 flex flex-col md:flex-row items-center gap-8 hover:border-blue-500/50 transition-all duration-300">
              
              {/* Event Poster Container */}
              <div className="w-full md:w-56 h-40 overflow-hidden rounded-3xl border border-white/10 bg-black/20 flex items-center justify-center shrink-0">
                {event.poster ? (
                  <img 
                    src={event.poster} 
                    className="w-full h-full object-cover" 
                    alt={event.title} 
                    onError={(e) => { 
                      e.target.onerror = null; 
                      e.target.src = "https://via.placeholder.com/400x225?text=Poster+Error"; 
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center text-gray-600">
                    <ImageOff size={24} />
                    <span className="text-[10px] uppercase font-bold mt-1">No Image</span>
                  </div>
                )}
              </div>
              
              {/* Event Text Content */}
              <div className="flex-1 text-center md:text-left min-w-0">
                <h2 className="text-2xl font-black uppercase tracking-tight leading-none mb-3">{event.title}</h2>
                
                {/* Description Preview: Preserves formatting but limits length for list view */}
                <p className="text-gray-400 text-sm mb-4 line-clamp-2 whitespace-pre-wrap italic">
                  {event.description}
                </p>

                <div className="flex flex-wrap justify-center md:justify-start gap-5">
                  <p className="text-gray-400 text-xs flex items-center gap-2 font-mono uppercase tracking-widest">
                    <MapPin size={14} className="text-blue-500" /> {event.venue || "ABES Engineering College"}
                  </p>
                  <p className="text-blue-400 text-xs font-mono uppercase tracking-widest">
                    {event.date ? new Date(event.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : "Date TBD"}
                  </p>
                </div>
              </div>

              {/* View Button */}
              <button 
                onClick={() => navigate(`/dashboard/events/${event._id}`)}
                className="w-full md:w-auto bg-white text-black px-8 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-500 hover:text-white transition-all active:scale-95 shadow-lg shadow-white/5 flex items-center justify-center gap-2"
              >
                View Details <ArrowRight size={16} />
              </button>
            </div>
          ))
        ) : (
          <div className="p-20 text-center border border-dashed border-white/10 rounded-[40px] bg-white/[0.02]">
            <p className="text-gray-500 font-mono italic">No events currently scheduled. Check back later.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Events;