import mongoose from 'mongoose';

const AnnouncementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    message: {
        type: String,
        required: [true, 'Message is required'],
        trim: true,
    },
    type: {
        type: String,
        enum: ['info', 'warning', 'success', 'urgent'],
        default: 'info',
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    expiresAt: {
        type: Date,
        required: false,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true,
});

export default mongoose.models.Announcement || mongoose.model('Announcement', AnnouncementSchema);
