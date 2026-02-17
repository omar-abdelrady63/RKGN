const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api/auth';

const log = (msg) => console.log(`[TEST] ${msg}`);

async function testAuthFlow() {
    const testUser = {
        username: `testuser_${Date.now()}`,
        email: `test_${Date.now()}@example.com`,
        password: 'password123'
    };

    try {
        log(`Registering user: ${testUser.username}`);
        const regRes = await axios.post(`${BASE_URL}/register`, testUser);
        log(`Registration response: ${JSON.stringify(regRes.data)}`);

        log('Attempting login (should fail)...');
        try {
            await axios.post(`${BASE_URL}/login`, {
                email: testUser.email,
                password: testUser.password
            });
            console.error('Login SHOULD have failed but succeeded!');
        } catch (error) {
            log(`Login failed as expected: ${error.response ? error.response.data.msg : error.message}`);
        }


        log('MANUAL STEP: Check the server logs for the verification code.');
        log('Enter the code to continue verification test manually using Postman or curl, or just rely on this script finishing here.');

    } catch (error) {
        console.error('Test failed:', error.response ? error.response.data : error.message);
    }
}

testAuthFlow();
