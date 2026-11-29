import { createApiServer } from './http-server.js';
import { readServerPort } from './serverConfig.js';
import { saveScheduleForUser, verifyFirebaseIdToken } from './firebaseRest.js';

const port = readServerPort();
const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean),
);

if (allowedOrigins.size === 0) {
  throw new Error('ALLOWED_ORIGINS must contain at least one allowed origin.');
}

const server = createApiServer({
  verifyIdToken: verifyFirebaseIdToken,
  saveSchedule: saveScheduleForUser,
  allowedOrigins,
});

server.requestTimeout = 30_000;
server.headersTimeout = 10_000;
server.keepAliveTimeout = 5_000;

server.on('error', error => {
  console.error('Irrigation API server error:', error.message);
  process.exitCode = 1;
});

server.listen(port, () => {
  console.log(`Irrigation API server listening on port ${port}`);
});

let shuttingDown = false;
const shutdown = signal => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}; closing the API server.`);
  server.close(error => {
    if (error) {
      console.error('Error while closing API server:', error.message);
      process.exitCode = 1;
    }
  });
  server.closeIdleConnections?.();
};

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
