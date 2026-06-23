const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const { protect, teacherOnly } = require('../middleware/auth');

// GET /api/courses — mirror of CourseDAO.getAllCourses()
router.get('/', protect, async (req, res) => {
  try {
    const courses = await Course.find().populate('teacherId', 'fullname email');
    res.json({ success: true, courses });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/courses — mirror of CourseDAO.addCourse(), Teacher only
router.post('/', protect, teacherOnly, async (req, res) => {
  try {
    const { courseName, description } = req.body;

    if (!courseName || !description) {
      return res.status(400).json({ success: false, error: 'Course name and description are required' });
    }

    const course = await Course.create({
      courseName,
      description,
      teacherId: req.user._id,
    });

    res.status(201).json({ success: true, course });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
