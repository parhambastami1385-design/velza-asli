import React, { useMemo, useState } from 'react';
import { getSeasonMeta } from '../components/SeasonalCanvas';
import { useVelza } from '../context/VelzaContext';
import { SAMPLE_ORDERS } from '../data/defaults';
import { OrderRecord } from '../types/velza';
import { formatFaNum, formatToman } from '../utils/format';

export function ProfilePage() {
  const { store, orders, profile, saveProfile, addToCart, navigate, showToast } = useVelza();
  const seasonMeta = getSeasonMeta(store.seasonTheme);

  const [formName, setFormName] = useState(profile.name || '');
  const [formTg, setFormTg] = useState(profile.telegram || '');
  const [formPhone, setFormPhone] = useState(profile.phone || '');

  const visibleOrders = orders.length > 0 ? orders : SAMPLE_ORDERS;

  const stats = useMemo(() => {
    let completedCount = 0;
    let qualifyingCount = 0;
    let totalSpent = 0;
    visibleOrders.forEach((o) => {
      if (o.status === 'تکمیل شده' || o.status === 'تکمیل‌شده') {
        completedCount += 1;
        if (Number(o.total || 0) >= 500000) qualifyingCount += 1;
      }
      totalSpent += Number(o.total || 0);
    });
    return { completedCount, qualifyingCount, totalSpent };
  }, [visibleOrders]);

  const loyaltyProgress = Math.min(10, stats.qualifyingCount);
  const loyaltyPct = Math.round((loyaltyProgress / 10) * 100);
  const isLoyaltyUnlocked = stats.qualifyingCount >= 10;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    saveProfile(
      {
        name: formName.trim(),
        telegram: formTg.trim(),
        phone: formPhone.trim(),
      },
      'اطلاعات پروفایل ذخیره شد'
    );
  };

  const handleReorder = (order: OrderRecord) => {
    order.items.forEach((it) => {
      addToCart(JSON.parse(JSON.stringify(it)));
    });
    showToast('اقلام سفارش به سبد خرید اضافه شد');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-14 flex flex-col gap-gutter-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md border-b border-outline-variant pb-gutter-xl">
        <div className="flex flex-col gap-gutter-sm">
          <div className="inline-flex items-center gap-gutter-xs self-start px-3.5 py-1 rounded-full bg-surface-container/80 backdrop-blur-md border border-outline-variant text-label-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
              {seasonMeta.icon}
            </span>
            <span>{seasonMeta.profileBadge}</span>
          </div>
          <h2 className="font-headline text-headline-md sm:text-display-lg-mobile text-on-surface tracking-tight">
            پروفایل و باشگاه مشتریان
          </h2>
        </div>
        <button
          type="button"
          onClick={() => navigate('storefront', { hash: 'shop' })}
          className="inline-flex items-center gap-gutter-xs self-start sm:self-auto px-gutter-md py-2.5 rounded-full bg-surface-container/80 backdrop-blur-md border border-outline-variant text-label-md text-on-surface hover:border-primary transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            storefront
          </span>
          <span>بازگشت به فروشگاه</span>
        </button>
      </div>

      {/* Hero Banner & KPI Stats */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <div className="lg:col-span-5 bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex items-center gap-gutter-md">
          <div className="w-16 h-16 rounded-full bg-surface-container-high border border-primary flex items-center justify-center text-primary shrink-0">
            <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
              person
            </span>
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <h1 className="font-headline text-headline-sm text-on-surface truncate">
              {profile.name || 'کاربر ولزا'}
            </h1>
            <span className="font-mono text-body-md text-primary truncate" dir="ltr">
              {profile.telegram || '@username'}
            </span>
            <span className="text-body-sm text-on-surface-variant">مشتری ولزا مارکت</span>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
          <div className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="text-label-md text-on-surface-variant">تعداد کل سفارش‌ها</span>
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {formatFaNum(visibleOrders.length)}
            </span>
          </div>
          <div className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="text-label-md text-on-surface-variant">سفارش‌های تکمیل‌شده</span>
            <span className="font-headline text-headline-md text-success tabular-nums">
              {formatFaNum(stats.completedCount)}
            </span>
          </div>
          <div className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <span className="text-label-md text-on-surface-variant">مجموع خرید</span>
            <span className="font-headline text-title-lg text-primary tabular-nums">
              {formatToman(stats.totalSpent)}
            </span>
          </div>
        </div>
      </section>

      {/* VIP Loyalty Club */}
      <section className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-md">
            <div className="w-12 h-12 rounded-2xl bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                workspace_premium
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-title-lg text-on-surface">
                باشگاه مشتریان و تخفیف وفاداری
              </h2>
              <p className="text-body-sm text-on-surface-variant text-balance">
                با ثبت ۱۰ سفارش <strong>موفق و تکمیل‌شده</strong> بالای ۵۰۰٬۰۰۰ تومان، به‌صورت خودکار{' '}
                <strong>۱۰٪ تخفیف وفاداری</strong> دریافت می‌کنید.
              </p>
            </div>
          </div>
          <span
            className={`self-start sm:self-center px-3.5 py-1.5 rounded-full border bg-surface-container-low text-label-md tabular-nums shrink-0 ${
              isLoyaltyUnlocked
                ? 'border-success text-success'
                : 'border-outline-variant text-on-surface-variant'
            }`}
          >
            {isLoyaltyUnlocked
              ? 'تخفیف ۱۰٪ وفاداری فعال است'
              : `${formatFaNum(loyaltyProgress)} از ۱۰ سفارش واجد شرایط`}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <div className="w-full h-2.5 rounded-full bg-surface-container-lowest border border-outline-variant overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                isLoyaltyUnlocked ? 'bg-success' : 'bg-primary'
              }`}
              style={{ width: `${loyaltyPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-gutter-xs text-body-sm text-on-surface-variant">
            <span>
              {isLoyaltyUnlocked
                ? 'تبریک! ۱۰٪ تخفیف وفاداری برای شما فعال شده است و در صفحه تسویه حساب اعمال می‌شود.'
                : 'فقط سفارش‌های با وضعیت «تکمیل شده» و مبلغ حداقل ۵۰۰٬۰۰۰ تومان محاسبه می‌شوند.'}
            </span>
            <span className="font-mono text-primary tabular-nums">
              {isLoyaltyUnlocked
                ? `${formatFaNum(stats.qualifyingCount)} سفارش موفق`
                : `${formatFaNum(10 - loyaltyProgress)} سفارش باقی‌مانده`}
            </span>
          </div>
        </div>
      </section>

      {/* Form + History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <section className="lg:col-span-4 bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-on-surface border-b border-outline-variant pb-gutter-md">
            مشخصات کاربری
          </h2>

          <form onSubmit={handleSaveProfile} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">نام و نام خانوادگی</span>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full bg-surface-container-lowest text-on-surface border border-outline-variant rounded-xl px-gutter-md py-2.5 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">آیدی تلگرام پیش‌فرض</span>
              <input
                type="text"
                required
                dir="ltr"
                value={formTg}
                onChange={(e) => setFormTg(e.target.value)}
                className="w-full bg-surface-container-lowest text-on-surface border border-outline-variant rounded-xl px-gutter-md py-2.5 text-body-md font-mono focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">شماره تماس</span>
              <input
                type="tel"
                dir="ltr"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                className="w-full bg-surface-container-lowest text-on-surface border border-outline-variant rounded-xl px-gutter-md py-2.5 text-body-md font-mono focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-gutter-lg py-3 rounded-full font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                save
              </span>
              <span>ذخیره اطلاعات پروفایل</span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-8 bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">تاریخچه خرید و سفارش‌ها</h2>
              <p className="text-body-sm text-on-surface-variant text-balance">
                تمام سفارش‌های ثبت‌شده با امکان پیگیری وضعیت یا سفارش مجدد.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('storefront', { hash: 'shop' })}
              className="inline-flex items-center gap-gutter-xs text-label-md text-primary hover:underline self-start sm:self-auto cursor-pointer"
            >
              <span>خرید جدید</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {visibleOrders.map((order) => {
              const statusClass =
                order.status === 'تکمیل شده' || order.status === 'تکمیل‌شده'
                  ? 'text-success border-success'
                  : order.status === 'لغو شده'
                  ? 'text-error border-error'
                  : 'text-warning border-outline-variant';

              const itemsSummary = order.items
                .map((it) => `${it.name} (${formatFaNum(it.quantity)} ${it.unitLabel || 'عدد'})`)
                .join(' • ');

              return (
                <article
                  key={order.id}
                  className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-title-md text-primary tabular-nums" dir="ltr">
                        {order.id}
                      </span>
                      <span className="text-body-sm text-on-surface-variant tabular-nums">
                        {order.createdAt}
                      </span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full bg-surface-container-high border text-label-sm ${statusClass}`}>
                      {order.status || 'جدید'}
                    </span>
                  </div>

                  <p className="text-body-md text-on-surface">{itemsSummary}</p>

                  {(order.status === 'لغو شده' || order.cancelReason) && (
                    <div className="bg-error-container border border-error text-on-error-container rounded-md px-3 py-2 text-body-sm flex items-start gap-2">
                      <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                        report
                      </span>
                      <span>
                        <strong>علت لغو / مشکل:</strong>{' '}
                        {order.cancelReason || 'سفارش توسط مدیریت لغو شده است'}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
                    <span className="font-headline text-title-md text-primary tabular-nums">
                      {formatToman(order.total)}
                    </span>
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        className="inline-flex items-center gap-1.5 bg-surface-container-high border border-outline-variant text-on-surface px-3 py-2 rounded font-label text-label-md hover:border-primary cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          replay
                        </span>
                        <span>سفارش مجدد</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('tracking', { trackingId: order.id })}
                        className="inline-flex items-center gap-1.5 bg-primary text-on-primary px-3 py-2 rounded font-label text-label-md hover:bg-primary-container cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          visibility
                        </span>
                        <span>جزئیات و پیگیری</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
