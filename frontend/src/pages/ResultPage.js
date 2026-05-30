import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function ResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) { navigate("/dashboard"); return null; }

  const { score, totalMarks, quizId, quizTitle } = state;
  const percent = Math.round((score / totalMarks) * 100);
  const grade = percent >= 80 ? "Excellent! 🏆" : percent >= 60 ? "Good Job! 👍" : percent >= 40 ? "Keep Practicing 📚" : "Better Luck Next Time 💪";
  const color = percent >= 80 ? "var(--success)" : percent >= 60 ? "var(--accent)" : percent >= 40 ? "var(--warning)" : "var(--accent2)";
  const bgColor = percent >= 80 ? "var(--success-light)" : percent >= 60 ? "var(--accent-light)" : percent >= 40 ? "var(--warning-light)" : "var(--accent2-light)";

  return (
    <div className="page" style={{ maxWidth: "600px" }}>
      <div className="card" style={{ textAlign: "center", padding: "3.5rem 2rem" }}>
        <div className="score-circle-container" style={{
          border: `4px solid ${color}`,
          background: bgColor
        }}>
          <span style={{ fontSize: "2rem", fontWeight: 700, color }}>{percent}%</span>
        </div>

        <h2 style={{ marginBottom: "0.5rem" }}>{grade}</h2>
        <p style={{ color: "var(--text2)", marginBottom: "2rem" }}>{quizTitle}</p>

        <div style={{ display: "flex", justifyContent: "center", gap: "3rem", marginBottom: "2rem" }}>
          <div>
            <div style={{ fontSize: "1.8rem", fontWeight: 700, color }}>{score}</div>
            <div style={{ color: "var(--text2)", fontSize: "0.85rem" }}>Score</div>
          </div>
          <div>
            <div style={{ fontSize: "1.8rem", fontWeight: 700 }}>{totalMarks}</div>
            <div style={{ color: "var(--text2)", fontSize: "0.85rem" }}>Total</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <button className="btn btn-outline" onClick={() => navigate(`/leaderboard/${quizId}`)}>
            🏆 Leaderboard
          </button>
          <button className="btn btn-primary" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}