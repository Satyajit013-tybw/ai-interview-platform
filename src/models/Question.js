import mongoose from 'mongoose';

const QuestionSchema = new mongoose.Schema({
    text: {
        type: String,
        required: [true, 'Question text is required'],
        trim: true,
    },
    answer: {
        type: String,
        required: [true, 'Suggested answer/guidance is required'],
    },
    category: {
        type: String, // e.g., Behavioral, Technical, etc.
        required: true,
        index: true,
    },
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        default: 'Medium',
    },
    industry: {
        type: String,
        default: 'General',
    },
    role: {
        type: String,
        default: 'Any',
    },
    tags: {
        type: [String],
        default: [],
    },
    timesUsed: {
        type: Number,
        default: 0,
    },
    avgScore: {
        type: Number,
        default: 0,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Admin who created it
    },
}, {
    timestamps: true,
});

export default mongoose.models.Question || mongoose.model('Question', QuestionSchema);
