import React, { useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import "./RunLCA.css";

const MATERIALS = ["Aluminum","Copper","Steel","Zinc","Nickel","Titanium","Lead","Tin"];
const ROUTES = ["Primary","Secondary"];
const EOL = ["Recycled","Landfill","Incineration","Reuse"];
const TRANSPORT = ["Truck","Rail","Ship","Truck+Ship","Rail+Ship","Air"];

const DEFAULT = {
  material: "Aluminum", route: "Primary",
  mining_energy_MJ_per_kg: 5, smelting_energy_MJ_per_kg: 10,
  refining_energy_MJ_per_kg: 5, fabrication_energy_MJ_per_kg: 3,
  recycled_content_frac: 0.2, recycling_efficiency_frac: 0.5,
  recycled_output_kg_per_kg: 0.3, loop_closing_potential_USD_per_kg: 0.1,
  reuse_potential_score: 0.5, repairability_score: 0.5, product_lifetime_years: 10,
  end_of_life_route: "Recycled", transport_distance_km: 500, transport_mode: "Truck",
  electricity_grid_renewable_pct: 40, renewable_electricity_frac: 0.4, material_criticality_score: 0.3,
};

function getBadgeCls(val, type) {
  if (type === "mci") {
    if (val >= 0.6) return "badge-good";
    if (val >= 0.3) return "badge-moderate";
    return "badge-poor";
  }
  if (type === "co2") {
    if (val > 10) return "badge-high";
    if (val >= 5) return "badge-medium";
    return "badge-low";
  }
  return "badge-moderate";
}

function Field({ label, name, type = "number", min, max, step = "0.01", options, values, onChange }) {
  return (
    <div className="form-group">
      <label>{label}</label>
      {options ? (
        <select className="form-control" name={name} value={values[name]} onChange={onChange}>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input className="form-control" type={type} name={name} min={min} max={max} step={step}
          value={values[name]} onChange={onChange} />
      )}
    </div>
  );
}

export default function RunLCA() {
  const [form, setForm] = useState(DEFAULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: isNaN(value) || value === "" ? value : Number(value) }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setResult(null);
    try {
      const { data } = await axios.post("/api/lca/predict", form);
      setResult(data.data);
      window.scrollTo({ top: document.getElementById("results-section")?.offsetTop - 80, behavior: "smooth" });
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.detail || "Prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  const radarData = result ? [
    { subject: "Circularity", value: result.mci_score * 100 },
    { subject: "Recycling Eff.", value: form.recycling_efficiency_frac * 100 },
    { subject: "Reuse Potential", value: form.reuse_potential_score * 100 },
    { subject: "Repairability", value: form.repairability_score * 100 },
    { subject: "Recycled Content", value: form.recycled_content_frac * 100 },
  ] : [];

  const barData = result ? [
    { name: "Mining", value: form.mining_energy_MJ_per_kg },
    { name: "Smelting", value: form.smelting_energy_MJ_per_kg },
    { name: "Refining", value: form.refining_energy_MJ_per_kg },
    { name: "Fabrication", value: form.fabrication_energy_MJ_per_kg },
  ] : [];

  return (
    <Layout title="Run LCA Analysis">
      <div className="run-lca-grid">
        {/* ── Input Form ── */}
        <form onSubmit={submit} className="lca-form">
          {/* Material Identity */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="form-section-icon">⬡</span>
              <div>
                <div className="form-section-title">Material Identity</div>
                <div className="form-section-sub">Select material and production route. Primary = from ore · Secondary = from recycled scrap</div>
              </div>
            </div>
            <div className="form-row-2">
              <Field label="Material Type" name="material" options={MATERIALS} values={form} onChange={update} />
              <Field label="Production Route" name="route" options={ROUTES} values={form} onChange={update} />
            </div>
          </div>

          {/* Energy Profile */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="form-section-icon">⚡</span>
              <div>
                <div className="form-section-title">Energy Profile</div>
                <div className="form-section-sub">Energy consumed at each stage. All values in MJ per kg of final product.</div>
              </div>
            </div>
            <div className="form-row-2">
              <Field label="Mining Energy (MJ/kg)" name="mining_energy_MJ_per_kg" min={0} max={100} step="0.1" values={form} onChange={update} />
              <Field label="Smelting Energy (MJ/kg)" name="smelting_energy_MJ_per_kg" min={0} max={200} step="0.1" values={form} onChange={update} />
              <Field label="Refining Energy (MJ/kg)" name="refining_energy_MJ_per_kg" min={0} max={100} step="0.1" values={form} onChange={update} />
              <Field label="Fabrication Energy (MJ/kg)" name="fabrication_energy_MJ_per_kg" min={0} max={50} step="0.1" values={form} onChange={update} />
            </div>
          </div>

          {/* Circularity */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="form-section-icon">♻️</span>
              <div>
                <div className="form-section-title">Circularity Metrics</div>
                <div className="form-section-sub">Circular economy indicators. Fractions range from 0 (none) to 1 (maximum).</div>
              </div>
            </div>
            <div className="form-row-2">
              <Field label="Recycled Content (0–1)" name="recycled_content_frac" min={0} max={1} values={form} onChange={update} />
              <Field label="Recycling Efficiency (0–1)" name="recycling_efficiency_frac" min={0} max={1} values={form} onChange={update} />
              <Field label="Recycled Output (kg/kg)" name="recycled_output_kg_per_kg" min={0} max={1} values={form} onChange={update} />
              <Field label="Loop Closing Potential ($/kg)" name="loop_closing_potential_USD_per_kg" min={0} max={10} values={form} onChange={update} />
              <Field label="Reuse Potential (0–1)" name="reuse_potential_score" min={0} max={1} values={form} onChange={update} />
              <Field label="Repairability Score (0–1)" name="repairability_score" min={0} max={1} values={form} onChange={update} />
              <Field label="Product Lifetime (years)" name="product_lifetime_years" min={0.1} max={50} step="0.5" values={form} onChange={update} />
            </div>
          </div>

          {/* End-of-Life & Transport */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="form-section-icon">🚛</span>
              <div>
                <div className="form-section-title">End-of-Life & Transport</div>
                <div className="form-section-sub">What happens after useful life, and how is the material transported.</div>
              </div>
            </div>
            <div className="form-row-2">
              <Field label="End-of-Life Route" name="end_of_life_route" options={EOL} values={form} onChange={update} />
              <Field label="Transport Distance (km)" name="transport_distance_km" min={0} max={20000} step="10" values={form} onChange={update} />
              <Field label="Transport Mode" name="transport_mode" options={TRANSPORT} values={form} onChange={update} />
            </div>
          </div>

          {/* Grid & Criticality */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="form-section-icon">🔋</span>
              <div>
                <div className="form-section-title">Grid & Material Criticality</div>
                <div className="form-section-sub">Electricity grid composition and raw material supply risk.</div>
              </div>
            </div>
            <div className="form-row-2">
              <Field label="Grid Renewable Share (%)" name="electricity_grid_renewable_pct" min={0} max={100} step="1" values={form} onChange={update} />
              <Field label="Renewable Electricity Fraction (0–1)" name="renewable_electricity_frac" min={0} max={1} values={form} onChange={update} />
              <Field label="Material Criticality Score (0–1)" name="material_criticality_score" min={0} max={1} values={form} onChange={update} />
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button className="btn btn-primary run-btn" type="submit" disabled={loading}>
            {loading ? <><div className="spinner" /> Analysing...</> : "⚡ Run LCA Prediction"}
          </button>
        </form>

        {/* ── Results Panel ── */}
        <div id="results-section">
          {!result && !loading && (
            <div className="results-placeholder">
              <div className="placeholder-icon">📊</div>
              <p>Fill in the form and run the analysis to see AI-powered LCA results here.</p>
            </div>
          )}

          {loading && (
            <div className="results-placeholder">
              <div className="spinner" style={{ width: 36, height: 36 }} />
              <p style={{ marginTop: 16 }}>Running AI prediction...</p>
            </div>
          )}

          {result && (
            <div className="results-panel">
              <div className="results-header">
                <h3 className="results-title">Prediction Result — {form.material}</h3>
                <span className="results-time">{new Date().toLocaleTimeString()}</span>
              </div>

              {/* Metric cards */}
              <div className="metric-grid">
                <div className="metric-card">
                  <div className="metric-label">Circularity (MCI)</div>
                  <div className="metric-value accent">{result.mci_score.toFixed(4)}</div>
                  <span className={`badge ${getBadgeCls(result.mci_score, "mci")}`}>
                    {result.mci_score >= 0.6 ? "GOOD" : result.mci_score >= 0.3 ? "TRANSITIONAL" : "POOR"}
                  </span>
                </div>
                <div className="metric-card">
                  <div className="metric-label">CO₂ Emissions (kg/kg)</div>
                  <div className="metric-value">{result.emissions_kgCO2e_per_kg.toFixed(4)}</div>
                  <span className={`badge ${getBadgeCls(result.emissions_kgCO2e_per_kg, "co2")}`}>
                    {result.emissions_kgCO2e_per_kg > 10 ? "CRITICAL" : result.emissions_kgCO2e_per_kg >= 5 ? "MEDIUM" : "LOW"}
                  </span>
                </div>
                <div className="metric-card">
                  <div className="metric-label">Total Energy (MJ/kg)</div>
                  <div className="metric-value">{result.energy_MJ_per_kg.toFixed(2)}</div>
                  <span className="badge badge-moderate">⚡ ENERGY</span>
                </div>
                <div className="metric-card">
                  <div className="metric-label">Waste Generated (kg)</div>
                  <div className="metric-value">{result.waste_kg.toFixed(4)}</div>
                  <span className="badge badge-moderate">♻ WASTE</span>
                </div>
                <div className="metric-card">
                  <div className="metric-label">Recovered Material (kg)</div>
                  <div className="metric-value accent2">{result.recovered_kg.toFixed(4)}</div>
                  <span className="badge badge-good">✓ RECOVERED</span>
                </div>
                <div className="metric-card">
                  <div className="metric-label">API Latency</div>
                  <div className="metric-value">{result.latency_ms} ms</div>
                  <span className="badge badge-good">⚡ LIVE</span>
                </div>
              </div>

              {/* Interpretation */}
              <div className="interpretation">
                <h4 className="interp-title">Interpretation</h4>
                <div className="interp-row">
                  <span className="interp-label">Material Circularity:</span>
                  <span className="interp-text accent">{result.interpretation.circularity}</span>
                </div>
                <div className="interp-row">
                  <span className="interp-label">Environmental Impact:</span>
                  <span className={`interp-text ${result.emissions_kgCO2e_per_kg > 10 ? "danger" : "warning"}`}>{result.interpretation.environmental}</span>
                </div>
              </div>

              {/* Charts */}
              <div className="charts-grid">
                <div className="chart-box">
                  <h4 className="chart-title">Circularity Radar</h4>
                  <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(255,255,255,0.08)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: "#8eb8d4", fontSize: 11 }} />
                      <Radar dataKey="value" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.18} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="chart-box">
                  <h4 className="chart-title">Energy Breakdown (MJ/kg)</h4>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={barData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                      <XAxis dataKey="name" tick={{ fill: "#8eb8d4", fontSize: 11 }} />
                      <YAxis tick={{ fill: "#8eb8d4", fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: "#0d1520", border: "1px solid #1e3050", borderRadius: 8 }} />
                      <Bar dataKey="value" radius={[4,4,0,0]}>
                        {barData.map((_, i) => <Cell key={i} fill={["#00d4ff","#00b8d9","#009ab8","#007d99"][i]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
