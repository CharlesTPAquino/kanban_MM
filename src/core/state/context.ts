/**
 * Global State Management
 * Context-based state management with TypeScript support
 */

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { logger } from '../logger';
import { productService, Product, ProductStats, ProductFilters } from '../services/product.service';
import { AppError } from '../errors';

// State interfaces
export interface AppState {
  // Product state
  products: Product[];
  filteredProducts: Product[];
  currentProduct: Product | null;
  productStats: ProductStats | null;
  
  // UI state
  loading: boolean;
  error: string | null;
  searchTerm: string;
  filters: ProductFilters;
  currentPage: number;
  totalPages: number;
  
  // Modal state
  isProductFormOpen: boolean;
  isProductDetailsOpen: boolean;
  editingProduct: Product | null;
}

// Action types
export type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | { type: 'SET_FILTERED_PRODUCTS'; payload: Product[] }
  | { type: 'SET_CURRENT_PRODUCT'; payload: Product | null }
  | { type: 'SET_PRODUCT_STATS'; payload: ProductStats }
  | { type: 'SET_SEARCH_TERM'; payload: string }
  | { type: 'SET_FILTERS'; payload: ProductFilters }
  | { type: 'SET_CURRENT_PAGE'; payload: number }
  | { type: 'SET_TOTAL_PAGES'; payload: number }
  | { type: 'SET_PRODUCT_FORM_OPEN'; payload: boolean }
  | { type: 'SET_PRODUCT_DETAILS_OPEN'; payload: boolean }
  | { type: 'SET_EDITING_PRODUCT'; payload: Product | null }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'RESET_STATE' };

// Initial state
const initialState: AppState = {
  products: [],
  filteredProducts: [],
  currentProduct: null,
  productStats: null,
  loading: false,
  error: null,
  searchTerm: '',
  filters: {},
  currentPage: 1,
  totalPages: 1,
  isProductFormOpen: false,
  isProductDetailsOpen: false,
  editingProduct: null,
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'SET_PRODUCTS':
      return { ...state, products: action.payload };
    
    case 'SET_FILTERED_PRODUCTS':
      return { ...state, filteredProducts: action.payload };
    
    case 'SET_CURRENT_PRODUCT':
      return { ...state, currentProduct: action.payload };
    
    case 'SET_PRODUCT_STATS':
      return { ...state, productStats: action.payload };
    
    case 'SET_SEARCH_TERM':
      return { ...state, searchTerm: action.payload };
    
    case 'SET_FILTERS':
      return { ...state, filters: action.payload };
    
    case 'SET_CURRENT_PAGE':
      return { ...state, currentPage: action.payload };
    
    case 'SET_TOTAL_PAGES':
      return { ...state, totalPages: action.payload };
    
    case 'SET_PRODUCT_FORM_OPEN':
      return { ...state, isProductFormOpen: action.payload };
    
    case 'SET_PRODUCT_DETAILS_OPEN':
      return { ...state, isProductDetailsOpen: action.payload };
    
    case 'SET_EDITING_PRODUCT':
      return { ...state, editingProduct: action.payload };
    
    case 'ADD_PRODUCT':
      return {
        ...state,
        products: [...state.products, action.payload],
        filteredProducts: [...state.filteredProducts, action.payload],
      };
    
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map(p => 
          p.id === action.payload.id ? action.payload : p
        ),
        filteredProducts: state.filteredProducts.map(p => 
          p.id === action.payload.id ? action.payload : p
        ),
      };
    
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.payload),
        filteredProducts: state.filteredProducts.filter(p => p.id !== action.payload),
      };
    
    case 'RESET_STATE':
      return initialState;
    
    default:
      return state;
  }
}

// Context
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  actions: AppActions;
} | null>(null);

// Actions interface
export interface AppActions {
  // Product actions
  loadProducts: (page?: number, filters?: ProductFilters) => Promise<void>;
  loadProductById: (id: string) => Promise<void>;
  createProduct: (productData: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, updateData: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  searchProducts: (query: string) => Promise<void>;
  loadProductStats: () => Promise<void>;
  
  // UI actions
  setSearchTerm: (term: string) => void;
  setFilters: (filters: ProductFilters) => void;
  setCurrentPage: (page: number) => void;
  openProductForm: (product?: Product) => void;
  closeProductForm: () => void;
  openProductDetails: (product: Product) => void;
  closeProductDetails: () => void;
  clearError: () => void;
  resetState: () => void;
}

// Provider component
interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Product actions
  const loadProducts = async (page: number = 1, filters: ProductFilters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      logger.info('Loading products', {
        component: 'app_state',
        action: 'load_products',
        metadata: { page, filters }
      });

      const response = await productService.getProducts(page, 10, filters);
      
      dispatch({ type: 'SET_PRODUCTS', payload: response.items });
      dispatch({ type: 'SET_FILTERED_PRODUCTS', payload: response.items });
      dispatch({ type: 'SET_CURRENT_PAGE', payload: response.pagination.page });
      dispatch({ type: 'SET_TOTAL_PAGES', payload: response.pagination.totalPages });
      
      logger.info('Products loaded successfully', {
        component: 'app_state',
        action: 'load_products_success',
        metadata: { count: response.items.length }
      });
    } catch (error) {
      const errorMessage = error instanceof AppError ? error.message : 'Failed to load products';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      
      logger.error('Failed to load products', {
        component: 'app_state',
        action: 'load_products_error'
      }, error as Error);
    }
  };

  const loadProductById = async (id: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const product = await productService.getProductById(id);
      dispatch({ type: 'SET_CURRENT_PRODUCT', payload: product });
    } catch (error) {
      const errorMessage = error instanceof AppError ? error.message : 'Failed to load product';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    }
  };

  const createProduct = async (productData: Omit<Product, 'id'>) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const newProduct = await productService.createProduct(productData);
      dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
      dispatch({ type: 'SET_PRODUCT_FORM_OPEN', payload: false });
      
      // Reload stats
      await loadProductStats();
    } catch (error) {
      const errorMessage = error instanceof AppError ? error.message : 'Failed to create product';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const updateProduct = async (id: string, updateData: Partial<Product>) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const updatedProduct = await productService.updateProduct(id, updateData);
      dispatch({ type: 'UPDATE_PRODUCT', payload: updatedProduct });
      dispatch({ type: 'SET_PRODUCT_FORM_OPEN', payload: false });
      dispatch({ type: 'SET_EDITING_PRODUCT', payload: null });
      
      // Reload stats
      await loadProductStats();
    } catch (error) {
      const errorMessage = error instanceof AppError ? error.message : 'Failed to update product';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      await productService.deleteProduct(id);
      dispatch({ type: 'DELETE_PRODUCT', payload: id });
      
      // Reload stats
      await loadProductStats();
    } catch (error) {
      const errorMessage = error instanceof AppError ? error.message : 'Failed to delete product';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const searchProducts = async (query: string) => {
    try {
      dispatch({ type: 'SET_SEARCH_TERM', payload: query });
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const products = await productService.searchProducts(query, state.filters);
      dispatch({ type: 'SET_FILTERED_PRODUCTS', payload: products });
    } catch (error) {
      const errorMessage = error instanceof AppError ? error.message : 'Failed to search products';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    }
  };

  const loadProductStats = async () => {
    try {
      const stats = await productService.getProductStats();
      dispatch({ type: 'SET_PRODUCT_STATS', payload: stats });
    } catch (error) {
      logger.error('Failed to load product stats', {
        component: 'app_state',
        action: 'load_product_stats_error'
      }, error as Error);
    }
  };

  // UI actions
  const setSearchTerm = (term: string) => {
    dispatch({ type: 'SET_SEARCH_TERM', payload: term });
  };

  const setFilters = (filters: ProductFilters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  };

  const setCurrentPage = (page: number) => {
    dispatch({ type: 'SET_CURRENT_PAGE', payload: page });
  };

  const openProductForm = (product?: Product) => {
    if (product) {
      dispatch({ type: 'SET_EDITING_PRODUCT', payload: product });
    }
    dispatch({ type: 'SET_PRODUCT_FORM_OPEN', payload: true });
  };

  const closeProductForm = () => {
    dispatch({ type: 'SET_PRODUCT_FORM_OPEN', payload: false });
    dispatch({ type: 'SET_EDITING_PRODUCT', payload: null });
  };

  const openProductDetails = (product: Product) => {
    dispatch({ type: 'SET_CURRENT_PRODUCT', payload: product });
    dispatch({ type: 'SET_PRODUCT_DETAILS_OPEN', payload: true });
  };

  const closeProductDetails = () => {
    dispatch({ type: 'SET_PRODUCT_DETAILS_OPEN', payload: false });
    dispatch({ type: 'SET_CURRENT_PRODUCT', payload: null });
  };

  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const resetState = () => {
    dispatch({ type: 'RESET_STATE' });
  };

  const actions: AppActions = {
    loadProducts,
    loadProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
    loadProductStats,
    setSearchTerm,
    setFilters,
    setCurrentPage,
    openProductForm,
    closeProductForm,
    openProductDetails,
    closeProductDetails,
    clearError,
    resetState,
  };

  // Load initial data
  useEffect(() => {
    loadProducts();
    loadProductStats();
  }, []);

  // Filter products when search term or filters change
  useEffect(() => {
    if (state.searchTerm || Object.keys(state.filters).length > 0) {
      searchProducts(state.searchTerm);
    } else {
      dispatch({ type: 'SET_FILTERED_PRODUCTS', payload: state.products });
    }
  }, [state.searchTerm, state.filters]);

  const value = {
    state,
    dispatch,
    actions,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

// Hook to use the context
export function useAppState() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
}

// Export types
export type { AppState, AppAction, AppActions };
