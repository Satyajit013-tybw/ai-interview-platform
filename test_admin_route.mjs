
import http from 'http';

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/admin/login',
    method: 'GET'
};

console.log('Testing Admin Login Page...');

const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);

    // If it's a 404, the page route might be wrong or not compiled.
    // If it's 200, the page exists.
});

req.on('error', (error) => {
    console.error('Error:', error);
});

req.end();
