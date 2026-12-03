import React from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import DarkBackground from "../../components/DarkBackground";

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen text-white relative overflow-hidden bg-gray-950 font-sans">
      <div className="fixed inset-0 z-0">
        <DarkBackground />
      </div>

      <AdminSidebar />

      <div className="flex-1 md:ml-72 relative z-10 w-full md:w-[calc(100%-18rem)] min-w-0 pt-14 md:pt-0">
        <main className="p-6 md:p-12 min-h-screen">
          <div className="max-w-7xl mx-auto relative">
            <div className="absolute -top-20 -right-20 w-80 h-80 bg-indigo-600/5 blur-[100px] pointer-events-none rounded-full z-0" />
            <div className="relative z-10">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
