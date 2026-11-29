import test from 'node:test';
import net from 'node:net';
import assert from 'node:assert/strict';
import { createApiServer } from '../http-server.js';

async function withServer({ saveSchedule = async () => 'unused', verifyIdToken = async () => ({ uid: 'verified-user' }), allowedOrigins = new Set(['http://localhost:5173']) } = {}, run) {
  const server = createApiServer({ saveSchedule, verifyIdToken, allowedOrigins });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  try {
    await run(\`http://127.0.0.1:\${address.port}\`);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

const authHeaders = {
  'content-type': 'application/json',
  authorization: 'Bearer valid-test-token',
};

test('health route returns an OK status and timestamp', async () => {
  await withServer({}, async baseUrl => {
    const response = await fetch(\`\${baseUrl}/api/health\`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.status, 'ok');
    assert.ok(Number.isFinite(Date.parse(body.timestamp)));
  });
});

test('schedule route uses the UID returned by token verification, never a body-supplied UID', async () => {
  let saved;
  await withServer({
    verifyIdToken: async token => {
      assert.equal(token, 'valid-test-token');
      return { uid: 'verified-user' };
    },
    saveSchedule: async (uid, formData, schedule, token) => {
      saved = { uid, formData, schedule, token };
      return 'schedule-123';
    },
  }, async baseUrl => {
    const response = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        userId: 'attacker-selected-user',
        formData: { area: 1, unit: 'Hectares', cropName: 'Wheat', season: 'Kharif', soilType: 'Sandy' },
      }),
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.id, 'schedule-123');
    assert.equal(body.schedule.summary.metrics.areaInAcres, '2.47');
    assert.equal(saved.uid, 'verified-user');
    assert.equal(saved.token, 'valid-test-token');
    assert.equal(saved.schedule.schedule.length, 4);
  });
});

test('rejects missing and invalid authentication before persistence', async () => {
  let saveCalls = 0;
  await withServer({
    verifyIdToken: async () => { throw new Error('expired token'); },
    saveSchedule: async () => { saveCalls += 1; return 'unused'; },
  }, async baseUrl => {
    const body = JSON.stringify({ formData: { area: 1, unit: 'acres' } });
    const missing = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body,
    });
    assert.equal(missing.status, 401);

    const invalid = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
      method: 'POST', headers: authHeaders, body,
    });
    assert.equal(invalid.status, 401);
    assert.equal(saveCalls, 0);
  });
});

test('rejects malformed JSON and invalid input without saving', async () => {
  let saveCalls = 0;
  await withServer({ saveSchedule: async () => { saveCalls += 1; return 'unused'; } }, async baseUrl => {
    const malformed = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
      method: 'POST', headers: authHeaders, body: '{bad',
    });
    assert.equal(malformed.status, 400);
    const invalid = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ formData: { area: 0, unit: 'Acres' } }),
    });
    assert.equal(invalid.status, 400);
    assert.equal(saveCalls, 0);
  });
});

test('rejects missing form data', async () => {
  await withServer({}, async baseUrl => {
    const response = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
      method: 'POST', headers: authHeaders, body: JSON.stringify({ userId: 'ignored' }),
    });
    assert.equal(response.status, 400);
  });
});

test('CORS preflight allows configured origins and Authorization header', async () => {
  await withServer({}, async baseUrl => {
    const response = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
      method: 'OPTIONS',
      headers: { origin: 'http://localhost:5173', 'access-control-request-method': 'POST' },
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.match(response.headers.get('access-control-allow-methods'), /POST/);
    assert.match(response.headers.get('access-control-allow-headers'), /Authorization/);
  });
});

test('rejects origins outside the allowlist', async () => {
  await withServer({}, async baseUrl => {
    const response = await fetch(\`\${baseUrl}/api/health\`, { headers: { origin: 'https://untrusted.example' } });
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('access-control-allow-origin'), null);
  });
});

test('returns 404 for unknown routes', async () => {
  await withServer({}, async baseUrl => {
    const response = await fetch(\`\${baseUrl}/unknown\`);
    assert.equal(response.status, 404);
  });
});

test('returns 400 for malformed request-target URLs without crashing the server', async () => {
  await withServer({}, async baseUrl => {
    const { port } = new URL(baseUrl);
    const responseText = await new Promise((resolve, reject) => {
      const socket = net.connect(Number(port), '127.0.0.1');
      let data = '';
      socket.setEncoding('utf8');
      socket.on('data', chunk => { data += chunk; });
      socket.once('error', reject);
      socket.once('end', () => resolve(data));
      socket.write('GET http://[::1/api/health HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n');
    });
    assert.match(responseText, /HTTP\/1\.1 400/);
    assert.match(responseText, /Invalid request URL/);
  });
});

test('accepts JSON media type parameters but rejects invalid media types', async () => {
  let saveCalls = 0;
  await withServer({ saveSchedule: async () => { saveCalls += 1; return 'schedule-123'; } }, async baseUrl => {
    const body = JSON.stringify({ formData: { area: 1, unit: 'acres' } });
    const valid = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
      method: 'POST', headers: { ...authHeaders, 'content-type': 'Application/JSON; charset=utf-8' }, body,
    });
    assert.equal(valid.status, 200);

    for (const contentType of ['application/jsonp', 'application/json-invalid', 'text/application/json']) {
      const response = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
        method: 'POST', headers: { ...authHeaders, 'content-type': contentType }, body,
      });
      assert.equal(response.status, 400, contentType);
    }
    assert.equal(saveCalls, 1);
  });
});

test('rejects request bodies above the 100 KiB limit before persistence', async () => {
  let saveCalls = 0;
  await withServer({ saveSchedule: async () => { saveCalls += 1; return 'unused'; } }, async baseUrl => {
    const body = JSON.stringify({ formData: { area: 1, unit: 'acres' }, padding: 'x'.repeat(100 * 1024) });
    const response = await fetch(\`\${baseUrl}/api/generate-schedule\`, {
      method: 'POST', headers: authHeaders, body,
    });
    assert.equal(response.status, 413);
    assert.equal(saveCalls, 0);
  });
});
