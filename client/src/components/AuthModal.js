import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AuthModal.css";

const INDUSTRIES = [
  "Mining & Metallurgy", "Steel & Iron", "Aluminium", "Copper",
  "Chemicals", "Automotive", "Construction", "Energy",
  "Electronics", "Consulting & Research", "Other",
];

export default function AuthModal({ onClose }) {
  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [form, setForm] = useState({ name: "", email: "", password: "", industry: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password, form.industry);
      }
      onClose();
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="modal-icon">✉+</div>
        <h2 className="modal-title">{mode === "login" ? "Sign In" : "Request Access"}</h2>
        <p className="modal-sub">
          {mode === "login"
            ? "Welcome back — sign in to your account."
            : "Join our growing waitlist and our team will reach out."}
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit} className="modal-form">
          {mode === "register" && (
            <div className="form-group">
              <label>Name</label>
              <input className="form-control" name="name" placeholder="Enter your name" value={form.name} onChange={update} required />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input className="form-control" type="email" name="email" placeholder="Your email address" value={form.email} onChange={update} required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input className="form-control" type="password" name="password" placeholder="••••••••" value={form.password} onChange={update} required minLength={6} />
          </div>

          {mode === "register" && (
            <div className="form-group">
              <label>Industry</label>
              <select className="form-control" name="industry" value={form.industry} onChange={update}>
                <option value="">Select your industry</option>
                {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
              </select>
            </div>
          )}

          <button className="btn btn-primary w-full" type="submit" disabled={loading}>
            {loading ? <div className="spinner" /> : mode === "login" ? "Sign In" : "Request Access"}
          </button>
        </form>

        <p className="modal-switch">
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button className="switch-btn" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
            {mode === "login" ? "Register" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}
