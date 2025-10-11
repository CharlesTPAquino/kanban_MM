import { z } from 'zod';

// Aceita datas como:
// - ISO string (ex: 2030-01-15T00:00:00.000Z)
// - 'yyyy-mm-dd'
// - 'dd/mm/yyyy'
// - timestamp (number)
export const dateSchema = z.preprocess((val) => {
  if (val == null || val === '') return undefined;
  if (val instanceof Date) return val;
  if (typeof val === 'number') return new Date(val);
  if (typeof val === 'string') {
    const s = val.trim();
    // dd/mm/yyyy -> yyyy-mm-dd
    const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    if (ddmmyyyy.test(s)) {
      const [, dd, mm, yyyy] = s.match(ddmmyyyy)!;
      return new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
    }
    // yyyy-mm-dd
    const yyyymmdd = /^(\d{4})-(\d{2})-(\d{2})$/;
    if (yyyymmdd.test(s)) {
      return new Date(`${s}T00:00:00.000Z`);
    }
    // ISO ou outros formatos parseáveis
    return new Date(s);
  }
  return val as unknown;
}, z.date({ required_error: 'Data obrigatória', invalid_type_error: 'Data inválida' }));

// Base product schema
export const productBaseSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name is too long'),
  batch: z.string().min(1, 'Batch number is required').max(100, 'Batch number is too long'),
  quantity: z.coerce.number({
    required_error: 'Quantity is required',
    invalid_type_error: 'Quantity must be a number',
  }).nonnegative('Quantity must be a positive number'),
  expiryDate: dateSchema.refine((date) => {
    const now = new Date();
    const fiveYearsAgo = new Date();
    fiveYearsAgo.setFullYear(now.getFullYear() - 5);
    return date >= fiveYearsAgo; // permite passado, mas não mais antigo que 5 anos
  }, 'Expiry date cannot be older than 5 years'),
  op: z.string().max(100, 'OP is too long').nullable().optional(),
  manufactureDate: dateSchema
    .nullable()
    .optional(),
  information: z.string().max(1000, 'Information is too long').nullable().optional(),
  notes: z.string().max(1000, 'Notes are too long').nullable().optional(),
});

// Schema for creating a new product
export const createProductSchema = productBaseSchema;

export type CreateProductInput = z.infer<typeof createProductSchema>;

// Schema for updating a product
export const updateProductSchema = productBaseSchema.partial();

export type UpdateProductInput = z.infer<typeof updateProductSchema>;

// Schema for listing products
export const listProductsQuerySchema = z.object({
  status: z.enum(['active', 'expired', 'expiring_soon']).optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

// DTO de resposta (datas como ISO string)
export const productDtoSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  batch: z.string(),
  quantity: z.number(),
  expiryDate: z.string().datetime(),
  manufactureDate: z.string().datetime().nullable().optional(),
  information: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  op: z.string().nullable().optional(),
  status: z.enum(['active', 'expired', 'expiring_soon']),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ProductDto = z.infer<typeof productDtoSchema>;

export const productListResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(productDtoSchema),
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
  }),
});

export type ProductListResponse = z.infer<typeof productListResponseSchema>;
