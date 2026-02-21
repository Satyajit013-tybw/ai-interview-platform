
import http from 'http';

async function testLogin() {
    console.log('Testing Login API with new admin...');

    const data = JSON.stringify({
        email: 'newadmin@example.com',
        password: 'password123',
        isAdminLogin: true
    });

    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': data.length
        }
    };

    const req = http.request(options, (res) => {
        console.log(`Status: ${res.statusCode}`);

        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
            console.log('Response:', body);
        });
    });

    req.on('error', (error) => {
        if (error.code === 'ECONNREFUSED') {
            console.error('Error: Could not connect to http://localhost:3000. Is the server running?');
        } else {
            console.error('Error:', error);
        }
    });

    req.write(data);
    req.end();
}

testLogin();
