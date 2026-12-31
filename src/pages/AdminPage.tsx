import React, { useEffect, useMemo, useState } from 'react';
import { AdminContentTab } from '../components/admin/AdminContentTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { useVelza } from '../context/VelzaContext';
import { DEFAULT_GIFT_IMAGE, STORAGE_KEYS } from '../data/defaults';
import { GiftItem, PremiumPlan } from '../types/velza';
import {
  formatFaNum,
  formatMmSsFa,
  formatToman,
  safeSessionGet,
  safeSessionRemove,
  safeSessionSet,
} from '../utils/format';

type AdminTab = 'dashboard' | 'stars' | 'premium' | 'gifts' | 'config' | 'orders' | 'content';

export function AdminPage() {
  const { store, updateStore, orders, adminPassword, navigate, showToast } = useVelza();

  const [authed, setAuthed] = useState(() => safeSessionGet(STORAGE_KEYS.ADMIN_SESSION) === '1');
  const [loginStep, setLoginStep] = useState<1 | 2>(1);
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState(false);

  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpStatus, setOtpStatus] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  // Editable Stars state
  const [starsEnabled, setStarsEnabled] = useState(store.stars.enabled);
  const [starsPrice, setStarsPrice] = useState(store.stars.pricePerUnit);
  const [starsMin, setStarsMin] = useState(store.stars.minOrder);
  const [starsDesc, setStarsDesc] = useState(store.stars.description);

  // Editable Config state
  const [configEnabled, setConfigEnabled] = useState(store.config.enabled);
  const [configPrice, setConfigPrice] = useState(store.config.pricePerGb);
  const [configMin, setConfigMin] = useState(store.config.minGb);
  const [configDesc, setConfigDesc] = useState(store.config.description);

  // Editable Premium drafts
  const [premDrafts, setPremDrafts] = useState<PremiumPlan[]>(store.premium);

  // Editable Gifts drafts
  const [giftDrafts, setGiftDrafts] = useState<GiftItem[]>(store.gifts);
  const [newGiftName, setNewGiftName] = useState('');
  const [newGiftPrice, setNewGiftPrice] = useState('');
  const [newGiftImage, setNewGiftImage] = useState('');

  useEffect(() => {
    setStarsEnabled(store.stars.enabled);
    setStarsPrice(store.stars.pricePerUnit);
    setStarsMin(store.stars.minOrder);
    setStarsDesc(store.stars.description);
    setConfigEnabled(store.config.enabled);
    setConfigPrice(store.config.pricePerGb);
    setConfigMin(store.config.minGb);
    setConfigDesc(store.config.description);
    setPremDrafts(store.premium);
    setGiftDrafts(store.gifts);
  }, [store]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const dispatchOtp = () => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 2 * 60 * 1000;
    safeSessionSet(STORAGE_KEYS.ADMIN_OTP, JSON.stringify({ code, expiresAt }));
    setOtpError(null);
    setCooldown(120);

    if (store.smsAuth.apiUrl) {
      setDemoOtpHint(null);
      setOtpStatus('در حال ارسال کد تایید به شماره ثبت‌شده مدیر...');
      fetch(store.smsAuth.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(store.smsAuth.apiKey ? { Authorization: `Bearer ${store.smsAuth.apiKey}` } : {}),
        },
        body: JSON.stringify({
          receptor: store.smsAuth.adminPhone,
          token: code,
          message: `کد ورود به پنل مدیریت ولزا مارکت: ${code}`,
        }),
      })
        .then((res) => {
          setOtpStatus(
            res.ok
              ? 'کد تایید ۶ رقمی به شماره ثبت‌شده مدیر ارسال شد.'
              : 'درخواست به وب‌سرویس پیامک ارسال شد (پاسخ سرور را بررسی کنید).'
          );
        })
        .catch(() => {
          setOtpStatus('خطا در اتصال به وب‌سرویس پیامک. اتصال اینترنت یا تنظیمات API را بررسی کنید.');
        });
    } else {
      setDemoOtpHint(code);
      setOtpStatus(
        'کد تایید برای شماره ثبت‌شده مدیر صادر شد. برای ارسال واقعی پیامک، آدرس API پنل پیامک را در بخش امنیت تنظیم کنید.'
      );
    }
  };

  const handlePassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput === adminPassword) {
      setPassError(false);
      setLoginStep(2);
      dispatchOtp();
    } else {
      setPassError(true);
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let saved: { code: string; expiresAt: number } | null = null;
    try {
      const raw = safeSessionGet(STORAGE_KEYS.ADMIN_OTP);
      saved = raw ? JSON.parse(raw) : null;
    } catch {
      saved = null;
    }
    if (!saved || Date.now() > saved.expiresAt) {
      setOtpError('کد تایید منقضی شده است. لطفاً دوباره کد ارسال کنید.');
      return;
    }
    if (otpInput.trim() === saved.code) {
      setOtpError(null);
      setDemoOtpHint(null);
      safeSessionRemove(STORAGE_KEYS.ADMIN_OTP);
      safeSessionSet(STORAGE_KEYS.ADMIN_SESSION, '1');
      setAuthed(true);
    } else {
      setOtpError('کد تایید وارد شده صحیح نیست.');
    }
  };

  const handleLogout = () => {
    safeSessionRemove(STORAGE_KEYS.ADMIN_OTP);
    safeSessionRemove(STORAGE_KEYS.ADMIN_SESSION);
    setAuthed(false);
    setLoginStep(1);
    setPassInput('');
    setOtpInput('');
    setDemoOtpHint(null);
  };

  const dashboardStats = useMemo(() => {
    const pendingStatuses = ['جدید', 'در انتظار تایید رسید', 'در حال بررسی'];
    const newOrders = orders.filter((o) => pendingStatuses.includes(o.status)).length;
    const completedRevenue = orders.reduce(
      (sum, o) => (o.status === 'تکمیل شده' || o.status === 'تکمیل‌شده' ? sum + Number(o.total || 0) : sum),
      0
    );
    const activeProducts =
      (store.stars.enabled ? 1 : 0) +
      (store.config.enabled ? 1 : 0) +
      store.premium.filter((p) => p.enabled).length +
      store.gifts.filter((g) => g.enabled).length;
    return { newOrders, completedRevenue, activeProducts };
  }, [orders, store]);

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-gutter-md bg-surface-container-lowest relative z-30">
        <div className="w-full max-w-md bg-surface-container border border-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col items-center text-center gap-gutter-sm">
            <div className="w-12 h-12 rounded-full bg-surface-container-high border border-outline-variant text-primary flex items-center justify-center font-headline text-headline-sm">
              V
            </div>
            <h1 className="font-headline text-headline-md text-on-surface">
              ورود دومرحله‌ای به پنل مدیریت
            </h1>
            <p className="text-body-sm text-on-surface-variant">
              برای ورود به پنل، ابتدا رمز عبور را وارد کرده و سپس کد تایید پیامکی را ثبت کنید.
            </p>
          </div>

          {loginStep === 1 ? (
            <form onSubmit={handlePassSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md text-on-surface">مرحله ۱: رمز عبور مدیریت</span>
                <input
                  type="password"
                  required
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface-container-lowest text-on-surface border border-outline-variant rounded px-gutter-md py-3 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <span className="text-body-sm text-on-surface-variant">
                  رمز پیش‌فرض اولیه:{' '}
                  <span className="font-mono text-primary" dir="ltr">
                    velza1405
                  </span>{' '}
                  (قابل تغییر در تنظیمات)
                </span>
              </label>

              {passError && (
                <p role="alert" className="text-body-sm text-error">
                  رمز عبور وارد شده صحیح نیست.
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-md py-3 rounded font-label hover:bg-primary-container transition-transform active:scale-[0.98] cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  sms
                </span>
                <span className="font-label text-label-lg">تایید و ارسال کد پیامکی</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="flex flex-col gap-gutter-md">
              <p className="text-body-sm text-on-surface-variant text-balance">
                مرحله ۲: کد تایید ۶ رقمی با اعتبار ۲ دقیقه به شماره موبایل ثبت‌شده مدیر ارسال شد. (شماره مدیر به دلایل امنیتی نمایش داده نمی‌شود)
              </p>

              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md text-on-surface">کد تایید پیامکی (۶ رقمی)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  dir="ltr"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="------"
                  className="w-full bg-surface-container-lowest text-on-surface text-center tracking-widest border border-outline-variant rounded px-gutter-md py-3 text-headline-sm font-mono focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              {otpStatus && <p className="text-body-sm text-on-surface-variant">{otpStatus}</p>}
              {demoOtpHint && (
                <div className="bg-surface-container-low border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface-variant flex items-center justify-between">
                  <span>کد پیش‌نمایش (بدون وب‌سرویس پیامک):</span>
                  <span className="font-mono text-primary tracking-widest" dir="ltr">
                    {demoOtpHint}
                  </span>
                </div>
              )}
              {otpError && (
                <p role="alert" className="text-body-sm text-error">
                  {otpError}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3 rounded font-label hover:bg-primary-container transition-transform active:scale-[0.98] cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  verified_user
                </span>
                <span className="font-label text-label-lg">تایید کد و ورود به پنل</span>
              </button>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  disabled={cooldown > 0}
                  onClick={dispatchOtp}
                  className={`inline-flex items-center justify-center gap-1.5 bg-surface-container-high border border-outline-variant text-primary px-3 py-2.5 rounded text-label-md transition-colors ${
                    cooldown > 0 ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary cursor-pointer'
                  }`}
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    refresh
                  </span>
                  <span>
                    {cooldown > 0 ? `ارسال مجدد (${formatMmSsFa(cooldown)})` : 'ارسال مجدد کد'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    safeSessionRemove(STORAGE_KEYS.ADMIN_OTP);
                    setLoginStep(1);
                    setOtpInput('');
                    setOtpError(null);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 bg-surface-container-lowest border border-outline-variant text-on-surface-variant px-3 py-2.5 rounded text-label-md hover:text-on-surface hover:border-outline transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    arrow_forward
                  </span>
                  <span>بازگشت به رمز</span>
                </button>
              </div>
            </form>
          )}

          <button
            type="button"
            onClick={() => navigate('storefront')}
            className="text-center text-label-md text-on-surface-variant hover:text-primary pt-gutter-xs cursor-pointer"
          >
            بازگشت به فروشگاه
          </button>
        </div>
      </div>
    );
  }

  const tabs: Array<{ key: AdminTab; label: string; icon: string; badge?: number }> = [
    { key: 'dashboard', label: 'داشبورد', icon: 'dashboard' },
    { key: 'stars', label: 'مدیریت استارز', icon: 'star' },
    { key: 'premium', label: 'مدیریت پریمیوم', icon: 'workspace_premium' },
    { key: 'gifts', label: 'مدیریت گیفت‌ها', icon: 'featured_seasonal_and_gifts' },
    { key: 'config', label: 'مدیریت قند شکن', icon: 'dns' },
    { key: 'orders', label: 'سفارش‌ها', icon: 'receipt_long', badge: dashboardStats.newOrders },
    { key: 'content', label: 'محتوای سایت و امنیت', icon: 'tune' },
  ];

  const handleSaveStars = (e: React.FormEvent) => {
    e.preventDefault();
    updateStore(
      (prev) => ({
        ...prev,
        stars: {
          enabled: starsEnabled,
          pricePerUnit: Math.max(1, Number(starsPrice) || 5000),
          minOrder: Math.max(1, Number(starsMin) || 50),
          description: starsDesc.trim(),
        },
      }),
      'تنظیمات استارز ذخیره شد'
    );
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateStore(
      (prev) => ({
        ...prev,
        config: {
          enabled: configEnabled,
          pricePerGb: Math.max(1, Number(configPrice) || 4000),
          minGb: Math.max(1, Number(configMin) || 10),
          description: configDesc.trim(),
        },
      }),
      'تنظیمات کانفیگ ذخیره شد'
    );
  };

  const handleAddGift = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newGiftName.trim();
    if (!name) return;
    const price = Math.max(1000, parseInt(newGiftPrice, 10) || 75000);
    const img = newGiftImage.trim() || DEFAULT_GIFT_IMAGE;
    updateStore(
      (prev) => ({
        ...prev,
        gifts: [
          ...prev.gifts,
          {
            id: `gift-${Date.now()}`,
            name,
            price,
            inStock: true,
            enabled: true,
            description: name,
            image: img,
          },
        ],
      }),
      'گیفت جدید اضافه شد'
    );
    setNewGiftName('');
    setNewGiftPrice('');
    setNewGiftImage('');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row relative z-30 bg-surface">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 bg-surface-container-lowest border-b lg:border-b-0 lg:border-l border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-lg shrink-0">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center font-headline text-title-lg">
                V
              </div>
              <div>
                <div className="font-headline text-title-md text-on-surface">VELZA ADMIN</div>
                <div className="text-label-sm text-on-surface-variant">پنل مدیریت فروشگاه</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('storefront')}
              title="مشاهده فروشگاه"
              className="w-9 h-9 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                storefront
              </span>
            </button>
          </div>

          <nav aria-label="بخش‌های پنل مدیریت" className="flex flex-row lg:flex-col gap-gutter-xs overflow-x-auto pb-1 lg:pb-0">
            {tabs.map((t) => {
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`shrink-0 flex items-center justify-between gap-gutter-sm px-3.5 py-2.5 rounded text-label-lg cursor-pointer transition-colors ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm whitespace-nowrap">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {t.icon}
                    </span>
                    <span>{t.label}</span>
                  </span>
                  {t.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary text-label-sm tabular-nums">
                      {formatFaNum(t.badge)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline-variant">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-gutter-sm bg-surface-container border border-outline-variant text-on-surface-variant hover:text-error hover:border-error px-3 py-2.5 rounded text-label-md transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              logout
            </span>
            <span>خروج از پنل</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-gutter-md sm:p-gutter-xl max-w-6xl w-full">
        {activeTab === 'dashboard' && (
          <section className="flex flex-col gap-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-lg text-on-surface">داشبورد مدیریت</h2>
                <p className="text-body-md text-on-surface-variant">
                  نمای کلی وضعیت فروشگاه، درآمد و سفارش‌های در انتظار بررسی.
                </p>
              </div>
              <label className="inline-flex items-center gap-gutter-sm bg-surface-container border border-outline-variant px-4 py-2.5 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={store.storeEnabled}
                  onChange={(e) =>
                    updateStore(
                      (prev) => ({ ...prev, storeEnabled: e.target.checked }),
                      'وضعیت فروشگاه به‌روزرسانی شد'
                    )
                  }
                  className="rounded bg-surface-container-lowest border-outline-variant text-primary focus:ring-primary accent-primary"
                />
                <span className="font-label text-label-lg text-on-surface">
                  وضعیت فروشگاه:{' '}
                  <span className={store.storeEnabled ? 'text-success' : 'text-error'}>
                    {store.storeEnabled ? 'فعال' : 'غیرفعال'}
                  </span>
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
              <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="text-label-md text-on-surface-variant">
                  درآمد سفارش‌های تکمیل‌شده
                </span>
                <span className="font-headline text-headline-md text-success tabular-nums">
                  {formatToman(dashboardStats.completedRevenue)}
                </span>
              </div>
              <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="text-label-md text-on-surface-variant">
                  سفارش‌های در انتظار بررسی
                </span>
                <span className="font-headline text-headline-lg text-primary tabular-nums">
                  {formatFaNum(dashboardStats.newOrders)}
                </span>
              </div>
              <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="text-label-md text-on-surface-variant">
                  کل سفارش‌ها / محصولات فعال
                </span>
                <div className="flex items-baseline gap-gutter-sm">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {formatFaNum(orders.length)}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    / <span className="tabular-nums">{formatFaNum(dashboardStats.activeProducts)}</span>{' '}
                    محصول
                  </span>
                </div>
              </div>
              <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="text-label-md text-on-surface-variant">قیمت فعلی هر استارز</span>
                <span className="font-headline text-headline-md text-primary tabular-nums">
                  {formatToman(store.stars.pricePerUnit)}
                </span>
              </div>
            </div>

            <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <h3 className="font-headline text-title-lg text-on-surface">
                  آخرین سفارش‌های ثبت‌شده
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="inline-flex items-center gap-1 text-label-md text-primary hover:underline cursor-pointer"
                >
                  <span>مدیریت همه سفارش‌ها</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
              </div>
              {orders.length === 0 ? (
                <div className="text-body-sm text-on-surface-variant py-2">
                  هنوز سفارشی ثبت نشده است.
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-xs">
                  {orders.slice(0, 5).map((ord) => {
                    const stClass =
                      ord.status === 'تکمیل شده' || ord.status === 'تکمیل‌شده'
                        ? 'text-success border-success/50'
                        : ord.status === 'لغو شده'
                        ? 'text-error border-error/50'
                        : 'text-primary border-outline-variant';
                    return (
                      <div
                        key={ord.id}
                        className="flex flex-wrap items-center justify-between gap-gutter-sm bg-surface-container-low border border-outline-variant rounded-lg px-gutter-md py-2.5 text-body-sm"
                      >
                        <div className="flex items-center gap-gutter-sm">
                          <span className="font-mono text-primary" dir="ltr">
                            {ord.id}
                          </span>
                          <span className="text-on-surface">{ord.customerName || 'مشتری'}</span>
                          <span className="font-mono text-on-surface-variant" dir="ltr">
                            {ord.telegramId}
                          </span>
                        </div>
                        <div className="flex items-center gap-gutter-sm">
                          <span className="font-headline text-on-surface tabular-nums">
                            {formatToman(ord.total)}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full border text-label-sm ${stClass}`}>
                            {ord.status || 'جدید'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-gutter-md">
              <h3 className="font-headline text-title-lg text-on-surface">
                دسترسی سریع به مدیریت محصولات
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                {[
                  { tab: 'stars' as AdminTab, icon: 'star', title: 'تلگرام استارز', desc: 'قیمت پایه و حداقل سفارش' },
                  { tab: 'premium' as AdminTab, icon: 'workspace_premium', title: 'تلگرام پریمیوم', desc: 'مدیریت ۶ پلن اشتراک' },
                  { tab: 'gifts' as AdminTab, icon: 'featured_seasonal_and_gifts', title: 'گیفت‌های استارزی', desc: 'افزودن، ویرایش و موجودی' },
                  { tab: 'config' as AdminTab, icon: 'dns', title: 'قند شکن', desc: 'قیمت هر گیگابایت و حداقل حجم' },
                ].map((q) => (
                  <button
                    key={q.tab}
                    type="button"
                    onClick={() => setActiveTab(q.tab)}
                    className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg text-right hover:border-primary transition-colors flex flex-col gap-gutter-xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-primary text-headline-sm" aria-hidden="true">
                      {q.icon}
                    </span>
                    <span className="font-title text-title-md text-on-surface">{q.title}</span>
                    <span className="text-body-sm text-on-surface-variant">{q.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'stars' && (
          <section className="flex flex-col gap-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">مدیریت تلگرام استارز</h2>
              <p className="text-body-md text-on-surface-variant">
                تنظیم قیمت هر استارز، حداقل تعداد سفارش و وضعیت فروش.
              </p>
            </div>
            <form
              onSubmit={handleSaveStars}
              className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md max-w-2xl"
            >
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={starsEnabled}
                  onChange={(e) => setStarsEnabled(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
                <span className="text-label-lg text-on-surface">فروش تلگرام استارز فعال باشد</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">قیمت هر استارز (تومان)</span>
                  <input
                    type="number"
                    min={100}
                    required
                    value={starsPrice}
                    onChange={(e) => setStarsPrice(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">حداقل تعداد سفارش</span>
                  <input
                    type="number"
                    min={1}
                    required
                    value={starsMin}
                    onChange={(e) => setStarsMin(parseInt(e.target.value, 10) || 1)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md text-on-surface">توضیحات بخش استارز</span>
                <textarea
                  rows={3}
                  value={starsDesc}
                  onChange={(e) => setStarsDesc(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="self-start inline-flex items-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3 rounded font-label hover:bg-primary-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  save
                </span>
                <span>ذخیره تغییرات استارز</span>
              </button>
            </form>
          </section>
        )}

        {activeTab === 'premium' && (
          <section className="flex flex-col gap-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">
                مدیریت تلگرام پریمیوم
              </h2>
              <p className="text-body-md text-on-surface-variant">
                ویرایش مستقل هر ۶ گزینه اشتراک، قیمت، مدت زمان، بوست و وضعیت فعال‌سازی.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {premDrafts.map((plan, idx) => (
                <div
                  key={plan.id}
                  className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-title text-title-md text-primary">
                      گزینه {formatFaNum(idx + 1)}
                    </span>
                    <label className="inline-flex items-center gap-2 cursor-pointer text-label-md text-on-surface">
                      <input
                        type="checkbox"
                        checked={plan.enabled}
                        onChange={(e) =>
                          setPremDrafts((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, enabled: e.target.checked } : p))
                          )
                        }
                        className="accent-primary"
                      />
                      <span>فعال</span>
                    </label>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-on-surface-variant">نام گزینه</span>
                    <input
                      type="text"
                      value={plan.name}
                      onChange={(e) =>
                        setPremDrafts((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, name: e.target.value } : p))
                        )
                      }
                      className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md text-on-surface"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <label className="flex flex-col gap-1">
                      <span className="text-label-sm text-on-surface-variant">مدت اشتراک</span>
                      <input
                        type="text"
                        value={plan.duration}
                        onChange={(e) =>
                          setPremDrafts((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, duration: e.target.value } : p))
                          )
                        }
                        className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md text-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-label-sm text-on-surface-variant">بوست</span>
                      <input
                        type="text"
                        value={plan.boosts}
                        onChange={(e) =>
                          setPremDrafts((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, boosts: e.target.value } : p))
                          )
                        }
                        className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md text-on-surface"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-on-surface-variant">قیمت (تومان)</span>
                    <input
                      type="number"
                      value={plan.price}
                      onChange={(e) =>
                        setPremDrafts((prev) =>
                          prev.map((p, i) =>
                            i === idx ? { ...p, price: Math.max(1000, parseInt(e.target.value, 10) || 0) } : p
                          )
                        )
                      }
                      className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md text-on-surface tabular-nums"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateStore(
                        (prev) => ({
                          ...prev,
                          premium: prev.premium.map((p, i) => (i === idx ? premDrafts[idx] : p)),
                        }),
                        'گزینه پریمیوم ذخیره شد'
                      )
                    }
                    className="self-start bg-primary text-on-primary px-4 py-2 rounded font-label text-label-md hover:bg-primary-container cursor-pointer"
                  >
                    ذخیره این گزینه
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'gifts' && (
          <section className="flex flex-col gap-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">
                مدیریت گیفت‌های استارزی
              </h2>
              <p className="text-body-md text-on-surface-variant">
                اضافه کردن گیفت جدید، ویرایش نام، قیمت، تصویر و وضعیت موجودی هر گیفت.
              </p>
            </div>

            <form
              onSubmit={handleAddGift}
              className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
            >
              <h3 className="font-title text-title-md text-primary">افزودن گیفت جدید</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">نام گیفت</span>
                  <input
                    type="text"
                    required
                    value={newGiftName}
                    onChange={(e) => setNewGiftName(e.target.value)}
                    placeholder="مثلاً: تاج طلایی (Crown)"
                    className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">قیمت (تومان)</span>
                  <input
                    type="number"
                    min={1000}
                    required
                    value={newGiftPrice}
                    onChange={(e) => setNewGiftPrice(e.target.value)}
                    placeholder="250000"
                    className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">مسیر یا آدرس تصویر</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={newGiftImage}
                    onChange={(e) => setNewGiftImage(e.target.value)}
                    placeholder="https://..."
                    className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md text-on-surface font-mono focus:border-primary focus:outline-none"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="self-start inline-flex items-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-2.5 rounded font-label hover:bg-primary-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span>افزودن گیفت به فروشگاه</span>
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {giftDrafts.map((gift, idx) => (
                <div
                  key={gift.id}
                  className="bg-surface-container border border-outline-variant rounded-xl p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-title text-title-md text-on-surface">{gift.name}</span>
                    <div className="flex items-center gap-gutter-md">
                      <label className="inline-flex items-center gap-1.5 text-label-sm text-on-surface cursor-pointer">
                        <input
                          type="checkbox"
                          checked={gift.inStock}
                          onChange={(e) =>
                            setGiftDrafts((prev) =>
                              prev.map((g, i) => (i === idx ? { ...g, inStock: e.target.checked } : g))
                            )
                          }
                          className="accent-primary"
                        />
                        <span>موجود</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-label-sm text-on-surface cursor-pointer">
                        <input
                          type="checkbox"
                          checked={gift.enabled}
                          onChange={(e) =>
                            setGiftDrafts((prev) =>
                              prev.map((g, i) => (i === idx ? { ...g, enabled: e.target.checked } : g))
                            )
                          }
                          className="accent-primary"
                        />
                        <span>فعال</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateStore(
                            (prev) => ({
                              ...prev,
                              gifts: prev.gifts.filter((_, i) => i !== idx),
                            }),
                            'گیفت حذف شد'
                          )
                        }
                        aria-label="حذف گیفت"
                        className="text-on-surface-variant hover:text-error cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <input
                      type="text"
                      value={gift.name}
                      onChange={(e) =>
                        setGiftDrafts((prev) =>
                          prev.map((g, i) => (i === idx ? { ...g, name: e.target.value } : g))
                        )
                      }
                      className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface"
                    />
                    <input
                      type="number"
                      value={gift.price}
                      onChange={(e) =>
                        setGiftDrafts((prev) =>
                          prev.map((g, i) =>
                            i === idx
                              ? { ...g, price: Math.max(1000, parseInt(e.target.value, 10) || 0) }
                              : g
                          )
                        )
                      }
                      className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface tabular-nums"
                    />
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={gift.image}
                    onChange={(e) =>
                      setGiftDrafts((prev) =>
                        prev.map((g, i) => (i === idx ? { ...g, image: e.target.value } : g))
                      )
                    }
                    className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-sm font-mono text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateStore(
                        (prev) => ({
                          ...prev,
                          gifts: prev.gifts.map((g, i) => (i === idx ? giftDrafts[idx] : g)),
                        }),
                        'اطلاعات گیفت ذخیره شد'
                      )
                    }
                    className="self-start bg-primary text-on-primary px-4 py-1.5 rounded font-label text-label-md hover:bg-primary-container cursor-pointer"
                  >
                    ذخیره تغییرات
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'config' && (
          <section className="flex flex-col gap-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">مدیریت قند شکن</h2>
              <p className="text-body-md text-on-surface-variant">
                تنظیم قیمت هر گیگابایت، حداقل حجم خرید و وضعیت فروش قند شکن.
              </p>
            </div>
            <form
              onSubmit={handleSaveConfig}
              className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md max-w-2xl"
            >
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={configEnabled}
                  onChange={(e) => setConfigEnabled(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
                <span className="text-label-lg text-on-surface">فروش قند شکن فعال باشد</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">قیمت هر گیگابایت (تومان)</span>
                  <input
                    type="number"
                    min={100}
                    required
                    value={configPrice}
                    onChange={(e) => setConfigPrice(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">حداقل حجم خرید (گیگابایت)</span>
                  <input
                    type="number"
                    min={1}
                    required
                    value={configMin}
                    onChange={(e) => setConfigMin(parseInt(e.target.value, 10) || 1)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md text-on-surface">توضیحات بخش قند شکن</span>
                <textarea
                  rows={3}
                  value={configDesc}
                  onChange={(e) => setConfigDesc(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="self-start inline-flex items-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3 rounded font-label hover:bg-primary-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  save
                </span>
                <span>ذخیره تغییرات قند شکن</span>
              </button>
            </form>
          </section>
        )}

        {activeTab === 'orders' && <AdminOrdersTab />}
        {activeTab === 'content' && <AdminContentTab />}
      </main>
    </div>
  );
}
