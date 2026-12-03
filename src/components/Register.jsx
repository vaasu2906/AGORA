import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaLinkedin } from "react-icons/fa6";
import { MdOutlineMailOutline, MdOutlinePersonOutline } from "react-icons/md";
import { RiLockPasswordLine } from "react-icons/ri";
import { TbPodium } from "react-icons/tb";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../assets/agora_logo.png";

// Reusable Icon Button Component
function IconButton({ children, text, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-lg border text-stone-600 flex items-center justify-center gap-x-2 w-1/2 p-3 rounded-md hover:bg-stone-50 transition"
    >
      {children}
      <span className="font-semibold text-base text-blue-600">
        {text}
      </span>
    </button>
  );
}

// Reusable Icon Input Component
function IconInput({ children, placeholder, type, value, onChange }) {
  return (
    <div className="flex items-center w-full relative h-12 border mt-4 rounded-md focus-within:border-[#a82a33] transition-all">
      <div className="w-14 absolute flex justify-center items-center">
        <span className="text-xl opacity-80 text-gray-500">
          {children}
        </span>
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

function Register() {
  const navigate = useNavigate();

  // State matching backend User Model fields
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault(); // Prevent page reload
    
    if (!username || !email || !password) {
      alert("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      // Endpoint updated to /register to match Backend auth.js
      const response = await fetch(
        "http://localhost:4005/api/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, email, password }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert(data.message || "Account created successfully! Please login.");
        navigate("/login");
      } else {
        // Displays specific backend errors (e.g., "Email already exists")
        alert(data.message || "Signup Failed");
      }

    } catch (error) {
      console.error("Signup Connection Error:", error);
      alert("Server Error: Ensure backend is running on port 4005");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    window.location.href = "http://localhost:4005/api/auth/google";
  };

  const handleLinkedInSignup = () => {
    window.location.href = "http://localhost:4005/api/auth/linkedin";
  };

  return (
    <div className="w-full h-screen bg-slate-50 flex justify-center items-center overflow-hidden font-sans">
      <div className="rounded-2xl flex border w-11/12 max-w-screen-xl h-[90vh] overflow-hidden bg-white shadow-2xl">

        {/* LEFT SIDE: FORM */}
        <div className="w-full lg:w-1/2 px-10 lg:px-20 py-10 overflow-y-auto">
          <div className="flex gap-x-1 items-center mb-6">
            <TbPodium className="text-[#a82a33] text-2xl" />
            <span className="font-black text-xl tracking-tighter">AGORA</span>
          </div>

          <h1 className="text-3xl font-black text-neutral-900 italic uppercase tracking-tighter">
            Create an Account.
          </h1>

          <p className="opacity-60 mt-2 font-medium">
            Join the AGORA debating society and lead the conversation.
          </p>

          <div className="flex gap-x-5 mt-8">
            <IconButton text="Google" onClick={handleGoogleSignup}>
              <FcGoogle />
            </IconButton>

            <IconButton text="LinkedIn" onClick={handleLinkedInSignup}>
              <FaLinkedin className="text-[#0A66C2]" />
            </IconButton>
          </div>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-200"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-4 text-gray-400 font-bold tracking-widest">Or continue with E-mail</span>
            </div>
          </div>

          <form onSubmit={handleSignup} className="space-y-2">
            <IconInput
              placeholder="Full Name"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            >
              <MdOutlinePersonOutline />
            </IconInput>

            <IconInput
              placeholder="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            >
              <MdOutlineMailOutline />
            </IconInput>

            <IconInput
              placeholder="Secure Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            >
              <RiLockPasswordLine />
            </IconInput>

            <button
              type="submit"
              disabled={loading}
              className="bg-[#a82a33] text-white w-full py-4 mt-8 rounded-xl font-black text-lg hover:bg-[#8b2229] transition-all active:scale-95 shadow-lg shadow-[#a82a33]/20 disabled:opacity-50"
            >
              {loading ? "CREATING ACCOUNT..." : "SIGN UP"}
            </button>
          </form>

          <p className="text-center mt-6 text-neutral-500 text-sm font-medium">
            Already a member?{" "}
            <Link
              to="/login"
              className="text-[#a82a33] font-bold hover:underline"
            >
              Login here
            </Link>
          </p>
        </div>

        {/* RIGHT SIDE: LOGO & BRANDING */}
        <div className="hidden lg:flex w-1/2 bg-[#F5F0E6] flex-col items-center justify-center gap-10 border-l">
          <img
            src={Logo}
            alt="Agora Logo"
            className="max-w-xs object-contain"
          />

          <div className="text-center px-10">
            <h2 className="text-3xl font-black mb-2 italic uppercase tracking-tighter">
              Welcome to AGORA.
            </h2>
            <p className="font-bold text-gray-500 tracking-widest uppercase text-xs">Express • Debate • Lead</p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;