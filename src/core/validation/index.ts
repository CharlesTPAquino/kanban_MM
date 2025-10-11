/**
 * Enterprise Data Validation System
 * Type-safe validation using Zod with custom rules
 */

import { z } from 'zod';
import { ValidationError } from '../errors';
import { logger } from '../logger';

// Base validation schemas
export const baseSchemas = {
  id: z.string().uuid('ID deve ser um UUID válido'),
  name: z.string()
    .min(1, 'Nome é obrigatório')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ0-9\s\-_.]+$/, 'Nome contém caracteres inválidos'),
  
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato YYYY-MM-DD')
    .refine((date) => !isNaN(Date.parse(date)), 'Data inválida'),
  
  quantity: z.number()
    .positive('Quantidade deve ser positiva')
    .max(999999.99, 'Quantidade muito alta'),
  
  op: z.string()
    .min(1, 'OP é obrigatório')
    .max(50, 'OP deve ter no máximo 50 caracteres')
    .regex(/^[A-Z0-9\-_]+$/, 'OP deve conter apenas letras maiúsculas, números, hífens e underscores'),
  
  batch: z.string()
    .min(1, 'Lote é obrigatório')
    .max(50, 'Lote deve ter no máximo 50 caracteres')
    .regex(/^[A-Z0-9\-_]+$/, 'Lote deve conter apenas letras maiúsculas, números, hífens e underscores'),
  
  status: z.enum(['active', 'expiring_soon', 'expired', 'inactive'], {
    errorMap: () => ({ message: 'Status deve ser: active, expiring_soon, expired ou inactive' })
  }),
  
  information: z.string()
    .max(500, 'Informação deve ter no máximo 500 caracteres')
    .optional(),
  
  notes: z.string()
    .max(1000, 'Observações devem ter no máximo 1000 caracteres')
    .optional(),
} as const;

// Product validation schema
export const productSchema = z.object({
  name: baseSchemas.name,
  op: baseSchemas.op.optional(),
  batch: baseSchemas.batch,
  quantity: baseSchemas.quantity,
  manufacture_date: baseSchemas.date.optional(),
  expiry_date: baseSchemas.date,
  information: baseSchemas.information,
  notes: baseSchemas.notes,
}).refine(
  (data) => {
    if (data.manufacture_date && data.expiry_date) {
      const manufactureDate = new Date(data.manufacture_date);
      const expiryDate = new Date(data.expiry_date);
      return expiryDate > manufactureDate;
    }
    return true;
  },
  {
    message: 'Data de validade deve ser posterior à data de fabricação',
    path: ['expiry_date'],
  }
);

// Product update schema (all fields optional except validation rules)
export const productUpdateSchema = z.object({
  name: baseSchemas.name.optional(),
  op: baseSchemas.op.optional(),
  batch: baseSchemas.batch.optional(),
  quantity: baseSchemas.quantity.optional(),
  manufacture_date: baseSchemas.date.optional(),
  expiry_date: baseSchemas.date.optional(),
  information: baseSchemas.information,
  notes: baseSchemas.notes,
});

// Query parameters validation
export const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().max(100).optional(),
  status: baseSchemas.status.optional(),
  sortBy: z.enum(['name', 'expiry_date', 'quantity', 'created_at']).default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Search validation
export const searchSchema = z.object({
  q: z.string().min(1, 'Termo de busca é obrigatório').max(100, 'Termo de busca muito longo'),
  filters: z.record(z.string()).optional(),
});

// API Response validation
export const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.object({
    code: z.string(),
    message: z.string(),
    statusCode: z.number(),
    timestamp: z.string(),
  }).optional(),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }).optional(),
});

// Validation utility class
export class Validator {
  static validate<T>(schema: z.ZodSchema<T>, data: unknown, context?: string): T {
    try {
      return schema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
        const message = `Validation failed${context ? ` for ${context}` : ''}: ${errorMessages.join(', ')}`;
        
        logger.warn('Validation failed', {
          component: 'validation',
          action: 'validate',
          metadata: { 
            context, 
            errors: error.errors,
            data: typeof data === 'object' ? data : { value: data }
          }
        });
        
        throw new ValidationError(message, {
          component: 'validation',
          action: 'validate',
          metadata: { context, errors: error.errors }
        });
      }
      
      throw error;
    }
  }

  static validateAsync<T>(schema: z.ZodSchema<T>, data: unknown, context?: string): Promise<T> {
    return Promise.resolve(this.validate(schema, data, context));
  }

  static validatePartial<T>(schema: z.ZodSchema<T>, data: unknown, context?: string): Partial<T> {
    try {
      return schema.partial().parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
        const message = `Partial validation failed${context ? ` for ${context}` : ''}: ${errorMessages.join(', ')}`;
        
        logger.warn('Partial validation failed', {
          component: 'validation',
          action: 'validatePartial',
          metadata: { 
            context, 
            errors: error.errors,
            data: typeof data === 'object' ? data : { value: data }
          }
        });
        
        throw new ValidationError(message, {
          component: 'validation',
          action: 'validatePartial',
          metadata: { context, errors: error.errors }
        });
      }
      
      throw error;
    }
  }

  static isValid<T>(schema: z.ZodSchema<T>, data: unknown): data is T {
    return schema.safeParse(data).success;
  }

  static getErrors<T>(schema: z.ZodSchema<T>, data: unknown): string[] {
    const result = schema.safeParse(data);
    if (result.success) return [];
    
    return result.error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
  }
}

// Custom validation rules
export const customRules = {
  futureDate: (date: string) => {
    const inputDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate >= today;
  },
  
  pastDate: (date: string) => {
    const inputDate = new Date(date);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return inputDate <= today;
  },
  
  reasonableDateRange: (date: string) => {
    const inputDate = new Date(date);
    const minDate = new Date('1900-01-01');
    const maxDate = new Date('2100-12-31');
    return inputDate >= minDate && inputDate <= maxDate;
  },
  
  uniqueValue: async (value: string, checkFunction: (value: string) => Promise<boolean>) => {
    const exists = await checkFunction(value);
    return !exists;
  },
};

// Export types
export type Product = z.infer<typeof productSchema>;
export type ProductUpdate = z.infer<typeof productUpdateSchema>;
export type QueryParams = z.infer<typeof querySchema>;
export type SearchParams = z.infer<typeof searchSchema>;
export type ApiResponse<T = any> = z.infer<typeof apiResponseSchema> & { data?: T };
