const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { protect, teacherOnly } = require('../middleware/auth');

// GET /api/assignments — mirror of AssignmentDAO.getAllAssignments()
router.get('/', protect, async (req, res) => {
  try {
    const assignments = await Assignment.find().populate('courseId', 'courseName');
    res.json({ success: true, assignments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/assignments — mirror of AssignmentDAO.addAssignment(), Teacher only
router.post('/', protect, teacherOnly, async (req, res) => {
  try {
    const { courseId, title, description, dueDate } = req.body;

    if (!courseId || !title || !description || !dueDate) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    const assignment = await Assignment.create({ courseId, title, description, dueDate });
    res.status(201).json({ success: true, assignment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/assignments/:id/pending-count — mirror of AssignmentDAO.getPendingSubmissionsCount()
router.get('/:id/pending-count', protect, teacherOnly, async (req, res) => {
  try {
    const count = await Submission.countDocuments({
      assignmentId: req.params.id,
      $or: [{ grade: 0 }, { grade: null }],
    });
    res.json({ success: true, count });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
