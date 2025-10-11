/**
 * Product Domain Service
 * Business logic layer following Clean Architecture principles
 */

import { apiClient } from '../api/client';
import { logger } from '../logger';
import { Validator, productSchema, productUpdateSchema, querySchema, Product, ProductUpdate, QueryParams } from '../validation';
import { AppError, NotFoundError, ValidationError } from '../errors';
import { API_ENDPOINTS } from '../constants';

export interface ProductFilters {
  search?: string;
  status?: 'active' | 'expiring_soon' | 'expired' | 'inactive';
  sortBy?: 'name' | 'expiry_date' | 'quantity' | 'created_at';
  sortOrder?: 'asc' | 'desc';
}

export interface ProductStats {
  total: number;
  active: number;
  expiring_soon: number;
  expired: number;
  inactive: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class ProductService {
  private readonly baseEndpoint = API_ENDPOINTS.PRODUCTS;

  /**
   * Get all products with optional filtering and pagination
   */
  async getProducts(
    page: number = 1,
    limit: number = 10,
    filters: ProductFilters = {}
  ): Promise<PaginatedResponse<Product>> {
    try {
      logger.info('Fetching products', {
        component: 'product_service',
        action: 'get_products',
        metadata: { page, limit, filters }
      });

      const queryParams = Validator.validate(querySchema, {
        page,
        limit,
        ...filters
      });

      const searchParams = new URLSearchParams();
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString());
        }
      });

      const endpoint = `${this.baseEndpoint}?${searchParams.toString()}`;
      const response = await apiClient.get<PaginatedResponse<Product>>(endpoint);

      if (!response.success) {
        throw new AppError('Failed to fetch products', 'FETCH_ERROR', 500);
      }

      logger.info('Products fetched successfully', {
        component: 'product_service',
        action: 'get_products_success',
        metadata: { 
          count: response.data?.items?.length || 0,
          total: response.data?.pagination?.total || 0
        }
      });

      return response.data!;
    } catch (error) {
      logger.error('Failed to fetch products', {
        component: 'product_service',
        action: 'get_products_error',
        metadata: { page, limit, filters }
      }, error as Error);

      throw error;
    }
  }

  /**
   * Get a single product by ID
   */
  async getProductById(id: string): Promise<Product> {
    try {
      logger.info('Fetching product by ID', {
        component: 'product_service',
        action: 'get_product_by_id',
        metadata: { id }
      });

      if (!id) {
        throw new ValidationError('Product ID is required');
      }

      const endpoint = API_ENDPOINTS.PRODUCT_BY_ID(id);
      const response = await apiClient.get<Product>(endpoint);

      if (!response.success) {
        if (response.error?.statusCode === 404) {
          throw new NotFoundError('Product', id);
        }
        throw new AppError('Failed to fetch product', 'FETCH_ERROR', response.error?.statusCode || 500);
      }

      logger.info('Product fetched successfully', {
        component: 'product_service',
        action: 'get_product_by_id_success',
        metadata: { id }
      });

      return response.data!;
    } catch (error) {
      logger.error('Failed to fetch product by ID', {
        component: 'product_service',
        action: 'get_product_by_id_error',
        metadata: { id }
      }, error as Error);

      throw error;
    }
  }

  /**
   * Create a new product
   */
  async createProduct(productData: Omit<Product, 'id'>): Promise<Product> {
    try {
      logger.info('Creating product', {
        component: 'product_service',
        action: 'create_product',
        metadata: { productName: productData.name }
      });

      const validatedData = Validator.validate(productSchema, productData, 'product creation');

      const response = await apiClient.post<Product>(this.baseEndpoint, validatedData);

      if (!response.success) {
        throw new AppError('Failed to create product', 'CREATE_ERROR', response.error?.statusCode || 500);
      }

      logger.info('Product created successfully', {
        component: 'product_service',
        action: 'create_product_success',
        metadata: { productId: response.data?.id, productName: productData.name }
      });

      return response.data!;
    } catch (error) {
      logger.error('Failed to create product', {
        component: 'product_service',
        action: 'create_product_error',
        metadata: { productName: productData.name }
      }, error as Error);

      throw error;
    }
  }

  /**
   * Update an existing product
   */
  async updateProduct(id: string, updateData: Partial<ProductUpdate>): Promise<Product> {
    try {
      logger.info('Updating product', {
        component: 'product_service',
        action: 'update_product',
        metadata: { id }
      });

      if (!id) {
        throw new ValidationError('Product ID is required');
      }

      const validatedData = Validator.validatePartial(productUpdateSchema, updateData, 'product update');

      const endpoint = API_ENDPOINTS.PRODUCT_BY_ID(id);
      const response = await apiClient.put<Product>(endpoint, validatedData);

      if (!response.success) {
        if (response.error?.statusCode === 404) {
          throw new NotFoundError('Product', id);
        }
        throw new AppError('Failed to update product', 'UPDATE_ERROR', response.error?.statusCode || 500);
      }

      logger.info('Product updated successfully', {
        component: 'product_service',
        action: 'update_product_success',
        metadata: { id }
      });

      return response.data!;
    } catch (error) {
      logger.error('Failed to update product', {
        component: 'product_service',
        action: 'update_product_error',
        metadata: { id }
      }, error as Error);

      throw error;
    }
  }

  /**
   * Delete a product
   */
  async deleteProduct(id: string): Promise<void> {
    try {
      logger.info('Deleting product', {
        component: 'product_service',
        action: 'delete_product',
        metadata: { id }
      });

      if (!id) {
        throw new ValidationError('Product ID is required');
      }

      const endpoint = API_ENDPOINTS.PRODUCT_BY_ID(id);
      const response = await apiClient.delete<void>(endpoint);

      if (!response.success) {
        if (response.error?.statusCode === 404) {
          throw new NotFoundError('Product', id);
        }
        throw new AppError('Failed to delete product', 'DELETE_ERROR', response.error?.statusCode || 500);
      }

      logger.info('Product deleted successfully', {
        component: 'product_service',
        action: 'delete_product_success',
        metadata: { id }
      });
    } catch (error) {
      logger.error('Failed to delete product', {
        component: 'product_service',
        action: 'delete_product_error',
        metadata: { id }
      }, error as Error);

      throw error;
    }
  }

  /**
   * Search products
   */
  async searchProducts(query: string, filters: Omit<ProductFilters, 'search'> = {}): Promise<Product[]> {
    try {
      logger.info('Searching products', {
        component: 'product_service',
        action: 'search_products',
        metadata: { query, filters }
      });

      const searchFilters = { search: query, ...filters };
      const response = await this.getProducts(1, 100, searchFilters);

      logger.info('Products search completed', {
        component: 'product_service',
        action: 'search_products_success',
        metadata: { 
          query, 
          resultsCount: response.items.length 
        }
      });

      return response.items;
    } catch (error) {
      logger.error('Failed to search products', {
        component: 'product_service',
        action: 'search_products_error',
        metadata: { query, filters }
      }, error as Error);

      throw error;
    }
  }

  /**
   * Get product statistics
   */
  async getProductStats(): Promise<ProductStats> {
    try {
      logger.info('Fetching product statistics', {
        component: 'product_service',
        action: 'get_product_stats'
      });

      // Fetch all products to calculate stats
      const response = await this.getProducts(1, 1000); // Get all products for stats
      const products = response.items;

      const stats: ProductStats = {
        total: products.length,
        active: products.filter(p => p.status === 'active').length,
        expiring_soon: products.filter(p => p.status === 'expiring_soon').length,
        expired: products.filter(p => p.status === 'expired').length,
        inactive: products.filter(p => p.status === 'inactive').length,
      };

      logger.info('Product statistics calculated', {
        component: 'product_service',
        action: 'get_product_stats_success',
        metadata: stats
      });

      return stats;
    } catch (error) {
      logger.error('Failed to get product statistics', {
        component: 'product_service',
        action: 'get_product_stats_error'
      }, error as Error);

      throw error;
    }
  }

  /**
   * Check if product exists by batch
   */
  async productExistsByBatch(batch: string): Promise<boolean> {
    try {
      const response = await this.searchProducts('', {});
      return response.some(product => product.batch === batch);
    } catch (error) {
      logger.error('Failed to check product existence by batch', {
        component: 'product_service',
        action: 'check_product_exists',
        metadata: { batch }
      }, error as Error);
      
      return false;
    }
  }

  /**
   * Get products expiring soon (within next 30 days)
   */
  async getExpiringProducts(days: number = 30): Promise<Product[]> {
    try {
      const allProducts = await this.searchProducts('', {});
      const today = new Date();
      const futureDate = new Date(today.getTime() + (days * 24 * 60 * 60 * 1000));

      return allProducts.filter(product => {
        if (!product.expiry_date) return false;
        const expiryDate = new Date(product.expiry_date);
        return expiryDate <= futureDate && expiryDate > today;
      });
    } catch (error) {
      logger.error('Failed to get expiring products', {
        component: 'product_service',
        action: 'get_expiring_products',
        metadata: { days }
      }, error as Error);

      throw error;
    }
  }
}

// Export singleton instance
export const productService = new ProductService();

// Export types
export type { ProductFilters, ProductStats, PaginatedResponse };
