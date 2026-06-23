const mongoose = require('mongoose');

// Mirror of original submissions table - file now stored in Cloudinary
const submissionSchema = new mongoose.Schema({
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  // Instead of local file_path, we store Cloudinary URL + publicId
  fileUrl: {
    type: String,
    required: true,
  },
  cloudinaryPublicId: {
    type: String,
  },
  submissionNotes: {
    type: String,
    trim: true,
    default: '',
  },
  grade: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  feedback: {
    type: String,
    default: '',
  },
  submitDate: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Submission', submissionSchema);
