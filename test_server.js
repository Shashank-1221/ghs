const http = require('http');

async function testEndpoint(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const options = {
      hostname: 'localhost',
      port: process.env.PORT || 3000,
      path,
      method,
      headers
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function expectStatus(response, expected, description) {
  if (response.status !== expected) {
    throw new Error(`${description}: expected ${expected}, got ${response.status}`);
  }
  console.log(`${description}: PASS (${expected})`);
}

async function runTests() {
  if (!process.env.ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_PASSWORD before running the server tests.');
  }

  console.log('Testing server endpoints...');
  expectStatus(await testEndpoint('/'), 200, 'GET /');
  expectStatus(await testEndpoint('/admin'), 200, 'GET /admin');
  expectStatus(await testEndpoint('/api/studio'), 200, 'GET /api/studio');
  expectStatus(await testEndpoint('/api/media'), 200, 'GET /api/media');

  const login = await testEndpoint('/api/auth/login', 'POST', {
    email: process.env.ADMIN_EMAIL || 'ghsstudio1@gmail.com',
    password: process.env.ADMIN_PASSWORD
  });
  expectStatus(login, 200, 'POST /api/auth/login (configured credentials)');
  const { token } = JSON.parse(login.data);

  expectStatus(await testEndpoint('/api/auth/login', 'POST', {
    email: process.env.ADMIN_EMAIL || 'ghsstudio1@gmail.com',
    password: 'wrong_password'
  }), 401, 'POST /api/auth/login (wrong password)');
  expectStatus(await testEndpoint('/api/auth/login', 'POST', {
    password: process.env.ADMIN_PASSWORD
  }), 400, 'POST /api/auth/login (missing email)');
  expectStatus(await testEndpoint('/api/inquiries'), 401, 'GET /api/inquiries (no token)');
  expectStatus(await testEndpoint('/api/inquiries', 'GET', null, token), 200, 'GET /api/inquiries (admin token)');

  const inquiry = await testEndpoint('/api/inquiries', 'POST', {
    name: 'Deployment Test',
    phone: '+10000000000',
    email: 'deployment-test@example.com',
    service: 'Testing'
  });
  expectStatus(inquiry, 201, 'POST /api/inquiries');

  const { inquiry: createdInquiry } = JSON.parse(inquiry.data);
  expectStatus(
    await testEndpoint(`/api/inquiries/${createdInquiry.id}`, 'DELETE', null, token),
    200,
    'DELETE /api/inquiries/:id (admin token)'
  );
  console.log('All server endpoint tests passed.');
}

setTimeout(() => {
  runTests().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}, 1500);
