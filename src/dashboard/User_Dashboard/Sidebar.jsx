import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom"; // Added useNavigate
import { LayoutDashboard, FileText, Calendar, Settings, Bookmark, BarChart2, HelpCircle, LogOut } from "lucide-react";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate(); // Initialize navigate

  const menuItems = [
    { name: "Overview", path: "/dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "Blogs", path: "/dashboard/blogs", icon: <FileText size={20} /> },
    { name: "My Blogs", path: "/dashboard/myblogs", icon: <FileText size={20} /> },
    { name: "Events", path: "/dashboard/events", icon: <Calendar size={20} /> }, 
    { name: "Meetings", path: "/dashboard/meetings", icon: <meeting size={20} /> },
    { name: "Analytics", path: "/dashboard/analytics", icon: <BarChart2 size={20} /> },
    { name: "Settings", path: "/dashboard/settings", icon: <Settings size={20} /> },
    { name: "Help", path: "/dashboard/help", icon: <HelpCircle size={20} /> },
  ];

  // Logic to handle logout across the current tab
  const handleLogout = () => {
    localStorage.removeItem("user"); //
    localStorage.removeItem("token"); //
    
    // Manually trigger the event so App.jsx re-renders
    window.dispatchEvent(new Event("storage")); 
    
    navigate("/login", { replace: true }); // Redirect to login
  };

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 bg-black/20 backdrop-blur-xl border-r border-white/10 p-6 flex flex-col z-40">
      <div className="mb-10 px-4">
        <h1 className="text-2xl font-black italic tracking-tighter text-white uppercase leading-none">AGORA</h1>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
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

      {/* Linked the handleLogout function to the button */}
      <button 
        onClick={handleLogout} 
        className="flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-2xl transition-all mt-auto font-bold text-sm uppercase tracking-widest active:scale-95"
      >
        <LogOut size={20} />
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;