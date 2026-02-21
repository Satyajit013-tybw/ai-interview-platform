
import http from 'http';

const testEndpoints = [
    {
        name: 'Study Plan API',
        path: '/api/ai/study-plan',
        method: 'POST',
        body: { role: 'Frontend Developer', hours: 10, areas: 'React, CSS' }
    },
    {
        name: 'Resume API',
        path: '/api/ai/resume',
        method: 'POST',
        body: { resumeText: ' Experienced Frontend Developer with React skills.' }
    }
];

function runTest(test) {
    const data = JSON.stringify(test.body);
    const options = {
        hostname: 'localhost',
        port: 3000,
        path: test.path,
        method: test.method,
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': data.length
        }
    };

    console.log(`Testing ${test.name}...`);

    const req = http.request(options, (res) => {
        console.log(`${test.name} Status: ${res.statusCode}`);
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
            // Truncate long responses for readability
            const preview = body.length > 200 ? body.substring(0, 200) + '...' : body;
            console.log(`${test.name} Response: ${preview}`);
        });
    });

    req.on('error', (e) => console.error(`${test.name} Error: ${e.message}`));
    req.write(data);
    req.end();
}

testEndpoints.forEach(test => runTest(test));
