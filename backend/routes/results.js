const express = require("express");
const Quiz = require("../models/Quiz");
const Result = require("../models/Result");
const { authMiddleware } = require("../middleware/auth");
const router = express.Router();

// Submit quiz
router.post("/submit", authMiddleware, async (req, res) => {
  try {
    const { quizId, answers, timeTaken } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    let score = 0;
    let totalMarks = 0;

    quiz.questions.forEach((q, i) => {
      totalMarks += q.marks;
      const userAnswer = answers.find((a) => a.questionIndex === i);
      if (userAnswer) {
        if (userAnswer.selectedAnswer === q.correctAnswer) {
          score += q.marks;
        } else if (userAnswer.selectedAnswer !== -1) {
          score -= q.negativeMarks;
        }
      }
    });

    score = Math.max(0, score);

    const result = await Result.create({
      user: req.user.id,
      quiz: quizId,
      score,
      totalMarks,
      answers,
      timeTaken,
    });

    res.json({ score, totalMarks, resultId: result._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get leaderboard for a quiz
router.get("/leaderboard/:quizId", authMiddleware, async (req, res) => {
  try {
    const results = await Result.find({ quiz: req.params.quizId })
      .populate("user", "name email")
      .sort({ score: -1, timeTaken: 1 })
      .limit(20);
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my results
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const results = await Result.find({ user: req.user.id })
      .populate("quiz", "title")
      .sort({ submittedAt: -1 });
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
