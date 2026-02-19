import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import JobPost from '@/models/JobPost';
// We don't check for admin here, but we should check for auth generally if needed
// For now, let's allow it to be public or at least accessible to any logged in user
import { verifyTokenEdge } from '@/lib/auth';

export async function GET(req, { params }) {
    try {
        const { id } = params;
        await dbConnect();

        // Fetch job and populate questions
        const job = await JobPost.findById(id)
            .populate('questionSet', 'text category difficulty')
            .select('-candidates -createdBy'); // Exclude sensitive info

        if (!job) {
            return NextResponse.json({ error: 'Job not found' }, { status: 404 });
        }

        return NextResponse.json(job);

    } catch (error) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
