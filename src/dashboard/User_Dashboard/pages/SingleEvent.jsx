import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Calendar, MapPin, Ticket, ExternalLink, ImageOff, Info } from "lucide-react";

function SingleEvent() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`http://localhost:4005/api/events/single/${id}`)
      .then(res => {
        setEvent(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Fetch error details:", err);
        setError(true);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="p-20 text-white animate-pulse font-mono tracking-widest text-center">LOADING AGORA EVENT...</div>;
  
  if (error || !event) return (
    <div className="p-20 text-center">
      <div className="text-red-500 text-xl font-bold mb-4 italic uppercase">Error loading event details.</div>
      <p className="text-gray-500 font-mono text-sm">Verify the backend is running on port 4005 and the event ID is correct.</p>
    </div>
  );

  const eventDate = new Date(event.date);
  const isExpired = eventDate < new Date();

  return (
    <div className="p-8 text-white max-w-6xl mx-auto min-h-screen">
      <div className="flex flex-col lg:flex-row gap-12">
        
        {/* Poster Section */}
        <div className="lg:w-1/2">
          <div className="sticky top-8"> {/* Keeps poster visible while scrolling long descriptions */}
            {event.poster ? (
              <img 
                src={event.poster} 
                className="w-full rounded-[40px] shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10 object-cover" 
                alt="Event Poster" 
                onError={(e) => { e.target.src = "https://via.placeholder.com/800x1000?text=Poster+Format+Error"; }}
              />
            ) : (
              <div className="w-full aspect-[3/4] bg-white/5 rounded-[40px] flex flex-col items-center justify-center border border-dashed border-white/20">
                <ImageOff size={48} className="text-gray-600 mb-4" />
                <p className="text-gray-500 font-mono uppercase text-xs">No Poster Available</p>
              </div>
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="flex-1 space-y-8">
          <div>
            <h1 className="text-5xl font-black uppercase tracking-tighter mb-6 leading-tight">
              {event.title}
            </h1>
            
            {/* FIXED: whitespace-pre-wrap preserves your pasted paragraphs */}
            <div className="bg-white/[0.02] border border-white/5 p-8 rounded-[35px]">
               <h3 className="text-blue-500 font-mono text-xs uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                 <Info size={14}/> Event Description
               </h3>
               <p className="text-gray-300 text-lg leading-relaxed whitespace-pre-wrap font-medium">
                {event.description}
               </p>
            </div>
          </div>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 gap-4 bg-white/5 p-8 rounded-[30px] border border-white/10 font-mono text-sm uppercase tracking-wider">
            <div className="flex items-center gap-4">
              <MapPin className="text-blue-500" size={20} />
              <span><strong>Venue:</strong> {event.venue || "ABES Engineering College"}</span>
            </div>
            <div className="flex items-center gap-4">
              <Ticket className="text-blue-500" size={20} />
              <span><strong>Price:</strong> {event.price || "Free Entry"}</span>
            </div>
            <div className="flex items-center gap-4 text-blue-400 font-bold">
              <Calendar size={20} />
              <span><strong>Date:</strong> {eventDate.toLocaleString()}</span>
            </div>
          </div>

          {/* Additional Info Section */}
          {event.otherDetails && (
             <div className="p-6 bg-blue-500/5 rounded-2xl border border-blue-500/10">
               <h3 className="text-xs font-bold text-blue-400 mb-2 uppercase tracking-widest">Speaker / Special Instructions</h3>
               <p className="text-gray-400 text-sm whitespace-pre-wrap">{event.otherDetails}</p>
             </div>
          )}
          
          {/* Action Button */}
          <div className="mt-10">
            {!isExpired ? (
              <a 
                href={event.registrationLink} 
                target="_blank" 
                rel="noreferrer"
                className="group flex items-center justify-center gap-3 bg-white text-black py-6 rounded-[25px] font-black uppercase tracking-[0.3em] transition-all hover:bg-blue-600 hover:text-white active:scale-95"
              >
                Register Now <ExternalLink size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </a>
            ) : (
              <div className="p-6 bg-red-500/10 text-red-500 text-center rounded-[25px] border border-red-500/20 font-black uppercase tracking-widest italic">
                Event Expired - Registration Closed
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SingleEvent;