const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Payment = require('../models/Payment');
const Feedback = require('../models/Feedback');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/reports
// @access  Admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalAttendance = await Attendance.countDocuments({ status: 'present' });
    const totalPayments = await Payment.countDocuments();
    const pendingPayments = await Payment.countDocuments({ status: 'pending' });
    const paidPayments = await Payment.countDocuments({ status: 'paid' });
    const overduePayments = await Payment.countDocuments({ status: 'overdue' });
    const totalFeedback = await Feedback.countDocuments();

    // Revenue collected
    const paidPaymentDocs = await Payment.find({ status: 'paid' });
    const totalRevenue = paidPaymentDocs.reduce((acc, p) => acc + p.amount, 0);

    // Avg rating
    const feedbacks = await Feedback.find();
    const avgRating = feedbacks.length
      ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1)
      : 0;

    // Attendance by meal type
    const breakfastCount = await Attendance.countDocuments({ mealType: 'Breakfast', status: 'present' });
    const lunchCount = await Attendance.countDocuments({ mealType: 'Lunch', status: 'present' });
    const dinnerCount = await Attendance.countDocuments({ mealType: 'Dinner', status: 'present' });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalAttendance,
        totalPayments,
        pendingPayments,
        paidPayments,
        overduePayments,
        totalRevenue,
        totalFeedback,
        avgRating,
        attendanceByMeal: { Breakfast: breakfastCount, Lunch: lunchCount, Dinner: dinnerCount },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
