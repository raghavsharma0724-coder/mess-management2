const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/payments — own records
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id }).sort({ dueDate: -1 });
    res.json({ success: true, data: payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/payments/all — all records
// @access  Admin
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('userId', 'name email roomNo')
      .sort({ dueDate: -1 });
    res.json({ success: true, data: payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/payments — create payment record
// @access  Admin
router.post('/', protect, adminOnly, async (req, res) => {
  const { userId, amount, month, dueDate, notes } = req.body;
  try {
    const payment = await Payment.create({ userId, amount, month, dueDate, notes });
    res.status(201).json({ success: true, data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/payments/:id — update status/paidDate
// @access  Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('userId', 'name email roomNo');
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    res.json({ success: true, data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   DELETE /api/payments/:id
// @access  Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Payment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Payment deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
