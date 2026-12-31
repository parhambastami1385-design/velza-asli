import { useState } from 'react';
import { useVelza } from '../context/VelzaContext';
import { RoutePage } from '../types/velza';
import { formatFaNum } from '../utils/format';

export function Header() {
  const { route, navigate, cart, store } = useVelza();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ page: RoutePage; label: string; mobileLabel: string }> = [
    { page: 'storefront', label: 'فروشگاه', mobileLabel: 'فروشگاه' },
    { page: 'checkout', label: 'تسویه حساب', mobileLabel: 'تسویه حساب و پرداخت' },
    { page: 'tracking', label: 'پیگیری سفارش', mobileLabel: 'پیگیری سفارش' },
    { page: 'profile', label: 'پروفایل کاربری', mobileLabel: 'پروفایل کاربری' },
    { page: 'admin', label: 'پنل مدیریت', mobileLabel: 'ورود به پنل مدیریت' },
  ];

  const handleNav = (page: RoutePage) => {
    setMobileOpen(false);
    navigate(page);
  };

  return (
    <>
      {!store.storeEnabled && route === 'storefront' && (
        <div className="bg-error-container text-on-error-container border-b border-outline-variant px-gutter-md py-3 text-center relative z-30">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              info
            </span>
            <span className="font-label text-label-lg">
              فروشگاه در حال حاضر به صورت موقت غیرفعال است و ثبت سفارش جدید متوقف می‌باشد.
            </span>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-surface-dim/80 backdrop-blur-xl border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => handleNav('storefront')}
            className="flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-full text-right shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-title-md shrink-0">
              <span>V</span>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-headline text-title-md text-on-surface tracking-tight whitespace-nowrap">
                VELZA MARKET
              </span>
              <span className="font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                ولزا مارکت
              </span>
            </div>
          </button>

          <nav aria-label="منوی اصلی" className="hidden md:flex items-center gap-gutter-lg">
            {navItems.map((item) => {
              const active = route === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-primary'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => handleNav('checkout')}
              aria-label="انتقال به سبد خرید"
              className="inline-flex items-center gap-gutter-sm bg-surface-container-high text-on-surface border border-outline-variant px-gutter-md py-2 rounded-full font-label transition-colors duration-150 hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                shopping_bag
              </span>
              <span className="hidden sm:inline font-label text-label-lg">سبد خرید</span>
              <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-primary text-on-primary tabular-nums font-label text-label-sm">
                {formatFaNum(cart.length)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="باز کردن منو"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container text-on-surface border border-outline-variant hover:border-primary shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {mobileOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-surface-container-low/95 backdrop-blur-xl border-t border-outline-variant px-gutter-md py-gutter-md">
            <nav className="flex flex-col gap-gutter-sm">
              {navItems.map((item) => {
                const active = route === item.page;
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => handleNav(item.page)}
                    className={`py-2 text-right text-label-lg transition-colors ${
                      active || item.page === 'admin'
                        ? 'text-primary'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {item.mobileLabel}
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
