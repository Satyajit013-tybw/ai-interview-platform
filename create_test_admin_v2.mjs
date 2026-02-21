
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars to get the secret
dotenv.config({ path: '.env.local' });

const adminSecret = process.env.ADMIN_REGISTRATION_SECRET || 'admin-setup-secret';

const data = JSON.stringify({
    secret: adminSecret,
    email: 'newadmin@example.com',
    password: 'password123',
    name: 'Test Admin'
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/setup-admin',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

console.log(`Creating Admin User with secret: ${adminSecret}...`);

const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);

    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log('Response:', body);
    });
});

req.on('error', (error) => {
    console.error('Error:', error);
});

req.write(data);
req.end();
