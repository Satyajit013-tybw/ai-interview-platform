import mongoose from 'mongoose';

const CompanySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true,
        unique: true,
    },
    industry: {
        type: String,
        required: true,
    },
    logo: {
        type: String, // Emoji or URL
        default: '🏢',
    },
    culture: {
        type: String,
        default: '',
    },
    values: {
        type: [String],
        default: [],
    },
    interviewStyle: {
        type: String,
        default: '',
    },
    rounds: {
        type: [String],
        default: [],
    },
    tips: {
        type: [String],
        default: [],
    },
    commonQuestions: [{
        question: String,
        answer: String,
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
}, {
    timestamps: true,
});

export default mongoose.models.Company || mongoose.model('Company', CompanySchema);
