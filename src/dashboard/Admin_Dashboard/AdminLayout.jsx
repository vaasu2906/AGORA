import React from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { 
  MdDashboard, 
  MdPeople, 
  MdArticle, 
  MdEvent, 
  MdEditNote, 
  MdLogout, 
  MdAdminPanelSettings,
  MdVideoCall // New icon for Meetings
} from "react-icons/md";
import DarkBackground from "../../components/DarkBackground";

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: <MdDashboard /> },
    { name: "Manage Users", path: "/admin/users", icon: <MdPeople /> },
    { name: "Blog Review", path: "/admin/blogs", icon: <MdArticle /> },
    { name: "Manage Events", path: "/admin/manage-events", icon: <MdEditNote /> },
    { name: "Create Event", path: "/admin/create-event", icon: <MdEvent /> },
    { name: "Meetings", path: "/admin/meetings", icon: <MdVideoCall /> }, // Integrated Meetings
  ];

  const handleLogout = () => {
    // 1. Clear credentials
    localStorage.removeItem("user");
    localStorage.removeItem("token"); 

    // 2. Force App.jsx to detect logout immediately in this tab
    window.dispatchEvent(new Event("storage"));

    // 3. Redirect to login
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen text-white relative overflow-hidden bg-gray-950">
      {/* Global Background Layer */}
      <div className="fixed inset-0 z-0">
        <DarkBackground />
      </div>

      {/* FIXED SIDEBAR: w-72 (288px) */}
      <aside className="w-72 bg-black/40 backdrop-blur-xl flex flex-col p-6 fixed left-0 top-0 h-full border-r border-white/5 z-50">
        <div className="mb-12 flex items-center gap-4 shrink-0">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/40 shrink-0">
            <MdAdminPanelSettings className="text-2xl" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-black tracking-tight uppercase leading-none truncate text-white">Agora</h2>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest truncate">Admin Suite</span>
          </div>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = item.path === "/admin" 
              ? location.pathname === "/admin" 
              : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-200 whitespace-nowrap group ${
                  isActive
                    ? "bg-white/10 text-white border border-white/10 shadow-lg"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span className={`text-xl shrink-0 ${isActive ? "text-indigo-400" : "text-gray-500 group-hover:text-indigo-300"}`}>
                  {item.icon}
                </span>
                <span className="font-bold text-xs uppercase tracking-widest">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-8 flex items-center justify-center gap-3 p-4 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all duration-300 border border-red-500/20 shrink-0 active:scale-95"
        >
          <MdLogout size={18} /> Logout
        </button>
      </aside>

      {/* MAIN CONTENT AREA: Properly offset by ml-72 to avoid overlapping */}
      <div className="flex-1 ml-72 relative z-10 w-[calc(100%-18rem)]">
        <main className="p-8 md:p-12 min-h-screen">
          <div className="max-w-7xl mx-auto">
            <Outlet /> {/* Content for AdminMeetings or ManageEvents renders here */}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;