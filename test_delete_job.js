// Native fetch

const BASE_URL = 'http://localhost:3000';
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'admin123';

async function testDelete() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
        });

        if (!loginRes.ok) {
            console.error('Login failed:', await loginRes.text());
            return;
        }

        const cookie = loginRes.headers.get('set-cookie');
        console.log('Logged in. Cookie obtained.');

        // 2. Create Dummy Job
        console.log('Creating dummy job...');
        const createRes = await fetch(`${BASE_URL}/api/admin/jobs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookie': cookie
            },
            body: JSON.stringify({
                companyName: 'Test Corp',
                roleTitle: 'Deletable Role',
                description: 'This should be deleted',
                questionSet: []
            })
        });

        if (!createRes.ok) {
            console.error('Create failed:', await createRes.text());
            return;
        }

        const job = await createRes.json();
        console.log('Dummy job created:', job._id);

        // 3. Delete Job
        console.log('Deleting job...');
        const deleteRes = await fetch(`${BASE_URL}/api/admin/jobs/${job._id}`, {
            method: 'DELETE',
            headers: {
                'Cookie': cookie
            }
        });

        const deleteText = await deleteRes.text();
        console.log('Delete response status:', deleteRes.status);
        console.log('Delete response body:', deleteText);

    } catch (error) {
        console.error('Test failed:', error);
    }
}

testDelete();
