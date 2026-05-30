import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function Leaderboard() {
  const { quizId } = useParams();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/results/leaderboard/${quizId}`)
      .then(({ data }) => { setResults(data); setLoading(false); });
  }, [quizId]);

  const medals = ["🥇", "🥈", "🥉"];

  if (loading) return <div className="page" style={{ color: "var(--text2)" }}>Loading...</div>;

  return (
    <div className="page" style={{ maxWidth: "700px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1>🏆 Leaderboard</h1>
        <button className="btn btn-outline" onClick={() => navigate("/dashboard")}>← Back</button>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {results.length === 0 ? (
          <p style={{ padding: "2rem", textAlign: "center", color: "var(--text2)" }}>
            No results yet. Be the first!
          </p>
        ) : (
          results.map((r, i) => (
            <div key={r._id} style={{
              display: "flex", alignItems: "center", padding: "1rem 1.5rem",
              borderBottom: "1px solid var(--border)",
              background: i === 0 ? "var(--accent-light)" : "transparent"
            }}>
              <span style={{ width: "2rem", fontSize: "1.2rem" }}>{medals[i] || `#${i + 1}`}</span>
              <div style={{ flex: 1, marginLeft: "1rem" }}>
                <div style={{ fontWeight: 600 }}>{r.user?.name}</div>
                <div style={{ color: "var(--text2)", fontSize: "0.8rem" }}>{r.user?.email}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: "var(--accent)" }}>{r.score}/{r.totalMarks}</div>
                <div style={{ color: "var(--text2)", fontSize: "0.8rem" }}>
                  {Math.round((r.score / r.totalMarks) * 100)}% • {Math.floor(r.timeTaken / 60)}m {r.timeTaken % 60}s
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}