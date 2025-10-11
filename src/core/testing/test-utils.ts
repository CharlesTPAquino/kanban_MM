/**
 * Enterprise Testing Utilities
 * Comprehensive testing helpers and mocks
 */

import { z } from 'zod';
import { Product } from '../validation';
import { ProductStats } from '../services/product.service';

// Test data factories
export class TestDataFactory {
  static createProduct(overrides: Partial<Product> = {}): Product {
    const baseProduct: Product = {
      id: `test-product-${Math.random().toString(36).substr(2, 9)}`,
      name: 'Test Product',
      batch: 'TEST001',
      quantity: 100,
      expiry_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
      manufacture_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days ago
      information: 'Test information',
      notes: 'Test notes',
      status: 'active',
      ...overrides,
    };

    return baseProduct;
  }

  static createProductStats(overrides: Partial<ProductStats> = {}): ProductStats {
    return {
      total: 100,
      active: 80,
      expiring_soon: 15,
      expired: 5,
      inactive: 0,
      ...overrides,
    };
  }

  static createProductList(count: number = 5): Product[] {
    return Array.from({ length: count }, (_, index) => 
      this.createProduct({
        id: `test-product-${index}`,
        name: `Test Product ${index}`,
        batch: `BATCH${index.toString().padStart(3, '0')}`,
        quantity: (index + 1) * 10,
      })
    );
  }

  static createExpiredProduct(): Product {
    return this.createProduct({
      id: 'expired-product',
      name: 'Expired Product',
      expiry_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days ago
      status: 'expired',
    });
  }

  static createExpiringSoonProduct(): Product {
    return this.createProduct({
      id: 'expiring-product',
      name: 'Expiring Product',
      expiry_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days from now
      status: 'expiring_soon',
    });
  }
}

// Mock implementations
export class MockApiClient {
  private mockResponses: Map<string, any> = new Map();
  private mockErrors: Map<string, Error> = new Map();

  mockResponse(endpoint: string, response: any): void {
    this.mockResponses.set(endpoint, response);
  }

  mockError(endpoint: string, error: Error): void {
    this.mockErrors.set(endpoint, error);
  }

  async get<T>(endpoint: string): Promise<{ success: boolean; data?: T; error?: any }> {
    if (this.mockErrors.has(endpoint)) {
      throw this.mockErrors.get(endpoint);
    }

    const response = this.mockResponses.get(endpoint);
    return {
      success: true,
      data: response,
    };
  }

  async post<T>(endpoint: string, data: any): Promise<{ success: boolean; data?: T; error?: any }> {
    if (this.mockErrors.has(endpoint)) {
      throw this.mockErrors.get(endpoint);
    }

    const response = this.mockResponses.get(endpoint) || { id: 'new-id', ...data };
    return {
      success: true,
      data: response,
    };
  }

  async put<T>(endpoint: string, data: any): Promise<{ success: boolean; data?: T; error?: any }> {
    if (this.mockErrors.has(endpoint)) {
      throw this.mockErrors.get(endpoint);
    }

    const response = this.mockResponses.get(endpoint) || data;
    return {
      success: true,
      data: response,
    };
  }

  async delete<T>(endpoint: string): Promise<{ success: boolean; data?: T; error?: any }> {
    if (this.mockErrors.has(endpoint)) {
      throw this.mockErrors.get(endpoint);
    }

    return {
      success: true,
    };
  }

  clear(): void {
    this.mockResponses.clear();
    this.mockErrors.clear();
  }
}

// DOM testing utilities
export class DOMTestUtils {
  static createElement(tag: string, attributes: Record<string, string> = {}, content = ''): HTMLElement {
    const element = document.createElement(tag);
    
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });

    if (content) {
      element.innerHTML = content;
    }

    return element;
  }

  static createMockTable(products: Product[]): HTMLTableElement {
    const table = this.createElement('table', { id: 'productsTable' }) as HTMLTableElement;
    const tbody = this.createElement('tbody', { id: 'productsTableBody' });
    
    products.forEach(product => {
      const row = this.createElement('tr', { 'data-id': product.id });
      row.innerHTML = `
        <td>${product.name}</td>
        <td>${product.batch}</td>
        <td>${product.quantity}</td>
        <td>${product.status}</td>
        <td>
          <button class="edit-btn" data-testid="edit-${product.id}">Edit</button>
          <button class="delete-btn" data-testid="delete-${product.id}">Delete</button>
        </td>
      `;
      tbody.appendChild(row);
    });

    table.appendChild(tbody);
    return table;
  }

  static simulateClick(element: HTMLElement): void {
    const event = new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    element.dispatchEvent(event);
  }

  static simulateInput(element: HTMLInputElement, value: string): void {
    element.value = value;
    const event = new Event('input', { bubbles: true });
    element.dispatchEvent(event);
  }

  static waitForElement(selector: string, timeout = 5000): Promise<HTMLElement> {
    return new Promise((resolve, reject) => {
      const element = document.querySelector(selector) as HTMLElement;
      if (element) {
        resolve(element);
        return;
      }

      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector) as HTMLElement;
        if (element) {
          observer.disconnect();
          resolve(element);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Element ${selector} not found within ${timeout}ms`));
      }, timeout);
    });
  }
}

// Async testing utilities
export class AsyncTestUtils {
  static async waitFor(condition: () => boolean, timeout = 5000): Promise<void> {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();

      const checkCondition = () => {
        if (condition()) {
          resolve();
        } else if (Date.now() - startTime > timeout) {
          reject(new Error(`Condition not met within ${timeout}ms`));
        } else {
          setTimeout(checkCondition, 10);
        }
      };

      checkCondition();
    });
  }

  static async waitForAsync<T>(
    asyncFunction: () => Promise<T>,
    timeout = 5000
  ): Promise<T> {
    return Promise.race([
      asyncFunction(),
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error(`Async function timed out after ${timeout}ms`)), timeout);
      }),
    ]);
  }

  static createDebouncedFunction<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): T & { cancel: () => void } {
    let timeoutId: NodeJS.Timeout;

    const debounced = ((...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      return new Promise<ReturnType<T>>((resolve) => {
        timeoutId = setTimeout(() => {
          resolve(func(...args));
        }, delay);
      });
    }) as T & { cancel: () => void };

    debounced.cancel = () => {
      clearTimeout(timeoutId);
    };

    return debounced;
  }
}

// Test assertions
export class TestAssertions {
  static assertProductValid(product: Product): void {
    if (!product.id) throw new Error('Product ID is required');
    if (!product.name) throw new Error('Product name is required');
    if (!product.batch) throw new Error('Product batch is required');
    if (typeof product.quantity !== 'number' || product.quantity <= 0) {
      throw new Error('Product quantity must be a positive number');
    }
    if (!product.expiry_date) throw new Error('Product expiry date is required');
  }

  static assertElementExists(selector: string): HTMLElement {
    const element = document.querySelector(selector) as HTMLElement;
    if (!element) {
      throw new Error(`Element with selector "${selector}" not found`);
    }
    return element;
  }

  static assertElementText(element: HTMLElement, expectedText: string): void {
    const actualText = element.textContent?.trim();
    if (actualText !== expectedText) {
      throw new Error(`Expected text "${expectedText}" but got "${actualText}"`);
    }
  }

  static assertElementHasClass(element: HTMLElement, className: string): void {
    if (!element.classList.contains(className)) {
      throw new Error(`Element does not have class "${className}"`);
    }
  }

  static assertElementHasAttribute(element: HTMLElement, attribute: string, value?: string): void {
    const actualValue = element.getAttribute(attribute);
    if (!actualValue) {
      throw new Error(`Element does not have attribute "${attribute}"`);
    }
    if (value !== undefined && actualValue !== value) {
      throw new Error(`Expected attribute "${attribute}" to be "${value}" but got "${actualValue}"`);
    }
  }
}

// Performance testing utilities
export class PerformanceTestUtils {
  static measureExecutionTime<T>(fn: () => T): { result: T; duration: number } {
    const startTime = performance.now();
    const result = fn();
    const endTime = performance.now();
    
    return {
      result,
      duration: endTime - startTime,
    };
  }

  static async measureAsyncExecutionTime<T>(fn: () => Promise<T>): Promise<{ result: T; duration: number }> {
    const startTime = performance.now();
    const result = await fn();
    const endTime = performance.now();
    
    return {
      result,
      duration: endTime - startTime,
    };
  }

  static createPerformanceMonitor(name: string) {
    const startTime = performance.now();
    
    return {
      end: () => {
        const duration = performance.now() - startTime;
        console.log(`Performance [${name}]: ${duration.toFixed(2)}ms`);
        return duration;
      },
    };
  }
}

// Export all utilities
export {
  TestDataFactory,
  MockApiClient,
  DOMTestUtils,
  AsyncTestUtils,
  TestAssertions,
  PerformanceTestUtils,
};
