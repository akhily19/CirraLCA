import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

function getMCIBadge(mci) {
  if (mci >= 0.6) return { cls: "badge-good", label: "Good" };
  if (mci >= 0.3) return { cls: "badge-moderate", label: "Moderate" };
  return { cls: "badge-poor", label: "Poor" };
}
function getCO2Badge(co2) {
  if (co2 > 10) return { cls: "badge-high", label: "High" };
  if (co2 >= 5) return { cls: "badge-medium", label: "Medium" };
  return { cls: "badge-low", label: "Low" };
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/api/lca/reports")
      .then((r) => setReports(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const latest = reports[0];
  const avgMCI = reports.length ? (reports.reduce((s, r) => s + (r.results?.mci_score || 0), 0) / reports.length).toFixed(3) : "—";
  const avgCO2 = reports.length ? (reports.reduce((s, r) => s + (r.results?.emissions_kgCO2e_per_kg || 0), 0) / reports.length).toFixed(3) : "—";

  return (
    <Layout title="Dashboard">
      {/* Greeting */}
      <div className="greeting">
        <h2 className="greeting-text">Welcome back, {user?.name?.split(" ")[0]} 👋</h2>
        <p className="greeting-sub">Here's an overview of your LCA analyses.</p>
      </div>

      {/* KPI cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Analyses</div>
          <div className="kpi-value">{reports.length}</div>
          <div className="kpi-sub">reports generated</div>
        </div>
        <div className="kpi-card kpi-accent">
          <div className="kpi-label">Avg Circularity (MCI)</div>
          <div className="kpi-value">{avgMCI}</div>
          <div className="kpi-sub">0 = linear → 1 = circular</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg CO₂ Emissions</div>
          <div className="kpi-value">{avgCO2}</div>
          <div className="kpi-sub">kg CO₂e per kg material</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Last Material</div>
          <div className="kpi-value" style={{ fontSize: 22 }}>{latest?.inputs?.material || "—"}</div>
          <div className="kpi-sub">{latest ? new Date(latest.createdAt).toLocaleDateString() : "No analysis yet"}</div>
        </div>
      </div>

      {/* Quick action */}
      <div className="dash-quick-action">
        <div>
          <h3 className="qa-title">Ready to run a new LCA?</h3>
          <p className="qa-sub">Enter your material and process parameters to get AI-powered predictions.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/run-lca")}>⚡ Run LCA Analysis</button>
      </div>

      {/* Recent reports */}
      <div className="dash-section-header">
        <h3 className="dash-section-title">Recent Reports</h3>
        <button className="btn btn-secondary" style={{ fontSize: 13, padding: "7px 14px" }} onClick={() => navigate("/reports")}>View All</button>
      </div>

      {loading ? (
        <div className="center-spinner"><div className="spinner" /></div>
      ) : reports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p className="empty-title">No analyses yet</p>
          <p className="empty-sub">Run your first LCA to see results here.</p>
          <button className="btn btn-primary mt-2" onClick={() => navigate("/run-lca")}>Start Analysis</button>
        </div>
      ) : (
        <div className="reports-table">
          <div className="reports-table-header">
            <span>Material</span><span>Route</span><span>MCI Score</span>
            <span>CO₂ (kg/kg)</span><span>Energy (MJ/kg)</span><span>Date</span>
          </div>
          {reports.slice(0, 8).map((r) => {
            const mciBadge = getMCIBadge(r.results?.mci_score || 0);
            const co2Badge = getCO2Badge(r.results?.emissions_kgCO2e_per_kg || 0);
            return (
              <div className="reports-table-row" key={r._id}>
                <span className="row-material">{r.inputs?.material}</span>
                <span className="row-muted">{r.inputs?.route}</span>
                <span>
                  <span className={`badge ${mciBadge.cls}`}>
                    {(r.results?.mci_score || 0).toFixed(3)} · {mciBadge.label}
                  </span>
                </span>
                <span>
                  <span className={`badge ${co2Badge.cls}`}>
                    {(r.results?.emissions_kgCO2e_per_kg || 0).toFixed(2)} · {co2Badge.label}
                  </span>
                </span>
                <span className="row-muted">{(r.results?.energy_MJ_per_kg || 0).toFixed(1)}</span>
                <span className="row-muted">{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
