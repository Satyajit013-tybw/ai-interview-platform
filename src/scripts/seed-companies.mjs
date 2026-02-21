import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Company from '../models/Company.js';
import JobPost from '../models/JobPost.js';
import { companies } from '../data/companies.js';

// Setup environment
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env.local') });

async function seed() {
    if (!process.env.MONGODB_URI) {
        console.error('❌ MONGODB_URI is not defined in .env.local');
        process.exit(1);
    }

    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing companies (optional, but good for clean seed)
        // await Company.deleteMany({});
        // console.log('🗑️ Cleared existing companies (commented out for safety)');

        for (const c of companies) {
            // Check if company exists
            let existing = await Company.findOne({ name: c.name });

            let companyId;
            if (existing) {
                console.log(`ℹ️ Company ${c.name} already exists. Updating...`);
                existing.logo = c.logo;
                existing.industry = c.industry;
                existing.culture = c.culture;
                existing.values = c.values;
                existing.interviewStyle = c.interviewStyle;
                existing.rounds = c.rounds;
                existing.tips = c.tips;
                existing.commonQuestions = c.commonQuestions;
                await existing.save();
                companyId = existing._id;
                console.log(`✅ Updated ${c.name}`);
            } else {
                const newCompany = await Company.create({
                    name: c.name,
                    logo: c.logo,
                    industry: c.industry,
                    culture: c.culture,
                    values: c.values,
                    interviewStyle: c.interviewStyle,
                    rounds: c.rounds,
                    tips: c.tips,
                    commonQuestions: c.commonQuestions,
                });
                companyId = newCompany._id;
                console.log(`✅ Created ${c.name}`);
            }

            // Create a default Job Role for this company if none exists
            const jobTitle = `${c.name} Software Engineer`;
            const existingJob = await JobPost.findOne({ companyName: c.name, roleTitle: jobTitle });

            if (!existingJob) {
                // Create a dummy job post linked to this company
                // Note: We need a companyId field in JobPost schema. 
                // We will assume the schema update happens before or during this usage.
                // For now, we'll store the companyName as the link, but ideally we add companyId.

                await JobPost.create({
                    companyName: c.name,
                    companyId: companyId,
                    roleTitle: jobTitle,
                    description: `Standard software engineering role at ${c.name}. Focus on algorithms and system design.`,
                    status: 'Open',
                    requirements: ['React', 'Node.js', 'System Design'],
                });
                console.log(`   + Created default job: ${jobTitle}`);
            }
        }

        console.log('🎉 Seeding complete!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seed();
