const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const { protect, teacherOnly, studentOnly } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// POST /api/submissions — mirror of SubmitAssignmentServlet + SubmissionDAO.submitAssignment()
// Now uploads to Cloudinary instead of local disk
router.post('/', protect, studentOnly, upload.single('assignmentFile'), async (req, res) => {
  try {
    const { assignmentId, submissionNotes } = req.body;

    if (!assignmentId) {
      return res.status(400).json({ success: false, error: 'Assignment ID is required' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please choose a submission file' });
    }

    if (!submissionNotes || submissionNotes.trim() === '') {
      return res.status(400).json({ success: false, error: 'Submission description is required' });
    }

    // Mirror of SubmissionDAO.hasSubmitted()
    const alreadySubmitted = await Submission.findOne({
      assignmentId,
      studentId: req.user._id,
    });

    if (alreadySubmitted) {
      return res.status(400).json({ success: false, error: 'You have already submitted this assignment' });
    }

    const submission = await Submission.create({
      assignmentId,
      studentId: req.user._id,
      fileName: req.file.originalname,
      fileUrl: req.file.path,          // Cloudinary URL
      cloudinaryPublicId: req.file.filename, // Cloudinary public_id for future deletion
      submissionNotes,
    });

    res.status(201).json({ success: true, submission });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/submissions/assignment/:assignmentId — mirror of SubmissionDAO.getSubmissionsByAssignment()
router.get('/assignment/:assignmentId', protect, teacherOnly, async (req, res) => {
  try {
    const submissions = await Submission.find({ assignmentId: req.params.assignmentId })
      .populate('studentId', 'fullname email')
      .sort({ submitDate: -1 });
    res.json({ success: true, submissions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/submissions/my — mirror of SubmissionDAO.getSubmissionsByStudent()
router.get('/my', protect, studentOnly, async (req, res) => {
  try {
    const submissions = await Submission.find({ studentId: req.user._id })
      .populate('assignmentId', 'title courseId dueDate')
      .sort({ submitDate: -1 });
    res.json({ success: true, submissions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/submissions/check/:assignmentId — mirror of SubmissionDAO.hasSubmitted()
router.get('/check/:assignmentId', protect, studentOnly, async (req, res) => {
  try {
    const submission = await Submission.findOne({
      assignmentId: req.params.assignmentId,
      studentId: req.user._id,
    });
    res.json({ success: true, submitted: !!submission });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/submissions/:id/grade — mirror of GradeSubmissionServlet + SubmissionDAO.gradeSubmission()
router.put('/:id/grade', protect, teacherOnly, async (req, res) => {
  try {
    const { grade, feedback } = req.body;

    if (grade === undefined || grade === '') {
      return res.status(400).json({ success: false, error: 'Grade is required' });
    }

    if (grade < 0 || grade > 100) {
      return res.status(400).json({ success: false, error: 'Grade must be between 0 and 100' });
    }

    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { grade: parseFloat(grade), feedback },
      { new: true }
    );

    if (!submission) {
      return res.status(404).json({ success: false, error: 'Submission not found' });
    }

    res.json({ success: true, submission });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
