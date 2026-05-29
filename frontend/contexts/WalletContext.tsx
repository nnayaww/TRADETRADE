import React, { createContext, useContext, useReducer, useCallback, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Transaction, Order, OrderStatus } from '@/data/types';

const WALLET_STORAGE_KEY = '@tradepay_wallet';
const ORDERS_STORAGE_KEY = '@tradepay_orders';
const TX_STORAGE_KEY = '@tradepay_transactions';

interface WalletState {
  balance: number;
  transactions: Transaction[];
  orders: Order[];
}

type WalletAction =
  | { type: 'SET_BALANCE'; payload: number }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'UPDATE_ORDER_STATUS'; orderId: string; status: OrderStatus }
  | { type: 'HYDRATE'; payload: { balance: number; transactions: Transaction[]; orders: Order[] } };

function walletReducer(state: WalletState, action: WalletAction): WalletState {
  switch (action.type) {
    case 'SET_BALANCE':
      return { ...state, balance: action.payload };
    case 'ADD_TRANSACTION': {
      const t = action.payload;
      let newBalance = state.balance;
      if (t.type === 'payment') newBalance -= t.amount;
      else if (t.type === 'topup' || t.type === 'refund') newBalance += t.amount;
      return {
        ...state,
        balance: newBalance,
        transactions: [t, ...state.transactions],
      };
    }
    case 'ADD_ORDER':
      return { ...state, orders: [action.payload, ...state.orders] };
    case 'UPDATE_ORDER_STATUS':
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.orderId ? { ...o, status: action.status, updatedAt: new Date().toISOString() } : o
        ),
      };
    case 'HYDRATE':
      return action.payload;
    default:
      return state;
  }
}

interface WalletContextValue {
  balance: number;
  transactions: Transaction[];
  orders: Order[];
  topUp: (amount: number) => Promise<void>;
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void;
  placeOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  getOrderById: (id: string) => Order | undefined;
}

const WalletContext = createContext<WalletContextValue | null>(null);

const defaultState: WalletState = {
  balance: 500,
  transactions: [
    { id: 'tx0', type: 'topup', amount: 500, description: 'Welcome bonus', createdAt: new Date().toISOString() },
  ],
  orders: [],
};

export function WalletProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(walletReducer, defaultState);

  useEffect(() => {
    (async () => {
      try {
        const [walletRaw, ordersRaw, txRaw] = await Promise.all([
          AsyncStorage.getItem(WALLET_STORAGE_KEY),
          AsyncStorage.getItem(ORDERS_STORAGE_KEY),
          AsyncStorage.getItem(TX_STORAGE_KEY),
        ]);
        const balance = walletRaw != null ? Number(JSON.parse(walletRaw)) : defaultState.balance;
        const orders: Order[] = ordersRaw ? JSON.parse(ordersRaw) : defaultState.orders;
        const transactions: Transaction[] = txRaw ? JSON.parse(txRaw) : defaultState.transactions;
        dispatch({ type: 'HYDRATE', payload: { balance, transactions, orders } });
      } catch (_) {
        // keep default state
      }
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(state.balance)).catch(() => {});
  }, [state.balance]);
  useEffect(() => {
    AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(state.orders)).catch(() => {});
  }, [state.orders]);
  useEffect(() => {
    AsyncStorage.setItem(TX_STORAGE_KEY, JSON.stringify(state.transactions)).catch(() => {});
  }, [state.transactions]);

  const topUp = useCallback(async (amount: number) => {
    const tx: Transaction = {
      id: `tx_${Date.now()}`,
      type: 'topup',
      amount,
      description: 'Top up',
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_TRANSACTION', payload: tx });
  }, []);

  const addTransaction = useCallback((tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const full: Transaction = {
      ...tx,
      id: `tx_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_TRANSACTION', payload: full });
  }, []);

  const placeOrder = useCallback(
    (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Order => {
      const now = new Date().toISOString();
      const full: Order = {
        ...order,
        id: `ord_${Date.now()}`,
        status: 'placed',
        createdAt: now,
        updatedAt: now,
        trackingId: `TRK${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      };
      dispatch({ type: 'ADD_ORDER', payload: full });
      addTransaction({
        type: 'payment',
        amount: order.total,
        description: `Order #${full.id.slice(-6)}`,
        orderId: full.id,
      });
      return full;
    },
    [addTransaction]
  );

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    dispatch({ type: 'UPDATE_ORDER_STATUS', orderId, status });
  }, []);

  const getOrderById = useCallback(
    (id: string) => state.orders.find((o) => o.id === id),
    [state.orders]
  );

  const value: WalletContextValue = {
    ...state,
    topUp,
    addTransaction,
    placeOrder,
    updateOrderStatus,
    getOrderById,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
}
