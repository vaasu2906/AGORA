import React from "react";

const STAR_DATA = Array.from({ length: 80 }, (_, i) => ({
  id: i,
  size: `${((i * 19) % 20) / 10 + 1}px`,
  left: `${(i * 47) % 100}%`,
  top: `${(i * 61) % 100}%`,
  duration: `${((i * 17) % 30) + 20}s`,
  delay: `${-((i * 13) % 50)}s`,
}));

const StarBG = () => {
  return (
    <div className="fixed inset-0 z-[-1] bg-[#020617] overflow-hidden pointer-events-none">
      {STAR_DATA.map((star) => (
        <div
          key={star.id}
          className="absolute bg-white rounded-full opacity-30 animate-pulse"
          style={{
            width: star.size,
            height: star.size,
            left: star.left,
            top: star.top,
            animation: `move-stars ${star.duration} linear infinite`,
            animationDelay: star.delay,
          }}
        />
      ))}
      <style>{`
        @keyframes move-stars {
          from { transform: translateY(0); }
          to { transform: translateY(-1000px); }
        }
      `}</style>
    </div>
  );
};

export default StarBG;
