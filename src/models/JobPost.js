import mongoose from 'mongoose';

const JobPostSchema = new mongoose.Schema({
    companyName: {
        type: String,
        required: true,
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
    },
    roleTitle: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
    },
    requirements: {
        type: [String],
        default: [],
    },
    status: {
        type: String,
        enum: ['Open', 'Closed', 'Draft'],
        default: 'Open',
    },
    questionSet: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
    }],
    strictMode: {
        type: Boolean,
        default: true
    },
    candidates: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        sessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Session',
        },
        score: Number,
        cheatAttempts: {
            type: Number,
            default: 0,
        },
        itemsCompleted: { // e.g., how many questions answered
            type: Number,
            default: 0
        },
        submittedAt: {
            type: Date,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ['Pending', 'Reviewed', 'Rejected', 'Selected'],
            default: 'Pending'
        }
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
}, {
    timestamps: true,
});

export default mongoose.models.JobPost || mongoose.model('JobPost', JobPostSchema);
