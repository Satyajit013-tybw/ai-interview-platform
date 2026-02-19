import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Company from '@/models/Company';
import { verifyTokenEdge } from '@/lib/auth';

export async function GET(req) {
    try {
        await dbConnect();
        const companies = await Company.find().sort({ name: 1 });
        return NextResponse.json(companies);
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
        const body = await req.json();

        const company = await Company.create({
            ...body,
            createdBy: userPayload.id
        });

        return NextResponse.json(company, { status: 201 });

    } catch (error) {
        console.error('Create Company Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
