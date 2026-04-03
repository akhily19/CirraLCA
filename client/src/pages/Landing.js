import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthModal from "../components/AuthModal";
import "./Landing.css";

const FEATURES = [
  { icon: "🤖", title: "AI-Based LCA Automation", desc: "ML-powered emissions and MCI scoring from your process parameters." },
  { icon: "♻️", title: "Circularity-Focused Metrics", desc: "Recycling, reuse & loop-closing potential across the value chain." },
  { icon: "🇮🇳", title: "Indian Mining Relevance", desc: "Calibrated for Indian metals sector — aluminium, copper, steel & more." },
  { icon: "👤", title: "Beginner-Friendly Design", desc: "No LCA expertise needed. Get actionable reports in minutes." },
];

const STEPS = [
  { num: "01", title: "Input Material Data", desc: "Select material, route, energy use, transport, and end-of-life parameters." },
  { num: "02", title: "AI Predicts Impact", desc: "Our RandomForest ML model estimates CO₂ emissions and MCI score." },
  { num: "03", title: "Get Recommendations", desc: "Receive actionable ESG-ready insights and download your report." },
];

export default function Landing() {
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="landing">
      {/* ── Nav ──────────────────────────────────────────────── */}
      <nav className="land-nav">
        <div className="land-nav-inner">
          <div className="land-logo">
            <span className="land-logo-mark">LC</span>
            <span>CirraLCA</span>
          </div>
          <div className="land-nav-links">
            <a href="#features">Features</a>
            <a href="#how">How It Works</a>
          </div>
          {user ? (
            <button className="btn btn-primary" onClick={() => navigate("/dashboard")}>Dashboard →</button>
          ) : (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Get Access</button>
          )}
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="hero-badge">🧪 AI-Powered · Circular Economy · ESG-Ready</div>
          <h1 className="hero-title">
            Unlock Environmental
            <br />
            <span className="hero-accent">Intelligence</span> in Metallurgy
          </h1>
          <p className="hero-sub">
            CirraLCA automates Life Cycle Assessment for metals and mining using
            AI — so engineers can make data-driven decisions for a circular,
            low-carbon future.
          </p>
          <div className="hero-actions">
            {user ? (
              <button className="btn btn-primary hero-cta" onClick={() => navigate("/run-lca")}>
                ⚡ Run LCA Analysis
              </button>
            ) : (
              <button className="btn btn-primary hero-cta" onClick={() => setShowModal(true)}>
                Request Free Access
              </button>
            )}
            <a href="#how" className="btn btn-secondary">See How It Works</a>
          </div>
          <div className="hero-stats">
            <div className="stat"><span className="stat-num">8</span><span className="stat-label">Metals Supported</span></div>
            <div className="stat-div" />
            <div className="stat"><span className="stat-num">19</span><span className="stat-label">LCA Parameters</span></div>
            <div className="stat-div" />
            <div className="stat"><span className="stat-num">AI</span><span className="stat-label">Powered Engine</span></div>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="section" id="features">
        <div className="section-inner">
          <div className="section-tag">Core Capabilities</div>
          <h2 className="section-title">Everything you need for circular LCA</h2>
          <div className="features-grid">
            {FEATURES.map((f) => (
              <div className="feature-card" key={f.title}>
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section className="section section-alt" id="how">
        <div className="section-inner">
          <div className="section-tag">Process</div>
          <h2 className="section-title">Three steps to LCA insights</h2>
          <div className="steps-grid">
            {STEPS.map((s) => (
              <div className="step-card" key={s.num}>
                <div className="step-num">{s.num}</div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="cta-section">
        <div className="cta-glow" />
        <h2 className="cta-title">Ready to analyse your material lifecycle?</h2>
        <p className="cta-sub">Join engineers using CirraLCA for sustainable metallurgy decisions.</p>
        {user ? (
          <button className="btn btn-primary cta-btn" onClick={() => navigate("/dashboard")}>Go to Dashboard →</button>
        ) : (
          <button className="btn btn-primary cta-btn" onClick={() => setShowModal(true)}>Get Started Free</button>
        )}
      </section>

      <footer className="land-footer">
        <p>© 2026 CirraLCA · AI-Driven Life Cycle Assessment · Built for Circular Economy</p>
      </footer>

      {showModal && <AuthModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
