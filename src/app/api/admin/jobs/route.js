import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import JobPost from '@/models/JobPost';
import { verifyTokenEdge } from '@/lib/auth';

export async function GET(req) {
    try {
        await dbConnect();
        // Populate questions to show details if needed
        const jobs = await JobPost.find()
            .populate('questionSet', 'text category')
            .populate('candidates.userId', 'name email contactNumber')
            .sort({ createdAt: -1 });

        return NextResponse.json(jobs);
    } catch (error) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const body = await req.json(); // { companyName, roleTitle, description, questionSetIds, ... }

        const job = await JobPost.create({
            ...body,
            createdBy: userPayload.id
        });

        return NextResponse.json(job, { status: 201 });

    } catch (error) {
        console.error('Create Job Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
