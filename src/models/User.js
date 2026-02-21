import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false, // Don't include password in queries by default
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    default: null, // Null means individual user
  },
  targetRole: {
    type: String,
    default: '',
  },
  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student',
  },
  contactNumber: {
    type: String,
    default: '',
  },
  experienceLevel: {
    type: String,
    enum: ['Entry-Level', 'Mid-Level', 'Senior', 'Lead/Principal', 'Executive'],
    default: 'Mid-Level',
  },
  xp: {
    type: Number,
    default: 0,
  },
  level: {
    type: Number,
    default: 1,
  },
  streak: {
    type: Number,
    default: 0,
  },
  totalSessions: {
    type: Number,
    default: 0,
  },
  avgScore: {
    type: Number,
    default: 0,
  },
  lastActiveDate: {
    type: Date,
    default: null,
  },
  lastLogin: {
    type: Date,
    default: null,
  },
  bookmarkedQuestions: {
    type: [String],
    default: [],
  },
  unlockedAchievements: {
    type: [String],
    default: [],
  },
  categoryScores: {
    type: Map,
    of: Number,
    default: {},
  },
  weeklyScores: {
    type: [{ week: String, score: Number }],
    default: [],
  },
  scheduledSessions: {
    type: [{
      id: String,
      date: String,
      time: String,
      type: String,
      duration: Number,
      reminder: Boolean,
    }],
    default: [],
  },
  joinedDate: {
    type: Date,
    default: Date.now,
  },
  bio: {
    type: String,
    default: '',
    maxlength: [500, 'Bio cannot exceed 500 characters'],
  },
  location: {
    type: String,
    default: '',
  },
  linkedin: {
    type: String,
    default: '',
  },
  github: {
    type: String,
    default: '',
  },
  profilePicture: {
    type: String, // Base64 string or URL
    default: '',
  },
}, {
  timestamps: true,
});

// Calculate level from XP
UserSchema.methods.calculateLevel = function () {
  // Every 500 XP = 1 level
  this.level = Math.floor(this.xp / 500) + 1;
  return this.level;
};

// Update streak
UserSchema.methods.updateStreak = function () {
  const now = new Date();
  const lastActive = this.lastActiveDate;

  if (!lastActive) {
    this.streak = 1;
  } else {
    const diffDays = Math.floor((now - lastActive) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      this.streak += 1;
    } else if (diffDays > 1) {
      this.streak = 1;
    }
    // If same day, no change
  }

  this.lastActiveDate = now;
  return this.streak;
};

export default mongoose.models.User || mongoose.model('User', UserSchema);
