import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <nav style={{
      background: "var(--surface)", borderBottom: "1px solid var(--border)",
      padding: "1rem 2.5rem", display: "flex", alignItems: "center", justifyContent: "space-between"
    }}>
      <Link to="/dashboard" style={{ textDecoration: "none", color: "var(--accent)", fontWeight: 800, fontSize: "1.3rem", fontFamily: "var(--font-header)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
        RankRush
      </Link>
      <div style={{ display: "flex", gap: "1.75rem", alignItems: "center" }}>
        <Link to="/dashboard" style={{ color: "var(--text2)", textDecoration: "none", fontSize: "0.95rem", fontWeight: 500 }}>Quizzes</Link>
        <Link to="/my-results" style={{ color: "var(--text2)", textDecoration: "none", fontSize: "0.95rem", fontWeight: 500 }}>My Results</Link>
        {user?.role === "admin" && (
          <Link to="/admin" style={{ color: "var(--accent)", textDecoration: "none", fontSize: "0.95rem", fontWeight: 600 }}>Admin</Link>
        )}
        <span style={{ color: "var(--text2)", fontSize: "0.9rem", fontWeight: 500 }}>Hi, <strong style={{ color: "var(--text1)" }}>{user?.name}</strong></span>
        <button className="btn btn-outline" style={{ padding: "0.45rem 1.1rem", fontSize: "0.85rem" }} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}