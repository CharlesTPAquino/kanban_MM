import { sql } from 'drizzle-orm';
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// Função para gerar UUID válido
function generateUUID(): string {
  return crypto.randomUUID();
}

export const products = sqliteTable('products', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  name: text('name').notNull(),
  op: text('op'),
  batch: text('batch').notNull().unique(),
  quantity: real('quantity').notNull(),
  manufactureDate: integer('manufacture_date', { mode: 'timestamp_ms' }),
  expiryDate: integer('expiry_date', { mode: 'timestamp_ms' }).notNull(),
  information: text('information'),
  notes: text('notes'),
  status: text('status', { 
    enum: ['active', 'expired', 'expiring_soon'] 
  }).notNull().default('active'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .$onUpdateFn(() => new Date())
    .notNull()
    .$defaultFn(() => new Date()),
});

// Tipos para TypeScript
export type Product = typeof products.$inferSelect;
export type NewProduct = Omit<typeof products.$inferInsert, 'id' | 'createdAt' | 'updatedAt'>;

// Tipos para status do produto
export type ProductStatus = 'active' | 'expired' | 'expiring_soon';

// Interface para filtros de busca
export interface ProductFilters {
  status?: ProductStatus;
  search?: string;
  startDate?: number;
  endDate?: number;
}

// Interface para estatísticas
export interface ProductStats {
  totalProducts: number;
  totalQuantity: number;
  expiredProducts: number;
  expiringSoonProducts: number;
}
