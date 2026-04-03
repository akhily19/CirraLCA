import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";
import "./Reports.css";

function getBadgeCls(mci) {
  if (mci >= 0.6) return "badge-good";
  if (mci >= 0.3) return "badge-moderate";
  return "badge-poor";
}

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get("/api/lca/reports")
      .then((r) => setReports(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const deleteReport = async (id) => {
    setDeleting(id);
    await axios.delete(`/api/lca/reports/${id}`);
    setReports((rs) => rs.filter((r) => r._id !== id));
    if (selected?._id === id) setSelected(null);
    setDeleting(null);
  };

  return (
    <Layout title="Reports">
      <div className="reports-page">
        {/* List */}
        <div className="reports-list">
          <div className="reports-list-header">
            <h3 className="list-title">All Reports ({reports.length})</h3>
            <button className="btn btn-primary" style={{ fontSize: 13, padding: "8px 14px" }} onClick={() => navigate("/run-lca")}>
              + New Analysis
            </button>
          </div>

          {loading && <div className="center-spinner"><div className="spinner" /></div>}

          {!loading && reports.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p className="empty-title">No reports yet</p>
              <p className="empty-sub">Run an LCA analysis to generate your first report.</p>
              <button className="btn btn-primary mt-2" onClick={() => navigate("/run-lca")}>Start Analysis</button>
            </div>
          )}

          {reports.map((r) => {
            const mci = r.results?.mci_score || 0;
            const badgeCls = getBadgeCls(mci);
            const isSelected = selected?._id === r._id;
            return (
              <div
                key={r._id}
                className={`report-item ${isSelected ? "report-item-active" : ""}`}
                onClick={() => setSelected(isSelected ? null : r)}
              >
                <div className="report-item-top">
                  <div>
                    <div className="report-item-title">{r.inputs?.material} · {r.inputs?.route}</div>
                    <div className="report-item-date">{new Date(r.createdAt).toLocaleString()}</div>
                  </div>
                  <span className={`badge ${badgeCls}`}>MCI {mci.toFixed(3)}</span>
                </div>
                <div className="report-item-metrics">
                  <span>CO₂: <b>{(r.results?.emissions_kgCO2e_per_kg || 0).toFixed(2)} kg/kg</b></span>
                  <span>Energy: <b>{(r.results?.energy_MJ_per_kg || 0).toFixed(1)} MJ/kg</b></span>
                  <span>EoL: <b>{r.inputs?.end_of_life_route}</b></span>
                </div>
                <button
                  className="btn btn-danger delete-btn"
                  onClick={(e) => { e.stopPropagation(); deleteReport(r._id); }}
                  disabled={deleting === r._id}
                >
                  {deleting === r._id ? <div className="spinner" style={{ width: 14, height: 14 }} /> : "Delete"}
                </button>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        <div className="report-detail">
          {!selected ? (
            <div className="detail-placeholder">
              <div style={{ fontSize: 36, marginBottom: 12 }}>📄</div>
              <p>Select a report to view full details</p>
            </div>
          ) : (
            <div className="detail-content">
              <h3 className="detail-title">{selected.inputs?.material} — {selected.inputs?.route}</h3>
              <p className="detail-date">{new Date(selected.createdAt).toLocaleString()}</p>

              <div className="detail-section">
                <h4 className="detail-section-title">📊 Results</h4>
                <table className="detail-table">
                  <tbody>
                    {[
                      ["Circularity (MCI)", selected.results?.mci_score?.toFixed(4)],
                      ["CO₂ Emissions (kg/kg)", selected.results?.emissions_kgCO2e_per_kg?.toFixed(4)],
                      ["Total Energy (MJ/kg)", selected.results?.energy_MJ_per_kg?.toFixed(2)],
                      ["Waste Generated (kg)", selected.results?.waste_kg?.toFixed(4)],
                      ["Recovered Material (kg)", selected.results?.recovered_kg?.toFixed(4)],
                      ["API Latency (ms)", selected.results?.latency_ms],
                    ].map(([k, v]) => (
                      <tr key={k}><td className="dt-key">{k}</td><td className="dt-val">{v}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="detail-section">
                <h4 className="detail-section-title">💬 Interpretation</h4>
                <div className="interp-box">
                  <p><b>Circularity:</b> {selected.results?.interpretation?.circularity}</p>
                  <p><b>Environment:</b> {selected.results?.interpretation?.environmental}</p>
                </div>
              </div>

              <div className="detail-section">
                <h4 className="detail-section-title">⚙️ Input Parameters</h4>
                <table className="detail-table">
                  <tbody>
                    {Object.entries(selected.inputs || {}).map(([k, v]) => (
                      <tr key={k}><td className="dt-key">{k.replace(/_/g, " ")}</td><td className="dt-val">{String(v)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
