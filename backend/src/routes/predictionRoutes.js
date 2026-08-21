const express = require("express");
const { classify, history, stats } = require("../controllers/predictionController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/classify", requireAuth, classify);
router.get("/history", requireAuth, history);
router.get("/stats", requireAuth, stats);

module.exports = router;
