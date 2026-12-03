import React, { useEffect, useState, useCallback } from "react";
import { MdRefresh, MdPersonOutline, MdSearch } from "react-icons/md";
import api from "../../../lib/api";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/admin/manage-users");
      if (data.success && Array.isArray(data.users)) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error("Fetch Error:", err);
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleRole = async (user) => {
    const nextRole = user.role === "admin" ? "user" : "admin";
    if (!window.confirm(`Change ${user.name || user.username}'s role to ${nextRole}?`)) return;
    try {
      setUpdatingId(user._id);
      const { data } = await api.patch(`/api/admin/users/${user._id}/role`, { role: nextRole });
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === user._id ? { ...u, role: nextRole } : u))
        );
        window.dispatchEvent(new Event("user-data-update"));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update role.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const label = `${u.name || u.username || ""} ${u.email || ""}`.toLowerCase();
    return label.includes(search.toLowerCase());
  });

  return (
    <div className="flex flex-col items-center min-h-screen text-slate-200 p-4 md:p-6">
      <div className="w-full max-w-6xl">
        <div className="w-full flex flex-col md:flex-row justify-between md:items-end gap-4 mb-10">
          <div className="text-left">
            <h1 className="text-4xl font-black text-white uppercase tracking-tighter leading-none">
              User <span className="text-indigo-500">Analytics</span>
            </h1>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em] mt-3">
              Agora Community Database ({users.length} Members)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="bg-slate-900/80 border border-slate-800 rounded-2xl pl-10 pr-4 py-3 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>

            <button
              onClick={fetchUsers}
              className="group flex items-center gap-3 px-6 py-3 bg-slate-900/80 border border-slate-800 rounded-2xl hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all duration-500 shadow-2xl"
            >
              <MdRefresh
                className={`text-xl text-indigo-400 ${
                  loading ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-700"
                }`}
              />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Refresh</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm">
            {error}
          </div>
        )}

        <div className="relative w-full bg-slate-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-white/5 overflow-x-auto shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/5">
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">
                  Member
                </th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.3em] text-center text-indigo-400">
                  Role
                </th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.3em] text-center text-indigo-400">
                  Events
                </th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.3em] text-center text-indigo-400">
                  Articles
                </th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.3em] text-right text-indigo-400">
                  Joined
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-24 text-center">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-16 text-center text-slate-500 text-sm">
                    No matching members found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const displayName = user.name || user.username || "Member";
                  return (
                    <tr key={user._id} className="hover:bg-white/[0.03] transition-all duration-300 group">
                      <td className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center font-black group-hover:bg-indigo-600 group-hover:text-white transition-all shrink-0">
                            {displayName.charAt(0).toUpperCase() || <MdPersonOutline />}
                          </div>
                          <div>
                            <p className="font-black text-white text-sm uppercase tracking-tight">
                              {displayName}
                            </p>
                            <p className="text-[11px] text-slate-400 font-medium">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-6 text-center">
                        <button
                          type="button"
                          disabled={updatingId === user._id}
                          onClick={() => handleToggleRole(user)}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition ${
                            user.role === "admin"
                              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30"
                              : "bg-white/5 text-slate-400 border-white/10 hover:bg-white/10 hover:text-white"
                          }`}
                          title="Click to toggle role"
                        >
                          {updatingId === user._id ? "..." : user.role || "user"}
                        </button>
                      </td>
                      <td className="p-6 text-center">
                        <span className="text-lg font-black text-white">{user.eventCount || 0}</span>
                      </td>
                      <td className="p-6 text-center">
                        <span className="text-lg font-black text-white">{user.blogCount || 0}</span>
                      </td>
                      <td className="p-6 text-right">
                        <div className="inline-block px-4 py-2 bg-white/5 rounded-xl border border-white/5">
                          <span className="text-slate-400 text-[10px] font-black tracking-[0.1em]">
                            {new Date(user.createdAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;
