require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');

const app = express();

// ════════════════════════════════════════════
// LAYER 2: CORS Configuration
// Allows React frontend (different domain/port) to communicate with this backend
// This is required because browser blocks cross-origin requests by default
// ════════════════════════════════════════════
app.use(cors({
  origin: process.env.FRONTEND_URL || 'https://schoollms-frontend.vercel.app',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ════════════════════════════════════════════
// Connect to MongoDB Atlas (Layer 3 — Cloud Database)
// ════════════════════════════════════════════
connectDB();

// ════════════════════════════════════════════
// Routes (Layer 2 — Application Layer)
// Mirrors original Servlet endpoints
// ════════════════════════════════════════════
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/assignments', require('./routes/assignments'));
app.use('/api/submissions', require('./routes/submissions'));
app.use('/api/announcements', require('./routes/announcements'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'SchoolLMS API is running ✅' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 SchoolLMS backend running on port ${PORT}`);
  console.log(`📡 CORS enabled for: ${process.env.FRONTEND_URL || 'https://schoollms-frontend.vercel.app'}`);
});
