export class ErrorResponse extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends ErrorResponse {
  constructor(errors) {
    super('Validation failed', 400);
    this.errors = errors;
  }
}

export class UnauthorizedError extends ErrorResponse {
  constructor(message = 'Unauthorized access') {
    super(message, 401);
  }
}

export class ForbiddenError extends ErrorResponse {
  constructor(message = 'Access forbidden') {
    super(message, 403);
  }
}

export class NotFoundError extends ErrorResponse {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

export class ConflictError extends ErrorResponse {
  constructor(message = 'Resource already exists') {
    super(message, 409);
  }
}