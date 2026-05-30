const express = require("express");
const Quiz = require("../models/Quiz");
const Result = require("../models/Result");
const User = require("../models/User");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");
const router = express.Router();

router.use(authMiddleware, adminMiddleware);

// Create quiz
router.post("/quiz", async (req, res) => {
  try {
    const quiz = await Quiz.create({ ...req.body, createdBy: req.user.id });
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update quiz
router.put("/quiz/:id", async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, createdBy: req.user.id });
    if (!quiz) return res.status(403).json({ message: "Not authorized" });
    const updated = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete quiz
router.delete("/quiz/:id", async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, createdBy: req.user.id });
    if (!quiz) return res.status(403).json({ message: "Not authorized" });
    await Quiz.findByIdAndDelete(req.params.id);
    res.json({ message: "Quiz deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all quizzes
router.get("/quizzes", async (req, res) => {
  try {
    const quizzes = await Quiz.find({ createdBy: req.user.id }).populate("createdBy", "name");
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all users (only those who have submitted results for quizzes created by the logged-in admin)
router.get("/users", async (req, res) => {
  try {
    const myQuizzes = await Quiz.find({ createdBy: req.user.id }).select("_id");
    const myQuizIds = myQuizzes.map(q => q._id);
    
    const userIds = await Result.find({ quiz: { $in: myQuizIds } }).distinct("user");
    const users = await User.find({ _id: { $in: userIds } }).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all results (only for quizzes created by the logged-in admin)
router.get("/results", async (req, res) => {
  try {
    const myQuizzes = await Quiz.find({ createdBy: req.user.id }).select("_id");
    const myQuizIds = myQuizzes.map(q => q._id);
    
    const results = await Result.find({ quiz: { $in: myQuizIds } })
      .populate("user", "name email")
      .populate("quiz", "title")
      .sort({ submittedAt: -1 });
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post("/quiz/:id/bulk-upload", async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, createdBy: req.user.id });
    if (!quiz) return res.status(403).json({ message: "Not authorized" });

    const { questions } = req.body;
    if (!questions || !Array.isArray(questions) || questions.length === 0)
      return res.status(400).json({ message: "No questions provided" });

    // Validate each question
    for (let q of questions) {
      if (!q.question || !q.options || q.options.length !== 4 || q.correctAnswer === undefined)
        return res.status(400).json({ message: "Each question must have: question, options (4), correctAnswer" });
    }

    quiz.questions.push(...questions);
    await quiz.save();

    res.json({ message: `${questions.length} questions added`, quiz });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;