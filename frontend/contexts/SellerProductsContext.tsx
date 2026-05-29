import React, { createContext, useContext, useReducer, useCallback, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product } from '@/data/mockProducts';
import { MOCK_PRODUCTS } from '@/data/mockProducts';

const ALL_PRODUCTS_KEY = '@tradepay_all_products';

interface ProductsState {
  products: Product[];
}

type ProductsAction =
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | { type: 'ADD'; payload: Product }
  | { type: 'UPDATE'; id: string; payload: Partial<Product> }
  | { type: 'DELETE'; id: string };

function productsReducer(state: ProductsState, action: ProductsAction): ProductsState {
  switch (action.type) {
    case 'SET_PRODUCTS':
      return { products: action.payload };
    case 'ADD':
      return { products: [action.payload, ...state.products] };
    case 'UPDATE':
      return {
        products: state.products.map((p) =>
          p.id === action.id ? { ...p, ...action.payload } : p
        ),
      };
    case 'DELETE':
      return { products: state.products.filter((p) => p.id !== action.id) };
    default:
      return state;
  }
}

interface SellerProductsContextValue {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProductById: (id: string) => Product | undefined;
}

const SellerProductsContext = createContext<SellerProductsContextValue | null>(null);

export function SellerProductsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(productsReducer, { products: MOCK_PRODUCTS });

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(ALL_PRODUCTS_KEY);
        if (raw) {
          const list = JSON.parse(raw) as Product[];
          if (list.length > 0) dispatch({ type: 'SET_PRODUCTS', payload: list });
        }
      } catch (_) {}
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(ALL_PRODUCTS_KEY, JSON.stringify(state.products)).catch(() => {});
  }, [state.products]);

  const addProduct = useCallback((data: Omit<Product, 'id'>): Product => {
    const product: Product = {
      ...data,
      id: `prod_${Date.now()}`,
    };
    dispatch({ type: 'ADD', payload: product });
    return product;
  }, []);

  const updateProduct = useCallback((id: string, data: Partial<Product>) => {
    dispatch({ type: 'UPDATE', id, payload: data });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    dispatch({ type: 'DELETE', id });
  }, []);

  const getProductById = useCallback(
    (id: string) => state.products.find((p) => p.id === id),
    [state.products]
  );

  const value: SellerProductsContextValue = {
    products: state.products,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
  };

  return (
    <SellerProductsContext.Provider value={value}>
      {children}
    </SellerProductsContext.Provider>
  );
}

export function useSellerProducts() {
  const ctx = useContext(SellerProductsContext);
  if (!ctx) throw new Error('useSellerProducts must be used within SellerProductsProvider');
  return ctx;
}
