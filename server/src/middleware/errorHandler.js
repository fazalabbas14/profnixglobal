import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `No route matches ${req.method} ${req.originalUrl}`
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.statusCode || err.status || 500;
  const safeMessage =
    status >= 500 && env.isProd
      ? 'An unexpected server error occurred. Please try again shortly.'
      : err.message || 'Internal Server Error';

  res.status(status).json({
    error: status >= 500 ? 'Server Error' : 'Request Error',
    message: safeMessage
  });
}
