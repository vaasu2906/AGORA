import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    poster: { type: String }, // Stores Base64
    price: { type: String },   // String type allows multi-line text
    venue: { type: String, default: "ABES Engineering College" },
    registrationLink: { type: String },
    otherDetails: { type: String },
    date: { type: Date, required: true }, //
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);