import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", form);
      login(data.user, data.token);
      toast.success("Account created!");
      navigate(data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <h1>RankRush</h1>
        <p>Supercharge your knowledge and compete in real-time.</p>
        <p>Analyze your performance, top the leaderboard, and master any subject with elegant clarity.</p>
      </div>
      <div className="auth-right">
        <div className="card" style={{ width: "100%", maxWidth: "420px" }}>
          <h2 style={{ marginBottom: "0.5rem" }}>Create Account</h2>
          <p style={{ color: "var(--text2)", marginBottom: "2rem", fontSize: "0.9rem" }}>Join RankRush today and start competing.</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label">Full Name</label>
              <input className="input" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="label">Password</label>
              <input className="input" type="password" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="label">Register as</label>
              <select className="input" value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value })}
                style={{ padding: "0.75rem 1rem", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <option value="user">Student</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%", marginTop: "0.5rem" }}>
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "1.5rem", color: "var(--text2)", fontSize: "0.9rem" }}>
            Already have an account? <Link to="/login" style={{ color: "var(--accent)" }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}