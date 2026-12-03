import { useState, useEffect, useCallback } from "react";
import axios from "axios";

export const useMeetings = (token) => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:4005/api/meetings/all");
      setMeetings(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

const createMeeting = async (meetingData) => {
  try {
    // ENSURE THIS PORT MATCHES YOUR index.js (4005)
    const res = await axios.post("http://localhost:4005/api/meetings/create", meetingData, {
      headers: { Authorization: `Bearer ${token}` }
    });
      setMeetings((prev) => [...prev, res.data]);
      return { success: true };
    } catch (err) { return { success: false, error: err.message }; }
  };

  const deleteMeeting = async (id) => {
    try {
      await axios.delete(`http://localhost:4005/api/meetings/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMeetings((prev) => prev.filter((m) => m._id !== id));
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchMeetings(); }, [fetchMeetings]);

  return { meetings, loading, createMeeting, deleteMeeting };
};