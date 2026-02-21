import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Question from './src/models/Question.js';
import JobPost from './src/models/JobPost.js';
import Company from './src/models/Company.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env.local') });

async function checkData() {
    if (!process.env.MONGODB_URI) {
        console.error('❌ MONGODB_URI is not defined');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to DB');

        const qCount = await Question.countDocuments();
        const cCount = await Company.countDocuments();
        const jCount = await JobPost.countDocuments();

        console.log(`\n📊 Data Counts:`);
        console.log(`- Questions: ${qCount}`);
        console.log(`- Companies: ${cCount}`);
        console.log(`- JobPosts: ${jCount}`);

        if (cCount > 0) {
            const comp = await Company.findOne();
            console.log(`\n🏢 Sample Company: ${comp.name}`);
            console.log(`- ID: ${comp._id}`);
            console.log(`- Common Questions: ${comp.commonQuestions?.length || 0}`);

            const jobs = await JobPost.find({ companyId: comp._id });
            console.log(`- Linked Jobs: ${jobs.length}`);
        }

        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkData();
