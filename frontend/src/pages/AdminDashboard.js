import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";

export default function AdminDashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [users, setUsers] = useState([]);
  const [results, setResults] = useState([]);
  const [tab, setTab] = useState("quizzes");
  
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/admin/quizzes").then(({ data }) => setQuizzes(data));
    api.get("/admin/users").then(({ data }) => setUsers(data));
    api.get("/admin/results").then(({ data }) => setResults(data));
  }, []);

  const deleteQuiz = async (id) => {
    if (!window.confirm("Delete this quiz?")) return;
    await api.delete(`/admin/quiz/${id}`);
    setQuizzes(quizzes.filter(q => q._id !== id));
    toast.success("Quiz deleted");
  };

  const toggleActive = async (quiz) => {
    const { data } = await api.put(`/admin/quiz/${quiz._id}`, { isActive: !quiz.isActive });
    setQuizzes(quizzes.map(q => q._id === quiz._id ? data : q));
  };

  const tabs = ["quizzes", "users", "results"];

  return (
    <div className="page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1>Admin Panel</h1>
        <button className="btn btn-primary" onClick={() => navigate("/admin/create-quiz")}>
          + Create Quiz
        </button>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2rem" }}>
        {tabs.map(t => (
          <button key={t} className={`btn ${tab === t ? "btn-primary" : "btn-outline"}`}
            style={{ textTransform: "capitalize" }} onClick={() => setTab(t)}>
            {t} ({t === "quizzes" ? quizzes.length : t === "users" ? users.length : results.length})
          </button>
        ))}
      </div>

      {tab === "quizzes" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {quizzes.length === 0 && (
            <div className="card" style={{ textAlign: "center", padding: "2rem", color: "var(--text2)" }}>
              No quizzes yet. Create one!
            </div>
          )}
          {quizzes.map(q => (
            <div key={q._id} className="card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ flex: 1 }}>
                <h3>{q.title}</h3>
                <p style={{ color: "var(--text2)", fontSize: "0.85rem" }}>
                  {q.questions?.length} questions • {q.duration} min
                </p>
              </div>
              <span className="badge" style={{
                background: q.isActive ? "rgba(0,200,150,0.1)" : "rgba(255,101,132,0.1)",
                color: q.isActive ? "var(--success)" : "var(--accent2)"
              }}>
                {q.isActive ? "Active" : "Inactive"}
              </span>
              <button className="btn btn-outline" style={{ fontSize: "0.85rem" }} onClick={() => toggleActive(q)}>
                {q.isActive ? "Deactivate" : "Activate"}
              </button>
              <button className="btn btn-danger" style={{ fontSize: "0.85rem" }} onClick={() => deleteQuiz(q._id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {users.map((u, i) => (
            <div key={u._id} style={{
              display: "flex", padding: "1rem 1.5rem",
              borderBottom: i !== users.length - 1 ? "1px solid var(--border)" : "none",
              alignItems: "center"
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{u.name}</div>
                <div style={{ color: "var(--text2)", fontSize: "0.85rem" }}>{u.email}</div>
              </div>
              <span className={`badge ${u.role === "admin" ? "badge-accent" : "badge-success"}`}>
                {u.role}
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === "results" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {results.length === 0 && (
            <p style={{ padding: "2rem", textAlign: "center", color: "var(--text2)" }}>No submissions yet.</p>
          )}
          {results.slice(0, 30).map((r, i) => (
            <div key={r._id} style={{
              display: "flex", padding: "1rem 1.5rem",
              borderBottom: i !== results.length - 1 ? "1px solid var(--border)" : "none",
              alignItems: "center", gap: "1rem"
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{r.user?.name}</div>
                <div style={{ color: "var(--text2)", fontSize: "0.85rem" }}>{r.quiz?.title}</div>
              </div>
              <div style={{ fontWeight: 700, color: "var(--accent)" }}>{r.score}/{r.totalMarks}</div>
              <div style={{ color: "var(--text2)", fontSize: "0.8rem" }}>
                {new Date(r.submittedAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}