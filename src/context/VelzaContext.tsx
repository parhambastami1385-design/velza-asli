import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_PROFILE, DEFAULT_STORE, STORAGE_KEYS } from '../data/defaults';
import {
  CartItem,
  CategoryKey,
  OrderRecord,
  RoutePage,
  SmsLogEntry,
  StoreState,
  UserProfile,
} from '../types/velza';
import { safeRead, safeWrite } from '../utils/format';

interface ToastState {
  message: string;
  visible: boolean;
}

interface VelzaContextValue {
  route: RoutePage;
  trackingQuery: string;
  selectedCategory: CategoryKey | null;
  setSelectedCategory: (cat: CategoryKey | null) => void;
  navigate: (page: RoutePage, opts?: { trackingId?: string; hash?: string; category?: CategoryKey }) => void;

  store: StoreState;
  updateStore: (updater: StoreState | ((prev: StoreState) => StoreState), toastMsg?: string) => void;
  resetStoreDefaults: () => void;

  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartQty: (index: number, delta: number) => void;
  removeCartItem: (index: number) => void;
  clearCart: () => void;

  orders: OrderRecord[];
  addOrder: (order: OrderRecord) => void;
  updateOrder: (index: number, updater: (prev: OrderRecord) => OrderRecord) => OrderRecord | null;
  deleteOrder: (index: number) => void;

  profile: UserProfile;
  saveProfile: (next: UserProfile, toastMsg?: string) => void;

  smsLogs: SmsLogEntry[];
  appendSmsLog: (entry: SmsLogEntry) => void;
  sendOrderSms: (receptor: string, isAdmin: boolean, eventLabel: string, messageText: string) => boolean;
  notifyCustomerOrderStatus: (ord: OrderRecord) => boolean;

  adminPassword: string;
  setAdminPassword: (next: string) => void;

  toast: ToastState;
  showToast: (msg: string) => void;
}

const VelzaContext = createContext<VelzaContextValue | null>(null);

function normalizeStore(raw: Partial<StoreState> | null): StoreState {
  if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STORE));
  return {
    ...DEFAULT_STORE,
    ...raw,
    siteContent: {
      ...DEFAULT_STORE.siteContent,
      ...(raw.siteContent || {}),
      supportTelegram:
        raw.siteContent?.supportTelegram === '@velza_support'
          ? '@velza_order'
          : raw.siteContent?.supportTelegram || DEFAULT_STORE.siteContent.supportTelegram,
    },
    stars: { ...DEFAULT_STORE.stars, ...(raw.stars || {}) },
    config: { ...DEFAULT_STORE.config, ...(raw.config || {}) },
    premium: Array.isArray(raw.premium) && raw.premium.length > 0 ? raw.premium : DEFAULT_STORE.premium,
    gifts: Array.isArray(raw.gifts) && raw.gifts.length > 0 ? raw.gifts : DEFAULT_STORE.gifts,
    coupons: Array.isArray(raw.coupons) ? raw.coupons : DEFAULT_STORE.coupons,
    payment: { ...DEFAULT_STORE.payment, ...(raw.payment || {}) },
    smsNotify: { ...DEFAULT_STORE.smsNotify, ...(raw.smsNotify || {}) },
    smsAuth: { ...DEFAULT_STORE.smsAuth, ...(raw.smsAuth || {}) },
  };
}

function parseHashRoute(): { route: RoutePage; trackingQuery: string } {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash.startsWith('/checkout') || hash === 'checkout') {
    return { route: 'checkout', trackingQuery: '' };
  }
  if (hash.startsWith('/tracking') || hash === 'tracking') {
    const queryIdx = hash.indexOf('?id=');
    const id = queryIdx !== -1 ? decodeURIComponent(hash.slice(queryIdx + 4)) : '';
    return { route: 'tracking', trackingQuery: id };
  }
  if (hash.startsWith('/profile') || hash === 'profile') {
    return { route: 'profile', trackingQuery: '' };
  }
  if (hash.startsWith('/admin') || hash === 'admin') {
    return { route: 'admin', trackingQuery: '' };
  }
  return { route: 'storefront', trackingQuery: '' };
}

export function VelzaProvider({ children }: { children: React.ReactNode }) {
  const initialHash = parseHashRoute();
  const [route, setRoute] = useState<RoutePage>(initialHash.route);
  const [trackingQuery, setTrackingQuery] = useState<string>(initialHash.trackingQuery);
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | null>(null);

  const [store, setStore] = useState<StoreState>(() => {
    const stored = safeRead<Partial<StoreState> | null>(STORAGE_KEYS.STORE, null);
    const normalized = normalizeStore(stored);
    safeWrite(STORAGE_KEYS.STORE, normalized);
    return normalized;
  });

  const [cart, setCart] = useState<CartItem[]>(() => safeRead<CartItem[]>(STORAGE_KEYS.CART, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => safeRead<OrderRecord[]>(STORAGE_KEYS.ORDERS, []));
  const [profile, setProfile] = useState<UserProfile>(() =>
    safeRead<UserProfile>(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE)
  );
  const [smsLogs, setSmsLogs] = useState<SmsLogEntry[]>(() =>
    safeRead<SmsLogEntry[]>(STORAGE_KEYS.SMS_LOG, [])
  );
  const [adminPassword, setAdminPasswordState] = useState<string>(() =>
    safeRead<string>(STORAGE_KEYS.ADMIN_PASS, 'velza1405')
  );

  const [toast, setToast] = useState<ToastState>({ message: '', visible: false });

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
    window.clearTimeout((window as unknown as { __velzaToastTimer?: number }).__velzaToastTimer);
    (window as unknown as { __velzaToastTimer?: number }).__velzaToastTimer = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2600);
  }, []);

  const navigate = useCallback(
    (page: RoutePage, opts?: { trackingId?: string; hash?: string; category?: CategoryKey }) => {
      if (opts?.category) {
        setSelectedCategory(opts.category);
      }
      if (page === 'tracking') {
        setTrackingQuery(opts?.trackingId || '');
        window.history.replaceState(
          null,
          '',
          opts?.trackingId ? `#/tracking?id=${encodeURIComponent(opts.trackingId)}` : '#/tracking'
        );
      } else if (page === 'storefront') {
        window.history.replaceState(null, '', opts?.hash ? `#${opts.hash}` : '#/');
      } else {
        window.history.replaceState(null, '', `#/${page}`);
      }
      setRoute(page);

      if (page === 'storefront' && opts?.hash) {
        window.setTimeout(() => {
          const el = document.getElementById(opts.hash!);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else if (!opts?.category) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      if (
        window.location.hash.startsWith('#/') ||
        window.location.hash === '#/checkout' ||
        window.location.hash === '#/profile' ||
        window.location.hash === '#/admin' ||
        window.location.hash.startsWith('#/tracking')
      ) {
        setRoute(parsed.route);
        setTrackingQuery(parsed.trackingQuery);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.STORE) {
        setStore(normalizeStore(safeRead<Partial<StoreState> | null>(STORAGE_KEYS.STORE, null)));
      } else if (e.key === STORAGE_KEYS.CART) {
        setCart(safeRead<CartItem[]>(STORAGE_KEYS.CART, []));
      } else if (e.key === STORAGE_KEYS.ORDERS) {
        setOrders(safeRead<OrderRecord[]>(STORAGE_KEYS.ORDERS, []));
      } else if (e.key === STORAGE_KEYS.PROFILE) {
        setProfile(safeRead<UserProfile>(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE));
      } else if (e.key === STORAGE_KEYS.SMS_LOG) {
        setSmsLogs(safeRead<SmsLogEntry[]>(STORAGE_KEYS.SMS_LOG, []));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const updateStore = useCallback(
    (updater: StoreState | ((prev: StoreState) => StoreState), toastMsg?: string) => {
      setStore((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        safeWrite(STORAGE_KEYS.STORE, next);
        return next;
      });
      if (toastMsg) showToast(toastMsg);
    },
    [showToast]
  );

  const resetStoreDefaults = useCallback(() => {
    const fresh = JSON.parse(JSON.stringify(DEFAULT_STORE)) as StoreState;
    setStore(fresh);
    safeWrite(STORAGE_KEYS.STORE, fresh);
    showToast('اطلاعات فروشگاه به مقادیر اولیه بازگردانی شد');
  }, [showToast]);

  const addToCart = useCallback(
    (item: CartItem) => {
      if (!store.storeEnabled) {
        showToast('فروشگاه در حال حاضر غیرفعال است.');
        return;
      }
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.id === item.id);
        let next: CartItem[];
        if (idx !== -1) {
          next = prev.map((c, i) => (i === idx ? { ...c, quantity: c.quantity + item.quantity } : c));
        } else {
          next = [...prev, item];
        }
        safeWrite(STORAGE_KEYS.CART, next);
        return next;
      });
      showToast(`${item.name} به سبد خرید اضافه شد`);
    },
    [store.storeEnabled, showToast]
  );

  const updateCartQty = useCallback((index: number, delta: number) => {
    setCart((prev) => {
      const next = prev.map((item, i) => {
        if (i !== index) return item;
        const minQ = item.minQuantity || 1;
        return { ...item, quantity: Math.max(minQ, item.quantity + delta) };
      });
      safeWrite(STORAGE_KEYS.CART, next);
      return next;
    });
  }, []);

  const removeCartItem = useCallback(
    (index: number) => {
      setCart((prev) => {
        const next = prev.filter((_, i) => i !== index);
        safeWrite(STORAGE_KEYS.CART, next);
        return next;
      });
      showToast('آیتم از سبد خرید حذف شد');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    safeWrite(STORAGE_KEYS.CART, []);
  }, []);

  const addOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => {
      const next = [order, ...prev];
      safeWrite(STORAGE_KEYS.ORDERS, next);
      return next;
    });
  }, []);

  const updateOrder = useCallback(
    (index: number, updater: (prev: OrderRecord) => OrderRecord): OrderRecord | null => {
      let updated: OrderRecord | null = null;
      setOrders((prev) => {
        if (!prev[index]) return prev;
        updated = updater(prev[index]);
        const next = prev.map((o, i) => (i === index ? updated! : o));
        safeWrite(STORAGE_KEYS.ORDERS, next);
        return next;
      });
      return updated;
    },
    []
  );

  const deleteOrder = useCallback(
    (index: number) => {
      setOrders((prev) => {
        const next = prev.filter((_, i) => i !== index);
        safeWrite(STORAGE_KEYS.ORDERS, next);
        return next;
      });
      showToast('سفارش حذف شد');
    },
    [showToast]
  );

  const saveProfile = useCallback(
    (next: UserProfile, toastMsg?: string) => {
      setProfile(next);
      safeWrite(STORAGE_KEYS.PROFILE, next);
      if (toastMsg) showToast(toastMsg);
    },
    [showToast]
  );

  const appendSmsLog = useCallback((entry: SmsLogEntry) => {
    setSmsLogs((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      safeWrite(STORAGE_KEYS.SMS_LOG, next);
      return next;
    });
  }, []);

  const sendOrderSms = useCallback(
    (receptor: string, isAdmin: boolean, eventLabel: string, messageText: string) => {
      if (!receptor) return false;
      const smsAuth = store.smsAuth || DEFAULT_STORE.smsAuth;
      const smsNotify = store.smsNotify || DEFAULT_STORE.smsNotify;
      if (smsAuth.apiUrl) {
        fetch(smsAuth.apiUrl, {
          method: 'POST',
          keepalive: true,
          headers: {
            'Content-Type': 'application/json',
            ...(smsAuth.apiKey ? { Authorization: `Bearer ${smsAuth.apiKey}` } : {}),
          },
          body: JSON.stringify({
            receptor,
            sender: smsNotify.senderLine || '30005088',
            message: messageText,
          }),
        }).catch(() => {});
      }
      const masked = isAdmin ? `${receptor.slice(0, 4)}***${receptor.slice(-4)}` : receptor;
      appendSmsLog({
        id: `SMS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        role: isAdmin ? 'مدیر' : 'مشتری',
        receptor: masked,
        event: eventLabel,
        message: messageText,
        createdAt: new Date().toLocaleString('fa-IR'),
      });
      return true;
    },
    [appendSmsLog, store.smsAuth, store.smsNotify]
  );

  const notifyCustomerOrderStatus = useCallback(
    (ord: OrderRecord) => {
      if (!ord || !ord.phone) return false;
      if (store.smsNotify.customerEnabled === false) return false;
      const status = ord.status || 'در حال بررسی';
      let msg = `مشتری گرامی ${ord.customerName || ''}، وضعیت سفارش ${ord.id} به «${status}» تغییر یافت.`;
      if (status === 'تکمیل شده' || status === 'تکمیل‌شده') {
        msg = `مشتری گرامی ${ord.customerName || ''}، سفارش ${ord.id} با موفقیت تکمیل و تحویل داده شد. از خرید شما سپاسگزاریم.`;
      } else if (status === 'در حال انجام') {
        msg = `مشتری گرامی ${ord.customerName || ''}، سفارش ${ord.id} تایید شد و هم‌اکنون در حال انجام است.`;
      } else if (status === 'لغو شده') {
        msg = `مشتری گرامی ${ord.customerName || ''}، سفارش ${ord.id} لغو شد${ord.cancelReason ? ` (علت: ${ord.cancelReason})` : ''}.`;
      }
      return sendOrderSms(ord.phone, false, `${status} (${ord.id})`, msg);
    },
    [sendOrderSms, store.smsNotify.customerEnabled]
  );

  const setAdminPassword = useCallback((next: string) => {
    setAdminPasswordState(next);
    safeWrite(STORAGE_KEYS.ADMIN_PASS, next);
  }, []);

  return (
    <VelzaContext.Provider
      value={{
        route,
        trackingQuery,
        selectedCategory,
        setSelectedCategory,
        navigate,
        store,
        updateStore,
        resetStoreDefaults,
        cart,
        addToCart,
        updateCartQty,
        removeCartItem,
        clearCart,
        orders,
        addOrder,
        updateOrder,
        deleteOrder,
        profile,
        saveProfile,
        smsLogs,
        appendSmsLog,
        sendOrderSms,
        notifyCustomerOrderStatus,
        adminPassword,
        setAdminPassword,
        toast,
        showToast,
      }}
    >
      {children}
    </VelzaContext.Provider>
  );
}

export function useVelza(): VelzaContextValue {
  const ctx = useContext(VelzaContext);
  if (!ctx) throw new Error('useVelza must be used inside VelzaProvider');
  return ctx;
}
