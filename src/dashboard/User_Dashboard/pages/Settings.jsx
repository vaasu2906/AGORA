import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api, { setStoredAuth } from "../../../lib/api";
import { compressImageFile } from "../../../lib/imageUtils";

const Settings = () => {
  const { user, setUser } = useOutletContext() || {};
  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setBio(user.bio || "");
      setAvatar(user.avatar || "");
    }
  }, [user]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 300, 0.75);
      setAvatar(compressed);
    } catch {
      setStatus({ type: "error", text: "Unable to process selected image." });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setStatus({ type: "error", text: "Full Name cannot be empty." });
      return;
    }

    try {
      setSaving(true);
      setStatus({ type: "", text: "" });
      const { data } = await api.put("/api/auth/profile", {
        username: username.trim(),
        bio,
        avatar,
      });

      if (data?.user) {
        setUser?.(data.user);
        setStoredAuth(null, data.user);
      }
      setStatus({ type: "success", text: "Profile changes saved." });
    } catch (err) {
      setStatus({
        type: "error",
        text: err.response?.data?.message || "Failed to save profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const initial = (username || user?.username || "M").charAt(0).toUpperCase();

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-slate-900"
    >
      <h2 className="text-xl font-bold text-slate-800 mb-6">Profile Settings</h2>

      {status.text && (
        <div
          className={`mb-6 p-3 rounded-xl text-sm font-medium border ${
            status.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          {status.text}
        </div>
      )}

      <div className="space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          {avatar ? (
            <img src={avatar} alt="Avatar" className="w-16 h-16 rounded-2xl object-cover border" />
          ) : (
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
              {initial}
            </div>
          )}
          <label className="text-sm font-bold text-indigo-600 hover:underline cursor-pointer">
            Change Avatar
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>
        </div>

        <div className="grid gap-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Full Name
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full mt-2 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              value={user?.email || ""}
              disabled
              className="w-full mt-2 p-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Debater Bio / Stance Focus
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g., British Parliamentary Whip • Policy & Economics"
              className="w-full mt-2 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default Settings;
