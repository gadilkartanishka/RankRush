import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";
import BulkUpload from "../components/BulkUpload";

const emptyQuestion = () => ({
  question: "", options: ["", "", "", ""], correctAnswer: 0, marks: 1, negativeMarks: 0
});

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState({ title: "", description: "", duration: 30 });
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [loading, setLoading] = useState(false);
  const [createdQuizId, setCreatedQuizId] = useState(null);
  const [mode, setMode] = useState(null); // "manual" | "bulk"

  const updateQuestion = (qi, field, value) => {
    const updated = [...questions];
    updated[qi] = { ...updated[qi], [field]: value };
    setQuestions(updated);
  };

  const updateOption = (qi, oi, value) => {
    const updated = [...questions];
    updated[qi].options[oi] = value;
    setQuestions(updated);
  };

  const addQuestion = () => setQuestions([...questions, emptyQuestion()]);
  const removeQuestion = (qi) => setQuestions(questions.filter((_, i) => i !== qi));

  // Step 1 — just save quiz details, no questions yet
  const handleSaveQuiz = async () => {
    if (!quiz.title) { toast.error("Quiz title is required"); return; }
    setLoading(true);
    try {
      const { data } = await api.post("/admin/quiz", { ...quiz, questions: [] });
      setCreatedQuizId(data._id);
      toast.success("Quiz created! Now add questions.");
    } catch (err) {
      toast.error("Failed to create quiz");
    } finally {
      setLoading(false);
    }
  };

  // Step 2a — manually save questions
  const handleSaveQuestions = async () => {
    if (questions.some(q => !q.question || q.options.some(o => !o))) {
      toast.error("Fill all questions and options"); return;
    }
    setLoading(true);
    try {
      await api.put(`/admin/quiz/${createdQuizId}`, { questions });
      toast.success("Questions saved!");
      navigate("/admin");
    } catch (err) {
      toast.error("Failed to save questions");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ maxWidth: "800px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1>Create Quiz</h1>
        <button className="btn btn-outline" onClick={() => navigate("/admin")}>← Back</button>
      </div>

      {/* Step 1 — Quiz Details */}
      <div className="card" style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <h3>Quiz Details</h3>
          {createdQuizId && (
            <span className="badge badge-success">✓ Quiz Saved</span>
          )}
        </div>
        <div className="grid-2">
          <div className="form-group">
            <label className="label">Title</label>
            <input className="input" value={quiz.title}
              onChange={e => setQuiz({ ...quiz, title: e.target.value })}
              placeholder="e.g. JavaScript Basics"
              disabled={!!createdQuizId} />
          </div>
          <div className="form-group">
            <label className="label">Duration (minutes)</label>
            <input className="input" type="number" value={quiz.duration}
              onChange={e => setQuiz({ ...quiz, duration: +e.target.value })}
              disabled={!!createdQuizId} />
          </div>
        </div>
        <div className="form-group">
          <label className="label">Description</label>
          <input className="input" value={quiz.description}
            onChange={e => setQuiz({ ...quiz, description: e.target.value })}
            placeholder="Brief description..."
            disabled={!!createdQuizId} />
        </div>
        {!createdQuizId && (
          <button className="btn btn-primary" onClick={handleSaveQuiz} disabled={loading}>
            {loading ? "Saving..." : "Save Quiz & Add Questions →"}
          </button>
        )}
      </div>

      {/* Step 2 — Add Questions (only after quiz is saved) */}
      {createdQuizId && (
        <>
          <h3 style={{ marginBottom: "1rem" }}>Add Questions</h3>

          {/* Mode picker */}
          {!mode && (
            <div className="grid-2" style={{ marginBottom: "2rem" }}>
              <div className="card" style={{ textAlign: "center", cursor: "pointer", transition: "border 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent)"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
                onClick={() => setMode("bulk")}>
                <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>📂</div>
                <h4 style={{ marginBottom: "0.4rem" }}>Bulk Upload</h4>
                <p style={{ color: "var(--text2)", fontSize: "0.85rem" }}>Upload a JSON file with all questions at once</p>
              </div>
              <div className="card" style={{ textAlign: "center", cursor: "pointer", transition: "border 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent)"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
                onClick={() => setMode("manual")}>
                <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>✏️</div>
                <h4 style={{ marginBottom: "0.4rem" }}>Manual Entry</h4>
                <p style={{ color: "var(--text2)", fontSize: "0.85rem" }}>Add questions one by one using the form</p>
              </div>
            </div>
          )}

          {/* Bulk upload mode */}
          {mode === "bulk" && (
            <div className="card" style={{ marginBottom: "2rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h4>Bulk Upload Questions</h4>
                <button className="btn btn-outline" style={{ fontSize: "0.8rem" }} onClick={() => setMode(null)}>
                  ← Change Method
                </button>
              </div>
              <BulkUpload
                quizId={createdQuizId}
                onSuccess={() => navigate("/admin")}
              />
            </div>
          )}

          {/* Manual entry mode */}
          {mode === "manual" && (
            <>
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
                <button className="btn btn-outline" style={{ fontSize: "0.8rem" }} onClick={() => setMode(null)}>
                  ← Change Method
                </button>
              </div>
              {questions.map((q, qi) => (
                <div key={qi} className="card" style={{ marginBottom: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
                    <h4 style={{ color: "var(--accent)" }}>Question {qi + 1}</h4>
                    {questions.length > 1 && (
                      <button className="btn btn-danger" style={{ padding: "0.3rem 0.8rem", fontSize: "0.8rem" }}
                        onClick={() => removeQuestion(qi)}>
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="label">Question</label>
                    <input className="input" value={q.question}
                      onChange={e => updateQuestion(qi, "question", e.target.value)}
                      placeholder="Enter your question..." />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
                    {q.options.map((opt, oi) => (
                      <div key={oi}>
                        <label className="label">
                          Option {oi + 1} {q.correctAnswer === oi && <span style={{ color: "var(--success)" }}>✓ Correct</span>}
                        </label>
                        <input className="input" value={opt}
                          onChange={e => updateOption(qi, oi, e.target.value)}
                          style={{ borderColor: q.correctAnswer === oi ? "var(--success)" : "var(--border)" }}
                          placeholder={`Option ${oi + 1}`} />
                      </div>
                    ))}
                  </div>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="label">Correct Answer</label>
                      <select className="input" value={q.correctAnswer}
                        onChange={e => updateQuestion(qi, "correctAnswer", +e.target.value)}>
                        {q.options.map((opt, oi) => (
                          <option key={oi} value={oi}>Option {oi + 1}{opt ? `: ${opt.slice(0, 25)}` : ""}</option>
                        ))}
                      </select>
                    </div>
                    <div style={{ display: "flex", gap: "0.75rem" }}>
                      <div className="form-group" style={{ flex: 1 }}>
                        <label className="label">Marks</label>
                        <input className="input" type="number" value={q.marks} min="1"
                          onChange={e => updateQuestion(qi, "marks", +e.target.value)} />
                      </div>
                      <div className="form-group" style={{ flex: 1 }}>
                        <label className="label">Negative</label>
                        <input className="input" type="number" value={q.negativeMarks} min="0" step="0.25"
                          onChange={e => updateQuestion(qi, "negativeMarks", +e.target.value)} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <button className="btn btn-outline" onClick={addQuestion}>+ Add Question</button>
                <button className="btn btn-primary" onClick={handleSaveQuestions}
                  disabled={loading} style={{ marginLeft: "auto" }}>
                  {loading ? "Saving..." : "Save Questions"}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}