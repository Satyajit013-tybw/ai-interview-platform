
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

// Load env vars FIRST
dotenv.config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;
console.log('URI loaded:', !!MONGODB_URI);

async function run() {
    try {
        // Dynamic imports to ensure env vars are loaded
        const { default: User } = await import('./src/models/User.js');
        const { default: dbConnect } = await import('./src/lib/mongodb.js');

        console.log('Connecting...');
        await dbConnect();
        console.log('Connected.');

        console.log('Finding user...');
        const user = await User.findOne({}).select('+password');

        if (!user) {
            console.log('No user found.');
            return;
        }

        console.log('User found:', user.email);

        console.log('Testing updateStreak...');
        let streak;
        try {
            streak = user.updateStreak();
            console.log('Streak:', streak);
        } catch (e) {
            console.error('Error in updateStreak:', e);
        }

        console.log('Testing lastLogin update...');
        user.lastLogin = new Date();

        console.log('Testing save...');
        try {
            await user.save();
            console.log('Saved successfully.');
        } catch (e) {
            console.error('Error in save:', e);
            if (e.errors) {
                console.error('Validation errors:', JSON.stringify(e.errors, null, 2));
            }
        }
        const { signToken } = await import('./src/lib/auth.js');
        const { default: bcrypt } = await import('bcryptjs');

        console.log('Testing bcrypt...');
        const isMatch = await bcrypt.compare('wrongpassword', user.password);
        console.log('Bcrypt compare result (expected false):', isMatch);

        console.log('Testing signToken...');
        const token = signToken({ userId: user._id.toString(), role: user.role });
        console.log('Token generated:', !!token);

    } catch (e) {
        console.error('Error:', e);
    } finally {
        try {
            await mongoose.disconnect();
            console.log('Disconnected.');
        } catch { }
    }
}

run();
