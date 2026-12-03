import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaLinkedin } from "react-icons/fa6";
import { MdOutlineMailOutline, MdOutlinePersonOutline } from "react-icons/md";
import { RiLockPasswordLine } from "react-icons/ri";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { AuthShell, IconButton, IconInput } from "./AuthShell";

function Register() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!username.trim() || !email.trim() || !password) {
      setErrorMsg("Please fill all fields.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post("/api/auth/register", {
        username: username.trim(),
        email: email.trim(),
        password,
      });

      setSuccessMsg(data.message || "Account created! Redirecting to login...");
      setTimeout(() => navigate("/login"), 900);
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || "Server Error: Ensure backend is running on port 4005."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUnsupportedOAuth = (provider) => {
    setErrorMsg(`${provider} OAuth is not configured on this server. Please register with your email and password.`);
  };

  return (
    <AuthShell
      title="Create an Account."
      subtitle="Join the AGORA debating society and lead the conversation."
    >
      <div className="flex gap-x-5 mt-8">
        <IconButton text="Google" onClick={() => handleUnsupportedOAuth("Google")}>
          <FcGoogle />
        </IconButton>
        <IconButton text="LinkedIn" onClick={() => handleUnsupportedOAuth("LinkedIn")}>
          <FaLinkedin className="text-[#0A66C2]" />
        </IconButton>
      </div>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-4 text-gray-400 font-bold tracking-widest">
            Or continue with E-mail
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
          {successMsg}
        </div>
      )}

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
        <Link to="/login" className="text-[#a82a33] font-bold hover:underline">
          Login here
        </Link>
      </p>
    </AuthShell>
  );
}

export default Register;
