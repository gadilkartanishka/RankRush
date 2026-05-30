const express = require("express");
const Quiz = require("../models/Quiz");
const { authMiddleware } = require("../middleware/auth");
const router = express.Router();

// Get all active quizzes
router.get("/", authMiddleware, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ isActive: true }).select(
      "-questions.correctAnswer",
    );
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single quiz by id (answers hidden)
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).select(
      "-questions.correctAnswer",
    );
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
