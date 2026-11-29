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

const server = createApiServer({
  verifyIdToken: verifyFirebaseIdToken,
  saveSchedule: saveScheduleForUser,
  allowedOrigins,
});

server.listen(port, () => {
  console.log(`Irrigation API server running on port ${port}`);
});
