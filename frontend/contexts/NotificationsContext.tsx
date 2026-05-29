import React, { createContext, ReactNode, useCallback, useContext, useReducer, useRef } from 'react';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'order' | 'promo' | 'system';
  read: boolean;
  createdAt: string;
}

interface NotificationsState {
  items: AppNotification[];
}

type NotificationsAction =
  | { type: 'ADD'; payload: Omit<AppNotification, 'id' | 'read' | 'createdAt'>; id: string }
  | { type: 'MARK_READ'; id: string }
  | { type: 'MARK_ALL_READ' };

const SEED_NOTIFICATIONS = [
  { title: 'Order Shipped', body: 'Your order #A1B2C3D4 is on its way!', type: 'order' as const },
  { title: 'Flash Sale Live', body: 'Up to 60% off on electronics — today only!', type: 'promo' as const },
  { title: 'Price Drop Alert', body: 'Wireless Earbuds dropped to GH₵89', type: 'promo' as const },
  { title: 'Order Delivered', body: 'Order #E5F6G7H8 has been delivered.', type: 'order' as const },
  { title: 'App Update', body: 'New features available. Update now.', type: 'system' as const },
];

function notificationsReducer(state: NotificationsState, action: NotificationsAction): NotificationsState {
  switch (action.type) {
    case 'ADD':
      return {
        items: [
          {
            ...action.payload,
            id: action.id,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...state.items,
        ],
      };
    case 'MARK_READ':
      return {
        items: state.items.map((n) => (n.id === action.id ? { ...n, read: true } : n)),
      };
    case 'MARK_ALL_READ':
      return { items: state.items.map((n) => ({ ...n, read: true })) };
    default:
      return state;
  }
}

interface NotificationsContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const counter = useRef(100);
  const [state, dispatch] = useReducer(notificationsReducer, {
    items: SEED_NOTIFICATIONS.map((n, i) => ({
      ...n,
      id: `seed_${i}`,
      read: false,
      createdAt: new Date(Date.now() - (SEED_NOTIFICATIONS.length - i) * 60000 * 30).toISOString(),
    })),
  });

  const addNotification = useCallback((n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => {
    dispatch({ type: 'ADD', payload: n, id: `notif_${++counter.current}` });
  }, []);

  const markRead = useCallback((id: string) => {
    dispatch({ type: 'MARK_READ', id });
  }, []);

  const markAllRead = useCallback(() => {
    dispatch({ type: 'MARK_ALL_READ' });
  }, []);

  const unreadCount = state.items.filter((n) => !n.read).length;

  const value: NotificationsContextValue = {
    notifications: state.items,
    unreadCount,
    addNotification,
    markRead,
    markAllRead,
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider');
  return ctx;
}
