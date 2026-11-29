import test from 'node:test';
import assert from 'node:assert/strict';
import { saveScheduleForUser, verifyFirebaseIdToken } from '../firebaseRest.js';

test('verifies Firebase ID tokens through the Identity Toolkit endpoint', async () => {
  let request;
  const identity = await verifyFirebaseIdToken('sample-id-token', {
    apiKey: 'sample-api-key',
    fetchImpl: async (url, options) => {
      request = { url, options };
      return { ok: true, json: async () => ({ users: [{ localId: 'firebase-user-1' }] }) };
    },
  });

  assert.equal(identity.uid, 'firebase-user-1');
  assert.match(request.url, /accounts:lookup\?key=sample-api-key$/);
  assert.deepEqual(JSON.parse(request.options.body), { idToken: 'sample-id-token' });
});

test('rejects Firebase tokens that Firebase does not accept', async () => {
  await assert.rejects(
    verifyFirebaseIdToken('expired-token', {
      apiKey: 'sample-api-key',
      fetchImpl: async () => ({ ok: false }),
    }),
    /Firebase rejected the ID token/,
  );
});

test('writes schedule documents with the verified user token', async () => {
  let request;
  const id = await saveScheduleForUser(
    'firebase-user-1',
    { area: 2, unit: 'acres' },
    { summary: { totalMonthlyWater: 100 }, schedule: [{ week: 1, waterQuantityLiters: 25 }] },
    'verified-id-token',
    {
      projectId: 'sample-project',
      fetchImpl: async (url, options) => {
        request = { url, options };
        return {
          ok: true,
          json: async () => ({ name: 'projects/sample-project/databases/(default)/documents/users/firebase-user-1/irrigationSchedules/new-doc' }),
        };
      },
    },
  );

  assert.equal(id, 'new-doc');
  assert.match(request.url, /users\/firebase-user-1\/irrigationSchedules$/);
  assert.equal(request.options.headers.Authorization, 'Bearer verified-id-token');
  const body = JSON.parse(request.options.body);
  assert.equal(body.fields.summary.mapValue.fields.totalMonthlyWater.integerValue, '100');
  assert.equal(body.fields.formData.mapValue.fields.area.integerValue, '2');
  assert.ok(body.fields.createdAt.timestampValue);
});
