import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Question from './src/models/Question.js';

// Setup environment
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env.local') });

async function checkQuestions() {
    if (!process.env.MONGODB_URI) {
        console.error('❌ MONGODB_URI is not defined');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to DB');

        const count = await Question.countDocuments();
        const questions = await Question.find({}).sort({ createdAt: -1 }).limit(5);

        console.log(`Total Questions: ${count}`);
        console.log('--- Latest 5 Questions ---');
        questions.forEach(q => {
            console.log(`[${q.category}] ${q.text.substring(0, 50)}... (Created: ${q.createdAt})`);
        });

        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkQuestions();
