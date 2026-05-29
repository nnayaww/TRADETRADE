import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import type { Product } from '../data/mockProducts';

interface WishlistState {
  productIds: Set<string>;
  products: Product[];
}

type WishlistAction =
  | { type: 'ADD'; product: Product }
  | { type: 'REMOVE'; productId: string }
  | { type: 'SET_PRODUCTS'; products: Product[] };

function wishlistReducer(state: WishlistState, action: WishlistAction): WishlistState {
  switch (action.type) {
    case 'ADD': {
      if (state.productIds.has(action.product.id)) return state;
      return {
        productIds: new Set([...state.productIds, action.product.id]),
        products: [...state.products, action.product],
      };
    }
    case 'REMOVE':
      return {
        productIds: new Set([...state.productIds].filter((id) => id !== action.productId)),
        products: state.products.filter((p) => p.id !== action.productId),
      };
    case 'SET_PRODUCTS':
      return {
        productIds: new Set(action.products.map((p) => p.id)),
        products: action.products,
      };
    default:
      return state;
  }
}

interface WishlistContextValue {
  wishlist: Product[];
  isInWishlist: (productId: string) => boolean;
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: Product) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(wishlistReducer, {
    productIds: new Set(),
    products: [],
  });

  const addToWishlist = useCallback((product: Product) => {
    dispatch({ type: 'ADD', product });
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    dispatch({ type: 'REMOVE', productId });
  }, []);

  const isInWishlist = useCallback(
    (productId: string) => state.productIds.has(productId),
    [state.productIds]
  );

  const toggleWishlist = useCallback((product: Product) => {
    if (state.productIds.has(product.id)) {
      dispatch({ type: 'REMOVE', productId: product.id });
    } else {
      dispatch({ type: 'ADD', product });
    }
  }, [state.productIds]);

  const value: WishlistContextValue = {
    wishlist: state.products,
    isInWishlist,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
