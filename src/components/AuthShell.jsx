import React from "react";
import { TbPodium } from "react-icons/tb";
import { Link } from "react-router-dom";
import Logo from "../assets/agora_logo.png";

export function IconButton({ children, text, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-lg border text-stone-600 flex items-center justify-center gap-x-2 w-1/2 p-3 rounded-md hover:bg-stone-50 transition"
    >
      {children}
      <span className="font-semibold text-base text-blue-600">{text}</span>
    </button>
  );
}

export function IconInput({ children, placeholder, type, value, onChange }) {
  return (
    <div className="flex items-center w-full relative h-12 border mt-4 rounded-md focus-within:border-[#a82a33] transition-all">
      <div className="w-14 absolute flex justify-center items-center">
        <span className="text-xl opacity-80 text-gray-500">{children}</span>
      </div>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full h-full pl-14 outline-none rounded-md"
        required
      />
    </div>
  );
}

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="w-full h-screen bg-slate-50 flex justify-center items-center overflow-hidden font-sans">
      <div className="rounded-2xl flex border w-11/12 max-w-screen-xl h-[90vh] overflow-hidden bg-white shadow-2xl">
        <div className="w-full lg:w-1/2 px-10 lg:px-20 py-10 overflow-y-auto">
          <Link to="/" className="inline-flex gap-x-1 items-center mb-6 hover:opacity-80 transition">
            <TbPodium className="text-[#a82a33] text-2xl" />
            <span className="font-black text-xl tracking-tighter">AGORA</span>
          </Link>

          <h1 className="text-3xl font-black text-neutral-900 italic uppercase tracking-tighter">
            {title}
          </h1>
          <p className="opacity-60 mt-2 font-medium">{subtitle}</p>
          {children}
        </div>

        <div className="hidden lg:flex w-1/2 bg-[#F5F0E6] flex-col items-center justify-center gap-10 border-l">
          <img src={Logo} alt="Agora Logo" className="max-w-xs object-contain" />
          <div className="text-center px-10">
            <h2 className="text-3xl font-black mb-2 italic uppercase tracking-tighter">
              Welcome to AGORA.
            </h2>
            <p className="font-bold text-gray-500 tracking-widest uppercase text-xs">
              Express • Debate • Lead
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
