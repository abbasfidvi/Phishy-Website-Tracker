const Prediction = require("../models/Prediction");
const { predictUrl } = require("../../ml_bridge/pythonBridge");

function isPlausibleUrl(str) {
  if (!str || typeof str !== "string") return false;
  const trimmed = str.trim();
  if (trimmed.length < 4 || trimmed.length > 2048) return false;
  return true;
}

async function classify(req, res) {
  try {
    const { url } = req.body;

    if (!isPlausibleUrl(url)) {
      return res.status(400).json({ message: "A valid url string is required" });
    }

    const result = await predictUrl(url.trim());

    const record = await Prediction.create({
      user: req.userId,
      url: result.url,
      prediction: result.prediction,
      isPhishing: result.is_phishing,
      confidence: result.confidence,
      probabilityPhishing: result.probability_phishing,
      probabilityLegitimate: result.probability_legitimate,
      features: result.features,
    });

    res.json({
      id: record._id,
      url: result.url,
      prediction: result.prediction,
      isPhishing: result.is_phishing,
      confidence: result.confidence,
      probabilityPhishing: result.probability_phishing,
      probabilityLegitimate: result.probability_legitimate,
      features: result.features,
      createdAt: record.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: "Prediction failed", error: err.message });
  }
}

async function history(req, res) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const records = await Prediction.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json({ history: records });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch history", error: err.message });
  }
}

async function stats(req, res) {
  try {
    const [total, phishing] = await Promise.all([
      Prediction.countDocuments({ user: req.userId }),
      Prediction.countDocuments({ user: req.userId, isPhishing: true }),
    ]);
    res.json({ total, phishing, legitimate: total - phishing });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch stats", error: err.message });
  }
}

module.exports = { classify, history, stats };
