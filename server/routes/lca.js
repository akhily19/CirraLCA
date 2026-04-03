const router = require("express").Router();
const auth = require("../middleware/auth");
const LCAReport = require("../models/LCAReport");

const ML_URL = process.env.ML_API_URL || "http://localhost:5001";

// ── Run prediction (proxy to Flask) ──────────────────────────────
router.post("/predict", auth, async (req, res) => {
  try {
    const { default: fetch } = await import("node-fetch");
    const mlRes = await fetch(`${ML_URL}/api/v1/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    if (!mlRes.ok) {
      const err = await mlRes.json();
      return res.status(mlRes.status).json(err);
    }

    const mlData = await mlRes.json();

    // Save report to MongoDB
    const report = await LCAReport.create({
      user: req.user.id,
      title: `LCA – ${req.body.material} (${req.body.route})`,
      inputs: req.body,
      results: mlData.data,
    });

    res.json({ ...mlData, reportId: report._id });
  } catch (err) {
    console.error("Predict error:", err.message);
    res.status(500).json({ message: "Prediction failed.", detail: err.message });
  }
});

// ── Get all reports for current user ─────────────────────────────
router.get("/reports", auth, async (req, res) => {
  const reports = await LCAReport.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .select("-__v");
  res.json(reports);
});

// ── Get single report ─────────────────────────────────────────────
router.get("/reports/:id", auth, async (req, res) => {
  const report = await LCAReport.findOne({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!report) return res.status(404).json({ message: "Report not found." });
  res.json(report);
});

// ── Delete report ─────────────────────────────────────────────────
router.delete("/reports/:id", auth, async (req, res) => {
  await LCAReport.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  res.json({ message: "Report deleted." });
});

module.exports = router;
