/**
 * Enterprise API Client
 * Centralized HTTP client with retry, timeout, and error handling
 */

import { APP_CONFIG, API_ENDPOINTS } from '../constants';
import { logger } from '../logger';
import { 
  AppError, 
  NetworkError, 
  TimeoutError, 
  ValidationError,
  ErrorHandler 
} from '../errors';
import { Validator, ApiResponse } from '../validation';

export interface RequestConfig {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
  defaultHeaders: Record<string, string>;
}

class ApiClient {
  private config: ApiClientConfig;
  private requestQueue: Map<string, Promise<any>> = new Map();

  constructor(config: Partial<ApiClientConfig> = {}) {
    this.config = {
      baseURL: config.baseURL || APP_CONFIG.API.BASE_URL,
      timeout: config.timeout || APP_CONFIG.API.TIMEOUT,
      retryAttempts: config.retryAttempts || APP_CONFIG.API.RETRY_ATTEMPTS,
      retryDelay: config.retryDelay || 1000,
      defaultHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...config.defaultHeaders,
      },
    };
  }

  private async request<T>(
    method: string,
    endpoint: string,
    data?: any,
    config: RequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const startTime = Date.now();
    const requestId = this.generateRequestId();
    
    const requestConfig = {
      timeout: this.config.timeout,
      retries: this.config.retryAttempts,
      retryDelay: this.config.retryDelay,
      ...config,
    };

    const url = `${this.config.baseURL}${endpoint}`;
    const requestKey = `${method}:${url}`;

    // Prevent duplicate requests
    if (this.requestQueue.has(requestKey)) {
      return this.requestQueue.get(requestKey)!;
    }

    const requestPromise = this.executeRequest<T>(
      method,
      url,
      data,
      requestConfig,
      requestId,
      startTime
    );

    this.requestQueue.set(requestKey, requestPromise);
    
    try {
      const result = await requestPromise;
      return result;
    } finally {
      this.requestQueue.delete(requestKey);
    }
  }

  private async executeRequest<T>(
    method: string,
    url: string,
    data: any,
    config: RequestConfig,
    requestId: string,
    startTime: number
  ): Promise<ApiResponse<T>> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= (config.retries || 0); attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), config.timeout);

        const response = await fetch(url, {
          method,
          headers: {
            ...this.config.defaultHeaders,
            ...config.headers,
            'X-Request-ID': requestId,
          },
          body: data ? JSON.stringify(data) : undefined,
          signal: config.signal || controller.signal,
        });

        clearTimeout(timeoutId);
        
        const duration = Date.now() - startTime;
        logger.apiCall(method, url, response.status, duration);

        if (!response.ok) {
          const errorData = await this.parseErrorResponse(response);
          throw new AppError(
            errorData.message || `HTTP ${response.status}`,
            errorData.code || 'HTTP_ERROR',
            response.status,
            { requestId, attempt }
          );
        }

        const responseData = await response.json();
        return this.validateApiResponse<T>(responseData, requestId);

      } catch (error) {
        lastError = error as Error;
        
        if (attempt < (config.retries || 0)) {
          const delay = config.retryDelay! * Math.pow(2, attempt);
          logger.warn(`Request failed, retrying in ${delay}ms`, {
            component: 'api',
            action: 'retry',
            metadata: { requestId, attempt, delay, error: lastError.message }
          });
          
          await this.delay(delay);
          continue;
        }

        break;
      }
    }

    // Handle final error
    if (lastError instanceof AppError) {
      throw lastError;
    }

    if (lastError instanceof Error) {
      if (lastError.name === 'AbortError') {
        throw new TimeoutError(`Request to ${url} timed out`, { requestId });
      }
      
      throw new NetworkError(`Network error: ${lastError.message}`, { requestId });
    }

    throw new AppError('Unknown error occurred', 'UNKNOWN_ERROR', 500, { requestId });
  }

  private async parseErrorResponse(response: Response): Promise<{ code?: string; message?: string }> {
    try {
      const errorData = await response.json();
      return errorData.error || errorData;
    } catch {
      return {
        code: 'HTTP_ERROR',
        message: response.statusText || `HTTP ${response.status}`,
      };
    }
  }

  private validateApiResponse<T>(data: any, requestId: string): ApiResponse<T> {
    try {
      // Basic validation of API response structure
      if (typeof data !== 'object' || data === null) {
        throw new ValidationError('Invalid API response format', { requestId });
      }

      if (data.success === false && !data.error) {
        throw new ValidationError('Error response missing error details', { requestId });
      }

      return data as ApiResponse<T>;
    } catch (error) {
      logger.error('API response validation failed', {
        component: 'api',
        action: 'validate_response',
        metadata: { requestId, data }
      }, error as Error);
      
      throw error;
    }
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // HTTP Methods
  async get<T>(endpoint: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('GET', endpoint, undefined, config);
  }

  async post<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('POST', endpoint, data, config);
  }

  async put<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', endpoint, data, config);
  }

  async patch<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', endpoint, data, config);
  }

  async delete<T>(endpoint: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', endpoint, undefined, config);
  }

  // Utility methods
  setAuthToken(token: string): void {
    this.config.defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  removeAuthToken(): void {
    delete this.config.defaultHeaders['Authorization'];
  }

  updateConfig(newConfig: Partial<ApiClientConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getConfig(): Readonly<ApiClientConfig> {
    return { ...this.config };
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for testing
export { ApiClient };

// Export types
export type { RequestConfig, ApiClientConfig };
