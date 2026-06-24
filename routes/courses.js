const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const { protect, teacherOnly } = require('../middleware/auth');
const generateCourseCode = () => {
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  const numberPart = Date.now().toString().slice(-4);

  return `UMT-${randomPart}${numberPart}`;
};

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

    let courseCode;
    let exists = true;

    while (exists) {
      courseCode = generateCourseCode();

      const found = await Course.findOne({
        courseCode
      });

      if (!found) {
        exists = false;
      }
    }

    const course = await Course.create({
      courseCode,
      courseName,
      description
    });

    res.status(201).json({
      success: true,
      course
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

module.exports = router;
