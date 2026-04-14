const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/attendance — own records
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const records = await Attendance.find({ userId: req.user._id }).sort({ date: -1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/attendance/all — all records
// @access  Admin
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate('userId', 'name email roomNo')
      .sort({ date: -1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/attendance — mark attendance
// @access  Private
router.post('/', protect, async (req, res) => {
  const { date, mealType, status } = req.body;
  try {
    // Upsert: update if exists, else create
    const record = await Attendance.findOneAndUpdate(
      { userId: req.user._id, date, mealType },
      { userId: req.user._id, date, mealType, status: status || 'present' },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
