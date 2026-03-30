import { sendError } from '../utils/response.js';

export function notFoundMiddleware(req, res) {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorMiddleware(error, req, res, next) {
  const status = error.statusCode || 500;
  const message = error.message || 'Internal server error.';

  if (status >= 500) {
    console.error('[ERROR]', error);
  }

  return sendError(res, message, status, process.env.NODE_ENV === 'development' ? error.stack : undefined);
}
