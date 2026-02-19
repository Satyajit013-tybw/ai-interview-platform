import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Announcement from '@/models/Announcement';
import { verifyTokenEdge } from '@/lib/auth';

// GET: Fetch all announcements (Admin sees all, Users see active)
export async function GET(req) {
    try {
        await dbConnect();
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        // If admin, show all (sorted by newest)
        if (userPayload?.role === 'admin') {
            const announcements = await Announcement.find().sort({ createdAt: -1 });
            return NextResponse.json(announcements);
        }

        // If user/public, show only active and non-expired
        const now = new Date();
        const announcements = await Announcement.find({
            isActive: true,
            $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }]
        }).sort({ createdAt: -1 });

        return NextResponse.json(announcements);

    } catch (error) {
        console.error('Fetch Announcements Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

// POST: Create new announcement (Admin only)
export async function POST(req) {
    try {
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const body = await req.json();

        const announcement = await Announcement.create({
            ...body,
            createdBy: userPayload.userId
        });

        return NextResponse.json(announcement);

    } catch (error) {
        console.error('Create Announcement Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
