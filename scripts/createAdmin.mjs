import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

// Handle __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

// We need to import our models and db connection
// However, since we are using ES modules and the project might rely on Next.js specific module resolution
// for some things (though we checked and these specific files seem clean), we'll try standard imports.
// Note: We need to append .js extension for local imports in native ES modules if they are not present in source.
// But the source files don't have .js extensions in their imports (e.g. invalid if they import other local files without extension).
// Let's check if User.js imports anything local.
// User.js only imports mongoose. Safe.
// mongodb.js only imports mongoose. Safe.

// Dynamic imports to ensure env vars are loaded before modules
const { default: dbConnect } = await import('../src/lib/mongodb.js');
const { default: User } = await import('../src/models/User.js');

const ADMIN_EMAIL = 'satya12@ai.watch';
const ADMIN_PASSWORD = 'satya1234';
const ADMIN_NAME = 'Admin Satya'; // Default name

async function seedAdmin() {
    try {
        console.log('Connecting to MongoDB...');
        await dbConnect();
        console.log('Connected.');

        const normalizedEmail = ADMIN_EMAIL.toLowerCase();

        // Check if user exists
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            console.log(`User ${ADMIN_EMAIL} already exists.`);
            if (existingUser.role !== 'admin') {
                console.log('Updating role to admin...');
                existingUser.role = 'admin';
                await existingUser.save();
                console.log('User role updated to admin.');
            } else {
                console.log('User is already an admin.');
            }
            // Optional: Update password if needed? Use said "i want this as my... password", implies setting it.
            // Let's update the password to be sure.
            console.log('Updating password...');
            const salt = await bcrypt.genSalt(12);
            const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, salt);
            existingUser.password = hashedPassword;
            await existingUser.save();
            console.log('Password updated.');

        } else {
            console.log(`Creating new admin user ${ADMIN_EMAIL}...`);
            const salt = await bcrypt.genSalt(12);
            const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, salt);

            const newUser = await User.create({
                name: ADMIN_NAME,
                email: normalizedEmail,
                password: hashedPassword,
                role: 'admin',
                experienceLevel: 'Senior',
                targetRole: 'Administrator',
            });
            console.log('Admin user created successfully.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
}

seedAdmin();
