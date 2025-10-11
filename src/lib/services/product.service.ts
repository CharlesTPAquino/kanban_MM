import { ProductRepository } from '../repositories/product.repository';
import type { NewProduct, Product } from '../db/schema';

export class ProductService {
  // Cache simples em memória (ideal evoluir para um cache externo em produção)
  private static cache = new Map<string, { expiresAt: number; value: { products: Product[]; total: number } }>();
  private static CACHE_TTL_MS = 60_000; // 60s de TTL

  private static makeCacheKey(filters?: { status?: 'active' | 'expired' | 'expiring_soon'; search?: string; }, page: number = 1, limit: number = 20) {
    return JSON.stringify({ f: filters ?? {}, p: page, l: limit });
  }

  private static getFromCache(key: string) {
    const item = this.cache.get(key);
    if (!item) return undefined;
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return undefined;
    }
    return item.value;
  }

  private static setCache(key: string, value: { products: Product[]; total: number }) {
    this.cache.set(key, { expiresAt: Date.now() + this.CACHE_TTL_MS, value });
  }

  static invalidateCache() {
    this.cache.clear();
  }
  // Add a new product with proper type handling
  static async addProduct(productData: Omit<NewProduct, 'id' | 'createdAt' | 'updatedAt' | 'manufactureDate' | 'expiryDate'> & { 
    status?: 'active' | 'inactive';
    manufactureDate?: Date | number | null;
    expiryDate: Date | number;
  }): Promise<{
    success: boolean;
    product?: Product;
    error?: string;
  }> {
    try {
      // Verificar se já existe um produto com o mesmo lote
      const existingProduct = await ProductRepository.findByBatch(productData.batch);
      if (existingProduct) {
        return { 
          success: false, 
          error: 'Já existe um produto com este lote' 
        };
      }

      // Validar data de validade
      const now = new Date();
      const fiveYearsAgo = new Date();
      fiveYearsAgo.setFullYear(now.getFullYear() - 5);

      if (new Date(productData.expiryDate) < fiveYearsAgo) {
        return { 
          success: false, 
          error: 'Data de validade muito antiga (máximo 5 anos atrás)' 
        };
      }

      // Convert dates to Date objects if they're timestamps
      const manufactureDate = productData.manufactureDate 
        ? new Date(productData.manufactureDate)
        : null;
        
      const expiryDate = new Date(productData.expiryDate);
      
      // Create the product with proper status and dates
      const product = await ProductRepository.create({
        ...productData,
        status: productData.status || 'active' as const,
        manufactureDate,
        expiryDate
      });

      // Atualizar status dos produtos
      await ProductRepository.updateProductStatuses();

      // Invalida cache de listagens
      this.invalidateCache();
      return { success: true, product };
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      return { 
        success: false, 
        error: 'Erro ao adicionar produto' 
      };
    }
  }

  // Atualizar um produto existente
  static async updateProduct(
    id: string, 
    updates: Partial<Omit<NewProduct, 'id' | 'createdAt'>>
  ): Promise<{
    success: boolean;
    product?: Product;
    error?: string;
  }> {
    try {
      if (updates.batch) {
        // Verificar se já existe outro produto com o mesmo lote
        const existingProduct = await ProductRepository.findByBatch(updates.batch);
        if (existingProduct && existingProduct.id !== id) {
          return { 
            success: false, 
            error: 'Já existe outro produto com este lote' 
          };
        }
      }

      const product = await ProductRepository.update(id, updates);
      
      if (!product) {
        return { 
          success: false, 
          error: 'Produto não encontrado' 
        };
      }

      // Atualizar status dos produtos
      await ProductRepository.updateProductStatuses();

      return { success: true, product };
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      return { 
        success: false, 
        error: 'Erro ao atualizar produto' 
      };
    }
  }

  // Obter estatísticas
  static async getDashboardStats() {
    try {
      const stats = await ProductRepository.getStats();
      
      return {
        success: true,
        stats: {
          totalProducts: stats.totalProducts,
          totalWeight: stats.totalQuantity.toFixed(2),
          expiredProducts: stats.expiredProducts,
          expiringSoonProducts: stats.expiringSoonProducts
        }
      };
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return { 
        success: false, 
        error: 'Erro ao obter estatísticas' 
      };
    }
  }

  // Listar produtos com filtros
  static async listProducts(filters?: {
    status?: 'active' | 'expired' | 'expiring_soon';
    search?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      const page = filters?.page ?? 1;
      const limit = filters?.limit ?? 20;
      const baseFilters = { status: filters?.status, search: filters?.search };

      const cacheKey = this.makeCacheKey(baseFilters, page, limit);
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        return { success: true as const, products: cached.products, total: cached.total };
      }

      const { items, total } = await ProductRepository.findAllWithPagination(baseFilters, page, limit);
      this.setCache(cacheKey, { products: items, total });
      return { success: true as const, products: items, total };
    } catch (error) {
      console.error('Erro ao listar produtos:', error);
      return { 
        success: false, 
        error: 'Erro ao listar produtos' 
      };
    }
  }

  // Deletar um produto
  static async deleteProduct(id: string) {
    try {
      const success = await ProductRepository.delete(id);
      if (!success) {
        return { 
          success: false, 
          error: 'Produto não encontrado' 
        };
      }
      // Invalida cache de listagens
      this.invalidateCache();
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      return { 
        success: false, 
        error: 'Erro ao deletar produto' 
      };
    }
  }
}
