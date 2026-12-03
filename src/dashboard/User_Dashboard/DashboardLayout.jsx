import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import DarkBackground from "../../components/DarkBackground";
import api, { getStoredUser, setStoredAuth } from "../../lib/api";

function DashboardLayout() {
  const [user, setUser] = useState(() => getStoredUser() || { username: "Member", email: "" });

  useEffect(() => {
    let active = true;
    const syncProfile = async () => {
      try {
        const { data } = await api.get("/api/auth/me");
        if (active && data?.user) {
          setUser(data.user);
          setStoredAuth(null, data.user);
        }
      } catch {
        // Fallback to localStorage user if offline
      }
    };
    syncProfile();

    const handleStorageSync = () => {
      const latest = getStoredUser();
      if (latest) setUser(latest);
    };
    window.addEventListener("local-storage-update", handleStorageSync);

    return () => {
      active = false;
      window.removeEventListener("local-storage-update", handleStorageSync);
    };
  }, []);

  return (
    <div className="relative min-h-screen">
      <DarkBackground />
      <div className="flex relative z-10">
        <Sidebar />
        <main className="flex-1 md:ml-64 min-h-screen pt-14 md:pt-0">
          <div className="p-6 lg:p-12">
            <Outlet context={{ user, setUser }} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
