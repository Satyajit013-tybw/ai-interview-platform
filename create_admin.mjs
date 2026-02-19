
import http from 'http';

const data = JSON.stringify({
    secret: 'admin-setup-secret',
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Master Admin'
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

console.log('Creating Admin User...');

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
