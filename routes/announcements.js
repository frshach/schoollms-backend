const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const { protect, teacherOnly } = require('../middleware/auth');

// GET /api/announcements — mirror of AnnouncementDAO.getAllAnnouncements()
router.get('/', protect, async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate('courseId', 'courseName')
      .sort({ createdAt: -1 });
    res.json({ success: true, announcements });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/announcements — mirror of AnnouncementDAO.addAnnouncement(), Teacher only
router.post('/', protect, teacherOnly, async (req, res) => {
  try {
    const { courseId, title, message } = req.body;

    if (!courseId || !title || !message) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    const announcement = await Announcement.create({ courseId, title, message });
    const populated = await announcement.populate('courseId', 'courseName');
    res.status(201).json({ success: true, announcement: populated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/announcements/:id — mirror of AnnouncementDAO.updateAnnouncement()
router.put('/:id', protect, teacherOnly, async (req, res) => {
  try {
    const { courseId, title, message } = req.body;

    if (!courseId || !title || !message) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { courseId, title, message },
      { new: true }
    ).populate('courseId', 'courseName');

    if (!announcement) {
      return res.status(404).json({ success: false, error: 'Announcement not found' });
    }

    res.json({ success: true, announcement });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/announcements/:id — mirror of AnnouncementDAO.deleteAnnouncement()
router.delete('/:id', protect, teacherOnly, async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      return res.status(404).json({ success: false, error: 'Announcement not found' });
    }
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
