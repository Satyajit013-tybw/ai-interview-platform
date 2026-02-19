
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function listAdmins() {
    try {
        const { default: User } = await import('./src/models/User.js');
        const { default: dbConnect } = await import('./src/lib/mongodb.js');

        await dbConnect();

        const admins = await User.find({ role: 'admin' }).select('email role');
        console.log('Admins found:', admins);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

listAdmins();
