import type { APIRoute } from 'astro';
import { z } from 'zod';
import pino from 'pino';

// Initialize logger
const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:dd-mm-yyyy HH:MM:ss',
      ignore: 'pid,hostname',
    },
  },
});

// Standard API response type
type ApiResponse<T = any> = {
  success: boolean;
  error?: string;
  issues?: z.ZodIssue[];
  data?: T;
};

// Standard error response
const errorResponse = (error: string, status: number = 400, issues?: any) => {
  logger.error({ error, status, issues });
  return new Response(
    JSON.stringify({
      success: false,
      error,
      ...(issues && { issues }),
    } as ApiResponse),
    {
      status,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};

// Standard success response
const successResponse = <T>(data: T, status: number = 200) => {
  return new Response(
    JSON.stringify({
      success: true,
      data,
    } as ApiResponse<T>),
    {
      status,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};

// Parse request body with Zod schema
const parseRequestBody = async <T>(
  request: Request,
  schema: z.ZodSchema<T>
): Promise<{ success: boolean; data?: T; error?: string; issues?: any }> => {
  try {
    const body = await request.json();
    const result = schema.safeParse(body);

    if (!result.success) {
      return {
        success: false,
        error: 'Validation failed',
        issues: result.error.flatten(),
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    logger.error('Error parsing request body:', error);
    return { success: false, error: 'Invalid JSON' };
  }
};

export { logger, errorResponse, successResponse, parseRequestBody };
export type { ApiResponse };
