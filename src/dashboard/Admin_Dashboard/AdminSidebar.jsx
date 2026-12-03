import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  MdDashboard,
  MdPeople,
  MdArticle,
  MdEventNote,
  MdAddBox,
  MdLogout,
  MdAdminPanelSettings,
  MdVideoCall,
  MdFormatListBulleted,
  MdMenu,
  MdClose,
  MdHome,
} from "react-icons/md";
import api, { clearStoredAuth } from "../../lib/api";

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [userCount, setUserCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get("/api/admin/stats");
      if (data?.success) {
        setUserCount(data.totalUsers);
      }
    } catch (err) {
      console.error("Sidebar stats fetch failed.", err);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStats();
    }, 0);
    window.addEventListener("user-data-update", fetchStats);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("user-data-update", fetchStats);
    };
  }, [fetchStats]);

  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: <MdDashboard /> },
    {
      name: "Manage Users",
      path: "/admin/users",
      icon: <MdPeople />,
      badge: userCount,
    },
    { name: "Blog Moderation", path: "/admin/blogs", icon: <MdArticle /> },
    { name: "Manage Events", path: "/admin/manage-events", icon: <MdEventNote /> },
    { name: "Create Event", path: "/admin/create-event", icon: <MdAddBox /> },
    { name: "Schedule Meeting", path: "/admin/schedule-briefing", icon: <MdVideoCall /> },
    { name: "Manage Meetings", path: "/admin/active-briefings", icon: <MdFormatListBulleted /> },
  ];

  const handleLogout = () => {
    clearStoredAuth();
    navigate("/login", { replace: true });
  };

  const isActiveRoute = (path) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800 px-4 flex items-center justify-between z-50">
        <span className="text-sm font-black uppercase tracking-widest text-white">AGORA Admin</span>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="text-white p-2"
          aria-label="Toggle admin sidebar"
        >
          {mobileOpen ? <MdClose size={22} /> : <MdMenu size={22} />}
        </button>
      </div>

      <aside
        className={`w-72 h-screen bg-slate-950 text-white flex flex-col p-6 fixed left-0 top-0 border-r border-slate-800 shadow-2xl z-40 transition-transform duration-300 ${
          mobileOpen ? "translate-x-0 pt-20" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="mb-10 flex items-center justify-between shrink-0 px-2">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/40">
              <MdAdminPanelSettings className="text-2xl" />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight leading-none text-white">
                Admin
              </h2>
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">
                Control Panel
              </span>
            </div>
          </div>
          <Link to="/" title="Public Site" className="text-slate-400 hover:text-white">
            <MdHome size={20} />
          </Link>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto pr-2 custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = isActiveRoute(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between p-3.5 rounded-xl transition-all duration-300 group ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/40 translate-x-1"
                    : "text-slate-400 hover:text-white hover:bg-slate-900"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={`text-xl ${isActive ? "text-white" : "group-hover:text-indigo-400"}`}>
                    {item.icon}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-widest">
                    {item.name}
                  </span>
                </div>

                {item.badge > 0 && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-md font-black min-w-[20px] text-center ${
                      isActive ? "bg-white text-indigo-600" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="pt-6 border-t border-slate-800 shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-4 text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all font-bold text-xs uppercase tracking-[0.2em] border border-transparent hover:border-rose-500/20 active:scale-95"
          >
            <MdLogout className="text-xl" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
