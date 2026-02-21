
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

function getCookie(res) {
    const setCookie = res.headers['set-cookie'];
    if (!setCookie) return null;
    return setCookie.map(c => c.split(';')[0]).join('; ');
}

async function testProfileUpdate() {
    console.log('--- Starting Profile Update Test ---');

    // 1. Register New User
    const email = `profiletest_${Date.now()}@example.com`;
    console.log(`1. Registering user: ${email}`);

    const regData = JSON.stringify({
        name: 'Profile Tester',
        email: email,
        password: 'password123'
    });

    try {
        const regRes = await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/api/auth/register',
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Content-Length': regData.length }
        }, regData);

        if (regRes.statusCode !== 200 && regRes.statusCode !== 201) {
            console.error('Registration failed:', regRes.statusCode, regRes.body);
            return;
        }
        console.log('Registration successful.');

        const cookie = getCookie(regRes);
        if (!cookie) {
            console.error('No cookie received after registration.');
            return;
        }

        // 2. Perform Update
        console.log('2. Updating Profile...');
        const updateData = JSON.stringify({
            bio: 'UPDATED BIO',
            location: 'UPDATED LOCATION',
            linkedin: 'https://linkedin.com/updated'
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
        if (updateRes.statusCode !== 200) {
            console.error('Update failed:', updateRes.body);
            return;
        }

        // 3. Verify Update (Get User)
        console.log('3. Verifying Update (Fetching User)...');
        const getRes = await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/api/auth/me',
            method: 'GET'
        }, null, cookie);

        if (getRes.statusCode !== 200) {
            console.error('Get User failed:', getRes.body);
            return;
        }

        const userData = JSON.parse(getRes.body);
        console.log('Fetched Bio:', userData.user.bio);
        console.log('Fetched Location:', userData.user.location);

        if (userData.user.bio === 'UPDATED BIO' && userData.user.location === 'UPDATED LOCATION') {
            console.log('✅ TEST PASSED: Profile data persisted correctly.');
        } else {
            console.error('❌ TEST FAILED: Data mismatch.');
        }

    } catch (e) {
        console.error('Test Exception:', e);
    }
}

testProfileUpdate();
