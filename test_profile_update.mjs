
import http from 'http';

// Helper to make requests
function makeRequest(options, postData = null, cookie = null) {
    return new Promise((resolve, reject) => {
        if (cookie) {
            if (!options.headers) options.headers = {};
            options.headers['Cookie'] = cookie;
        }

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

async function testProfileUpdate() {
    console.log('1. Logging in...');
    const loginData = JSON.stringify({
        email: 'shubh@example.com', // Assuming this user exists from previous steps
        password: 'password123'
    });

    try {
        // 1. Login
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

        if (loginRes.statusCode !== 200) {
            console.error('Login failed:', loginRes.body);
            // Try registering if login fails
            console.log('Login failed, trying to register...');
            const regData = JSON.stringify({
                name: 'Profile Tester',
                email: 'profiletest@example.com',
                password: 'password123'
            });
            const regRes = await makeRequest({
                hostname: 'localhost',
                port: 3000,
                path: '/api/auth/register',
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Content-Length': regData.length }
            }, regData);

            if (regRes.statusCode !== 200) {
                console.error('Registration failed:', regRes.body);
                return;
            }

            // Extract cookies from registration
            const setCookie = regRes.headers['set-cookie'];
            const cookieHeader = setCookie.map(c => c.split(';')[0]).join('; ');
            await performUpdate(cookieHeader);
            return;
        }

        const setCookie = loginRes.headers['set-cookie'];
        const cookieHeader = setCookie.map(c => c.split(';')[0]).join('; ');
        await performUpdate(cookieHeader);

    } catch (e) {
        console.error('Test Error:', e);
    }
}

async function performUpdate(cookie) {
    console.log('2. Updating Profile...');
    const updateData = JSON.stringify({
        bio: 'Updated Bio via Test Script',
        location: 'Test City',
        linkedin: 'https://linkedin.com/in/test'
    });

    const updateRes = await makeRequest({
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/me',
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': updateData.length
        }
    }, updateData, cookie);

    console.log(`Update Status: ${updateRes.statusCode}`);
    console.log('Update Response:', updateRes.body);

    // 3. Verify Update
    console.log('3. Verifying Update...');
    const getRes = await makeRequest({
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/me',
        method: 'GET'
    }, null, cookie);

    const userData = JSON.parse(getRes.body);
    if (userData.user.bio === 'Updated Bio via Test Script') {
        console.log('SUCCESS: Profile updated and persisted!');
    } else {
        console.log('FAILURE: Profile update not persisted.');
    }
}

testProfileUpdate();
