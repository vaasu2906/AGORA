import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  MdDashboard, 
  MdPeople, 
  MdArticle, 
  MdEventNote, 
  MdAddBox,    
  MdAnalytics,
  MdSettings,
  MdLogout,
  MdAdminPanelSettings,
  MdVideoCall // Added for Meetings
} from "react-icons/md";

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: <MdDashboard /> },
    { name: "Manage Users", path: "/admin/users", icon: <MdPeople /> },
    { name: "Blog Moderation", path: "/admin/blogs", icon: <MdArticle /> },
    { name: "Manage Events", path: "/admin/manage-events", icon: <MdEventNote /> },
    { name: "Create Event", path: "/admin/create-event", icon: <MdAddBox /> },
    { name: "Meetings", path: "/admin/meetings", icon: <MdVideoCall /> }, // New Tab
    { name: "Analytics", path: "/admin/analytics", icon: <MdAnalytics /> },
    { name: "Settings", path: "/admin/settings", icon: <MdSettings /> },
  ];

  const handleLogout = () => {
    // 1. Clear credentials
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    // 2. Force App.jsx to re-run the useEffect by dispatching a storage event
    window.dispatchEvent(new Event("storage"));

    // 3. Redirect and replace history so they can't go back
    navigate("/login", { replace: true });
  };

  return (
    <div className="w-72 h-screen bg-slate-950 text-white flex flex-col p-6 fixed left-0 top-0 border-r border-slate-800 shadow-lg z-50">
      <div className="mb-10 flex items-center gap-4">
        <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/40">
          <MdAdminPanelSettings className="text-2xl" />
        </div>
        <div>
          <h2 className="text-lg font-black uppercase tracking-tight leading-none">Agora</h2>
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Admin Suite</span>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-300 group ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/40"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <span className={`text-xl ${isActive ? "text-white" : "group-hover:text-indigo-400"}`}>
                {item.icon}
              </span>
              <span className="text-xs font-bold uppercase tracking-widest">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="mt-auto flex items-center gap-3 p-4 text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all font-bold text-xs uppercase tracking-[0.2em] border border-transparent hover:border-rose-500/20"
      >
        <MdLogout className="text-xl" /> Logout
      </button>
    </div>
  );
};

export default AdminSidebar;