import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import DarkBackground from "../../components/DarkBackground";

function DashboardLayout() {
  // Pulling user from localStorage as you've set it up
  const user = JSON.parse(localStorage.getItem("user")) || { 
    name: "Vasu Singhal", 
    email: "vasusinghal2906@gmail.com" 
  };

  return (
    <div className="relative min-h-screen">
      <DarkBackground />
      <div className="flex relative z-10">
        {/* The Sidebar needs the 'Events' link added inside its own file */}
        <Sidebar /> 
        
        {/* The ml-64 must match your Sidebar width */}
        <main className="flex-1 ml-64 min-h-screen">
          <div className="p-8 lg:p-12">
            {/* This is where the Events.jsx content will appear */}
            <Outlet context={{ user }} /> 
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;