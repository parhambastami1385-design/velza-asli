import { useEffect, useMemo, useRef, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { getSeasonMeta } from '../components/SeasonalCanvas';
import { useVelza } from '../context/VelzaContext';
import { CATEGORY_IMAGES, HERO_LOGO_IMAGE } from '../data/defaults';
import { CategoryKey, GiftItem } from '../types/velza';
import { cleanTelegramUrl, formatFaNum, formatToman } from '../utils/format';

function GiftCard({
  gift,
  canBuyStore,
  onAdd,
}: {
  gift: GiftItem;
  canBuyStore: boolean;
  onAdd: (qty: number) => void;
}) {
  const [qty, setQty] = useState(1);
  const canBuy = canBuyStore && gift.enabled && gift.inStock;

  return (
    <article className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden flex flex-col justify-between h-full transition-colors duration-150 hover:bg-surface-container-high">
      <div className="p-gutter-lg flex flex-col gap-gutter-md flex-1 justify-between">
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-xs">
            <div className="w-14 h-14 rounded-lg bg-[#1A1B1E] border border-outline-variant overflow-hidden flex items-center justify-center shrink-0">
              <ResilientImage
                src={gift.image}
                alt={gift.name}
                className="w-full h-full object-cover"
                fallbackIcon="featured_seasonal_and_gifts"
              />
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant text-label-sm ${
                gift.inStock ? 'text-success' : 'text-error'
              }`}
            >
              {gift.inStock ? 'موجود' : 'ناموجود'}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h5 className="font-title text-title-md text-on-surface">{gift.name}</h5>
            <span className="text-body-sm text-on-surface-variant">
              {gift.description || 'گیفت استارزی تلگرام'}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-gutter-xs pt-1">
            <span className="text-body-sm text-on-surface-variant">قیمت واحد</span>
            <span className="font-headline text-title-md text-on-surface tabular-nums">
              {formatToman(gift.price)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label={`کاهش تعداد ${gift.name}`}
              className="w-9 h-9 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              -
            </button>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
              aria-label={`تعداد ${gift.name}`}
              className="flex-1 min-w-0 h-9 bg-surface-container-lowest border border-outline-variant rounded text-center text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q + 1))}
              aria-label={`افزایش تعداد ${gift.name}`}
              className="w-9 h-9 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              +
            </button>
          </div>

          <div className="flex items-center justify-between gap-gutter-xs">
            <span className="text-body-sm text-on-surface-variant">
              جمع (<span className="tabular-nums text-on-surface">{formatFaNum(qty)}</span> عدد)
            </span>
            <span className="font-headline text-title-md text-primary tabular-nums">
              {formatToman(qty * gift.price)}
            </span>
          </div>

          <button
            type="button"
            disabled={!canBuy}
            onClick={() => onAdd(qty)}
            className="w-full h-10 inline-flex items-center justify-center gap-1.5 bg-primary text-on-primary px-3 rounded font-label text-label-md hover:bg-primary-container active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-transform"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add_shopping_cart
            </span>
            <span>افزودن به سبد خرید</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function StorefrontPage() {
  const { store, cart, addToCart, navigate, selectedCategory, setSelectedCategory } = useVelza();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLDivElement | null>(null);

  const [starsQty, setStarsQty] = useState<number>(store.stars.minOrder);
  const [configGb, setConfigGb] = useState<number>(store.config.minGb);

  useEffect(() => {
    setStarsQty((prev) => (prev < store.stars.minOrder ? store.stars.minOrder : prev));
  }, [store.stars.minOrder]);

  useEffect(() => {
    setConfigGb((prev) => (prev < store.config.minGb ? store.config.minGb : prev));
  }, [store.config.minGb]);

  const seasonMeta = getSeasonMeta(store.seasonTheme);
  const supportUrl = cleanTelegramUrl(store.siteContent.supportTelegram);

  const cartGrandTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const giftGroups = useMemo(() => {
    const activeGifts = store.gifts.filter((g) => g.enabled);
    const prices = Array.from(new Set(activeGifts.map((g) => Number(g.price)))).sort((a, b) => a - b);
    return prices.map((price) => ({
      price,
      items: activeGifts.filter((g) => Number(g.price) === price),
    }));
  }, [store.gifts]);

  const openCategory = (key: CategoryKey, shouldScroll = true) => {
    setSelectedCategory(key);
    if (shouldScroll) {
      window.setTimeout(() => {
        stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  };

  const closeStage = () => {
    setSelectedCategory(null);
    window.setTimeout(() => {
      showcaseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const starsValid = starsQty >= store.stars.minOrder;
  const configValid = configGb >= store.config.minGb;

  const showcases: Array<{
    key: CategoryKey;
    kicker: string;
    title: string;
    quickLabel: string;
    tabLabel: string;
    image: string;
    alt: string;
    fallbackIcon: string;
  }> = [
    {
      key: 'stars',
      kicker: 'محصول دیجیتال تلگرام',
      title: 'تلگرام استارز',
      quickLabel: '۱. تلگرام استارز',
      tabLabel: 'استارز',
      image: CATEGORY_IMAGES.stars,
      alt: 'تلگرام استارز ولزا مارکت',
      fallbackIcon: 'star',
    },
    {
      key: 'premium',
      kicker: 'اشتراک رسمی و آنی',
      title: 'تلگرام پریمیوم',
      quickLabel: '۲. تلگرام پریمیوم',
      tabLabel: 'پریمیوم',
      image: CATEGORY_IMAGES.premium,
      alt: 'تلگرام پریمیوم ولزا مارکت',
      fallbackIcon: 'workspace_premium',
    },
    {
      key: 'gifts',
      kicker: 'کلکسیون هدایای تلگرام',
      title: 'گیفت‌های استارزی',
      quickLabel: '۳. گیفت‌های استارزی',
      tabLabel: 'گیفت‌ها',
      image: CATEGORY_IMAGES.gifts,
      alt: 'گیفت‌های استارزی ولزا مارکت',
      fallbackIcon: 'featured_seasonal_and_gifts',
    },
    {
      key: 'config',
      kicker: 'سرویس اختصاصی پرسرعت',
      title: 'قند شکن',
      quickLabel: '۴. قند شکن',
      tabLabel: 'قند شکن',
      image: CATEGORY_IMAGES.config,
      alt: 'قند شکن ولزا مارکت',
      fallbackIcon: 'dns',
    },
  ];

  return (
    <main id="top" className="flex-1 pb-24">
      {/* Apple-Inspired Centered Editorial Hero */}
      <section className="border-b border-outline-variant bg-surface-container-lowest/20">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-16 sm:py-20 lg:py-24 flex flex-col items-center text-center gap-gutter-xl">
          <div className="flex flex-col items-center gap-gutter-md max-w-3xl">
            <div className="inline-flex items-center gap-gutter-sm px-4 py-1.5 rounded-full bg-surface-container/80 backdrop-blur-md border border-outline-variant">
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                {seasonMeta.icon}
              </span>
              <span className="font-label text-label-md text-on-surface-variant">
                {seasonMeta.heroBadge}
              </span>
            </div>

            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance tracking-tight">
              {store.siteContent.heroTitle}
            </h1>

            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
              {store.siteContent.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-sm">
              <a
                href="#shop"
                className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-xl py-3.5 rounded-full font-label transition-transform duration-150 hover:bg-primary-container active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  storefront
                </span>
                <span className="font-label text-label-lg">ورود به فروشگاه</span>
              </a>
              <a
                href="#support"
                className="inline-flex items-center justify-center gap-gutter-sm bg-surface-container/80 backdrop-blur-md text-on-surface border border-outline-variant px-gutter-xl py-3.5 rounded-full font-label transition-colors duration-150 hover:bg-surface-container-high hover:border-primary"
              >
                <span className="font-label text-label-lg">ارتباط با پشتیبانی</span>
              </a>
            </div>
          </div>

          <div className="w-full max-w-md mx-auto">
            <div className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-xl overflow-hidden">
              <div className="relative py-10 px-gutter-lg flex items-center justify-center bg-surface-container-lowest/60">
                <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-primary/15 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none"
                  />
                  <div className="velza-logo-float relative w-52 h-52 sm:w-60 sm:h-60 rounded-full overflow-hidden border border-primary/30 bg-surface-container-lowest shadow-2xl">
                    <ResilientImage
                      src={HERO_LOGO_IMAGE}
                      alt="لوگوی سه‌بعدی ولزا مارکت"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      fallbackIcon="diamond"
                    />
                  </div>
                </div>
              </div>
              <div className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md border-t border-outline-variant bg-surface-container-low/90">
                <div className="flex flex-col items-start gap-0.5">
                  <span className="text-label-sm text-on-surface-variant">کانال رسمی تلگرام</span>
                  <span className="font-mono text-title-md text-primary" dir="ltr">
                    @velza_market
                  </span>
                </div>
                <a
                  href="https://t.me/velza_market"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-gutter-xs px-4 py-2 rounded-full bg-surface-container border border-outline-variant text-label-md text-on-surface hover:border-primary hover:text-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    send
                  </span>
                  <span>عضویت در چنل</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop Section (4 Categories) */}
      <section id="shop" className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-section flex flex-col gap-16">
        <div className="flex flex-col items-center text-center gap-gutter-md border-b border-outline-variant pb-gutter-xl">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-lg text-on-surface tracking-tight">
              فروشگاه ولزا مارکت
            </h2>
            <p className="text-body-md text-on-surface-variant">
              دسته محصول مورد نظر خود را انتخاب کنید و سفارش را به سبد خرید بیفزایید.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            {showcases.map((sc) => (
              <button
                key={sc.key}
                type="button"
                onClick={() => openCategory(sc.key, true)}
                className={`px-4 py-2 rounded-full border text-label-md transition-colors cursor-pointer ${
                  selectedCategory === sc.key
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container border-outline-variant text-on-surface hover:border-primary'
                }`}
              >
                {sc.quickLabel}
              </button>
            ))}
          </div>
        </div>

        {/* 2x2 Showcase Grid */}
        <div ref={showcaseRef} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl">
          {showcases.map((sc) => (
            <article
              key={sc.key}
              onClick={() => openCategory(sc.key, true)}
              className="group cursor-pointer bg-surface-container/90 border border-outline-variant rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-primary/60"
            >
              <div className="p-gutter-lg sm:p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
                <span className="text-label-md text-on-surface-variant">{sc.kicker}</span>
                <h3 className="font-headline text-headline-md text-on-surface">{sc.title}</h3>
                <button
                  type="button"
                  className="mt-gutter-xs inline-flex items-center gap-gutter-xs bg-primary text-on-primary px-gutter-lg py-2.5 rounded-full font-label text-label-lg transition-transform group-hover:bg-primary-container cursor-pointer"
                >
                  <span>انتخاب و مشاهده جزئیات</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
              </div>
              <div className="apple-reveal px-gutter-lg pb-gutter-lg">
                <div className="aspect-video w-full rounded-lg overflow-hidden bg-surface-container-lowest border border-outline-variant">
                  <ResilientImage
                    src={sc.image}
                    alt={sc.alt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackIcon={sc.fallbackIcon}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Progressive Category Detail Stage */}
        {selectedCategory && (
          <div id="category-detail-stage" ref={stageRef} className="scroll-mt-24 flex flex-col gap-gutter-xl">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md bg-surface-container-low border border-outline-variant rounded-xl px-gutter-lg py-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-xs">
                {showcases.map((sc) => {
                  const active = selectedCategory === sc.key;
                  return (
                    <button
                      key={sc.key}
                      type="button"
                      onClick={() => openCategory(sc.key, false)}
                      className={
                        active
                          ? 'px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-label-md font-label cursor-pointer'
                          : 'px-3.5 py-1.5 rounded-full border border-outline-variant text-label-md text-on-surface-variant hover:border-primary cursor-pointer'
                      }
                    >
                      {sc.tabLabel}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={closeStage}
                className="inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant text-label-md text-on-surface hover:border-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
                <span>بستن جزئیات</span>
              </button>
            </div>

            {/* CATEGORY 1: TELEGRAM STARS */}
            {selectedCategory === 'stars' && (
              <section id="cat-stars" className="scroll-mt-24">
                <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
                    <div className="lg:col-span-6 flex flex-col gap-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <div className="w-10 h-10 rounded-md bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-headline-sm material-symbols-filled" aria-hidden="true">
                            star
                          </span>
                        </div>
                        <div>
                          <h3 className="font-headline text-headline-md text-on-surface">
                            تلگرام استارز (Telegram Stars)
                          </h3>
                          <span
                            className={`text-label-sm ${
                              store.stars.enabled ? 'text-success' : 'text-error'
                            }`}
                          >
                            {store.stars.enabled ? 'فعال و آماده ثبت سفارش' : 'موقتاً غیرفعال'}
                          </span>
                        </div>
                      </div>
                      <p className="text-body-md text-on-surface-variant text-pretty">
                        {store.stars.description}
                      </p>
                      <div className="grid grid-cols-2 gap-gutter-md pt-gutter-xs">
                        <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
                          <span className="block text-label-sm text-on-surface-variant mb-1">
                            قیمت هر استارز
                          </span>
                          <span className="font-title text-title-lg text-primary tabular-nums">
                            {formatToman(store.stars.pricePerUnit)}
                          </span>
                        </div>
                        <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
                          <span className="block text-label-sm text-on-surface-variant mb-1">
                            حداقل سفارش
                          </span>
                          <span className="font-title text-title-lg text-on-surface tabular-nums">
                            {formatFaNum(store.stars.minOrder)} استارز
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-6 bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                        <label htmlFor="stars-qty-input" className="font-label text-label-lg text-on-surface">
                          تعداد استارز مورد نظر
                        </label>
                        <div className="flex items-center gap-gutter-xs">
                          {[50, 100, 150, 200].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setStarsQty(Math.max(store.stars.minOrder, preset))}
                              className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant text-label-sm text-on-surface-variant hover:text-primary hover:border-primary tabular-nums cursor-pointer"
                            >
                              {formatFaNum(preset)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => setStarsQty((q) => Math.max(store.stars.minOrder, q - 1))}
                          aria-label="کاهش تعداد استارز"
                          className="w-12 h-12 rounded bg-surface-container border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined" aria-hidden="true">
                            remove
                          </span>
                        </button>
                        <input
                          id="stars-qty-input"
                          type="number"
                          min={store.stars.minOrder}
                          step={1}
                          value={starsQty}
                          onChange={(e) => setStarsQty(parseInt(e.target.value, 10) || 0)}
                          className="flex-1 min-w-0 h-12 bg-surface-container-lowest border border-outline-variant rounded text-center font-headline text-headline-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setStarsQty((q) => Math.max(store.stars.minOrder, q) + 1)}
                          aria-label="افزایش تعداد استارز"
                          className="w-12 h-12 rounded bg-surface-container border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined" aria-hidden="true">
                            add
                          </span>
                        </button>
                      </div>

                      {!starsValid && (
                        <p role="alert" className="text-body-sm text-error">
                          حداقل تعداد سفارش {formatFaNum(store.stars.minOrder)} استارز است.
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
                        <span className="text-body-md text-on-surface-variant">
                          مبلغ نهایی (<span className="text-on-surface tabular-nums">{formatFaNum(starsQty)}</span>{' '}
                          استارز)
                        </span>
                        <span className="font-headline text-headline-sm text-primary tabular-nums">
                          {formatToman(starsQty * store.stars.pricePerUnit)}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!starsValid || !store.storeEnabled || !store.stars.enabled}
                        onClick={() =>
                          addToCart({
                            id: 'stars-custom',
                            type: 'stars',
                            name: 'تلگرام استارز (Telegram Stars)',
                            meta: 'تعداد قابل ویرایش بدون محدودیت مضرب',
                            unitPrice: store.stars.pricePerUnit,
                            quantity: starsQty,
                            minQuantity: store.stars.minOrder,
                            unitLabel: 'استارز',
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3.5 rounded-full font-label transition-transform duration-150 hover:bg-primary-container active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          add_shopping_cart
                        </span>
                        <span className="font-label text-label-lg">افزودن به سبد خرید</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* CATEGORY 2: TELEGRAM PREMIUM */}
            {selectedCategory === 'premium' && (
              <section id="cat-premium" className="scroll-mt-24 flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-primary text-headline-md material-symbols-filled" aria-hidden="true">
                      workspace_premium
                    </span>
                    <h3 className="font-headline text-headline-md text-on-surface">
                      تلگرام پریمیوم (Telegram Premium)
                    </h3>
                  </div>
                  <p className="text-body-md text-on-surface-variant">
                    ۶ پلن رسمی اشتراک تلگرام پریمیوم با انتخاب مدت زمان و تعداد بوست کانال.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
                  {store.premium.map((plan) => {
                    const canBuy = store.storeEnabled && plan.enabled;
                    return (
                      <article
                        key={plan.id}
                        className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full transition-colors duration-150 hover:bg-surface-container-high"
                      >
                        <header className="flex flex-col gap-gutter-sm">
                          <div className="flex items-center justify-between gap-gutter-sm">
                            <span className="px-2.5 py-1 rounded-full bg-surface-container-high border border-outline-variant text-label-sm text-primary">
                              {plan.duration}
                            </span>
                            <span className="text-label-sm text-on-surface-variant">{plan.boosts}</span>
                          </div>
                          <h4 className="font-title text-title-lg text-on-surface">{plan.name}</h4>
                        </header>

                        <div className="flex items-baseline justify-between gap-gutter-sm pt-gutter-xs">
                          <span className="text-body-sm text-on-surface-variant">مبلغ اشتراک</span>
                          <span className="font-headline text-headline-sm text-primary tabular-nums">
                            {formatToman(plan.price)}
                          </span>
                        </div>

                        <footer className="pt-gutter-sm border-t border-outline-variant">
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() =>
                              addToCart({
                                id: plan.id,
                                type: 'premium',
                                name: plan.name,
                                meta: `${plan.duration} • ${plan.boosts}`,
                                unitPrice: plan.price,
                                quantity: 1,
                                minQuantity: 1,
                                unitLabel: 'عدد',
                              })
                            }
                            className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-md py-3 rounded-full font-label transition-transform duration-150 hover:bg-primary-container active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              add_shopping_cart
                            </span>
                            <span className="font-label text-label-lg">
                              {plan.enabled ? 'افزودن به سبد خرید' : 'ناموجود'}
                            </span>
                          </button>
                        </footer>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* CATEGORY 3: TELEGRAM GIFTS */}
            {selectedCategory === 'gifts' && (
              <section id="cat-gifts" className="scroll-mt-24 flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-primary text-headline-md material-symbols-filled" aria-hidden="true">
                      featured_seasonal_and_gifts
                    </span>
                    <h3 className="font-headline text-headline-md text-on-surface">
                      گیفت‌های استارزی (Telegram Gifts)
                    </h3>
                  </div>
                  <p className="text-body-md text-on-surface-variant">
                    مجموعه کامل گیفت‌های استارزی تلگرام در چهار رده قیمتی، آماده ارسال به اکانت مقصد.
                  </p>
                </div>

                <div className="flex flex-col gap-gutter-xl">
                  {giftGroups.map((group) => (
                    <div key={group.price} className="flex flex-col gap-gutter-md">
                      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                        <h4 className="font-headline text-title-lg text-on-surface">
                          گیفت‌های گروه{' '}
                          <span className="text-primary tabular-nums">{formatToman(group.price)}</span>
                        </h4>
                        <span className="text-label-sm text-on-surface-variant tabular-nums">
                          {formatFaNum(group.items.length)} مدل
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
                        {group.items.map((gift) => (
                          <GiftCard
                            key={gift.id}
                            gift={gift}
                            canBuyStore={store.storeEnabled}
                            onAdd={(qty) =>
                              addToCart({
                                id: gift.id,
                                type: 'gift',
                                name: gift.name,
                                meta: 'گیفت استارزی تلگرام',
                                unitPrice: gift.price,
                                quantity: qty,
                                minQuantity: 1,
                                unitLabel: 'عدد',
                              })
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* CATEGORY 4: CONFIG */}
            {selectedCategory === 'config' && (
              <section id="cat-config" className="scroll-mt-24">
                <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
                    <div className="lg:col-span-6 flex flex-col gap-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <div className="w-10 h-10 rounded-md bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                            dns
                          </span>
                        </div>
                        <div>
                          <h3 className="font-headline text-headline-md text-on-surface">
                            قند شکن (Config)
                          </h3>
                          <span
                            className={`text-label-sm ${
                              store.config.enabled ? 'text-success' : 'text-error'
                            }`}
                          >
                            {store.config.enabled ? 'فعال و آماده تحویل' : 'موقتاً غیرفعال'}
                          </span>
                        </div>
                      </div>
                      <p className="text-body-md text-on-surface-variant text-pretty">
                        {store.config.description}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md pt-gutter-xs">
                        <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
                          <span className="block text-label-sm text-on-surface-variant mb-1">
                            قیمت هر گیگابایت
                          </span>
                          <span className="font-title text-title-md text-primary tabular-nums">
                            {formatToman(store.config.pricePerGb)}
                          </span>
                        </div>
                        <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
                          <span className="block text-label-sm text-on-surface-variant mb-1">
                            مدت اعتبار
                          </span>
                          <span className="font-title text-title-md text-on-surface">نامحدود</span>
                        </div>
                        <div className="col-span-2 sm:col-span-1 bg-surface-container-low border border-outline-variant rounded p-gutter-md">
                          <span className="block text-label-sm text-on-surface-variant mb-1">
                            تعداد کاربران
                          </span>
                          <span className="font-title text-title-md text-on-surface">نامحدود</span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-6 bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                        <label htmlFor="config-gb-input" className="font-label text-label-lg text-on-surface">
                          حجم انتخابی (گیگابایت)
                        </label>
                        <div className="flex items-center gap-gutter-xs">
                          {[10, 20, 50, 100].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setConfigGb(Math.max(store.config.minGb, preset))}
                              className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant text-label-sm text-on-surface-variant hover:text-primary hover:border-primary tabular-nums cursor-pointer"
                            >
                              {formatFaNum(preset)} GB
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => setConfigGb((g) => Math.max(store.config.minGb, g - 1))}
                          aria-label="کاهش حجم کانفیگ"
                          className="w-12 h-12 rounded bg-surface-container border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined" aria-hidden="true">
                            remove
                          </span>
                        </button>
                        <input
                          id="config-gb-input"
                          type="number"
                          min={store.config.minGb}
                          step={1}
                          value={configGb}
                          onChange={(e) => setConfigGb(parseInt(e.target.value, 10) || 0)}
                          className="flex-1 min-w-0 h-12 bg-surface-container-lowest border border-outline-variant rounded text-center font-headline text-headline-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setConfigGb((g) => Math.max(store.config.minGb, g) + 1)}
                          aria-label="افزایش حجم کانفیگ"
                          className="w-12 h-12 rounded bg-surface-container border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined" aria-hidden="true">
                            add
                          </span>
                        </button>
                      </div>

                      {!configValid && (
                        <p role="alert" className="text-body-sm text-error">
                          حداقل حجم خرید {formatFaNum(store.config.minGb)} گیگابایت است.
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
                        <span className="text-body-md text-on-surface-variant">
                          مبلغ نهایی (<span className="text-on-surface tabular-nums">{formatFaNum(configGb)}</span>{' '}
                          گیگابایت)
                        </span>
                        <span className="font-headline text-headline-sm text-primary tabular-nums">
                          {formatToman(configGb * store.config.pricePerGb)}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!configValid || !store.storeEnabled || !store.config.enabled}
                        onClick={() =>
                          addToCart({
                            id: 'config-custom',
                            type: 'config',
                            name: 'کانفیگ اختصاصی (Config)',
                            meta: 'مدت اعتبار: نامحدود • کاربران: نامحدود',
                            unitPrice: store.config.pricePerGb,
                            quantity: configGb,
                            minQuantity: store.config.minGb,
                            unitLabel: 'گیگابایت',
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3.5 rounded-full font-label transition-transform duration-150 hover:bg-primary-container active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          add_shopping_cart
                        </span>
                        <span className="font-label text-label-lg">افزودن به سبد خرید</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* Go To Cart Banner */}
        <section id="go-to-cart-banner" className="scroll-mt-24">
          <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <div className="w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  shopping_bag
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-lg text-on-surface">تکمیل خرید و ارسال رسید</h3>
                <p className="text-body-sm text-on-surface-variant tabular-nums text-balance">
                  {cart.length === 0
                    ? 'پس از انتخاب سفارش‌ها، برای بررسی سبد خرید، پرداخت و ارسال رسید به صفحه سبد خرید منتقل شوید.'
                    : `${formatFaNum(cart.length)} محصول به ارزش ${formatToman(cartGrandTotal)} در سبد خرید شماست — برای ثبت و ارسال رسید به سبد خرید بروید.`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('checkout')}
              className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-xl py-3.5 rounded-full font-label transition-transform duration-150 hover:bg-primary-container active:scale-[0.98] shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_cart_checkout
              </span>
              <span className="font-label text-label-lg">انتقال به سبد خرید</span>
            </button>
          </div>
        </section>
      </section>

      {/* About VELZA Section */}
      <section id="about" className="border-t border-outline-variant bg-surface-container-lowest scroll-mt-20">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-lg text-on-surface">درباره ولزا مارکت</h2>
            <p className="text-body-lg text-on-surface-variant text-pretty">
              {store.siteContent.aboutText}
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
            <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-headline-sm" aria-hidden="true">
                bolt
              </span>
              <h3 className="font-title text-title-md text-on-surface">محاسبه لحظه‌ای</h3>
              <p className="text-body-sm text-on-surface-variant">
                قیمت استارز و کانفیگ بر اساس تعداد و حجم دقیق شما محاسبه می‌شود.
              </p>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-headline-sm" aria-hidden="true">
                verified_user
              </span>
              <h3 className="font-title text-title-md text-on-surface">تحویل رسمی</h3>
              <p className="text-body-sm text-on-surface-variant">
                فعال‌سازی ایمن پریمیوم، استارز و گیفت روی آیدی تلگرام شما.
              </p>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-headline-sm" aria-hidden="true">
                support_agent
              </span>
              <h3 className="font-title text-title-md text-on-surface">پشتیبانی مستقیم</h3>
              <p className="text-body-sm text-on-surface-variant">
                پاسخگویی سریع در تلگرام برای پیگیری و راهنمایی سفارش‌ها.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ & Delivery Rules Section */}
      <section id="faq" className="border-t border-outline-variant scroll-mt-20">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-4 flex flex-col gap-gutter-sm">
            <span className="text-label-md text-primary">راهنمای خرید و شفافیت</span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              سوالات متداول و قوانین تحویل
            </h2>
            <p className="text-body-md text-on-surface-variant text-pretty">
              پیش از ثبت سفارش، پاسخ مهم‌ترین پرسش‌ها درباره زمان تحویل، امنیت حساب و نحوه پیگیری را مرور کنید.
            </p>
            <a
              href="#support"
              className="inline-flex items-center gap-gutter-xs text-label-lg text-primary hover:underline pt-gutter-xs w-fit"
            >
              <span>سوال دیگری دارید؟ گفتگو با پشتیبانی</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
            </a>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-gutter-sm">
            <details
              open
              className="group bg-surface-container border border-outline-variant rounded-lg transition-colors open:border-primary/60"
            >
              <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none select-none">
                <span className="font-title text-title-md text-on-surface">
                  زمان تحویل سفارش‌های استارز، پریمیوم، گیفت و کانفیگ چقدر است؟
                </span>
                <span
                  className="material-symbols-outlined text-on-surface-variant transition-transform duration-150 group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <div className="px-gutter-lg pb-gutter-lg pt-gutter-md text-body-md text-on-surface-variant border-t border-outline-variant/60">
                سفارش‌های استارز، گیفت و کانفیگ معمولاً بلافاصله پس از تایید پرداخت (بین ۵ تا ۱۵ دقیقه) و اشتراک‌های تلگرام پریمیوم به‌صورت رسمی در کمتر از ۳۰ دقیقه روی آیدی تلگرام شما فعال می‌شوند.
              </div>
            </details>

            <details className="group bg-surface-container border border-outline-variant rounded-lg transition-colors open:border-primary/60">
              <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none select-none">
                <span className="font-title text-title-md text-on-surface">
                  آیا برای فعال‌سازی محصولات نیاز به رمز عبور یا ورود به اکانت است؟
                </span>
                <span
                  className="material-symbols-outlined text-on-surface-variant transition-transform duration-150 group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <div className="px-gutter-lg pb-gutter-lg pt-gutter-md text-body-md text-on-surface-variant border-t border-outline-variant/60">
                خیر؛ تمام سفارش‌های استارز، پریمیوم و گیفت‌های کلکسیونی صرفاً با داشتن آیدی تلگرام (Username) و به‌صورت کاملاً رسمی ارسال می‌شوند و به هیچ عنوان نیازی به رمز عبور یا کد تایید شما نیست.
              </div>
            </details>

            <details className="group bg-surface-container border border-outline-variant rounded-lg transition-colors open:border-primary/60">
              <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none select-none">
                <span className="font-title text-title-md text-on-surface">
                  نحوه ثبت سفارش، ارسال فیش واریزی و پیگیری وضعیت چگونه است؟
                </span>
                <span
                  className="material-symbols-outlined text-on-surface-variant transition-transform duration-150 group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <div className="px-gutter-lg pb-gutter-lg pt-gutter-md text-body-md text-on-surface-variant border-t border-outline-variant/60">
                پس از افزودن محصولات به سبد خرید، در صفحه تسویه حساب می‌توانید مبلغ را کارت‌به‌کارت کرده و تصویر فیش را مستقیماً آپلود کنید. پس از ثبت، یک کد رهگیری اختصاصی دریافت می‌کنید که در بخش «پیگیری سفارش» و «پروفایل کاربری» قابل مشاهده است.
              </div>
            </details>

            <details className="group bg-surface-container border border-outline-variant rounded-lg transition-colors open:border-primary/60">
              <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none select-none">
                <span className="font-title text-title-md text-on-surface">
                  قوانین اصلاح آیدی و بازگشت وجه در صورت بروز مشکل چیست؟
                </span>
                <span
                  className="material-symbols-outlined text-on-surface-variant transition-transform duration-150 group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <div className="px-gutter-lg pb-gutter-lg pt-gutter-md text-body-md text-on-surface-variant border-t border-outline-variant/60">
                در صورتی که پیش از ارسال سفارش متوجه اشتباه بودن آیدی تلگرام شدید، فوراً با پشتیبانی{' '}
                <span className="font-mono text-primary" dir="ltr">
                  {store.siteContent.supportTelegram}
                </span>{' '}
                تماس بگیرید تا اصلاح شود. همچنین در صورت عدم امکان تحویل از سمت فروشگاه، کل مبلغ بدون کسر کارمزد عودت داده می‌شود.
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section id="support" className="border-t border-outline-variant scroll-mt-20">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-section">
          <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm max-w-prose">
              <h2 className="font-headline text-headline-md text-on-surface">پشتیبانی ولزا مارکت</h2>
              <p className="text-body-md text-on-surface-variant">{store.siteContent.supportText}</p>
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <span className="text-body-sm text-on-surface-variant">آیدی پشتیبانی:</span>
                <span className="font-mono text-mono-md text-primary" dir="ltr">
                  {store.siteContent.supportTelegram}
                </span>
              </div>
            </div>
            <a
              href={supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-xl py-3.5 rounded-full font-label transition-transform duration-150 hover:bg-primary-container active:scale-[0.98] shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                send
              </span>
              <span className="font-label text-label-lg">گفتگو در تلگرام</span>
            </a>
          </div>
        </div>
      </section>

      {/* Floating Go-To-Cart Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl bg-surface-container-highest/90 backdrop-blur-xl border border-primary/50 rounded-full px-gutter-lg py-3 flex flex-wrap items-center justify-between gap-gutter-md shadow-lg">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-9 h-9 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-label-md text-on-surface tabular-nums">
                {formatFaNum(cart.length)} محصول در سبد خرید
              </span>
              <span className="text-body-sm text-primary font-headline tabular-nums">
                {formatToman(cartGrandTotal)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('checkout')}
            className="inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-gutter-lg py-2.5 rounded-full font-label text-label-lg hover:bg-primary-container transition-transform active:scale-[0.98] shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shopping_cart_checkout
            </span>
            <span>انتقال به سبد خرید</span>
          </button>
        </div>
      )}
    </main>
  );
}
