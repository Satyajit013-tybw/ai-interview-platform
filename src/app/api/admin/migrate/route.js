import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Question from '@/models/Question';
import Company from '@/models/Company';
import { questions as hardcodedQuestions } from '@/data/questions';
import { companies as hardcodedCompanies } from '@/data/companies';
import { verifyTokenEdge } from '@/lib/auth';

export async function POST(request) {
    try {
        // 1. Verify Admin
        const token = request.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = await verifyTokenEdge(token);
        if (!payload || payload.role !== 'admin') {
            return NextResponse.json({ error: 'Access denied' }, { status: 403 });
        }

        await dbConnect();

        // 2. Migrate Questions
        let questionsAdded = 0;
        let questionsUpdated = 0;

        for (const q of hardcodedQuestions) {
            // Check if exists by text
            const existing = await Question.findOne({ text: q.text });

            const questionData = {
                text: q.text,
                type: q.type || 'Open-Ended',
                category: q.category,
                difficulty: q.difficulty,
                industry: q.industry || 'General',
                role: q.role || 'General',
                tags: q.tags || [],
                answer: q.answer || 'No sample answer provided.', // Add default if missing
            };

            if (existing) {
                // Optional: Update existing? Let's skip to preserve any manual edits, or update if we trust code more.
                // For migration, usually we want to ensure code data is in DB. Let's update if needed, but safe to just skip if we assume DB is source of truth now.
                // Actually, let's upsert to ensure all data is there.
                await Question.findByIdAndUpdate(existing._id, questionData);
                questionsUpdated++;
            } else {
                await Question.create(questionData);
                questionsAdded++;
            }
        }

        // 3. Migrate Companies
        let companiesAdded = 0;
        let companiesUpdated = 0;

        for (const c of hardcodedCompanies) {
            const existing = await Company.findOne({ name: c.name });

            const companyData = {
                name: c.name,
                description: c.description || '',
                industry: c.industry,
                culture: c.culture || [],
                values: c.values || [],
                interviewStyle: c.interviewStyle || 'Standard',
                rounds: c.rounds || [],
                questions: c.questions ? c.questions.map(qa => ({
                    question: qa.question,
                    type: qa.type || 'Technical',
                    difficulty: qa.difficulty || 'Medium',
                })) : [],
            };

            if (existing) {
                await Company.findByIdAndUpdate(existing._id, companyData);
                companiesUpdated++;
            } else {
                await Company.create(companyData);
                companiesAdded++;
            }
        }

        return NextResponse.json({
            success: true,
            stats: {
                questions: { added: questionsAdded, updated: questionsUpdated },
                companies: { added: companiesAdded, updated: companiesUpdated },
            }
        });

    } catch (error) {
        console.error("Migration failed:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
