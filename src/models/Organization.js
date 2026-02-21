import mongoose from 'mongoose';

const OrganizationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Organization name is required'],
        trim: true,
        unique: true,
    },
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true, // For students to join
    },
    adminCode: {
        type: String,
        required: true,
        unique: true,
        trim: true, // For other admins to join
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    subscriptionStatus: {
        type: String,
        enum: ['active', 'inactive', 'trial'],
        default: 'trial',
    },
    maxUsers: {
        type: Number,
        default: 50,
    }
}, {
    timestamps: true,
});

export default mongoose.models.Organization || mongoose.model('Organization', OrganizationSchema);
