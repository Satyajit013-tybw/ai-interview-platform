import mongoose from 'mongoose';

const SessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  type: {
    type: String,
    enum: ['Behavioral', 'Technical', 'Situational', 'HR', 'Mixed'],
    required: true,
  },
  questions: {
    type: Number,
    required: true,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  duration: {
    type: Number,
    required: true, // in minutes
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  feedback: {
    type: String,
    default: '',
  },
  cheatAttempts: {
    type: Number,
    default: 0,
  },
  isProctored: {
    type: Boolean,
    default: false,
  },
  transcript: {
    type: [{
      role: String, // 'assistant' | 'user'
      content: String,
      timestamp: Number
    }],
    default: []
  },
  recordingUrl: {
    type: String, // URL to audio/video file if available
    default: null
  },
  detailedFeedback: {
    type: Map, // Key: question index/ID, Value: feedback object
    of: mongoose.Schema.Types.Mixed,
    default: {}
  },
  adminNotes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
});

export default mongoose.models.Session || mongoose.model('Session', SessionSchema);
