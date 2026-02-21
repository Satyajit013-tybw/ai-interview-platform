import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Company from '@/models/Company';
import { getUserIdFromRequest } from '@/lib/auth';
import User from '@/models/User';

export const dynamic = 'force-dynamic';

// Helper to check admin status
async function isAdmin(request) {
    const userId = getUserIdFromRequest(request);
    if (!userId) return false;

    await dbConnect();
    const user = await User.findById(userId);
    return user && user.role === 'admin';
}

export async function GET() {
    try {
        await dbConnect();
        // Sort by createdAt descending (newest first) as requested
        const companies = await Company.find({}).sort({ createdAt: -1 });
        console.log(`[API] Fetched ${companies.length} companies`);
        if (companies.length > 0) {
            console.log(`[API] Sample Company: ${companies[0].name}, Questions: ${companies[0].commonQuestions?.length}`);
        }
        return NextResponse.json({ success: true, companies });
    } catch (error) {
        console.error('Fetch companies error:', error);
        return NextResponse.json({ error: 'Failed to fetch companies' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const isAd = await isAdmin(request);
        if (!isAd) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        await dbConnect();

        // Check for duplicate name
        const existing = await Company.findOne({ name: body.name });
        if (existing) {
            return NextResponse.json({ error: 'Company with this name already exists' }, { status: 400 });
        }

        const newCompany = await Company.create({
            ...body,
            createdAt: new Date(), // Ensure timestamp is set for sorting
        });

        return NextResponse.json({ success: true, company: newCompany });
    } catch (error) {
        console.error('Create company error:', error);
        return NextResponse.json({ error: 'Failed to create company' }, { status: 500 });
    }
}
