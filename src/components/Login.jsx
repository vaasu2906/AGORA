import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaLinkedin } from "react-icons/fa6";
import { MdOutlineMailOutline } from "react-icons/md";
import { RiLockPasswordLine } from "react-icons/ri";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { formatApiError, setStoredAuth } from "../lib/api";
import { navigateByRole, signInWithGoogle } from "../lib/googleAuth";
import { AuthShell, IconButton, IconInput } from "./AuthShell";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fromPath = location.state?.from?.pathname;

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both your email and password.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post("/api/auth/login", {
        email: email.trim(),
        password,
      });

      const cleanUser = {
        ...data.user,
        role: (data.user?.role || "user").trim().toLowerCase(),
      };

      setStoredAuth(data.token, cleanUser);
      navigateByRole(navigate, cleanUser, fromPath);
    } catch (error) {
      setErrorMsg(formatApiError(error, "Unable to login"));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg("");
    try {
      setGoogleLoading(true);
      const cleanUser = await signInWithGoogle();
      navigateByRole(navigate, cleanUser, fromPath);
    } catch (error) {
      setErrorMsg(
        error?.response ? formatApiError(error, "Google Sign-In failed") : error.message
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleUnsupportedOAuth = (provider) => {
    setErrorMsg(`${provider} OAuth is not enabled. Use Google Sign-In or Email & Password below.`);
  };

  return (
    <AuthShell
      title="Welcome Back."
      subtitle="Login to continue debating and leading the conversation."
    >
      <div className="flex gap-x-5 mt-8">
        <IconButton
          text={googleLoading ? "Connecting..." : "Google"}
          onClick={handleGoogleSignIn}
        >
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

      <form onSubmit={handleLogin} className="space-y-2">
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
          disabled={loading || googleLoading}
          className="bg-[#a82a33] text-white w-full py-4 mt-8 rounded-xl font-black text-lg hover:bg-[#8b2229] transition-all active:scale-95 shadow-lg shadow-[#a82a33]/20 disabled:opacity-50"
        >
          {loading ? "LOGGING IN..." : "LOGIN"}
        </button>
      </form>

      <p className="text-center mt-6 text-neutral-500 text-sm font-medium">
        Don’t have an account?{" "}
        <Link to="/register" className="text-[#a82a33] font-bold hover:underline">
          Sign Up here
        </Link>
      </p>
    </AuthShell>
  );
}

export default Login;
