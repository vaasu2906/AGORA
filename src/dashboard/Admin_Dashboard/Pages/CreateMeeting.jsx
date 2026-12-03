import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../lib/api";

const CreateMeeting = () => {
  const [formData, setFormData] = useState({ title: "", description: "", date: "" });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post("/api/meetings/create", formData);
      alert("Briefing Scheduled Successfully");
      navigate("/admin/active-briefings");
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || "Failed to create briefing");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto bg-slate-900 rounded-3xl border border-white/5">
      <h1 className="text-2xl text-white font-black uppercase italic mb-8">
        Schedule New Briefing
      </h1>
      <form onSubmit={handleCreate} className="space-y-6">
        <input
          type="text"
          placeholder="Title"
          required
          value={formData.title}
          className="w-full bg-white/5 p-4 rounded-xl text-white outline-none border border-white/10 focus:border-indigo-500"
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        />
        <textarea
          placeholder="Agenda / Description"
          value={formData.description}
          className="w-full bg-white/5 p-4 rounded-xl text-white outline-none h-32 border border-white/10 focus:border-indigo-500"
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />
        <input
          type="datetime-local"
          required
          value={formData.date}
          className="w-full bg-white/5 p-4 rounded-xl text-white outline-none border border-white/10 focus:border-indigo-500"
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-indigo-600 hover:bg-indigo-500 py-4 rounded-xl text-white font-black uppercase transition disabled:opacity-50"
        >
          {submitting ? "Scheduling..." : "Schedule"}
        </button>
      </form>
    </div>
  );
};

export default CreateMeeting;
