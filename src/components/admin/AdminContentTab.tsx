import React, { useState } from 'react';
import { DigiPayLogo, SnappPayLogo } from '../PaymentLogos';
import { getSeasonMeta, SeasonalCanvas } from '../SeasonalCanvas';
import { useVelza } from '../../context/VelzaContext';
import { DEFAULT_STORE } from '../../data/defaults';
import { SeasonIntensity, SeasonSpeed, SeasonTheme } from '../../types/velza';
import { formatFaNum, formatToman } from '../../utils/format';

export function AdminContentTab() {
  const {
    store,
    updateStore,
    resetStoreDefaults,
    smsLogs,
    sendOrderSms,
    setAdminPassword,
    showToast,
  } = useVelza();

  const [heroTitle, setHeroTitle] = useState(store.siteContent.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(store.siteContent.heroSubtitle);
  const [aboutText, setAboutText] = useState(store.siteContent.aboutText);
  const [supportTelegram, setSupportTelegram] = useState(store.siteContent.supportTelegram);
  const [footerCopyright, setFooterCopyright] = useState(store.siteContent.footerCopyright);
  const [supportText, setSupportText] = useState(store.siteContent.supportText);

  const [seasonTheme, setSeasonTheme] = useState<SeasonTheme>(store.seasonTheme || 'winter');
  const [seasonIntensity, setSeasonIntensity] = useState<SeasonIntensity>(store.seasonIntensity || 'medium');
  const [seasonSpeed, setSeasonSpeed] = useState<SeasonSpeed>(store.seasonSpeed || 'normal');

  const [cardNumber, setCardNumber] = useState(store.payment.cardNumber);
  const [cardOwner, setCardOwner] = useState(store.payment.cardOwner);
  const [gatewayEnabled, setGatewayEnabled] = useState(store.payment.gatewayEnabled);
  const [gatewayName, setGatewayName] = useState(store.payment.gatewayName);
  const [gatewayUrl, setGatewayUrl] = useState(store.payment.gatewayUrl);
  const [digipayEnabled, setDigipayEnabled] = useState(store.payment.digipayEnabled);
  const [digipayUrl, setDigipayUrl] = useState(store.payment.digipayUrl || DEFAULT_STORE.payment.digipayUrl);
  const [snapppayEnabled, setSnapppayEnabled] = useState(store.payment.snapppayEnabled);
  const [snapppayUrl, setSnapppayUrl] = useState(store.payment.snapppayUrl || DEFAULT_STORE.payment.snapppayUrl);
  const [installmentFee, setInstallmentFee] = useState(store.payment.installmentFeePercent ?? 15);

  const [smsAdminEnabled, setSmsAdminEnabled] = useState(store.smsNotify.adminEnabled !== false);
  const [smsCustomerEnabled, setSmsCustomerEnabled] = useState(store.smsNotify.customerEnabled !== false);
  const [smsSender, setSmsSender] = useState(store.smsNotify.senderLine || '30005088');

  const [smsPhone, setSmsPhone] = useState(store.smsAuth.adminPhone || DEFAULT_STORE.smsAuth.adminPhone);
  const [smsApiUrl, setSmsApiUrl] = useState(store.smsAuth.apiUrl || '');
  const [smsApiKey, setSmsApiKey] = useState(store.smsAuth.apiKey || '');

  const [newPass, setNewPass] = useState('');

  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'fixed'>('percent');
  const [newCouponVal, setNewCouponVal] = useState('');

  const previewMeta = getSeasonMeta(seasonTheme);
  const intensityLabel =
    seasonIntensity === 'low' ? 'شدت ملایم' : seasonIntensity === 'high' ? 'شدت پرتراکم' : 'شدت متعادل';
  const speedLabel =
    seasonSpeed === 'slow' ? 'سرعت آرام' : seasonSpeed === 'fast' ? 'سرعت تند' : 'سرعت استاندارد';

  const handleSaveContent = (e: React.FormEvent) => {
    e.preventDefault();
    updateStore(
      (prev) => ({
        ...prev,
        seasonTheme,
        seasonIntensity,
        seasonSpeed,
        siteContent: {
          heroTitle: heroTitle.trim(),
          heroSubtitle: heroSubtitle.trim(),
          aboutText: aboutText.trim(),
          supportTelegram: supportTelegram.trim(),
          footerCopyright: footerCopyright.trim(),
          supportText: supportText.trim(),
        },
        payment: {
          cardNumber: cardNumber.trim(),
          cardOwner: cardOwner.trim(),
          gatewayEnabled,
          gatewayName: gatewayName.trim() || 'درگاه پرداخت آنلاین',
          gatewayUrl: gatewayUrl.trim(),
          digipayEnabled,
          digipayUrl: digipayUrl.trim() || DEFAULT_STORE.payment.digipayUrl,
          snapppayEnabled,
          snapppayUrl: snapppayUrl.trim() || DEFAULT_STORE.payment.snapppayUrl,
          installmentFeePercent: Math.max(0, Math.min(100, Number(installmentFee) || 15)),
        },
        smsNotify: {
          adminEnabled: smsAdminEnabled,
          customerEnabled: smsCustomerEnabled,
          senderLine: smsSender.trim() || '30005088',
        },
        smsAuth: {
          adminPhone: smsPhone.trim() || DEFAULT_STORE.smsAuth.adminPhone,
          apiUrl: smsApiUrl.trim(),
          apiKey: smsApiKey.trim(),
        },
      }),
      'محتوای سایت و تنظیمات پرداخت ذخیره شد'
    );

    if (newPass.trim()) {
      setAdminPassword(newPass.trim());
      setNewPass('');
    }
  };

  const handleReset = () => {
    resetStoreDefaults();
    setHeroTitle(DEFAULT_STORE.siteContent.heroTitle);
    setHeroSubtitle(DEFAULT_STORE.siteContent.heroSubtitle);
    setAboutText(DEFAULT_STORE.siteContent.aboutText);
    setSupportTelegram(DEFAULT_STORE.siteContent.supportTelegram);
    setFooterCopyright(DEFAULT_STORE.siteContent.footerCopyright);
    setSupportText(DEFAULT_STORE.siteContent.supportText);
    setSeasonTheme(DEFAULT_STORE.seasonTheme);
    setSeasonIntensity(DEFAULT_STORE.seasonIntensity);
    setSeasonSpeed(DEFAULT_STORE.seasonSpeed);
    setCardNumber(DEFAULT_STORE.payment.cardNumber);
    setCardOwner(DEFAULT_STORE.payment.cardOwner);
    setGatewayEnabled(DEFAULT_STORE.payment.gatewayEnabled);
    setGatewayName(DEFAULT_STORE.payment.gatewayName);
    setGatewayUrl(DEFAULT_STORE.payment.gatewayUrl);
    setDigipayEnabled(DEFAULT_STORE.payment.digipayEnabled);
    setDigipayUrl(DEFAULT_STORE.payment.digipayUrl);
    setSnapppayEnabled(DEFAULT_STORE.payment.snapppayEnabled);
    setSnapppayUrl(DEFAULT_STORE.payment.snapppayUrl);
    setInstallmentFee(DEFAULT_STORE.payment.installmentFeePercent);
    setSmsAdminEnabled(DEFAULT_STORE.smsNotify.adminEnabled);
    setSmsCustomerEnabled(DEFAULT_STORE.smsNotify.customerEnabled);
    setSmsSender(DEFAULT_STORE.smsNotify.senderLine);
    setSmsPhone(DEFAULT_STORE.smsAuth.adminPhone);
    setSmsApiUrl('');
    setSmsApiKey('');
  };

  const handleTestSms = () => {
    const target = smsPhone.trim() || DEFAULT_STORE.smsAuth.adminPhone;
    const msg = 'پیامک تست از پنل مدیریت VELZA MARKET — اطلاع‌رسانی پیامکی سفارش‌های جدید فعال است.';
    sendOrderSms(target, true, 'تست اتصال پیامک مدیر', msg);
    showToast(
      smsApiUrl.trim()
        ? 'پیامک تست به شماره ثبت‌شده مدیر ارسال و در گزارش ثبت شد'
        : 'پیامک تست در گزارش ثبت شد (برای ارسال مخابراتی، آدرس API پنل پیامک را وارد کنید)'
    );
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCouponCode.trim().toUpperCase();
    const val = parseInt(newCouponVal, 10) || 0;
    if (!code || val <= 0) return;
    updateStore(
      (prev) => ({
        ...prev,
        coupons: [...(prev.coupons || []), { code, type: newCouponType, value: val, enabled: true }],
      }),
      'کد تخفیف جدید اضافه شد'
    );
    setNewCouponCode('');
    setNewCouponVal('');
  };

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div>
        <h2 className="font-headline text-headline-lg text-on-surface">
          محتوای سایت و تنظیمات امنیتی
        </h2>
        <p className="text-body-md text-on-surface-variant">
          ویرایش متن معرفی، اطلاعات پشتیبانی تلگرام، فوتر و رمز عبور پنل مدیریت.
        </p>
      </div>

      <form
        onSubmit={handleSaveContent}
        className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md max-w-3xl"
      >
        <label className="flex flex-col gap-gutter-xs">
          <span className="text-label-md text-on-surface">تیتر اصلی بخش معرفی (Hero)</span>
          <input
            type="text"
            required
            value={heroTitle}
            onChange={(e) => setHeroTitle(e.target.value)}
            className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="text-label-md text-on-surface">توضیح کوتاه بخش معرفی</span>
          <textarea
            rows={2}
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
            className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="text-label-md text-on-surface">متن درباره ولزا مارکت</span>
          <textarea
            rows={2}
            value={aboutText}
            onChange={(e) => setAboutText(e.target.value)}
            className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md text-on-surface">آیدی تلگرام پشتیبانی</span>
            <input
              type="text"
              dir="ltr"
              value={supportTelegram}
              onChange={(e) => setSupportTelegram(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md font-mono text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md text-on-surface">متن کپی‌رایت فوتر</span>
            <input
              type="text"
              value={footerCopyright}
              onChange={(e) => setFooterCopyright(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="text-label-md text-on-surface">توضیحات بخش پشتیبانی</span>
          <textarea
            rows={2}
            value={supportText}
            onChange={(e) => setSupportText(e.target.value)}
            className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>

        {/* Seasonal Theme Controls + Live Preview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md text-on-surface">تم فصلی سایت</span>
            <select
              value={seasonTheme}
              onChange={(e) => setSeasonTheme(e.target.value as SeasonTheme)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="winter">زمستان (بارش برف)</option>
              <option value="spring">بهار (شکوفه‌های بهاری)</option>
              <option value="summer">تابستان (درخشش نور و ذرات)</option>
              <option value="autumn">پاییز (ریزش برگ‌های پاییزی)</option>
              <option value="none">بدون افکت فصلی (کلاسیک)</option>
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md text-on-surface">شدت افکت فصلی</span>
            <select
              value={seasonIntensity}
              onChange={(e) => setSeasonIntensity(e.target.value as SeasonIntensity)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="low">ملایم و مینیمال</option>
              <option value="medium">متعادل (پیش‌فرض)</option>
              <option value="high">پرتراکم و چشمگیر</option>
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md text-on-surface">سرعت حرکت افکت</span>
            <select
              value={seasonSpeed}
              onChange={(e) => setSeasonSpeed(e.target.value as SeasonSpeed)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="slow">آرام و لطیف</option>
              <option value="normal">استاندارد</option>
              <option value="fast">تند و پویا</option>
            </select>
          </label>
        </div>

        <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest border border-outline-variant p-gutter-md min-h-[120px] flex flex-col justify-between gap-gutter-sm">
          <SeasonalCanvas
            season={seasonTheme}
            intensity={seasonIntensity}
            speed={seasonSpeed}
            embedded
          />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="text-label-sm text-on-surface-variant bg-surface-container-lowest/90 px-2.5 py-1 rounded border border-outline-variant">
              پیش‌نمایش زنده تم فصلی
            </span>
            <div className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-surface-container/95 border border-outline-variant text-label-sm text-on-surface">
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                {previewMeta.icon}
              </span>
              <span>{previewMeta.shortLabel}</span>
            </div>
          </div>
          <p className="relative z-10 self-start text-body-sm text-on-surface-variant bg-surface-container-lowest/90 px-2.5 py-1 rounded border border-outline-variant">
            {seasonTheme === 'none'
              ? 'بدون ذرات پس‌زمینه • ظاهر مینیمال کلاسیک'
              : `${previewMeta.title} • ${intensityLabel} • ${speedLabel}`}
          </p>
        </div>

        {/* Payment Settings */}
        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
          <h3 className="font-title text-title-md text-primary">تنظیمات پرداخت و درگاه بانکی</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">شماره کارت بانکی</span>
              <input
                type="text"
                dir="ltr"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md font-mono text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">نام صاحب حساب</span>
              <input
                type="text"
                value={cardOwner}
                onChange={(e) => setCardOwner(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={gatewayEnabled}
              onChange={(e) => setGatewayEnabled(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-body-md text-on-surface">
              فعال‌سازی درگاه پرداخت آنلاین در صفحه تسویه حساب
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">نام درگاه پرداخت (مثلاً زرین‌پال)</span>
              <input
                type="text"
                value={gatewayName}
                onChange={(e) => setGatewayName(e.target.value)}
                placeholder="درگاه پرداخت آنلاین"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">لینک / آدرس اتصال درگاه</span>
              <input
                type="url"
                dir="ltr"
                value={gatewayUrl}
                onChange={(e) => setGatewayUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md font-mono text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
          </div>

          <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h4 className="font-title text-title-md text-primary">
                تنظیمات درگاه‌های قسطی (دیجی‌پی و اسنپ‌پی)
              </h4>
              <label className="inline-flex items-center gap-gutter-xs text-label-md text-on-surface">
                <span>درصد کارمزد قسطی:</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={installmentFee}
                  onChange={(e) => setInstallmentFee(parseFloat(e.target.value) || 0)}
                  className="w-20 bg-surface-container-lowest border border-outline-variant rounded px-2.5 py-1 text-center font-mono text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
                <span>٪</span>
              </label>
            </div>

            <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={digipayEnabled}
                  onChange={(e) => setDigipayEnabled(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <DigiPayLogo size={20} />
                <span className="text-body-md text-on-surface">
                  فعال‌سازی درگاه قسطی دیجی‌پی (DigiPay)
                </span>
              </label>
              <input
                type="url"
                dir="ltr"
                value={digipayUrl}
                onChange={(e) => setDigipayUrl(e.target.value)}
                placeholder="https://app.mydigipay.com/..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2 text-body-sm font-mono text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={snapppayEnabled}
                  onChange={(e) => setSnapppayEnabled(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <SnappPayLogo size={20} />
                <span className="text-body-md text-on-surface">
                  فعال‌سازی درگاه قسطی اسنپ‌پی (SnappPay)
                </span>
              </label>
              <input
                type="url"
                dir="ltr"
                value={snapppayUrl}
                onChange={(e) => setSnapppayUrl(e.target.value)}
                placeholder="https://social.snapppay.site/..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2 text-body-sm font-mono text-on-surface focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SMS Notifications */}
        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="font-title text-title-md text-primary">
              اعلان پیامکی سفارش‌ها (مدیر و مشتری)
            </h3>
            <button
              type="button"
              onClick={handleTestSms}
              className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant text-label-md text-primary hover:border-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                sms
              </span>
              <span>ارسال پیامک تست به مدیر</span>
            </button>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            به‌جای تلگرام، تمامی اعلان‌های ثبت سفارش جدید به شماره موبایل ثبت‌شده مدیر (به‌صورت محرمانه) و اعلان‌های تغییر وضعیت (ثبت، تایید، انجام، تکمیل و لغو) به شماره موبایل مشتری ارسال می‌شود.
          </p>
          <div className="flex flex-col gap-gutter-xs">
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={smsAdminEnabled}
                onChange={(e) => setSmsAdminEnabled(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-body-md text-on-surface">
                ارسال پیامک سفارش جدید به شماره موبایل مدیر (محرمانه و بدون نمایش شماره)
              </span>
            </label>
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={smsCustomerEnabled}
                onChange={(e) => setSmsCustomerEnabled(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-body-md text-on-surface">
                ارسال پیامک وضعیت سفارش (ثبت، تایید، تکمیل، لغو) به شماره موبایل مشتری
              </span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">خط ارسال‌کننده پیامک</span>
              <input
                type="text"
                dir="ltr"
                value={smsSender}
                onChange={(e) => setSmsSender(e.target.value)}
                placeholder="30005088"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-sm font-mono text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <div className="flex flex-col gap-gutter-xs justify-end">
              <span className="text-label-md text-on-surface-variant">
                گیرنده پیامک سفارش‌های جدید (مدیر)
              </span>
              <div
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-sm font-mono text-on-surface-variant"
                dir="ltr"
              >
                0933***0469 (محرمانه)
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="text-label-md text-on-surface">گزارش پیامک‌های ارسالی اخیر</span>
            <div className="flex flex-col gap-gutter-xs max-h-48 overflow-y-auto bg-surface-container-lowest border border-outline-variant rounded p-gutter-sm">
              {smsLogs.length === 0 ? (
                <span className="text-body-sm text-on-surface-variant p-1">
                  هنوز پیامکی ثبت نشده است.
                </span>
              ) : (
                smsLogs.slice(0, 12).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-1 bg-surface-container border border-outline-variant rounded px-gutter-sm py-2 text-body-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-primary">
                        {item.role} •{' '}
                        <span className="font-mono" dir="ltr">
                          {item.receptor}
                        </span>
                      </span>
                      <span className="text-label-sm text-on-surface-variant">
                        {item.event} — {item.createdAt}
                      </span>
                    </div>
                    <p className="text-body-sm text-on-surface-variant">{item.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* SMS OTP Settings */}
        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
          <h3 className="font-title text-title-md text-primary">تنظیمات پیامک ورود مدیر (SMS OTP)</h3>
          <p className="text-body-sm text-on-surface-variant">
            برای ارسال واقعی کد تایید ۶ رقمی به موبایل مدیر هنگام ورود با رمز یک‌بار مصرف، آدرس وب‌سرویس پنل پیامک (مانند کاوه‌نگار یا ملی‌پیامک) و کلید API را وارد کنید.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">شماره مدیر (محرمانه)</span>
              <input
                type="password"
                dir="ltr"
                autoComplete="off"
                value={smsPhone}
                onChange={(e) => setSmsPhone(e.target.value)}
                placeholder="•••••••••••"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-sm font-mono text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">آدرس API پنل پیامک</span>
              <input
                type="url"
                dir="ltr"
                value={smsApiUrl}
                onChange={(e) => setSmsApiUrl(e.target.value)}
                placeholder="https://api.kavenegar.com/v1/..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-sm font-mono text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">کلید API (اختیاری)</span>
              <input
                type="password"
                dir="ltr"
                autoComplete="off"
                value={smsApiKey}
                onChange={(e) => setSmsApiKey(e.target.value)}
                placeholder="API Key"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-sm font-mono text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
          </div>
        </div>

        <label className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
          <span className="text-label-md text-on-surface">
            تغییر رمز عبور پنل مدیریت (در صورت تمایل)
          </span>
          <input
            type="password"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="برای تغییر ندادن خالی بگذارید"
            className="w-full bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
          <button
            type="submit"
            className="inline-flex items-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3 rounded font-label hover:bg-primary-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              save
            </span>
            <span>ذخیره تنظیمات سایت</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-gutter-sm bg-surface-container-high border border-outline-variant text-error px-gutter-lg py-3 rounded font-label hover:border-error cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              restart_alt
            </span>
            <span>بازگردانی به مقادیر اولیه</span>
          </button>
        </div>
      </form>

      {/* Coupon Management */}
      <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md max-w-3xl">
        <div>
          <h3 className="font-headline text-title-lg text-on-surface">مدیریت کدهای تخفیف</h3>
          <p className="text-body-sm text-on-surface-variant">
            ساخت و مدیریت کدهای تخفیف درصدی یا مبلغی برای استفاده مشتریان در صفحه تسویه حساب.
          </p>
        </div>
        <form onSubmit={handleAddCoupon} className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-sm items-end">
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-on-surface">کد تخفیف</span>
            <input
              type="text"
              dir="ltr"
              required
              value={newCouponCode}
              onChange={(e) => setNewCouponCode(e.target.value)}
              placeholder="VELZA10"
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md font-mono uppercase text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-on-surface">نوع تخفیف</span>
            <select
              value={newCouponType}
              onChange={(e) => setNewCouponType(e.target.value as 'percent' | 'fixed')}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="percent">درصدی (%)</option>
              <option value="fixed">مبلغ ثابت (تومان)</option>
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-on-surface">مقدار</span>
            <input
              type="number"
              min={1}
              required
              value={newCouponVal}
              onChange={(e) => setNewCouponVal(e.target.value)}
              placeholder="10"
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-md font-mono text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-4 py-2 rounded font-label text-label-md hover:bg-primary-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>افزودن کد</span>
          </button>
        </form>

        <div className="flex flex-col gap-gutter-xs">
          {(store.coupons || []).map((cp, idx) => (
            <div
              key={`${cp.code}-${idx}`}
              className="flex items-center justify-between gap-gutter-sm bg-surface-container-low border border-outline-variant rounded px-gutter-md py-2"
            >
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-title-md text-primary">{cp.code}</span>
                <span className="text-body-sm text-on-surface-variant tabular-nums">
                  ({cp.type === 'percent' ? `${formatFaNum(cp.value)}٪` : formatToman(cp.value)})
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <label className="inline-flex items-center gap-1 text-body-sm text-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cp.enabled}
                    onChange={(e) =>
                      updateStore(
                        (prev) => ({
                          ...prev,
                          coupons: prev.coupons.map((c, i) =>
                            i === idx ? { ...c, enabled: e.target.checked } : c
                          ),
                        }),
                        'وضعیت کد تخفیف به‌روزرسانی شد'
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
                        coupons: prev.coupons.filter((_, i) => i !== idx),
                      }),
                      'کد تخفیف حذف شد'
                    )
                  }
                  aria-label="حذف کد"
                  className="text-on-surface-variant hover:text-error p-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
