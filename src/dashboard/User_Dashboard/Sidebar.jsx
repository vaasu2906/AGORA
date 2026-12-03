import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Calendar,
  Settings,
  BarChart2,
  HelpCircle,
  LogOut,
  Video,
  Bot,
  Menu,
  X,
  Home,
} from "lucide-react";
import { clearStoredAuth } from "../../lib/api";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { name: "Overview", path: "/dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "Blogs", path: "/dashboard/blogs", icon: <FileText size={20} /> },
    { name: "My Blogs", path: "/dashboard/myblogs", icon: <FileText size={20} /> },
    { name: "Events", path: "/dashboard/events", icon: <Calendar size={20} /> },
    { name: "Meetings", path: "/dashboard/meetings", icon: <Video size={20} /> },
    { name: "AI Practice", path: "/dashboard/ai-practice", icon: <Bot size={20} className="text-indigo-400" /> },
    { name: "Analytics", path: "/dashboard/analytics", icon: <BarChart2 size={20} /> },
    { name: "Settings", path: "/dashboard/settings", icon: <Settings size={20} /> },
    { name: "Help", path: "/dashboard/help", icon: <HelpCircle size={20} /> },
  ];

  const handleLogout = () => {
    clearStoredAuth();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-slate-950/90 backdrop-blur-xl border-b border-white/10 px-4 flex items-center justify-between z-50">
        <span className="text-lg font-black italic tracking-tighter text-white uppercase">AGORA</span>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="text-white p-2"
          aria-label="Toggle sidebar"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <aside
        className={`w-64 h-screen fixed left-0 top-0 bg-black/75 md:bg-black/30 backdrop-blur-xl border-r border-white/10 p-6 flex flex-col z-40 transition-transform duration-300 ${
          mobileOpen ? "translate-x-0 pt-20" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="mb-8 px-4 flex items-center justify-between">
          <h1 className="text-2xl font-black italic tracking-tighter text-white uppercase leading-none">
            AGORA
          </h1>
          <Link
            to="/"
            title="Home"
            className="text-gray-400 hover:text-white transition-colors"
          >
            <Home size={16} />
          </Link>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive =
              item.path === "/dashboard"
                ? location.pathname === "/dashboard"
                : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 ${
                  isActive
                    ? "bg-white text-black shadow-lg shadow-white/10"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.icon}
                <span className="font-bold text-sm tracking-tight">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-2xl transition-all mt-4 font-bold text-sm uppercase tracking-widest active:scale-95"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}

export default Sidebar;
