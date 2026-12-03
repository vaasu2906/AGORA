import { useEffect, useRef } from "react";
import gsap from "gsap";


// Animations using GSAP
export default function Cursor() {
    const dotRef=useRef(null);
    const ringRef=useRef(null);

    useEffect(()=>{
        const dot=dotRef.current;
        const ring=ringRef.current;

        document.body.style.cursor="none";

        // store cursor position
        let mouseX=0;
        let mouseY=0;

        
        // update cursor position
        const move=(e)=>{
            mouseX=e.clientX;
            mouseY=e.clientY;
        };

        window.addEventListener("mousemove",move);

        const ticker=()=>{
            gsap.set(dot,{
                x:mouseX,
                y:mouseY
            });

            gsap.to(ring,{
                x:mouseX,
                y:mouseY
            });

        };

        gsap.ticker.add(ticker);

        gsap.to(dot,{
            scale:1.4, duration:1,repeat:-1,yoyo:true, ease:"power1.inOut"
        });
        gsap.to(ring,{
            rotate:360,duration:8,repeat:1,ease:"none"
        });

        // On click effect

        const handleClick=()=>{
            gsap.fromTo(
                ring,{
                    scale:1},
                    {
                        scale:2.5,
                        duration:0.2,
                        yoyo:true,repeat:1
                    }
            );
        };

        window.addEventListener("click",handleClick);

        // Hovering effect

    const hoverElements = document.querySelectorAll("a, button");

    const handleEnter = () => {
      gsap.to(ring, { scale: 1.8, duration: 0.3 });
      gsap.to(dot, { backgroundColor: "#a855f7", duration: 0.3 });
    };

    const handleLeave = () => {
      gsap.to(ring, { scale: 1, duration: 0.3 });
      gsap.to(dot, { backgroundColor: "#22d3ee", duration: 0.3 });
    };

    // Attach hover events to all buttons and links
    hoverElements.forEach((el) => {
      el.addEventListener("mouseenter", handleEnter);
      el.addEventListener("mouseleave", handleLeave);
    });



    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("click", handleClick);
      gsap.ticker.remove(ticker);

      hoverElements.forEach((el) => {
        el.removeEventListener("mouseenter", handleEnter);
        el.removeEventListener("mouseleave", handleLeave);
      });
    };

  }, []);
 return (
    <>
      {/* Glowing inner dot */}
      <div
        ref={dotRef}
        className="
          fixed
          top-0 left-0
          w-3 h-3
          bg-cyan-400
          rounded-full
          pointer-events-none
          z-[99999]
          -translate-x-1/2 -translate-y-1/2
          shadow-[0_0_20px_#00ffff,0_0_40px_#00ffff]
        "
      />

      {/* Outer animated ring */}
      <div
        ref={ringRef}
        className="
          fixed
          top-0 left-0
          w-14 h-14
          rounded-full
          border-2 border-purple-500
          pointer-events-none
          z-[99998]
          -translate-x-1/2 -translate-y-1/2
          shadow-[0_0_30px_#a855f7]
        "
      />
    </>
  );
}