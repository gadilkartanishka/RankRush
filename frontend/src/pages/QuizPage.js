import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";

export default function QuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const startTime = useRef(null);

  useEffect(() => {
    api.get(`/quizzes/${id}`).then(({ data }) => {
      setQuiz(data);
      setTimeLeft(data.duration * 60);
    });
  }, [id]);

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTime.current) / 1000);
    const formattedAnswers = Object.entries(answers).map(([qi, sa]) => ({
      questionIndex: parseInt(qi),
      selectedAnswer: sa,
    }));
    try {
      const { data } = await api.post("/results/submit", {
        quizId: id, answers: formattedAnswers, timeTaken,
      });
      navigate(`/result/${data.resultId}`, {
        state: { score: data.score, totalMarks: data.totalMarks, quizId: id, quizTitle: quiz.title }
      });
    } catch (err) {
      toast.error("Submission failed");
      setSubmitting(false);
    }
  }, [answers, id, navigate, quiz, submitting]);

  useEffect(() => {
    if (!started || timeLeft <= 0) return;
    if (timeLeft === 0) { handleSubmit(); return; }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [started, timeLeft, handleSubmit]);

  if (!quiz) return <div style={{ color: "var(--text2)", padding: "2rem" }}>Loading...</div>;

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");
  const isLow = timeLeft < 60;

  if (!started) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="card" style={{ maxWidth: "480px", width: "100%", textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📝</div>
          <h2 style={{ marginBottom: "0.5rem" }}>{quiz.title}</h2>
          <p style={{ color: "var(--text2)", marginBottom: "2rem" }}>{quiz.description}</p>
          <div style={{ display: "flex", justifyContent: "center", gap: "2rem", marginBottom: "2rem" }}>
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{quiz.questions.length}</div>
              <div style={{ color: "var(--text2)", fontSize: "0.85rem" }}>Questions</div>
            </div>
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{quiz.duration}m</div>
              <div style={{ color: "var(--text2)", fontSize: "0.85rem" }}>Duration</div>
            </div>
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }}
            onClick={() => { setStarted(true); startTime.current = Date.now(); }}>
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", paddingBottom: "6rem" }}>
      {/* Sticky timer bar */}
      <div className="sticky-timer-bar" style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "1.1rem 2.5rem"
      }}>
        <h3 style={{ fontSize: "1.4rem", fontFamily: "var(--font-header)", fontWeight: 700 }}>{quiz.title}</h3>
        <div style={{ display: "flex", alignItems: "center", gap: "1.75rem" }}>
          <span style={{ color: "var(--text2)", fontSize: "0.95rem", fontWeight: 500 }}>
            {Object.keys(answers).length}/{quiz.questions.length} answered
          </span>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: "1.25rem", fontWeight: 700,
            color: isLow ? "var(--accent2)" : "var(--success)",
            background: isLow ? "var(--accent2-light)" : "var(--success-light)",
            padding: "0.45rem 1.25rem", borderRadius: "var(--radius-sm)"
          }}>
            {mins}:{secs}
          </div>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>

      {/* Questions */}
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2.5rem 1.5rem" }}>
        {quiz.questions.map((q, qi) => (
          <div key={qi} className="card" style={{ marginBottom: "1.75rem" }}>
            <p style={{ fontWeight: 700, marginBottom: "1.5rem", fontSize: "1.1rem", fontFamily: "var(--font-header)" }}>
              <span style={{ color: "var(--accent)", marginRight: "0.5rem" }}>Q{qi + 1}.</span>
              {q.question}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {q.options.map((opt, oi) => (
                <label key={oi} className={`quiz-option ${answers[qi] === oi ? "quiz-option-selected" : ""}`}>
                  <input type="radio" name={`q${qi}`} checked={answers[qi] === oi}
                    onChange={() => setAnswers({ ...answers, [qi]: oi })}
                    style={{ accentColor: "var(--accent)", width: "1.1rem", height: "1.1rem", cursor: "pointer" }} />
                  <span style={{ fontSize: "0.95rem" }}>{opt}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}