import { createServer } from 'node:http';
import { calculateIrrigation, IrrigationInputError } from './irrigation-calculator.js';

const BODY_LIMIT_BYTES = 100 * 1024;

class HttpInputError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(response, statusCode, payload) {
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(payload));
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > BODY_LIMIT_BYTES) throw new HttpInputError('Request body is too large.', 413);
    chunks.push(chunk);
  }
  if (size === 0) throw new HttpInputError('Request body must contain JSON.');
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpInputError('Request body contains invalid JSON.');
  }
}

function readAllowedOrigins(value = process.env.ALLOWED_ORIGINS) {
  return new Set((value || 'http://localhost:5173')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean));
}

export function createApiServer({
  saveSchedule,
  verifyIdToken,
  allowedOrigins = readAllowedOrigins(),
}) {
  if (typeof saveSchedule !== 'function') throw new TypeError('saveSchedule must be a function.');
  if (typeof verifyIdToken !== 'function') throw new TypeError('verifyIdToken must be a function.');

  return createServer(async (request, response) => {
    const origin = request.headers.origin;
    response.setHeader('Vary', 'Origin');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Cache-Control', 'no-store');

    if (origin && !allowedOrigins.has(origin)) {
      sendJson(response, 403, { error: 'Origin is not allowed.' });
      return;
    }

    if (origin) response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (request.method === 'OPTIONS') {
      response.statusCode = 204;
      response.end();
      return;
    }

    let pathname;
    try {
      pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
    } catch {
      sendJson(response, 400, { error: 'Invalid request URL.' });
      return;
    }

    if (request.method === 'GET' && pathname === '/api/health') {
      sendJson(response, 200, { status: 'ok', timestamp: new Date().toISOString() });
      return;
    }

    if (request.method !== 'POST' || pathname !== '/api/generate-schedule') {
      sendJson(response, 404, { error: 'Not found' });
      return;
    }

    const contentType = String(request.headers['content-type'] ?? '');
    const mediaType = contentType.split(';', 1)[0].trim().toLowerCase();
    if (mediaType !== 'application/json') {
      sendJson(response, 400, { error: 'Expected application/json request body.' });
      return;
    }

    const authorization = String(request.headers.authorization ?? '');
    const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
    if (!tokenMatch) {
      sendJson(response, 401, { error: 'Authentication is required.' });
      return;
    }

    let payload;
    try {
      payload = await readJsonBody(request);
    } catch (error) {
      sendJson(response, error.statusCode ?? 400, { error: error.message });
      return;
    }

    const formData = payload?.formData;
    if (!formData || typeof formData !== 'object' || Array.isArray(formData)) {
      sendJson(response, 400, { error: 'Missing or invalid formData.' });
      return;
    }

    let identity;
    try {
      identity = await verifyIdToken(tokenMatch[1]);
      if (!identity || typeof identity.uid !== 'string' || !identity.uid.trim() || identity.uid.includes('/')) {
        throw new Error('Invalid verified identity.');
      }
    } catch {
      sendJson(response, 401, { error: 'Authentication token is invalid or expired.' });
      return;
    }

    let schedule;
    try {
      schedule = calculateIrrigation(formData);
    } catch (error) {
      if (error instanceof IrrigationInputError) {
        sendJson(response, 400, { error: error.message });
        return;
      }
      console.error('Error calculating irrigation schedule:', error);
      sendJson(response, 500, { error: 'Failed to calculate irrigation schedule.' });
      return;
    }

    try {
      const id = await saveSchedule(identity.uid, formData, schedule, tokenMatch[1]);
      sendJson(response, 200, { success: true, id, schedule });
    } catch (error) {
      console.error('Error saving irrigation schedule:', error);
      sendJson(response, 500, { error: 'Failed to save irrigation schedule.' });
    }
  });
}
