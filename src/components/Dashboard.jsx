import React from "react";
import { TbPodium } from "react-icons/tb";
import { getStoredUser } from "../lib/api";

function Dashboard() {
  const user = getStoredUser();

  return (
    <div className="w-full h-screen bg-slate-50 flex flex-col items-center justify-center">
      <div className="bg-white p-10 rounded-2xl shadow-xl text-center">
        <TbPodium className="text-4xl mb-4 text-black mx-auto" />
        <h1 className="text-3xl font-bold mb-2">Welcome {user?.username || "User"}!</h1>
        <p className="text-gray-600">Your email: {user?.email}</p>
      </div>
    </div>
  );
}

export default Dashboard;
