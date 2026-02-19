import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Session from '@/models/Session';
import User from '@/models/User'; // Ensure User model is registered
import { verifyTokenEdge } from '@/lib/auth';

// GET: Fetch session details
export async function GET(req, { params }) {
    try {
        const { id } = params;
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const session = await Session.findById(id).populate('userId', 'name email');
        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        return NextResponse.json(session);

    } catch (error) {
        console.error('Session Details Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

// PUT: Update admin notes
export async function PUT(req, { params }) {
    try {
        const { id } = params;
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const { adminNotes } = await req.json();

        const session = await Session.findByIdAndUpdate(
            id,
            { adminNotes },
            { new: true }
        );

        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        return NextResponse.json(session);

    } catch (error) {
        console.error('Update Session Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
