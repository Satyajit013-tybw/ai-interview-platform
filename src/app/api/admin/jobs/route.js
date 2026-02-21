import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';
import JobPost from '@/models/JobPost';
import { getUserIdFromRequest } from '@/lib/auth';
import User from '@/models/User';

export const dynamic = 'force-dynamic';

async function isAdmin(request) {
    const userId = getUserIdFromRequest(request);
    if (!userId) return false;
    await dbConnect();
    const user = await User.findById(userId);
    return user && user.role === 'admin';
}

export async function GET(request) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get('companyId');

        let query = {};
        if (companyId) {
            // Explicitly cast to ObjectId to ensure matching
            // Check if valid ObjectId first to avoid crash
            if (mongoose.Types.ObjectId.isValid(companyId)) {
                query.companyId = new mongoose.Types.ObjectId(companyId);
            } else {
                console.warn(`[API] Invalid companyId provided: ${companyId}`);
                // Should we return empty or try string match? 
                // If the schema is ObjectId, string match won't work usually.
                // But let's fallback to just setting it if invalid, though it won't match anything.
                query.companyId = companyId;
            }
        }

        // Sort by createdAt descending (newest first) as requested
        const jobs = await JobPost.find(query).sort({ createdAt: -1 });
        console.log(`[API] Fetched ${jobs.length} jobs for query:`, query);
        return NextResponse.json({ success: true, jobs });
    } catch (error) {
        console.error('Fetch jobs error:', error);
        return NextResponse.json({ error: 'Failed to fetch job roles' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const isAd = await isAdmin(request);
        if (!isAd) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const body = await request.json();
        await dbConnect();

        // Basic validation
        if (!body.companyId || !body.roleTitle) {
            return NextResponse.json({ error: 'Company ID and Role Title are required' }, { status: 400 });
        }

        const newJob = await JobPost.create({
            ...body,
            createdAt: new Date(),
        });

        return NextResponse.json({ success: true, job: newJob });
    } catch (error) {
        console.error('Create job error:', error);
        return NextResponse.json({ error: 'Failed to create job role' }, { status: 500 });
    }
}
