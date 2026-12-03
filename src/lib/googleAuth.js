import api, { setStoredAuth } from "./api";

let gsiScriptPromise = null;

function loadGoogleIdentityScript() {
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (!gsiScriptPromise) {
    gsiScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existing) {
        existing.addEventListener("load", () => resolve());
        existing.addEventListener("error", () => reject(new Error("Failed to load Google Sign-In script.")));
        return;
      }
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        gsiScriptPromise = null;
        reject(new Error("Failed to load Google Sign-In script."));
      };
      document.head.appendChild(script);
    });
  }
  return gsiScriptPromise;
}

export async function resolveGoogleClientId() {
  const envId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
  if (envId) return envId;

  try {
    const { data } = await api.get("/api/auth/config");
    return (data?.googleClientId || "").trim();
  } catch {
    return "";
  }
}

export async function signInWithGoogle() {
  const clientId = await resolveGoogleClientId();
  if (!clientId) {
    throw new Error(
      "Google Sign-In needs a Web Client ID: add VITE_GOOGLE_CLIENT_ID in frontend .env (and GOOGLE_CLIENT_ID in Backend/.env)."
    );
  }

  await loadGoogleIdentityScript();
  if (!window.google?.accounts?.oauth2) {
    throw new Error("Google Identity Services unavailable in this browser.");
  }

  const accessToken = await new Promise((resolve, reject) => {
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: "openid email profile",
      callback: (resp) => {
        if (resp?.error) {
          reject(new Error(resp.error_description || resp.error || "Google sign-in cancelled."));
          return;
        }
        if (!resp?.access_token) {
          reject(new Error("Did not receive an access token from Google."));
          return;
        }
        resolve(resp.access_token);
      },
      error_callback: (err) => {
        reject(new Error(err?.message || "Google sign-in popup was closed or blocked."));
      },
    });
    tokenClient.requestAccessToken({ prompt: "select_account" });
  });

  const { data } = await api.post("/api/auth/google", { accessToken });
  const cleanUser = {
    ...data.user,
    role: (data.user?.role || "user").trim().toLowerCase(),
  };
  setStoredAuth(data.token, cleanUser);
  return cleanUser;
}

export function navigateByRole(navigate, user, fromPath = null) {
  const role = (user?.role || "user").trim().toLowerCase();
  if (role === "admin") {
    navigate(fromPath?.startsWith("/admin") ? fromPath : "/admin", { replace: true });
  } else {
    navigate(fromPath && !fromPath.startsWith("/admin") ? fromPath : "/dashboard", {
      replace: true,
    });
  }
}
