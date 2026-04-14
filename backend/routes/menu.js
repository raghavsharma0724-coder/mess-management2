const express = require('express');
const router = express.Router();
const Menu = require('../models/Menu');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/menu
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const menu = await Menu.find().sort({ day: 1, mealType: 1 });
    res.json({ success: true, data: menu });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/menu
// @access  Admin
router.post('/', protect, adminOnly, async (req, res) => {
  const { day, mealType, items, time } = req.body;
  try {
    const menuItem = await Menu.create({ day, mealType, items, time, createdBy: req.user._id });
    res.status(201).json({ success: true, data: menuItem });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/menu/:id
// @access  Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const menuItem = await Menu.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!menuItem) return res.status(404).json({ success: false, message: 'Menu item not found' });
    res.json({ success: true, data: menuItem });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   DELETE /api/menu/:id
// @access  Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const menuItem = await Menu.findByIdAndDelete(req.params.id);
    if (!menuItem) return res.status(404).json({ success: false, message: 'Menu item not found' });
    res.json({ success: true, message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
