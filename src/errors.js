'use strict';

class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function validationError(details) {
  return new HttpError(400, 'VALIDATION_ERROR', 'Request body is invalid', details);
}

function invalidDate(message) {
  return new HttpError(400, 'INVALID_DATE', message);
}

function notFound(message) {
  return new HttpError(404, 'NOT_FOUND', message);
}

function sendError(res, status, code, message, details) {
  const error = { code, message };
  if (details) error.details = details;
  res.status(status).json({ error });
}

function notFoundRoute(req, res) {
  sendError(res, 404, 'NOT_FOUND', 'Route not found');
}

// Express identifies error middleware by its four parameters.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return sendError(res, err.status, err.code, err.message, err.details);
  }
  // Body parser errors: malformed JSON or a top-level value it refuses.
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'INVALID_JSON', 'Request body must be a valid JSON object');
  }
  if (err.type === 'entity.too.large') {
    return sendError(res, 413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  }
  console.error(err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
}

module.exports = { HttpError, validationError, invalidDate, notFound, notFoundRoute, errorHandler };
