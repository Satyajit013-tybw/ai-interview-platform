import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { verifyTokenEdge } from '@/lib/auth';

export async function GET(req) {
    try {
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        // Filter by Organization if admin belongs to one
        const query = { role: 'student' }; // Only fetch students
        if (userPayload.organizationId) {
            query.organizationId = userPayload.organizationId;
        }

        // Get all users with their stats
        const users = await User.find(query, '-password')
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json(users);

    } catch (error) {
        console.error('Admin Users Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

// DELETE: Delete user(s)
export async function DELETE(req) {
    try {
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const { userId, userIds } = await req.json();

        // Bulk delete
        if (userIds && Array.isArray(userIds)) {
            await User.deleteMany({ _id: { $in: userIds } });
            return NextResponse.json({ success: true, message: `Deleted ${userIds.length} users` });
        }

        // Single delete
        if (userId) {
            await User.findByIdAndDelete(userId);
            return NextResponse.json({ success: true, message: 'User deleted' });
        }

        return NextResponse.json({ error: 'No user ID provided' }, { status: 400 });

    } catch (error) {
        console.error('Delete User Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { userId, action, value } = await req.json();
        await dbConnect();

        let update = {};
        if (action === 'changeRole') {
            update.role = value; // 'student' or 'admin'
        } else if (action === 'ban') {
            // For now, we don't have a 'banned' field, but we could add one or just scramble password
            // Ideally, add isBanned: Boolean to User model.
            // For this step, I'll return a message that this feature requires model update if strict banning is needed.
            // But let's assume we update Model later for explicit ban, or just use contactNumber as a flag? 
            // Actually, let's just stick to role change for now.
            return NextResponse.json({ error: 'Ban feature not implemented yet' }, { status: 501 });
        }

        const updatedUser = await User.findByIdAndUpdate(userId, update, { new: true }).select('-password');
        return NextResponse.json(updatedUser);

    } catch (error) {
        console.error('Admin Update User Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
