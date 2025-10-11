/**
 * Application Constants
 * Centralized configuration for enterprise scalability
 */

export const APP_CONFIG = {
  NAME: 'Kanban Insumos',
  VERSION: '2.0.0',
  DESCRIPTION: 'Sistema Enterprise de Controle de Insumos',
  AUTHOR: 'Development Team',
  
  // API Configuration
  API: {
    BASE_URL: '/api',
    TIMEOUT: 10000,
    RETRY_ATTEMPTS: 3,
  },
  
  // Database Configuration
  DATABASE: {
    PATH: './kanban.db',
    BACKUP_INTERVAL: 24 * 60 * 60 * 1000, // 24 hours
  },
  
  // UI Configuration
  UI: {
    ITEMS_PER_PAGE: 10,
    MAX_SEARCH_RESULTS: 100,
    DEBOUNCE_DELAY: 300,
  },
  
  // Feature Flags
  FEATURES: {
    PWA_ENABLED: true,
    OFFLINE_MODE: true,
    REAL_TIME_UPDATES: true,
    ADVANCED_ANALYTICS: true,
  }
} as const;

export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/',
  HOURLY_CONTROL: '/hourly-control',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
} as const;

export const API_ENDPOINTS = {
  PRODUCTS: '/api/products',
  PRODUCT_BY_ID: (id: string) => `/api/products/${id}`,
  ANALYTICS: '/api/analytics',
  HEALTH: '/api/health',
} as const;

export const PRODUCT_STATUS = {
  ACTIVE: 'active',
  EXPIRING_SOON: 'expiring_soon',
  EXPIRED: 'expired',
  INACTIVE: 'inactive',
} as const;

export const PRODUCT_STATUS_LABELS = {
  [PRODUCT_STATUS.ACTIVE]: 'Ativo',
  [PRODUCT_STATUS.EXPIRING_SOON]: 'Próximo ao Vencimento',
  [PRODUCT_STATUS.EXPIRED]: 'Vencido',
  [PRODUCT_STATUS.INACTIVE]: 'Inativo',
} as const;

export const PRODUCT_STATUS_COLORS = {
  [PRODUCT_STATUS.ACTIVE]: '#10b981',
  [PRODUCT_STATUS.EXPIRING_SOON]: '#f59e0b',
  [PRODUCT_STATUS.EXPIRED]: '#ef4444',
  [PRODUCT_STATUS.INACTIVE]: '#6b7280',
} as const;

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
} as const;

export const LOG_LEVELS = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug',
} as const;
