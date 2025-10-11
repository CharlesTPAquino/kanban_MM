/**
 * Enterprise Environment Configuration
 * Centralized environment management with validation
 */

import { z } from 'zod';

// Environment validation schema
const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PUBLIC_API_URL: z.string().url().optional(),
  PUBLIC_APP_VERSION: z.string().optional(),
  PUBLIC_ENABLE_ANALYTICS: z.string().transform(val => val === 'true').optional(),
  PUBLIC_ENABLE_DEBUG: z.string().transform(val => val === 'true').optional(),
  PUBLIC_LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).optional(),
  PUBLIC_FEATURE_FLAGS: z.string().optional(),
});

type Environment = z.infer<typeof environmentSchema>;

class EnvironmentConfig {
  private config: Environment;
  private featureFlags: Map<string, boolean> = new Map();

  constructor() {
    this.config = this.validateEnvironment();
    this.parseFeatureFlags();
  }

  private validateEnvironment(): Environment {
    try {
      return environmentSchema.parse({
        NODE_ENV: import.meta.env.NODE_ENV,
        PUBLIC_API_URL: import.meta.env.PUBLIC_API_URL,
        PUBLIC_APP_VERSION: import.meta.env.PUBLIC_APP_VERSION,
        PUBLIC_ENABLE_ANALYTICS: import.meta.env.PUBLIC_ENABLE_ANALYTICS,
        PUBLIC_ENABLE_DEBUG: import.meta.env.PUBLIC_ENABLE_DEBUG,
        PUBLIC_LOG_LEVEL: import.meta.env.PUBLIC_LOG_LEVEL,
        PUBLIC_FEATURE_FLAGS: import.meta.env.PUBLIC_FEATURE_FLAGS,
      });
    } catch (error) {
      console.error('Environment validation failed:', error);
      throw new Error('Invalid environment configuration');
    }
  }

  private parseFeatureFlags(): void {
    const flagsString = this.config.PUBLIC_FEATURE_FLAGS;
    if (flagsString) {
      try {
        const flags = JSON.parse(flagsString);
        Object.entries(flags).forEach(([key, value]) => {
          this.featureFlags.set(key, Boolean(value));
        });
      } catch (error) {
        console.warn('Failed to parse feature flags:', error);
      }
    }
  }

  // Environment getters
  get isDevelopment(): boolean {
    return this.config.NODE_ENV === 'development';
  }

  get isProduction(): boolean {
    return this.config.NODE_ENV === 'production';
  }

  get isTest(): boolean {
    return this.config.NODE_ENV === 'test';
  }

  get apiUrl(): string {
    return this.config.PUBLIC_API_URL || '/api';
  }

  get appVersion(): string {
    return this.config.PUBLIC_APP_VERSION || '1.0.0';
  }

  get enableAnalytics(): boolean {
    return this.config.PUBLIC_ENABLE_ANALYTICS ?? this.isProduction;
  }

  get enableDebug(): boolean {
    return this.config.PUBLIC_ENABLE_DEBUG ?? this.isDevelopment;
  }

  get logLevel(): string {
    return this.config.PUBLIC_LOG_LEVEL || (this.isDevelopment ? 'debug' : 'info');
  }

  // Feature flags
  isFeatureEnabled(feature: string): boolean {
    return this.featureFlags.get(feature) ?? false;
  }

  setFeatureFlag(feature: string, enabled: boolean): void {
    this.featureFlags.set(feature, enabled);
  }

  // Configuration for different environments
  get databaseConfig() {
    return {
      path: this.isProduction ? './data/kanban.db' : './kanban.db',
      backup: this.isProduction,
      encryption: this.isProduction,
    };
  }

  get securityConfig() {
    return {
      enableCORS: this.isDevelopment,
      enableCSRF: this.isProduction,
      sessionTimeout: this.isProduction ? 30 * 60 * 1000 : 24 * 60 * 60 * 1000, // 30min vs 24h
      rateLimit: this.isProduction ? 100 : 1000, // requests per minute
    };
  }

  get performanceConfig() {
    return {
      enableCompression: this.isProduction,
      enableCaching: this.isProduction,
      cacheTimeout: this.isProduction ? 3600 : 60, // 1h vs 1min
      enableMinification: this.isProduction,
    };
  }

  get monitoringConfig() {
    return {
      enableMetrics: this.isProduction,
      enableHealthChecks: true,
      enableErrorTracking: this.isProduction,
      enablePerformanceMonitoring: this.isProduction,
    };
  }

  // Utility methods
  getConfigSummary(): Record<string, any> {
    return {
      environment: this.config.NODE_ENV,
      version: this.appVersion,
      apiUrl: this.apiUrl,
      features: Object.fromEntries(this.featureFlags),
      debug: this.enableDebug,
      analytics: this.enableAnalytics,
    };
  }

  validateConfig(): boolean {
    try {
      // Add any additional validation logic here
      if (this.isProduction && !this.apiUrl.startsWith('https://')) {
        console.warn('Production environment should use HTTPS for API');
      }
      
      return true;
    } catch (error) {
      console.error('Configuration validation failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const environment = new EnvironmentConfig();

// Export types
export type { Environment };
