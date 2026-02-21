import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(request) {
    try {
        await dbConnect();
        const { secret, email, password, name } = await request.json();

        const adminSecret = process.env.ADMIN_REGISTRATION_SECRET || 'admin-setup-secret';

        if (secret !== adminSecret) {
            return NextResponse.json({ error: 'Invalid secret' }, { status: 403 });
        }

        if (!email || !password) {
            return NextResponse.json({ error: 'Missing email or password' }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            // Update existing to admin
            user.role = 'admin';
            user.password = hashedPassword; // Update password too if provided
            await user.save();
            return NextResponse.json({ success: true, message: 'User updated to Admin', user });
        } else {
            // Create new admin
            user = await User.create({
                name: name || 'Admin User',
                email,
                password: hashedPassword,
                role: 'admin',
                targetRole: 'Administrator',
                experienceLevel: 'Senior'
            });
            return NextResponse.json({ success: true, message: 'Admin User created', user });
        }

    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
