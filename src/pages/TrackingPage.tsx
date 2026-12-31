import React, { useEffect, useState } from 'react';
import { getSeasonMeta } from '../components/SeasonalCanvas';
import { useVelza } from '../context/VelzaContext';
import { SAMPLE_ORDERS } from '../data/defaults';
import { OrderRecord } from '../types/velza';
import { cleanTelegramUrl, formatFaNum, formatToman } from '../utils/format';

const TIMELINE_STEPS = [
  { title: 'ثبت سفارش', desc: 'دریافت اطلاعات در سیستم', icon: 'receipt_long' },
  { title: 'تایید پرداخت', desc: 'بررسی تراکنش و فاکتور', icon: 'payments' },
  { title: 'در حال پردازش', desc: 'آماده‌سازی و ارسال به تلگرام', icon: 'sync' },
  { title: 'تکمیل شده', desc: 'تحویل نهایی به مشتری', icon: 'verified' },
];

export function TrackingPage() {
  const { store, orders, trackingQuery, navigate } = useVelza();
  const seasonMeta = getSeasonMeta(store.seasonTheme);
  const supportUrl = cleanTelegramUrl(store.siteContent.supportTelegram);
  const sampleOrder = SAMPLE_ORDERS[0];

  const [queryInput, setQueryInput] = useState(trackingQuery);
  const [displayedOrder, setDisplayedOrder] = useState<OrderRecord | null>(() => {
    if (trackingQuery) {
      const found = orders.find((o) => o.id.toLowerCase() === trackingQuery.toLowerCase());
      return found || (trackingQuery.toLowerCase() === sampleOrder.id.toLowerCase() ? sampleOrder : null);
    }
    return orders[0] || sampleOrder;
  });

  useEffect(() => {
    if (trackingQuery) {
      setQueryInput(trackingQuery);
      const found = orders.find((o) => o.id.toLowerCase() === trackingQuery.toLowerCase());
      setDisplayedOrder(
        found || (trackingQuery.toLowerCase() === sampleOrder.id.toLowerCase() ? sampleOrder : null)
      );
    }
  }, [trackingQuery, orders, sampleOrder]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = queryInput.trim().toLowerCase();
    if (!q) {
      setDisplayedOrder(orders[0] || sampleOrder);
      return;
    }
    const found = orders.find(
      (o) => (o.id && o.id.toLowerCase() === q) || (o.telegramId && o.telegramId.toLowerCase() === q)
    );
    setDisplayedOrder(found || (q === sampleOrder.id.toLowerCase() ? sampleOrder : null));
  };

  let activeIdx = 1;
  if (displayedOrder) {
    if (displayedOrder.status === 'جدید') activeIdx = 0;
    else if (displayedOrder.status === 'در انتظار تایید رسید' || displayedOrder.status === 'در حال بررسی') activeIdx = 1;
    else if (displayedOrder.status === 'در حال انجام') activeIdx = 2;
    else if (displayedOrder.status === 'تکمیل شده' || displayedOrder.status === 'تکمیل‌شده') activeIdx = 3;
    else if (displayedOrder.status === 'لغو شده') activeIdx = -1;
  }

  const statusBadgeClass =
    displayedOrder?.status === 'تکمیل شده' || displayedOrder?.status === 'تکمیل‌شده'
      ? 'px-3 py-0.5 rounded-full bg-surface-container-high border border-success text-label-sm text-success'
      : displayedOrder?.status === 'لغو شده'
      ? 'px-3 py-0.5 rounded-full bg-surface-container-high border border-error text-label-sm text-error'
      : 'px-3 py-0.5 rounded-full bg-surface-container-high border border-outline-variant text-label-sm text-warning';

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-14 flex flex-col gap-gutter-xl">
      {/* Page Header + Search Form */}
      <section className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm">
          <div className="inline-flex items-center gap-gutter-xs self-start px-3.5 py-1 rounded-full bg-surface-container-high/80 border border-outline-variant text-label-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
              {seasonMeta.icon}
            </span>
            <span>{seasonMeta.trackingBadge}</span>
          </div>
          <h1 className="font-headline text-headline-md sm:text-display-lg-mobile text-on-surface tracking-tight">
            جزئیات سفارش و پیگیری
          </h1>
          <p className="text-body-md text-on-surface-variant">
            کد سفارش (مانند VLZ-482910) یا آیدی تلگرام خود را وارد کنید تا وضعیت لحظه‌ای را ببینید.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm w-full lg:w-auto lg:min-w-[400px]"
        >
          <input
            type="text"
            dir="ltr"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="VLZ-482910 or @username"
            className="flex-1 min-w-0 bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline-variant rounded-full px-gutter-lg py-3 text-body-md font-mono focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-gutter-lg py-3 rounded-full font-label text-label-lg hover:bg-primary-container shrink-0 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              search
            </span>
            <span>جستجوی سفارش</span>
          </button>
        </form>
      </section>

      {/* Not Found State */}
      {!displayedOrder ? (
        <section className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
          <span className="material-symbols-outlined text-headline-lg text-error" aria-hidden="true">
            search_off
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            سفارشی با این مشخصات یافت نشد
          </h2>
          <p className="text-body-md text-on-surface-variant">
            لطفاً کد سفارش یا آیدی تلگرام را بررسی کنید و دوباره تلاش نمایید.
          </p>
        </section>
      ) : (
        <div className="flex flex-col gap-gutter-xl">
          {/* Status Timeline Card */}
          <section className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div className="w-11 h-11 rounded-2xl bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    local_shipping
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-gutter-sm flex-wrap">
                    <h2 className="font-mono text-title-lg text-primary tabular-nums" dir="ltr">
                      {displayedOrder.id}
                    </h2>
                    <span className={statusBadgeClass}>{displayedOrder.status || 'جدید'}</span>
                  </div>
                  <p className="text-body-sm text-on-surface-variant tabular-nums">
                    ثبت‌شده در {displayedOrder.createdAt || 'امروز'}
                  </p>
                </div>
              </div>

              <a
                href={supportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-xs bg-surface-container-high border border-outline-variant text-on-surface px-gutter-md py-2.5 rounded-full font-label text-label-md hover:border-primary self-start sm:self-auto transition-colors"
              >
                <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                  support_agent
                </span>
                <span>پیگیری از پشتیبانی تلگرام</span>
              </a>
            </div>

            {(displayedOrder.status === 'لغو شده' || displayedOrder.cancelReason) && (
              <div className="bg-error-container border border-error text-on-error-container rounded-xl p-gutter-md flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                  report
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-title text-title-md">علت لغو / مشکل سفارش</span>
                  <p className="text-body-sm">
                    {displayedOrder.cancelReason ||
                      'این سفارش توسط مدیریت لغو شده است. برای پیگیری با پشتیبانی در ارتباط باشید.'}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {TIMELINE_STEPS.map((st, idx) => {
                const done = activeIdx >= idx;
                return (
                  <div
                    key={st.title}
                    className={`rounded-lg p-gutter-md border flex items-start gap-gutter-sm ${
                      done
                        ? 'bg-surface-container-high border-primary'
                        : 'bg-surface-container-low border-outline-variant'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container border border-outline-variant text-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {st.icon}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-title-md text-on-surface">{st.title}</span>
                      <span className="text-body-sm text-on-surface-variant">{st.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <section className="lg:col-span-7 bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
                <h3 className="font-headline text-title-lg text-on-surface">اقلام سفارش</h3>
                <span className="text-label-md text-on-surface-variant tabular-nums">
                  {formatFaNum(displayedOrder.items.length)} قلم
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {displayedOrder.items.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-title-md text-on-surface">{item.name}</span>
                      <span className="text-body-sm text-on-surface-variant tabular-nums">
                        {formatFaNum(item.quantity)} {item.unitLabel || 'عدد'} × {formatToman(item.unitPrice)}
                      </span>
                    </div>
                    <span className="font-headline text-title-md text-primary tabular-nums shrink-0">
                      {formatToman(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-gutter-md border-t border-outline-variant">
                <span className="font-title text-title-md text-on-surface">مبلغ کل سفارش</span>
                <span className="font-headline text-headline-sm text-primary tabular-nums">
                  {formatToman(displayedOrder.total)}
                </span>
              </div>
            </section>

            <aside className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
              <h3 className="font-headline text-title-lg text-on-surface border-b border-outline-variant pb-gutter-md">
                مشخصات تحویل و پرداخت
              </h3>

              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between py-2 border-b border-outline-variant">
                  <span className="text-body-sm text-on-surface-variant">نام مشتری</span>
                  <span className="text-body-md text-on-surface font-title">
                    {displayedOrder.customerName || '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-outline-variant">
                  <span className="text-body-sm text-on-surface-variant">آیدی تلگرام مقصد</span>
                  <span className="text-body-md text-primary font-mono" dir="ltr">
                    {displayedOrder.telegramId || '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-outline-variant">
                  <span className="text-body-sm text-on-surface-variant">شماره تماس</span>
                  <span className="text-body-md text-on-surface font-mono tabular-nums" dir="ltr">
                    {displayedOrder.phone || 'ثبت نشده'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-outline-variant">
                  <span className="text-body-sm text-on-surface-variant">روش پرداخت</span>
                  <span className="text-body-md text-on-surface">
                    {displayedOrder.paymentMethod || 'کارت به کارت بانکی'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-outline-variant">
                  <span className="text-body-sm text-on-surface-variant">توضیحات</span>
                  <span className="text-body-sm text-on-surface-variant">
                    {displayedOrder.notes || 'ندارد'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate('profile')}
                  className="flex-1 inline-flex items-center justify-center gap-gutter-xs bg-surface-container-high border border-outline-variant text-on-surface px-gutter-md py-2.5 rounded font-label text-label-md hover:border-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    history
                  </span>
                  <span>تاریخچه خرید</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('storefront', { hash: 'shop' })}
                  className="flex-1 inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-gutter-md py-2.5 rounded font-label text-label-md hover:bg-primary-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add_shopping_cart
                  </span>
                  <span>سفارش جدید</span>
                </button>
              </div>
            </aside>
          </div>
        </div>
      )}
    </main>
  );
}
