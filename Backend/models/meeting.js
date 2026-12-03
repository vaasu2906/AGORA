import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    // Fix: Changed createdAT to createdAt for consistency with standard naming
    createdAt: { 
        type: Date,
        default: Date.now
    }
});

export default mongoose.model("Meeting", meetingSchema);