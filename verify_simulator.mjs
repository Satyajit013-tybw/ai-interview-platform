import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Company from './src/models/Company.js';
import JobPost from './src/models/JobPost.js';

// Setup environment
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env.local') });

async function verifySimulator() {
    if (!process.env.MONGODB_URI) {
        console.error('❌ MONGODB_URI is not defined');
        process.exit(1);
    }

    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected');

        // 1. Verify Companies Sorted (Newest First)
        console.log('\n--- Verifying Company Sorting ---');
        const companies = await Company.find({}).sort({ createdAt: -1 }).limit(3);
        console.log(`Fetched ${companies.length} companies.`);
        companies.forEach(c => console.log(`- ${c.name} (Created: ${c.createdAt})`));

        // 2. Verify Data Linking
        console.log('\n--- Verifying Job Post Linking ---');
        const google = await Company.findOne({ name: 'Google' });
        if (google) {
            const jobs = await JobPost.find({ companyId: google._id });
            console.log(`Found ${jobs.length} jobs for Google.`);
            jobs.forEach(j => console.log(`- ${j.roleTitle} (Linked to: ${j.companyId})`));
        } else {
            console.log('❌ Google not found (Seed might have failed?)');
        }

        console.log('\n✅ Verification Complete');
        process.exit(0);

    } catch (error) {
        console.error('❌ Verification failed:', error);
        process.exit(1);
    }
}

verifySimulator();
