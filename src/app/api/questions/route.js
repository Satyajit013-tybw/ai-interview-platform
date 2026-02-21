import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Question from '@/models/Question';
import { verifyTokenEdge } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await dbConnect();
        const questions = await Question.find().sort({ createdAt: -1 });
        return NextResponse.json(questions);
    } catch (error) {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        // Only Admin can add questions
        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const body = await req.json();

        const question = await Question.create({
            ...body,
            createdBy: userPayload.id
        });

        return NextResponse.json(question, { status: 201 });

    } catch (error) {
        console.error('Create Question Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
