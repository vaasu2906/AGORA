import React from "react";

const DarkBackground = () => {
  return (
    <div className="fixed inset-0 bg-black z-0 overflow-hidden">
      {[...Array(80)].map((_, i) => (
        <div
          key={i}
          className="absolute bg-white rounded-full opacity-70 animate-star"
          style={{
            width: `${Math.random() * 2 + 1}px`,
            height: `${Math.random() * 2 + 1}px`,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${Math.random() * 10 + 5}s`,
            animationDelay: `${Math.random() * 5}s`,
          }}
        ></div>
      ))}
    </div>
  );
};

export default DarkBackground;