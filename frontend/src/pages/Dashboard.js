import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/quizzes").then(({ data }) => {
      setQuizzes(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="page" style={{ color: "var(--text2)" }}>Loading quizzes...</div>;

  return (
    <div className="page">
      <div style={{ marginBottom: "2rem" }}>
        <h1>Available Quizzes</h1>
        <p style={{ color: "var(--text2)", marginTop: "0.5rem" }}>Choose a quiz to get started</p>
      </div>

      {quizzes.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text2)" }}>
          No quizzes available yet. Check back later!
        </div>
      ) : (
        <div className="grid-3">
          {quizzes.map((quiz) => (
            <div key={quiz._id} className="card"
              style={{ cursor: "pointer", transition: "border 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent)"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                <span className="badge badge-accent">Quiz</span>
                <span style={{ color: "var(--text2)", fontSize: "0.8rem" }}>⏱ {quiz.duration} min</span>
              </div>
              <h3 style={{ marginBottom: "0.5rem" }}>{quiz.title}</h3>
              <p style={{ color: "var(--text2)", fontSize: "0.85rem", marginBottom: "1.5rem", minHeight: "2.5rem" }}>
                {quiz.description || "Test your knowledge!"}
              </p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--text2)", fontSize: "0.8rem" }}>{quiz.questions?.length || 0} questions</span>
                <button className="btn btn-primary" style={{ padding: "0.5rem 1.2rem", fontSize: "0.85rem" }}
                  onClick={() => navigate(`/quiz/${quiz._id}`)}>
                  Start Quiz →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}