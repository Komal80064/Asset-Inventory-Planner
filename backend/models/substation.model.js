// models/Substation.js
import mongoose from "mongoose";

const substationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: String,
  voltageKV: Number,
});

export default mongoose.model("Substation", substationSchema);
