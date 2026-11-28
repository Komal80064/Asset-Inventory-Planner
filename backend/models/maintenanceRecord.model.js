// models/MaintenanceRecord.js
import mongoose from 'mongoose';

const recordSchema = new mongoose.Schema({
  asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  date: { type: Date, required: true },
  kind: { type: String, enum: ['inspection', 'test', 'repair', 'replacement'], required: true },
  conditionAfter: { type: Number, min: 1, max: 5 },
  notes: String,
});

export default mongoose.model('MaintenanceRecord', recordSchema);