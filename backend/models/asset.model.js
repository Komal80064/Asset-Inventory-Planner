// models/Asset.js
import mongoose from "mongoose";

const assetSchema = new mongoose.Schema(
  {
    tag: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ["transformer", "breaker", "switchgear", "generator"],
      required: true,
    },
    substation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Substation",
      required: true,
    },
    installDate: { type: Date, required: true },
    ratedLifeYears: { type: Number, default: 40 },
    loadingLevel: {
      type: String,
      enum: ["low", "normal", "high"],
      default: "normal",
    },
    dgaScore: { type: Number, min: 1, max: 5, required: true },
    oilScore: { type: Number, min: 1, max: 5, required: true },
    testScore: { type: Number, min: 1, max: 5, required: true },
    criticality: { type: Number, min: 1, max: 5, default: 3 },
    lastMaintenanceDate: Date,
  },
  { timestamps: true },
);

export default mongoose.model("Asset", assetSchema);
