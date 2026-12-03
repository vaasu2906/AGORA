import React, { useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import api from "../../../lib/api";
import { compressImageFile } from "../../../lib/imageUtils";

function CreateEventWindow() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    poster: "",
    price: "",
    registrationLink: "",
    date: "",
    venue: "",
    otherDetails: "",
  });
  const [isUploading, setIsUploading] = useState(false);

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedBase64 = await compressImageFile(file, 800, 0.7);
      setFormData((prev) => ({ ...prev, poster: compressedBase64 }));
    } catch {
      alert("Could not process the selected poster image.");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!formData.poster) return alert("Please upload a poster first!");

    setIsUploading(true);
    try {
      const res = await api.post("/api/events/upload", formData);
      if (res.data.success) {
        alert("Event Live on AGORA!");
        setFormData({
          title: "",
          description: "",
          poster: "",
          price: "",
          registrationLink: "",
          date: "",
          venue: "",
          otherDetails: "",
        });
      }
    } catch (err) {
      console.error("Deployment Error:", err.response?.data || err.message);
      alert(`Upload Failed: ${err.response?.data?.message || err.response?.data?.error || "Check Server Console"}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 text-white max-w-5xl mx-auto">
      <h1 className="text-4xl font-black italic uppercase mb-8 tracking-tighter">
        Event Deployment Center
      </h1>

      <form onSubmit={handleUpload} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <label className="block w-full h-80 border-2 border-dashed border-white/10 rounded-[40px] hover:border-blue-500/50 transition-all cursor-pointer overflow-hidden relative group bg-white/5">
            {formData.poster ? (
              <img src={formData.poster} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 group-hover:text-blue-400">
                <Upload size={48} className="mb-4" />
                <span className="font-mono text-xs uppercase tracking-widest">Upload Event Poster</span>
              </div>
            )}
            <input type="file" className="hidden" onChange={handleImage} accept="image/*" />
          </label>
          <input
            type="text"
            placeholder="EVENT NAME"
            required
            value={formData.title}
            className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl font-bold focus:border-blue-500 outline-none"
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="PRICE (e.g. Free or ₹100)"
              value={formData.price}
              className="bg-white/5 border border-white/10 p-5 rounded-2xl focus:border-blue-500 outline-none"
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            />
            <input
              type="datetime-local"
              required
              value={formData.date}
              className="bg-white/5 border border-white/10 p-5 rounded-2xl text-gray-300 focus:border-blue-500 outline-none"
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>

          <input
            type="text"
            placeholder="VENUE / LOCATION"
            required
            value={formData.venue}
            className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl focus:border-blue-500 outline-none"
            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
          />

          <input
            type="url"
            placeholder="REGISTRATION LINK (OPTIONAL)"
            value={formData.registrationLink}
            className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl focus:border-blue-500 outline-none"
            onChange={(e) => setFormData({ ...formData, registrationLink: e.target.value })}
          />

          <textarea
            placeholder="EVENT DESCRIPTION"
            rows="4"
            required
            value={formData.description}
            className="w-full bg-white/5 border border-white/10 p-5 rounded-3xl resize-none focus:border-blue-500 outline-none"
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <textarea
            placeholder="SPEAKER / SPECIAL INSTRUCTIONS (OPTIONAL)"
            rows="2"
            value={formData.otherDetails}
            className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl resize-none focus:border-blue-500 outline-none"
            onChange={(e) => setFormData({ ...formData, otherDetails: e.target.value })}
          />

          <button
            type="submit"
            disabled={isUploading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 py-6 rounded-3xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3"
          >
            {isUploading ? (
              <>
                <Loader2 className="animate-spin" /> DEPLOYING...
              </>
            ) : (
              "DEPLOY TO STUDENT DASHBOARDS"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateEventWindow;
