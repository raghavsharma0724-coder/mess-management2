const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { protect, adminOnly } = require('../middleware/auth');

// @route   POST /api/feedback — submit feedback
// @access  Private
router.post('/', protect, async (req, res) => {
  const { mealType, rating, message, date } = req.body;
  try {
    const feedback = await Feedback.create({
      userId: req.user._id,
      mealType,
      rating,
      message,
      date: date || new Date().toISOString().split('T')[0],
    });
    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/feedback/mine — own feedbacks
// @access  Private
router.get('/mine', protect, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/feedback — all feedbacks
// @access  Admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('userId', 'name email roomNo')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/feedback/:id/reply — admin reply
// @access  Admin
router.put('/:id/reply', protect, adminOnly, async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { adminReply: req.body.adminReply },
      { new: true }
    ).populate('userId', 'name email');
    res.json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
