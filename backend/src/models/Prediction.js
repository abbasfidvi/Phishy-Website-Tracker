const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    url: { type: String, required: true },
    prediction: { type: String, enum: ["phishing", "legitimate"], required: true },
    isPhishing: { type: Boolean, required: true },
    confidence: { type: Number, required: true },
    probabilityPhishing: { type: Number, required: true },
    probabilityLegitimate: { type: Number, required: true },
    features: { type: Object },
  },
  { timestamps: true }
);

predictionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Prediction", predictionSchema);
