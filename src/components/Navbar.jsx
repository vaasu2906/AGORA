import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AGORA from "../assets/agora_logo.png";
import { navItems } from "../constants";
import { clearStoredAuth, getStoredUser } from "../lib/api";

const Navbar = () => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [user, setUser] = useState(() => getStoredUser());
  const navigate = useNavigate();

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    window.addEventListener("storage", syncUser);
    window.addEventListener("local-storage-update", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("local-storage-update", syncUser);
    };
  }, []);

  const toggleNavbar = () => {
    setMobileDrawerOpen((prev) => !prev);
  };

  const handleLogout = () => {
    clearStoredAuth();
    setMobileDrawerOpen(false);
    navigate("/login");
  };

  const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <nav className="sticky top-0 z-50 w-full py-3 bg-stone-500/80 backdrop-blur-lg shadow-md border-b border-neutral-700/40">
      <div className="container px-4 mx-auto lg:text-sm">
        <div className="flex items-center justify-between">
          <Link to="/">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center flex-shrink-0 cursor-pointer"
            >
              <img className="h-12 w-12 mr-2" src={AGORA} alt="AGORA Logo" />
              <span className="text-xl tracking-tight font-bold text-black">AGORA</span>
            </motion.div>
          </Link>

          <ul className="hidden lg:flex space-x-10 px-8 py-2 border border-neutral-700/40 rounded-full bg-stone-400/40 hover:bg-stone-400/60 transition-all duration-300">
            {navItems.map((item, index) => (
              <li key={index}>
                <a
                  href={item.href}
                  className="font-medium text-neutral-100 hover:text-white transition relative group"
                >
                  {item.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-rose-500 transition-all duration-300 group-hover:w-full" />
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  className="py-2 px-4 bg-gradient-to-r from-rose-600 to-rose-800 text-white rounded-md hover:brightness-110 transition shadow-lg shadow-rose-900/20 font-medium"
                >
                  {user.role === "admin" ? "Admin Suite" : "Dashboard"}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-2 px-4 border border-white/30 bg-stone-900/60 text-white rounded-md hover:bg-stone-900 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="py-2 px-4 border border-white/20 bg-gradient-to-r from-rose-600 to-rose-800 text-white rounded-md hover:brightness-110 transition"
                >
                  LogIn
                </Link>
                <Link
                  to="/register"
                  className="py-2 px-4 bg-gradient-to-r from-rose-600 to-rose-800 text-white rounded-md hover:brightness-110 transition shadow-lg shadow-rose-900/20"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <div className="lg:hidden md:flex flex-col justify-end text-white">
            <button onClick={toggleNavbar} className="p-2 outline-none" aria-label="Toggle menu">
              {mobileDrawerOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileDrawerOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="fixed right-0 left-0 top-[72px] z-20 bg-stone-600/95 backdrop-blur-2xl w-full p-12 flex flex-col justify-center items-center lg:hidden border-b border-white/10"
            >
              <ul className="text-center w-full">
                {navItems.map((item, index) => (
                  <motion.li
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={index}
                    className="py-4 border-b border-white/5 last:border-none"
                  >
                    <a
                      href={item.href}
                      className="text-xl text-white font-medium hover:text-rose-400 transition"
                      onClick={toggleNavbar}
                    >
                      {item.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
              <div className="flex flex-col gap-4 mt-8 w-full max-w-xs">
                {user ? (
                  <>
                    <Link
                      to={dashboardPath}
                      className="py-3 text-center bg-gradient-to-r from-rose-600 to-rose-800 text-white rounded-xl font-bold"
                      onClick={toggleNavbar}
                    >
                      {user.role === "admin" ? "Admin Suite" : "Dashboard"}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="py-3 text-center border border-white/20 text-white rounded-xl"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="py-3 text-center border bg-gradient-to-r border-white/20 text-white rounded-xl"
                      onClick={toggleNavbar}
                    >
                      LogIn
                    </Link>
                    <Link
                      to="/register"
                      className="py-3 text-center bg-gradient-to-r from-rose-600 to-rose-800 text-white rounded-xl font-bold hover:bg-rose-700 transition"
                      onClick={toggleNavbar}
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Navbar;
