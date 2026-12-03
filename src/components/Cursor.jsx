import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia?.("(pointer: fine)")?.matches;
    if (!isFinePointer) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    document.body.style.cursor = "none";

    let mouseX = -100;
    let mouseY = -100;

    const move = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    window.addEventListener("mousemove", move);

    const ticker = () => {
      gsap.set(dot, { x: mouseX, y: mouseY });
      gsap.to(ring, { x: mouseX, y: mouseY, duration: 0.18, overwrite: "auto" });
    };

    gsap.ticker.add(ticker);

    const dotPulse = gsap.to(dot, {
      scale: 1.4,
      duration: 1,
      repeat: -1,
      yoyo: true,
      ease: "power1.inOut",
    });
    const ringSpin = gsap.to(ring, {
      rotate: 360,
      duration: 8,
      repeat: -1,
      ease: "none",
    });

    const handleClick = () => {
      gsap.fromTo(
        ring,
        { scale: 1 },
        { scale: 2.2, duration: 0.2, yoyo: true, repeat: 1 }
      );
    };

    const handleMouseOver = (e) => {
      if (e.target.closest("a, button")) {
        gsap.to(ring, { scale: 1.8, duration: 0.25 });
        gsap.to(dot, { backgroundColor: "#a855f7", duration: 0.25 });
      }
    };

    const handleMouseOut = (e) => {
      if (e.target.closest("a, button")) {
        gsap.to(ring, { scale: 1, duration: 0.25 });
        gsap.to(dot, { backgroundColor: "#22d3ee", duration: 0.25 });
      }
    };

    window.addEventListener("click", handleClick);
    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseout", handleMouseOut);

    return () => {
      document.body.style.cursor = "";
      window.removeEventListener("mousemove", move);
      window.removeEventListener("click", handleClick);
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      gsap.ticker.remove(ticker);
      dotPulse.kill();
      ringSpin.kill();
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className="hidden md:block fixed top-0 left-0 w-3 h-3 bg-cyan-400 rounded-full pointer-events-none z-[99999] -translate-x-1/2 -translate-y-1/2 shadow-[0_0_20px_#00ffff,0_0_40px_#00ffff]"
      />
      <div
        ref={ringRef}
        className="hidden md:block fixed top-0 left-0 w-14 h-14 rounded-full border-2 border-purple-500 pointer-events-none z-[99998] -translate-x-1/2 -translate-y-1/2 shadow-[0_0_30px_#a855f7]"
      />
    </>
  );
}
