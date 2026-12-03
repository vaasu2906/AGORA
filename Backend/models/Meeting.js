import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  }, 
  description: { 
    type: String 
  }, 
  date: { 
    type: Date, 
    required: true 
  }, 
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  }, 
  status: { 
    type: String, 
    default: "upcoming" 
  }, 
  isStarted: { 
    type: Boolean, 
    default: false 
  }, 
  channelName: { 
    type: String 
  }, 
  
  lobby: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  }], 

  handRaisedUsers: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  }],

  admittedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],

  rejectedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],

  messages: [{
    sender: { type: String, required: true },
    text: { type: String, required: true },
    time: { type: Date, default: Date.now }
  }],

  startTime: { 
    type: Date 
  },
  endTime: {
    type: Date
  }
}, { 
  timestamps: true
});

export default mongoose.model("Meeting", meetingSchema);