import { TbPodium } from "react-icons/tb";
import { FaInstagram } from "react-icons/fa6";

function Herosection() {
  return (
    <section id="home" className="relative min-h-[80vh] flex items-center justify-center text-center overflow-hidden">
      
      {/* CONTENT */}
      
      <div className="relative z-10 flex flex-col items-center px-4 pt-16">

        {/* ICON + TITLE */}
        <div className="flex items-center gap-3 mb-6 px-5 py-2 border border-stone-400/60 rounded-full bg-white/40 backdrop-blur-md">
          <TbPodium className="text-3xl text-orange-600" />
          <h1 className="font-bold text-lg tracking-wide">
            Agora: The Debating Society
          </h1>
        </div>

        {/* MAIN TAGLINE */}
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight">
          Where{" "}
          <span className="text-orange-600">
            “because I said so”
          </span>{" "}
          isn’t a valid argument
        </h2>

        {/* SUBTAGLINE */}
        <p className="mt-6 text-lg sm:text-xl font-medium text-neutral-700">
          Where ideas collide and futures emerge
        </p>

        {/* FOLLOW / CONNECT BUTTON */}
        <div className="mt-10">
          <a
            href="https://www.instagram.com/abesec.agora/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block"
          >
            <div
              className="
                flex items-center gap-2
                px-7 py-3
                rounded-full
                bg-gradient-to-r from-rose-900 via-red-700 to-rose-600
                text-white text-sm font-semibold tracking-wide
                hover:scale-105
                transition-transform duration-300
              "
            >
              <span>Connect & Learn</span>
              <FaInstagram size={18} />
            </div>
          </a>
        </div>

        {/* ABOUT AGORA PREVIEW */}
        <div id="about" className="flex items-center gap-3 mt-16 mb-4 px-5 py-2 border border-stone-400/60 rounded-full bg-white/40 backdrop-blur-md">
          <TbPodium className="text-3xl text-orange-600" />
          <h2 className="font-bold text-lg tracking-wide">
            About Agora
          </h2>
        </div>

        <div className="max-w-2xl">
          <h3 className="font-semibold text-lg">
            A student-run platform dedicated to debate, dialogue, and critical thinking.
          </h3>
          <p className="font-medium text-sm mt-3 text-neutral-700">
            Connect, question, and grow with a community driven by ideas.
          </p>
        </div>

      </div>
    </section>
  );
}

export default Herosection;
