/**
 * Enterprise Error Handling System
 * Centralized error management with proper typing and context
 */

import { ERROR_CODES } from '../constants';
import { logger, LogContext } from '../logger';

export interface ErrorContext {
  userId?: string;
  sessionId?: string;
  requestId?: string;
  component?: string;
  action?: string;
  metadata?: Record<string, any>;
}

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly context?: ErrorContext;
  public readonly isOperational: boolean;
  public readonly timestamp: string;

  constructor(
    message: string,
    code: string = ERROR_CODES.INTERNAL_ERROR,
    statusCode: number = 500,
    context?: ErrorContext,
    isOperational: boolean = true
  ) {
    super(message);
    
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.context = context;
    this.isOperational = isOperational;
    this.timestamp = new Date().toISOString();

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, context?: ErrorContext) {
    super(message, ERROR_CODES.VALIDATION_ERROR, 400, context);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, context?: ErrorContext) {
    super(`${resource} not found`, ERROR_CODES.NOT_FOUND, 404, context);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized access', context?: ErrorContext) {
    super(message, ERROR_CODES.UNAUTHORIZED, 401, context);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden access', context?: ErrorContext) {
    super(message, ERROR_CODES.FORBIDDEN, 403, context);
  }
}

export class NetworkError extends AppError {
  constructor(message: string, context?: ErrorContext) {
    super(message, ERROR_CODES.NETWORK_ERROR, 0, context);
  }
}

export class TimeoutError extends AppError {
  constructor(message: string, context?: ErrorContext) {
    super(message, ERROR_CODES.TIMEOUT_ERROR, 408, context);
  }
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    statusCode: number;
    timestamp: string;
    context?: ErrorContext;
  };
}

export class ErrorHandler {
  static handle(error: unknown, context?: LogContext): ErrorResponse {
    let appError: AppError;

    if (error instanceof AppError) {
      appError = error;
    } else if (error instanceof Error) {
      appError = new AppError(
        error.message,
        ERROR_CODES.INTERNAL_ERROR,
        500,
        context as ErrorContext,
        false
      );
    } else {
      appError = new AppError(
        'An unknown error occurred',
        ERROR_CODES.INTERNAL_ERROR,
        500,
        context as ErrorContext,
        false
      );
    }

    // Log the error
    logger.error(appError.message, context, appError);

    // Return structured error response
    return {
      success: false,
      error: {
        code: appError.code,
        message: appError.message,
        statusCode: appError.statusCode,
        timestamp: appError.timestamp,
        context: appError.context,
      },
    };
  }

  static async handleAsync<T>(
    operation: () => Promise<T>,
    context?: LogContext
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      throw this.handle(error, context);
    }
  }

  static isOperational(error: unknown): boolean {
    if (error instanceof AppError) {
      return error.isOperational;
    }
    return false;
  }

  static getStatusCode(error: unknown): number {
    if (error instanceof AppError) {
      return error.statusCode;
    }
    return 500;
  }
}

// Utility functions for common error scenarios
export const createValidationError = (field: string, message: string, context?: ErrorContext) => {
  return new ValidationError(`${field}: ${message}`, context);
};

export const createNotFoundError = (resource: string, id?: string, context?: ErrorContext) => {
  const message = id ? `${resource} with ID ${id} not found` : `${resource} not found`;
  return new NotFoundError(message, context);
};

export const createNetworkError = (operation: string, context?: ErrorContext) => {
  return new NetworkError(`Network error during ${operation}`, context);
};

export const createTimeoutError = (operation: string, timeout: number, context?: ErrorContext) => {
  return new TimeoutError(`${operation} timed out after ${timeout}ms`, context);
};

// Global error handler for unhandled errors
export const setupGlobalErrorHandlers = () => {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    logger.error('Unhandled Promise Rejection', {
      component: 'global',
      action: 'unhandled_rejection',
    }, event.reason);
    
    // Prevent the default behavior (which would log to console)
    event.preventDefault();
  });

  // Handle uncaught errors
  window.addEventListener('error', (event) => {
    logger.error('Uncaught Error', {
      component: 'global',
      action: 'uncaught_error',
    }, event.error);
  });
};

export type { ErrorContext, ErrorResponse };
