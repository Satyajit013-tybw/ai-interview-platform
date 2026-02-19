
import http from 'http';

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/admin',
    method: 'GET'
};

console.log('Testing Admin Dashboard route /admin...');

const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    if (res.statusCode === 200) {
        console.log('Success: Page found.');
    } else if (res.statusCode === 307 || res.statusCode === 308) {
        console.log(`Redirecting to: ${res.headers.location}`);
    } else {
        console.log('Failure: Unexpected status.');
    }
});

req.on('error', (error) => {
    console.error('Error:', error);
});

req.end();
