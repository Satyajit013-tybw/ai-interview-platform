import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Announcement from '@/models/Announcement';
import { verifyTokenEdge } from '@/lib/auth';

// DELETE: Remove announcement (Admin only)
export async function DELETE(req, { params }) {
    try {
        const { id } = params;
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const deleted = await Announcement.findByIdAndDelete(id);

        if (!deleted) {
            return NextResponse.json({ error: 'Announcement not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Delete Announcement Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
