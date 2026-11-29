const FIREBASE_AUTH_LOOKUP = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup';
const FIRESTORE_TIMEOUT_MS = 15_000;

function requestOptions(options, timeoutMs) {
  return { ...options, signal: AbortSignal.timeout(timeoutMs) };
}

export async function verifyFirebaseIdToken(idToken, {
  apiKey = process.env.FIREBASE_API_KEY,
  fetchImpl = fetch,
} = {}) {
  if (!apiKey) throw new Error('FIREBASE_API_KEY is not configured.');
  if (typeof idToken !== 'string' || !idToken.trim()) throw new Error('A Firebase ID token is required.');

  const response = await fetchImpl(`${FIREBASE_AUTH_LOOKUP}?key=${encodeURIComponent(apiKey)}`, requestOptions({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  }, FIRESTORE_TIMEOUT_MS));

  if (!response.ok) throw new Error('Firebase rejected the ID token.');
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('Firebase returned an invalid authentication response.');
  }
  const user = result?.users?.[0];
  if (typeof user?.localId !== 'string' || !user.localId.trim()) {
    throw new Error('Firebase returned no authenticated user.');
  }
  return { uid: user.localId };
}

function toFirestoreValue(value, depth = 0) {
  if (depth > 20) throw new TypeError('Firestore values exceed the maximum nesting depth.');
  if (value === null) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError('Firestore numbers must be finite.');
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (typeof value === 'string') return { stringValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(item => toFirestoreValue(item, depth + 1)) } };
  if (typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return {
      mapValue: {
        fields: Object.fromEntries(Object.entries(value).map(([key, item]) => {
          if (item === undefined) throw new TypeError('Firestore values cannot contain undefined fields.');
          return [key, toFirestoreValue(item, depth + 1)];
        })),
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
  if (typeof uid !== 'string' || !uid.trim() || uid.includes('/')) throw new TypeError('A valid Firebase user ID is required.');
  if (typeof idToken !== 'string' || !idToken.trim()) throw new TypeError('A Firebase ID token is required.');

  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/users/${encodeURIComponent(uid)}/irrigationSchedules`;
  const fields = {
    ...Object.fromEntries(Object.entries(schedule).map(([key, value]) => [key, toFirestoreValue(value)])),
    formData: toFirestoreValue(formData),
    createdAt: { timestampValue: new Date().toISOString() },
  };

  const response = await fetchImpl(endpoint, requestOptions({
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields }),
  }, FIRESTORE_TIMEOUT_MS));

  if (!response.ok) {
    throw new Error(`Firestore write failed with status ${response.status}.`);
  }

  let document;
  try {
    document = await response.json();
  } catch {
    throw new Error('Firestore returned an invalid write response.');
  }
  const id = document?.name?.split('/').at(-1);
  if (!id) throw new Error('Firestore did not return a schedule document ID.');
  return id;
}
