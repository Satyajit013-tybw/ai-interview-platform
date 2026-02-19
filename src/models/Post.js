import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
    author: {
        type: String,
        required: [true, 'Author name is required'],
    },
    userId: {
        type: String, // Storing ID for reference, could be ObjectId if we had a User model ref
        required: true,
    },
    avatar: {
        type: String,
        default: 'U',
    },
    role: {
        type: String,
        default: 'Member',
    },
    content: {
        type: String,
        required: [true, 'Content is required'],
        trim: true,
    },
    tags: {
        type: [String],
        default: [],
    },
    likes: {
        type: Number,
        default: 0,
    },
    comments: {
        type: Number,
        default: 0,
    },
    shares: {
        type: Number,
        default: 0,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.models.Post || mongoose.model('Post', PostSchema);
