import { useVelza } from '../context/VelzaContext';

export function Footer() {
  const { store, route, navigate } = useVelza();

  return (
    <footer className="border-t border-outline-variant bg-surface-container-lowest relative z-10">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-title-lg text-on-surface">VELZA MARKET</span>
            <span className="text-body-sm text-on-surface-variant">| ولزا مارکت</span>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            {store.siteContent.footerCopyright}
          </p>
        </div>

        {route === 'storefront' ? (
          <div className="flex flex-wrap items-center gap-gutter-lg text-body-sm text-on-surface-variant">
            <button
              type="button"
              onClick={() => navigate('storefront', { category: 'stars', hash: 'category-detail-stage' })}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              تلگرام استارز
            </button>
            <button
              type="button"
              onClick={() => navigate('storefront', { category: 'premium', hash: 'category-detail-stage' })}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              تلگرام پریمیوم
            </button>
            <button
              type="button"
              onClick={() => navigate('storefront', { category: 'gifts', hash: 'category-detail-stage' })}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              گیفت‌های استارزی
            </button>
            <button
              type="button"
              onClick={() => navigate('storefront', { category: 'config', hash: 'category-detail-stage' })}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              کانفیگ
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="text-primary hover:underline cursor-pointer"
            >
              پنل مدیریت
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-gutter-lg text-body-sm text-on-surface-variant">
            <button
              type="button"
              onClick={() => navigate('storefront')}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              فروشگاه
            </button>
            <button
              type="button"
              onClick={() => navigate('checkout')}
              className={`transition-colors cursor-pointer ${route === 'checkout' ? 'text-primary' : 'hover:text-primary'}`}
            >
              تسویه حساب
            </button>
            <button
              type="button"
              onClick={() => navigate('tracking')}
              className={`transition-colors cursor-pointer ${route === 'tracking' ? 'text-primary' : 'hover:text-primary'}`}
            >
              پیگیری سفارش
            </button>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className={`transition-colors cursor-pointer ${route === 'profile' ? 'text-primary' : 'hover:text-primary'}`}
            >
              پروفایل کاربری
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              پنل مدیریت
            </button>
          </div>
        )}
      </div>
    </footer>
  );
}
