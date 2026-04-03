const mongoose = require("mongoose");

const lcaReportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "" },
    // ── Inputs ──────────────────────────────────────────────────
    inputs: {
      material: { type: String, required: true },
      route: { type: String, required: true },
      mining_energy_MJ_per_kg: Number,
      smelting_energy_MJ_per_kg: Number,
      refining_energy_MJ_per_kg: Number,
      fabrication_energy_MJ_per_kg: Number,
      recycled_content_frac: Number,
      recycling_efficiency_frac: Number,
      recycled_output_kg_per_kg: Number,
      loop_closing_potential_USD_per_kg: Number,
      reuse_potential_score: Number,
      repairability_score: Number,
      product_lifetime_years: Number,
      end_of_life_route: String,
      transport_distance_km: Number,
      transport_mode: String,
      electricity_grid_renewable_pct: Number,
      renewable_electricity_frac: Number,
      material_criticality_score: Number,
    },
    // ── Outputs ─────────────────────────────────────────────────
    results: {
      mci_score: Number,
      emissions_kgCO2e_per_kg: Number,
      energy_MJ_per_kg: Number,
      waste_kg: Number,
      recovered_kg: Number,
      latency_ms: Number,
      interpretation: {
        circularity: String,
        environmental: String,
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LCAReport", lcaReportSchema);
