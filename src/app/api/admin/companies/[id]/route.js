import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Company from '@/models/Company';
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

export async function PUT(request, { params }) {
    try {
        const isAd = await isAdmin(request);
        if (!isAd) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { id } = await params;
        console.log(`[API] Updating company ${id}`);

        const body = await request.json();
        await dbConnect();

        const updatedCompany = await Company.findByIdAndUpdate(
            id,
            { ...body },
            { new: true, runValidators: true }
        );

        if (!updatedCompany) {
            return NextResponse.json({ error: 'Company not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, company: updatedCompany });
    } catch (error) {
        console.error('Update company error:', error);
        return NextResponse.json({ error: 'Failed to update company' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const isAd = await isAdmin(request);
        if (!isAd) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { id } = await params;
        await dbConnect();

        const deletedCompany = await Company.findByIdAndDelete(id);

        if (!deletedCompany) {
            return NextResponse.json({ error: 'Company not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'Company deleted' });
    } catch (error) {
        console.error('Delete company error:', error);
        return NextResponse.json({ error: 'Failed to delete company' }, { status: 500 });
    }
}
