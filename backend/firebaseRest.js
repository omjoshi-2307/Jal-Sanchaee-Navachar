const FIREBASE_AUTH_LOOKUP = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup';

export async function verifyFirebaseIdToken(idToken, {
  apiKey = process.env.FIREBASE_API_KEY,
  fetchImpl = fetch,
} = {}) {
  if (!apiKey) throw new Error('FIREBASE_API_KEY is not configured.');

  const response = await fetchImpl(`${FIREBASE_AUTH_LOOKUP}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });

  if (!response.ok) throw new Error('Firebase rejected the ID token.');
  const result = await response.json();
  const user = result.users?.[0];
  if (!user?.localId) throw new Error('Firebase returned no authenticated user.');
  return { uid: user.localId };
}

function toFirestoreValue(value) {
  if (value === null) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (typeof value === 'string') return { stringValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestoreValue) } };
  if (typeof value === 'object') {
    return {
      mapValue: {
        fields: Object.fromEntries(Object.entries(value).map(([key, item]) => [key, toFirestoreValue(item)])),
      },
    };
  }
  throw new TypeError('Unsupported Firestore value.');
}

export async function saveScheduleForUser(uid, formData, schedule, idToken, {
  projectId = process.env.FIREBASE_PROJECT_ID,
  fetchImpl = fetch,
} = {}) {
  if (!projectId) throw new Error('FIREBASE_PROJECT_ID is not configured.');

  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/users/${encodeURIComponent(uid)}/irrigationSchedules`;
  const fields = {
    ...Object.fromEntries(Object.entries(schedule).map(([key, value]) => [key, toFirestoreValue(value)])),
    formData: toFirestoreValue(formData),
    createdAt: { timestampValue: new Date().toISOString() },
  };

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields }),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Firestore write failed (${response.status}): ${details.slice(0, 300)}`);
  }

  const document = await response.json();
  return document.name?.split('/').at(-1);
}
