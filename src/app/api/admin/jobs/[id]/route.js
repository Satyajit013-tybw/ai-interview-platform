import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import JobPost from '@/models/JobPost';
import { verifyTokenEdge } from '@/lib/auth';

export async function DELETE(req, { params }) {
    try {
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const { id } = await params;

        const deletedJob = await JobPost.findByIdAndDelete(id);

        if (!deletedJob) {
            return NextResponse.json({ error: 'Job not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'Job deleted successfully' });

    } catch (error) {
        console.error('Delete Job Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
