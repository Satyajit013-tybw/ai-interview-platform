const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

async function run() {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
        console.error('No MONGODB_URI found.');
        process.exit(1);
    }

    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to DB');

        const db = mongoose.connection.db;

        const companies = await db.collection('companies').find({}).toArray();
        const jobs = await db.collection('jobposts').find({}).toArray();

        const fs = require('fs');
        const output = {
            companyCount: companies.length,
            jobCount: jobs.length,
            companies: companies.map(c => ({
                _id: c._id,
                name: c.name,
                questionsCount: c.commonQuestions?.length || 0,
                questionsSample: c.commonQuestions ? c.commonQuestions.slice(0, 1) : [],
                structure: c.commonQuestions && c.commonQuestions.length > 0 ? typeof c.commonQuestions[0] : 'N/A'
            })),
            jobs: jobs.map(j => ({
                _id: j._id,
                roleTitle: j.roleTitle,
                companyId: j.companyId,
                companyIdType: typeof j.companyId,
                companyName: j.companyName || 'N/A'
            }))
        };

        console.log('Writing results to debug_results.json');
        fs.writeFileSync(path.join(__dirname, '../debug_results.json'), JSON.stringify(output, null, 2), 'utf8');
        console.log('Done.');

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await mongoose.disconnect();
    }
}

run();
