import React, { useState } from "react";
import toast from "react-hot-toast";
import api from "../utils/api";

export default function BulkUpload({ quizId, onSuccess }) {
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    if (file.type !== "application/json") {
      toast.error("Please upload a JSON file");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!Array.isArray(parsed)) {
          toast.error("JSON must be an array of questions");
          return;
        }
        setPreview(parsed);
      } catch {
        toast.error("Invalid JSON file");
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!preview) return;
    setLoading(true);
    try {
      await api.post(`/admin/quiz/${quizId}/bulk-upload`, { questions: preview });
      toast.success(`${preview.length} questions uploaded!`);
      setPreview(null);
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragging ? "var(--accent)" : "var(--border)"}`,
          borderRadius: "var(--radius)",
          padding: "2rem",
          textAlign: "center",
          background: dragging ? "rgba(108,99,255,0.05)" : "transparent",
          transition: "all 0.2s",
          cursor: "pointer"
        }}
        onClick={() => document.getElementById("bulk-file-input").click()}
      >
        <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📂</div>
        <p style={{ color: "var(--text2)", fontSize: "0.9rem" }}>
          Drag & drop a JSON file here, or <span style={{ color: "var(--accent)" }}>click to browse</span>
        </p>
        <input id="bulk-file-input" type="file" accept=".json"
          style={{ display: "none" }}
          onChange={e => handleFile(e.target.files[0])} />
      </div>

      {/* Template download */}
      <button className="btn btn-outline" style={{ marginTop: "1rem", fontSize: "0.85rem" }}
        onClick={() => {
          const template = [
            {
              question: "What is 2 + 2?",
              options: ["3", "4", "5", "6"],
              correctAnswer: 1,
              marks: 1,
              negativeMarks: 0
            }
          ];
          const blob = new Blob([JSON.stringify(template, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "questions-template.json";
          a.click();
        }}>
        ⬇ Download Template
      </button>

      {/* Preview */}
      {preview && (
        <div className="card" style={{ marginTop: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h4 style={{ color: "var(--success)" }}>✓ {preview.length} questions ready to upload</h4>
            <button className="btn btn-outline" style={{ fontSize: "0.8rem" }} onClick={() => setPreview(null)}>
              Clear
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: "200px", overflowY: "auto" }}>
            {preview.map((q, i) => (
              <div key={i} style={{
                padding: "0.6rem 1rem", background: "var(--surface2)",
                borderRadius: "8px", fontSize: "0.85rem"
              }}>
                <span style={{ color: "var(--accent)", marginRight: "0.5rem" }}>Q{i + 1}.</span>
                {q.question}
              </div>
            ))}
          </div>
          <button className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}
            onClick={handleUpload} disabled={loading}>
            {loading ? "Uploading..." : `Upload ${preview.length} Questions`}
          </button>
        </div>
      )}
    </div>
  );
}