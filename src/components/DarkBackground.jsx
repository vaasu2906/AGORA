import React from "react";

const STARS = Array.from({ length: 80 }, (_, i) => ({
  id: i,
  size: `${((i * 17) % 20) / 10 + 1}px`,
  top: `${(i * 37) % 100}%`,
  left: `${(i * 53) % 100}%`,
  duration: `${((i * 13) % 10) + 5}s`,
  delay: `${((i * 7) % 50) / 10}s`,
}));

const DarkBackground = () => {
  return (
    <div className="fixed inset-0 bg-black z-0 overflow-hidden pointer-events-none">
      {STARS.map((star) => (
        <div
          key={star.id}
          className="absolute bg-white rounded-full opacity-70 animate-star"
          style={{
            width: star.size,
            height: star.size,
            top: star.top,
            left: star.left,
            animationDuration: star.duration,
            animationDelay: star.delay,
          }}
        />
      ))}
    </div>
  );
};

export default DarkBackground;
