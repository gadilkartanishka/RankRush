import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function MyResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/results/my")
      .then(({ data }) => { setResults(data); setLoading(false); });
  }, []);

  if (loading) return <div className="page" style={{ color: "var(--text2)" }}>Loading...</div>;

  return (
    <div className="page">
      <h1 style={{ marginBottom: "2rem" }}>My Results</h1>

      {results.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text2)" }}>
          You haven't taken any quizzes yet.
          <button className="btn btn-primary" style={{ marginLeft: "1rem" }}
            onClick={() => navigate("/dashboard")}>
            Take a Quiz
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {results.map((r) => {
            const percent = Math.round((r.score / r.totalMarks) * 100);
            return (
              <div key={r._id} className="card" style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
                <div style={{
                  width: "60px", height: "60px", borderRadius: "50%", flexShrink: 0,
                  border: `3px solid ${percent >= 60 ? "var(--success)" : "var(--accent2)"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 700,
                  color: percent >= 60 ? "var(--success)" : "var(--accent2)"
                }}>
                  {percent}%
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ marginBottom: "0.25rem" }}>{r.quiz?.title}</h3>
                  <p style={{ color: "var(--text2)", fontSize: "0.85rem" }}>
                    Score: {r.score}/{r.totalMarks} • {new Date(r.submittedAt).toLocaleDateString()}
                  </p>
                </div>
                <button className="btn btn-outline" style={{ fontSize: "0.85rem" }}
                  onClick={() => navigate(`/leaderboard/${r.quiz?._id}`)}>
                  View Leaderboard
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}