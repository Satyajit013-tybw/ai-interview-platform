
import http from 'http';

// Helper to make requests
function makeRequest(options, postData = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                resolve({ statusCode: res.statusCode, headers: res.headers, body });
            });
        });

        req.on('error', reject);

        if (postData) {
            req.write(postData);
        }
        req.end();
    });
}

async function testAdminFlow() {
    console.log('1. Logging in as Admin...');
    const loginData = JSON.stringify({
        email: 'newadmin@example.com',
        password: 'password123',
        isAdminLogin: true
    });

    try {
        const loginRes = await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/api/auth/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': loginData.length
            }
        }, loginData);

        console.log(`Login Status: ${loginRes.statusCode}`);
        if (loginRes.statusCode !== 200) {
            console.error('Login failed:', loginRes.body);
            return;
        }

        // Extract cookies
        const setCookie = loginRes.headers['set-cookie'];
        if (!setCookie) {
            console.error('No cookies received!');
            return;
        }
        const cookieHeader = setCookie.map(c => c.split(';')[0]).join('; ');
        console.log('Cookies received.');

        // 2. Fetch Stats
        console.log('\n2. Fetching Admin Stats...');
        const statsRes = await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/api/admin/stats',
            method: 'GET',
            headers: {
                'Cookie': cookieHeader
            }
        });
        console.log(`Stats Status: ${statsRes.statusCode}`);
        if (statsRes.statusCode === 200) {
            const stats = JSON.parse(statsRes.body);
            console.log('Stats received:', Object.keys(stats));
        } else {
            console.log('Stats Fetch Failed:', statsRes.body);
        }

        // 3. Fetch Users
        console.log('\n3. Fetching Users...');
        const usersRes = await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/api/admin/users',
            method: 'GET',
            headers: {
                'Cookie': cookieHeader
            }
        });
        console.log(`Users Status: ${usersRes.statusCode}`);
        if (usersRes.statusCode === 200) {
            const users = JSON.parse(usersRes.body);
            console.log(`Users Count: ${users.length}`);
            if (users.length > 0) console.log('Sample User:', users[0].email, users[0].role);
        } else {
            console.log('Users Fetch Failed:', usersRes.body);
        }

    } catch (e) {
        console.error('Test Error:', e);
    }
}

testAdminFlow();
