import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Question from '../models/Question.js';
import { questions } from '../data/questions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env.local') });

async function seedQuestions() {
    if (!process.env.MONGODB_URI) {
        console.error('❌ MONGODB_URI is not defined');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to DB');

        console.log(`Found ${questions.length} questions in source file.`);

        let added = 0;
        let skipped = 0;

        for (const q of questions) {
            // deduplicate by text or id? id from static file is like "bh-1", "tc-1".
            // DB _id is ObjectId.
            // Let's check duplicate by text to avoid re-seeding same content.
            const existing = await Question.findOne({ text: q.text });

            if (!existing) {
                await Question.create({
                    text: q.text,
                    answer: q.answer,
                    category: q.category,
                    difficulty: q.difficulty,
                    industry: q.industry,
                    role: q.role,
                    tags: q.tags,
                    // store original ID in tag or just ignore? ignoring for now as DB uses _id
                });
                added++;
            } else {
                skipped++;
            }
        }

        console.log(`\n🎉 Seeding Complete:`);
        console.log(`- Added: ${added}`);
        console.log(`- Skipped (Duplicate): ${skipped}`);

        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

seedQuestions();
