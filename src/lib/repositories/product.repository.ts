import { and, eq, gte, lte, or, sql } from 'drizzle-orm';
import { db } from '../db';
import { products, type Product, type NewProduct, type ProductStatus, type ProductFilters } from '../db/schema';

// Função para gerar UUID válido
function generateUUID(): string {
  return crypto.randomUUID();
}

export class ProductRepository {
  // Criar um novo produto
  static async create(product: NewProduct): Promise<Product> {
    const [newProduct] = await db
      .insert(products)
      .values({
        ...product,
        id: generateUUID(),
      })
      .returning();
    
    return newProduct;
  }

  // Buscar produto por ID
  static async findById(id: string): Promise<Product | undefined> {
    const result = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);
    
    return result[0];
  }

  // Buscar produto por lote
  static async findByBatch(batch: string): Promise<Product | undefined> {
    const result = await db
      .select()
      .from(products)
      .where(eq(products.batch, batch))
      .limit(1);
    
    return result[0];
  }

  // Listar todos os produtos
  static async findAll(filters?: ProductFilters): Promise<Product[]> {
    let conditions = [];
    
    if (filters?.status) {
      conditions.push(eq(products.status, filters.status as ProductStatus));
    }
    
    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      conditions.push(
        or(
          sql`LOWER(${products.name}) LIKE LOWER(${searchTerm})`,
          sql`LOWER(${products.batch}) LIKE LOWER(${searchTerm})`,
          sql`LOWER(${products.op}) LIKE LOWER(${searchTerm})`
        )
      );
    }
    
    if (filters?.startDate) {
      conditions.push(gte(products.expiryDate, new Date(filters.startDate)));
    }
    
    if (filters?.endDate) {
      conditions.push(lte(products.expiryDate, new Date(filters.endDate)));
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const result = await db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(products.expiryDate);
    
    return result;
  }

  // Listar produtos com paginação no banco (COUNT + LIMIT/OFFSET)
  static async findAllWithPagination(
    filters: ProductFilters | undefined,
    page: number,
    limit: number
  ): Promise<{ items: Product[]; total: number }> {
    let conditions = [] as any[];

    if (filters?.status) {
      conditions.push(eq(products.status, filters.status as ProductStatus));
    }

    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      conditions.push(
        or(
          sql`LOWER(${products.name}) LIKE LOWER(${searchTerm})`,
          sql`LOWER(${products.batch}) LIKE LOWER(${searchTerm})`,
          sql`LOWER(${products.op}) LIKE LOWER(${searchTerm})`
        )
      );
    }

    if (filters?.startDate) {
      conditions.push(gte(products.expiryDate, new Date(filters.startDate)));
    }

    if (filters?.endDate) {
      conditions.push(lte(products.expiryDate, new Date(filters.endDate)));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(whereClause);

    const items = await db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(products.expiryDate)
      .limit(limit)
      .offset((page - 1) * limit);

    return { items, total: count ?? 0 };
  }

  // Atualizar um produto
  static async update(
    id: string,
    updates: Partial<NewProduct>
  ): Promise<Product | undefined> {
    const [updatedProduct] = await db
      .update(products)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(products.id, id))
      .returning();
    
    return updatedProduct;
  }

  // Deletar um produto
  static async delete(id: string): Promise<boolean> {
    const result = await db
      .delete(products)
      .where(eq(products.id, id));
    
    return result.changes > 0;
  }

  // Atualizar status dos produtos baseado na data de validade
  static async updateProductStatuses(): Promise<void> {
    const now = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(now.getDate() + 7);
    
    // Atualizar produtos vencidos
    await db
      .update(products)
      .set({ 
        status: 'expired',
        updatedAt: new Date()
      })
      .where(
        and(
          eq(products.status, 'active'),
          lte(products.expiryDate, now)
        )
      );
    
    // Atualizar produtos que vencem em breve
    await db
      .update(products)
      .set({ 
        status: 'expiring_soon',
        updatedAt: new Date()
      })
      .where(
        and(
          eq(products.status, 'active'),
          gte(products.expiryDate, now),
          lte(products.expiryDate, sevenDaysFromNow)
        )
      );
  }

  // Obter estatísticas
  static async getStats() {
    const now = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(now.getDate() + 7);
    
    // Primeiro, atualizamos os status para garantir que estão corretos
    await this.updateProductStatuses();
    
    // Agora buscamos as estatísticas
    const stats = await db.transaction(async (tx) => {
      const [total] = await tx
        .select({
          count: sql<number>`count(*)`,
          sum: sql<number>`sum(quantity)`
        })
        .from(products);
      
      const [expired] = await tx
        .select({ count: sql<number>`count(*)` })
        .from(products)
        .where(eq(products.status, 'expired'));
      
      const [expiringSoon] = await tx
        .select({ count: sql<number>`count(*)` })
        .from(products)
        .where(eq(products.status, 'expiring_soon'));
      
      return {
        totalProducts: total?.count || 0,
        totalQuantity: total?.sum || 0,
        expiredProducts: expired?.count || 0,
        expiringSoonProducts: expiringSoon?.count || 0
      };
    });
    
    return stats;
  }
}
