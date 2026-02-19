const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });
const MONGODB_URI = process.env.MONGODB_URI;

async function checkUsers() {
    await mongoose.connect(MONGODB_URI);
    const users = await mongoose.connection.db.collection('users').find().toArray();
    console.log('Users:', users.map(u => ({ email: u.email, role: u.role })));
    process.exit(0);
}

checkUsers();
