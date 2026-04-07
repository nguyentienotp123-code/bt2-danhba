import mongoose from "mongoose";

const contactSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  address: String,
  city: String,
  company: String,
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  isFavorite: { type: Boolean, default: false },
  interactions: [{
    type: { type: String, enum: ["call", "message", "meeting", "email", "other"] },
    date: { type: Date, default: Date.now },
    note: String
  }],
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("Contact", contactSchema);