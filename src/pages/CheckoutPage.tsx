import React, { useMemo, useRef, useState } from 'react';
import { DigiPayLogo, SnappPayLogo } from '../components/PaymentLogos';
import { getSeasonMeta } from '../components/SeasonalCanvas';
import { useVelza } from '../context/VelzaContext';
import { PREVIEW_CART } from '../data/defaults';
import { CouponItem, OrderRecord } from '../types/velza';
import { cleanTelegramUrl, copyToClipboard, formatFaNum, formatToman, normalizeDigits } from '../utils/format';

type PaymentMethod = 'card' | 'telegram' | 'gateway' | 'digipay' | 'snapppay';

export function CheckoutPage() {
  const {
    store,
    cart,
    orders,
    profile,
    saveProfile,
    updateCartQty,
    removeCartItem,
    clearCart,
    addOrder,
    sendOrderSms,
    navigate,
    showToast,
  } = useVelza();

  const seasonMeta = getSeasonMeta(store.seasonTheme);
  const supportUrl = cleanTelegramUrl(store.siteContent.supportTelegram);
  const paymentCfg = store.payment;

  const isPreview = cart.length === 0;
  const activeItems = isPreview ? PREVIEW_CART : cart;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState(profile.name || '');
  const [telegram, setTelegram] = useState(profile.telegram || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [notes, setNotes] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('card');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponItem | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const [paymentRef, setPaymentRef] = useState('');
  const [receiptFilename, setReceiptFilename] = useState('فایلی انتخاب نشده (آپلود رسید الزامی است)');
  const [receiptImageData, setReceiptImageData] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [pendingDraft, setPendingDraft] = useState<{
    name: string;
    tg: string;
    phone: string;
    notes: string;
    method: PaymentMethod;
    methodLabel: string;
    finalTotal: number;
    loyaltyDiscount: number;
    feeAmount: number;
    isInstallment: boolean;
  } | null>(null);

  const [createdOrder, setCreatedOrder] = useState<{ order: OrderRecord; receiptText: string } | null>(null);

  const grandTotal = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [activeItems]
  );

  const qualifyingLoyaltyCount = useMemo(
    () =>
      orders.filter((o) => o && (o.status === 'تکمیل شده' || o.status === 'تکمیل‌شده') && Number(o.total || 0) >= 500000)
        .length,
    [orders]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    return appliedCoupon.type === 'percent'
      ? Math.round(grandTotal * (appliedCoupon.value / 100))
      : Math.min(grandTotal, Number(appliedCoupon.value || 0));
  }, [appliedCoupon, grandTotal]);

  const isLoyaltyEligible = qualifyingLoyaltyCount >= 10 && grandTotal >= 1000000;
  const loyaltyDiscount = isLoyaltyEligible ? Math.round(grandTotal * 0.1) : 0;
  const subtotalAfterDiscount = Math.max(0, grandTotal - discountAmount - loyaltyDiscount);
  const isInstallment = method === 'digipay' || method === 'snapppay';
  const feePercent = Number(paymentCfg.installmentFeePercent || 15);
  const feeAmount = isInstallment ? Math.round(subtotalAfterDiscount * (feePercent / 100)) : 0;
  const finalTotal = subtotalAfterDiscount + feeAmount;

  const getMethodLabel = (m: PaymentMethod) => {
    if (m === 'card') return 'کارت به کارت بانکی';
    if (m === 'gateway') return paymentCfg.gatewayName || 'درگاه پرداخت آنلاین';
    if (m === 'digipay') return `درگاه قسطی دیجی‌پی (+${formatFaNum(feePercent)}٪ کارمزد)`;
    if (m === 'snapppay') return `درگاه قسطی اسنپ‌پی (+${formatFaNum(feePercent)}٪ کارمزد)`;
    return 'هماهنگی در تلگرام';
  };

  const handleSelectMethod = (next: PaymentMethod) => {
    if (next === 'gateway' && !paymentCfg.gatewayEnabled) {
      showToast('درگاه پرداخت آنلاین در حال حاضر در دسترس نیست');
      return;
    }
    if (next === 'digipay' && !paymentCfg.digipayEnabled) {
      showToast('درگاه قسطی دیجی‌پی در حال حاضر در دسترس نیست');
      return;
    }
    if (next === 'snapppay' && !paymentCfg.snapppayEnabled) {
      showToast('درگاه قسطی اسنپ‌پی در حال حاضر در دسترس نیست');
      return;
    }
    setMethod(next);
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const available = store.coupons || [];
    const match = available.find((c) => c.enabled && c.code.toUpperCase() === code);
    if (!code || !match) {
      setAppliedCoupon(null);
      setCouponFeedback({ text: 'کد تخفیف معتبر نیست یا منقضی شده است.', isError: true });
      return;
    }
    if (grandTotal < 1000000) {
      setAppliedCoupon(null);
      setCouponFeedback({ text: 'این کد تخفیف برای خرید بالای ۱ میلیون تومان است.', isError: true });
      return;
    }
    const amt =
      match.type === 'percent'
        ? Math.round(grandTotal * (match.value / 100))
        : Math.min(grandTotal, Number(match.value || 0));
    setAppliedCoupon(match);
    setCouponFeedback({
      text: `کد ${match.code} اعمال شد (${formatToman(amt)} تخفیف)`,
      isError: false,
    });
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanTg = telegram.trim();
    const cleanPhone = normalizeDigits(phone);

    if (!cleanName || !cleanTg) {
      showToast('لطفاً نام و آیدی تلگرام مقصد را وارد کنید');
      return;
    }
    if (!/^09\d{9}$/.test(cleanPhone)) {
      showToast('لطفاً شماره موبایل معتبر (مانند 09123456789) را برای دریافت پیامک وضعیت وارد کنید');
      return;
    }

    setPendingDraft({
      name: cleanName,
      tg: cleanTg,
      phone: cleanPhone,
      notes: notes.trim(),
      method,
      methodLabel: getMethodLabel(method),
      finalTotal,
      loyaltyDiscount,
      feeAmount,
      isInstallment,
    });
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptFilename(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (result) setReceiptImageData(result);
    };
    reader.readAsDataURL(file);
  };

  const handleClearFile = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    setReceiptFilename('فایلی انتخاب نشده (آپلود رسید الزامی است)');
    setReceiptImageData('');
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingDraft) {
      setStep(1);
      return;
    }
    const refTrim = paymentRef.trim();
    if (!receiptImageData && !refTrim) {
      showToast('تا پیش از ارسال تصویر رسید یا کد پیگیری، سفارش ثبت نهایی نمی‌شود');
      return;
    }

    const orderId = `VLZ-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderObj: OrderRecord = {
      id: orderId,
      createdAt: new Date().toLocaleString('fa-IR'),
      customerName: pendingDraft.name,
      telegramId: pendingDraft.tg,
      phone: pendingDraft.phone,
      notes: pendingDraft.notes,
      paymentMethod: pendingDraft.methodLabel,
      paymentRef: refTrim,
      paymentReceiptImage: receiptImageData,
      discountCode: appliedCoupon ? appliedCoupon.code : '',
      discountAmount,
      loyaltyDiscount: pendingDraft.loyaltyDiscount,
      installmentFee: pendingDraft.feeAmount,
      items: JSON.parse(JSON.stringify(activeItems)),
      total: pendingDraft.finalTotal,
      status: pendingDraft.isInstallment ? 'در انتظار تایید رسید' : 'در حال بررسی',
    };

    addOrder(orderObj);
    saveProfile({ name: pendingDraft.name, telegram: pendingDraft.tg, phone: pendingDraft.phone });
    if (!isPreview) clearCart();

    const itemsLines = orderObj.items
      .map(
        (it, i) =>
          `${i + 1}. ${it.name} — ${formatFaNum(it.quantity)} ${it.unitLabel} (${formatToman(
            it.unitPrice * it.quantity
          )})`
      )
      .join('\n');

    const receiptText = [
      'سفارش جدید VELZA MARKET',
      `کد سفارش: ${orderId}`,
      `نام مشتری: ${pendingDraft.name}`,
      `آیدی تلگرام: ${pendingDraft.tg}`,
      `روش پرداخت: ${orderObj.paymentMethod}${refTrim ? ` (کد پیگیری: ${refTrim})` : ''}${
        receiptImageData ? ' [تصویر رسید پیوست شد]' : ''
      }`,
      ...(appliedCoupon ? [`کد تخفیف: ${appliedCoupon.code} (−${formatToman(discountAmount)})`] : []),
      ...(pendingDraft.loyaltyDiscount > 0
        ? [`تخفیف وفاداری ۱۰٪: −${formatToman(pendingDraft.loyaltyDiscount)}`]
        : []),
      ...(pendingDraft.feeAmount > 0 ? [`کارمزد درگاه قسطی: +${formatToman(pendingDraft.feeAmount)}`] : []),
      '---',
      itemsLines,
      '---',
      `مبلغ نهایی: ${formatToman(pendingDraft.finalTotal)}`,
    ].join('\n');

    if (store.smsNotify.adminEnabled !== false && store.smsAuth.adminPhone) {
      sendOrderSms(
        store.smsAuth.adminPhone,
        true,
        `سفارش جدید (${orderId})`,
        `سفارش جدید ${orderId} به مبلغ ${formatToman(pendingDraft.finalTotal)} از ${pendingDraft.name} (${pendingDraft.phone}) در ولزا مارکت ثبت شد.`
      );
    }
    if (store.smsNotify.customerEnabled !== false && pendingDraft.phone) {
      sendOrderSms(
        pendingDraft.phone,
        false,
        `ثبت سفارش (${orderId})`,
        `مشتری گرامی ${pendingDraft.name}، سفارش شما با کد ${orderId} در ولزا مارکت ثبت شد و در انتظار بررسی است.`
      );
    }

    setCreatedOrder({ order: orderObj, receiptText });
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`رسید دریافت شد، سفارش ${orderId} ثبت و پیامک اطلاع‌رسانی ارسال شد`);
  };

  const handleCopyCard = async () => {
    const clean = paymentCfg.cardNumber.replace(/\s+/g, '');
    const ok = await copyToClipboard(clean);
    showToast(ok ? 'شماره کارت کپی شد' : clean);
  };

  const handleCopyReceipt = async () => {
    if (!createdOrder) return;
    const ok = await copyToClipboard(createdOrder.receiptText);
    if (ok) showToast('متن رسید کپی شد');
  };

  const activePill =
    'bg-surface-container-high border border-primary rounded-lg px-gutter-md py-3 flex items-center gap-gutter-sm';
  const idlePill =
    'bg-surface-container-low border border-outline-variant rounded-lg px-gutter-md py-3 flex items-center gap-gutter-sm';
  const activeNum =
    'w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-label-md tabular-nums shrink-0';
  const idleNum =
    'w-7 h-7 rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant flex items-center justify-center font-headline text-label-md tabular-nums shrink-0';

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-14 flex flex-col gap-gutter-xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md border-b border-outline-variant pb-gutter-xl">
        <div className="flex flex-col gap-gutter-sm">
          <div className="inline-flex items-center gap-gutter-xs self-start px-3.5 py-1 rounded-full bg-surface-container/80 backdrop-blur-md border border-outline-variant text-label-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
              {seasonMeta.icon}
            </span>
            <span>{seasonMeta.checkoutBadge}</span>
          </div>
          <h1 className="font-headline text-headline-md sm:text-display-lg-mobile text-on-surface tracking-tight">
            سبد خرید، پرداخت و ارسال رسید
          </h1>
          <p className="text-body-md text-on-surface-variant max-w-2xl">
            سفارش‌های خود را بررسی کنید، اطلاعات تحویل را وارد نمایید و با ارسال رسید پرداخت، سفارش را نهایی کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('storefront', { hash: 'shop' })}
          className="inline-flex items-center gap-gutter-xs self-start sm:self-auto px-gutter-md py-2.5 rounded-full bg-surface-container/80 backdrop-blur-md border border-outline-variant text-label-md text-on-surface hover:border-primary transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_shopping_cart
          </span>
          <span>افزودن محصول دیگر</span>
        </button>
      </div>

      {/* 3-Step Progress Bar */}
      <nav aria-label="مراحل ثبت سفارش" className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <div className={step === 1 ? activePill : idlePill}>
          <span className={step === 1 ? activeNum : idleNum}>۱</span>
          <div className="flex flex-col">
            <span className={`font-title text-label-lg ${step === 1 ? 'text-on-surface' : 'text-on-surface-variant'}`}>
              سبد خرید و اطلاعات
            </span>
            <span className="text-body-sm text-on-surface-variant">بررسی اقلام و روش پرداخت</span>
          </div>
        </div>
        <div className={step === 2 ? activePill : idlePill}>
          <span className={step === 2 ? activeNum : idleNum}>۲</span>
          <div className="flex flex-col">
            <span className={`font-title text-label-lg ${step === 2 ? 'text-on-surface' : 'text-on-surface-variant'}`}>
              ارسال رسید پرداخت
            </span>
            <span className="text-body-sm text-on-surface-variant">الزامی برای ثبت نهایی سفارش</span>
          </div>
        </div>
        <div className={step === 3 ? activePill : idlePill}>
          <span className={step === 3 ? activeNum : idleNum}>۳</span>
          <div className="flex flex-col">
            <span className={`font-title text-label-lg ${step === 3 ? 'text-on-surface' : 'text-on-surface-variant'}`}>
              تایید و ثبت نهایی
            </span>
            <span className="text-body-sm text-on-surface-variant">دریافت کد پیگیری سفارش</span>
          </div>
        </div>
      </nav>

      {/* Preview Notice */}
      {step === 1 && isPreview && (
        <div className="bg-surface-container border border-outline-variant rounded-lg px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              info
            </span>
            <span className="text-body-md text-on-surface-variant">
              سبد خرید شما در حال حاضر خالی است؛ اقلام زیر به‌عنوان پیش‌نمایش تسویه حساب نمایش داده شده‌اند.
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('storefront', { hash: 'shop' })}
            className="text-label-md text-primary hover:underline shrink-0 cursor-pointer"
          >
            انتخاب محصول از فروشگاه
          </button>
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <form onSubmit={handleStep1Submit} className="lg:col-span-7 flex flex-col gap-gutter-lg">
            {/* Customer Info */}
            <section className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm border-b border-outline-variant pb-gutter-md">
                <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-label-lg tabular-nums">
                  ۱
                </div>
                <h2 className="font-headline text-title-lg text-on-surface">اطلاعات مشتری و تحویل در تلگرام</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">
                    نام و نام خانوادگی <span className="text-error">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثلاً: پرهام محمدی"
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline-variant rounded-xl px-gutter-md py-2.5 text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">
                    آیدی تلگرام مقصد <span className="text-error">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={telegram}
                    onChange={(e) => setTelegram(e.target.value)}
                    placeholder="@username"
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline-variant rounded-xl px-gutter-md py-2.5 text-body-md font-mono focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">
                    شماره موبایل (جهت پیامک وضعیت) <span className="text-error">*</span>
                  </span>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline-variant rounded-xl px-gutter-md py-2.5 text-body-md font-mono focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-on-surface">توضیحات تکمیلی (اختیاری)</span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مثلاً: ارسال به عنوان هدیه"
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline-variant rounded-xl px-gutter-md py-2.5 text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>
              </div>
            </section>

            {/* Payment Method */}
            <section className="bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm border-b border-outline-variant pb-gutter-md">
                <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-label-lg tabular-nums">
                  ۲
                </div>
                <h2 className="font-headline text-title-lg text-on-surface">انتخاب روش پرداخت</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                <button
                  type="button"
                  onClick={() => handleSelectMethod('card')}
                  className={`text-right h-full rounded-lg p-gutter-md flex flex-col gap-gutter-xs transition-colors border cursor-pointer ${
                    method === 'card'
                      ? 'bg-surface-container-high border-primary'
                      : 'bg-surface-container-low border-outline-variant hover:border-outline'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="material-symbols-outlined text-primary" aria-hidden="true">
                      credit_card
                    </span>
                    <span className="text-label-sm text-primary">پیشنهادی</span>
                  </div>
                  <span className="font-title text-title-md text-on-surface">کارت به کارت بانکی</span>
                  <span className="text-body-sm text-on-surface-variant">
                    واریز مستقیم و ارسال رسید در مرحله بعد
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectMethod('telegram')}
                  className={`text-right h-full rounded-lg p-gutter-md flex flex-col gap-gutter-xs transition-colors border cursor-pointer ${
                    method === 'telegram'
                      ? 'bg-surface-container-high border-primary'
                      : 'bg-surface-container-low border-outline-variant hover:border-outline'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="material-symbols-outlined text-primary" aria-hidden="true">
                      send
                    </span>
                    <span className="text-label-sm text-on-surface-variant">سریع</span>
                  </div>
                  <span className="font-title text-title-md text-on-surface">هماهنگی در تلگرام</span>
                  <span className="text-body-sm text-on-surface-variant">
                    دریافت لینک یا شماره کارت از پشتیبانی
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectMethod('gateway')}
                  className={`text-right h-full rounded-lg p-gutter-md flex flex-col gap-gutter-xs transition-colors border ${
                    paymentCfg.gatewayEnabled ? 'cursor-pointer' : 'cursor-not-allowed'
                  } ${
                    method === 'gateway'
                      ? 'bg-surface-container-high border-primary'
                      : 'bg-surface-container-lowest border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="material-symbols-outlined text-on-surface-variant" aria-hidden="true">
                      account_balance_wallet
                    </span>
                    <span className={`text-label-sm ${paymentCfg.gatewayEnabled ? 'text-success' : 'text-error'}`}>
                      {paymentCfg.gatewayEnabled ? 'فعال' : 'غیرفعال'}
                    </span>
                  </div>
                  <span className="font-title text-title-md text-on-surface">
                    {paymentCfg.gatewayName || 'درگاه پرداخت آنلاین'}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    {paymentCfg.gatewayEnabled ? 'پرداخت مستقیم بانکی' : 'در حال حاضر در دسترس نیست'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectMethod('digipay')}
                  className={`text-right h-full rounded-lg p-gutter-md flex flex-col gap-gutter-xs transition-colors border ${
                    paymentCfg.digipayEnabled ? 'cursor-pointer' : 'cursor-not-allowed'
                  } ${
                    method === 'digipay'
                      ? 'bg-surface-container-high border-primary'
                      : 'bg-surface-container-lowest border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-2">
                      <DigiPayLogo size={24} />
                      <span className="text-label-sm text-warning tabular-nums">
                        +{formatFaNum(feePercent)}٪ کارمزد
                      </span>
                    </div>
                    <span className={`text-label-sm ${paymentCfg.digipayEnabled ? 'text-success' : 'text-error'}`}>
                      {paymentCfg.digipayEnabled ? 'فعال' : 'غیرفعال'}
                    </span>
                  </div>
                  <span className="font-title text-title-md text-on-surface">درگاه قسطی دیجی‌پی</span>
                  <span className="text-body-sm text-on-surface-variant">
                    {paymentCfg.digipayEnabled
                      ? 'پرداخت اقساطی با ارسال رسید'
                      : 'پرداخت اقساطی با ارسال رسید (فعلاً غیرفعال)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectMethod('snapppay')}
                  className={`text-right h-full rounded-lg p-gutter-md flex flex-col gap-gutter-xs transition-colors border ${
                    paymentCfg.snapppayEnabled ? 'cursor-pointer' : 'cursor-not-allowed'
                  } ${
                    method === 'snapppay'
                      ? 'bg-surface-container-high border-primary'
                      : 'bg-surface-container-lowest border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-2">
                      <SnappPayLogo size={24} />
                      <span className="text-label-sm text-warning tabular-nums">
                        +{formatFaNum(feePercent)}٪ کارمزد
                      </span>
                    </div>
                    <span className={`text-label-sm ${paymentCfg.snapppayEnabled ? 'text-success' : 'text-error'}`}>
                      {paymentCfg.snapppayEnabled ? 'فعال' : 'غیرفعال'}
                    </span>
                  </div>
                  <span className="font-title text-title-md text-on-surface">درگاه قسطی اسنپ‌پی</span>
                  <span className="text-body-sm text-on-surface-variant">
                    {paymentCfg.snapppayEnabled
                      ? 'پرداخت اقساطی با ارسال رسید'
                      : 'پرداخت اقساطی با ارسال رسید (فعلاً غیرفعال)'}
                  </span>
                </button>
              </div>
            </section>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-4 rounded-full font-label transition-transform duration-150 hover:bg-primary-container active:scale-[0.98] cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                receipt_long
              </span>
              <span className="font-label text-label-lg">ادامه و انتقال به مرحله ارسال رسید</span>
            </button>
          </form>

          {/* Left Column: Cart Summary */}
          <aside className="lg:col-span-5 bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-2xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
              <h2 className="font-headline text-title-lg text-on-surface">اقلام سبد خرید</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant text-label-sm text-primary tabular-nums">
                {formatFaNum(activeItems.length)} قلم
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {activeItems.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-title-md text-on-surface">{item.name}</span>
                      <span className="text-body-sm text-on-surface-variant tabular-nums">
                        {formatFaNum(item.quantity)} {item.unitLabel} × {formatToman(item.unitPrice)}
                      </span>
                    </div>
                    <span className="font-headline text-title-md text-primary tabular-nums shrink-0">
                      {formatToman(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                  {!isPreview && (
                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
                      <div className="flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, -1)}
                          aria-label="کاهش تعداد"
                          className="w-7 h-7 rounded bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center cursor-pointer"
                        >
                          -
                        </button>
                        <span className="min-w-8 text-center text-body-sm text-on-surface tabular-nums">
                          {formatFaNum(item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, 1)}
                          aria-label="افزایش تعداد"
                          className="w-7 h-7 rounded bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center cursor-pointer"
                        >
                          +
                        </button>
                        <span className="text-body-sm text-on-surface-variant mr-1">{item.unitLabel}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(idx)}
                        className="inline-flex items-center gap-1 text-label-sm text-error hover:underline cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          delete
                        </span>
                        <span>حذف</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Coupon Box */}
            <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
              <label htmlFor="co-coupon-input" className="text-label-md text-on-surface">
                کد تخفیف
              </label>
              <div className="flex items-center gap-gutter-xs">
                <input
                  id="co-coupon-input"
                  type="text"
                  dir="ltr"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="مثلاً VELZA10"
                  className="flex-1 min-w-0 bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline-variant rounded px-gutter-md py-2 text-body-md font-mono uppercase focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-label-md text-primary hover:border-primary shrink-0 cursor-pointer"
                >
                  اعمال
                </button>
              </div>
              {couponFeedback && (
                <span className={`text-body-sm ${couponFeedback.isError ? 'text-error' : 'text-success'}`}>
                  {couponFeedback.text}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline-variant">
              <div className="flex items-center justify-between text-body-md">
                <span className="text-on-surface-variant">جمع اقلام</span>
                <span className="text-on-surface tabular-nums">{formatToman(grandTotal)}</span>
              </div>
              {discountAmount > 0 && appliedCoupon && (
                <div className="flex items-center justify-between text-body-md">
                  <span className="text-success">تخفیف ({appliedCoupon.code})</span>
                  <span className="text-success tabular-nums">−{formatToman(discountAmount)}</span>
                </div>
              )}
              {loyaltyDiscount > 0 && (
                <div className="flex items-center justify-between text-body-md">
                  <span className="text-success">تخفیف وفاداری (۱۰٪)</span>
                  <span className="text-success tabular-nums">−{formatToman(loyaltyDiscount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-body-md">
                <span className="text-on-surface-variant">
                  {isInstallment ? `کارمزد درگاه قسطی (${formatFaNum(feePercent)}٪)` : 'کارمزد پردازش'}
                </span>
                <span className={`tabular-nums ${isInstallment ? 'text-warning' : 'text-success'}`}>
                  {isInstallment ? `+${formatToman(feeAmount)}` : 'رایگان (۰ تومان)'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
                <span className="font-title text-title-md text-on-surface">مبلغ قابل پرداخت</span>
                <span className="font-headline text-headline-sm text-primary tabular-nums">
                  {formatToman(finalTotal)}
                </span>
              </div>
            </div>

            <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-warning text-title-md shrink-0" aria-hidden="true">
                pending_actions
              </span>
              <p className="text-body-sm text-on-surface-variant">
                توجه: سفارش شما پس از تکمیل مرحله بعدی (ارسال رسید) به‌صورت قطعی ثبت می‌شود.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && pendingDraft && (
        <section className="max-w-3xl mx-auto w-full flex flex-col gap-gutter-lg">
          <div className="bg-surface-container border border-warning rounded-xl p-gutter-lg flex items-start gap-gutter-md">
            <span className="material-symbols-outlined text-warning text-headline-sm shrink-0" aria-hidden="true">
              info
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-title-lg text-on-surface">
                مرحله ارسال رسید — سفارش هنوز نهایی نشده است
              </h2>
              <p className="text-body-md text-on-surface-variant">
                تا پیش از ارسال رسید پرداخت، سفارش شما در سیستم ثبت نهایی نمی‌شود. لطفاً مبلغ فاکتور را واریز کرده و تصویر رسید یا کد پیگیری را در این مرحله ثبت کنید.
              </p>
            </div>
          </div>

          <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="flex flex-col gap-1">
              <span className="text-label-sm text-on-surface-variant">خریدار و آیدی تحویل</span>
              <span className="font-title text-title-md text-on-surface break-words">
                {pendingDraft.name} ({pendingDraft.tg} • {pendingDraft.phone})
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-label-sm text-on-surface-variant">روش پرداخت انتخاب‌شده</span>
              <span className="font-title text-title-md text-on-surface">{pendingDraft.methodLabel}</span>
            </div>
            <div className="flex flex-col gap-1 sm:text-left">
              <span className="text-label-sm text-on-surface-variant">مبلغ قابل پرداخت</span>
              <span className="font-headline text-title-lg text-primary tabular-nums">
                {formatToman(pendingDraft.finalTotal)}
              </span>
            </div>
          </div>

          <form
            onSubmit={handleStep2Submit}
            className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg"
          >
            {pendingDraft.method === 'card' && (
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <span className="text-label-sm text-on-surface-variant">شماره کارت جهت واریز</span>
                  <span className="font-mono text-title-lg text-primary tabular-nums" dir="ltr">
                    {paymentCfg.cardNumber}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">به نام: {paymentCfg.cardOwner}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCard}
                  className="inline-flex items-center gap-gutter-xs self-start sm:self-center px-3 py-2 rounded bg-surface-container border border-outline-variant text-label-md text-on-surface hover:border-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    content_copy
                  </span>
                  <span>کپی شماره کارت</span>
                </button>
              </div>
            )}

            {(pendingDraft.method === 'digipay' || pendingDraft.method === 'snapppay') && (
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <div className="flex items-start gap-gutter-sm">
                  <span className="w-8 h-8 rounded-md overflow-hidden flex items-center justify-center shrink-0 mt-0.5">
                    {pendingDraft.method === 'digipay' ? <DigiPayLogo size={32} /> : <SnappPayLogo size={32} />}
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-title text-title-md text-on-surface">
                      {pendingDraft.method === 'digipay'
                        ? 'پرداخت اقساطی با دیجی‌پی (DigiPay)'
                        : 'پرداخت اقساطی با اسنپ‌پی (SnappPay)'}
                    </span>
                    <p className="text-body-sm text-on-surface-variant">
                      مبلغ نهایی با احتساب {formatFaNum(feePercent)}٪ کارمزد درگاه قسطی محاسبه شده است. پس از پرداخت در درگاه، تصویر رسید را در بخش زیر آپلود کنید.
                    </p>
                  </div>
                </div>
                <a
                  href={pendingDraft.method === 'digipay' ? paymentCfg.digipayUrl : paymentCfg.snapppayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start sm:self-center inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    open_in_new
                  </span>
                  <span>
                    {pendingDraft.method === 'digipay' ? 'پرداخت با دیجی‌پی' : 'پرداخت با اسنپ‌پی'}
                  </span>
                </a>
              </div>
            )}

            {pendingDraft.method === 'gateway' && (
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md shrink-0" aria-hidden="true">
                    info
                  </span>
                  <p className="text-body-sm text-on-surface-variant">
                    پس از پرداخت در درگاه {paymentCfg.gatewayName}، تصویر رسید یا کد رهگیری را در کادر زیر ثبت کنید.
                  </p>
                </div>
                {paymentCfg.gatewayUrl && (
                  <a
                    href={paymentCfg.gatewayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-start inline-flex items-center gap-gutter-xs px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      open_in_new
                    </span>
                    <span>انتقال به درگاه پرداخت</span>
                  </a>
                )}
              </div>
            )}

            {pendingDraft.method === 'telegram' && (
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md shrink-0 mt-0.5" aria-hidden="true">
                    send
                  </span>
                  <p className="text-body-sm text-on-surface-variant">
                    برای دریافت شماره کارت یا لینک پرداخت، با پشتیبانی در تلگرام هماهنگ کنید و پس از واریز، رسید را در کادر زیر آپلود نمایید.
                  </p>
                </div>
                <a
                  href={supportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start sm:self-center inline-flex items-center gap-gutter-xs px-4 py-2 rounded bg-surface-container border border-outline-variant text-label-md text-primary hover:border-primary shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    open_in_new
                  </span>
                  <span>ارتباط با پشتیبانی</span>
                </a>
              </div>
            )}

            {/* Receipt Upload */}
            <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md text-on-surface">کد پیگیری تراکنش یا ۴ رقم آخر کارت</span>
                <input
                  type="text"
                  dir="ltr"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="مثلاً: 4821 یا شماره ارجاع تراکنش"
                  className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline-variant rounded px-gutter-md py-2.5 text-body-md font-mono focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>

              <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-outline-variant">
                <span className="text-label-md text-on-surface">
                  {pendingDraft.isInstallment
                    ? 'آپلود تصویر رسید پرداخت اقساطی '
                    : 'آپلود تصویر فیش / رسید پرداخت '}
                  <span className="text-error">*</span>
                </span>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <label className="cursor-pointer inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-surface-container border border-primary/60 text-label-md text-primary hover:border-primary">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      upload_file
                    </span>
                    <span>انتخاب تصویر رسید</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  <span className="text-body-sm text-on-surface-variant">{receiptFilename}</span>
                  {receiptImageData && (
                    <button
                      type="button"
                      onClick={handleClearFile}
                      className="text-label-sm text-error hover:underline cursor-pointer"
                    >
                      حذف
                    </button>
                  )}
                </div>
                {receiptImageData && (
                  <img
                    src={receiptImageData}
                    alt="پیش‌نمایش رسید پرداخت"
                    className="mt-2 max-h-48 rounded-lg border border-outline-variant object-contain self-start bg-surface-container-lowest"
                  />
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-3.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
                <span>بازگشت و ویرایش اطلاعات</span>
              </button>

              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3.5 rounded-full font-label transition-transform duration-150 hover:bg-primary-container active:scale-[0.98] cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  verified_user
                </span>
                <span className="font-label text-label-lg">ارسال رسید و ثبت نهایی سفارش</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* STEP 3 */}
      {step === 3 && createdOrder && (
        <section className="bg-surface-container border border-primary rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg max-w-3xl mx-auto w-full">
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-surface-container-high border border-success flex items-center justify-center text-success shrink-0">
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                check_circle
              </span>
            </div>
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                رسید دریافت شد و سفارش با موفقیت ثبت گردید
              </h2>
              <p className="text-body-md text-on-surface-variant">
                کد پیگیری سفارش:{' '}
                <span className="font-mono text-primary tabular-nums" dir="ltr">
                  {createdOrder.order.id}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">
              sms
            </span>
            <span>
              پیامک ثبت سفارش به شماره {createdOrder.order.phone} ارسال شد و وضعیت‌های بعدی (تایید، انجام و تکمیل) نیز به همین شماره پیامک می‌شود.
            </span>
          </div>

          <pre className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md text-body-sm text-on-surface whitespace-pre-wrap font-body leading-relaxed">
            {createdOrder.receiptText}
          </pre>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('tracking', { trackingId: createdOrder.order.id })}
              className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-gutter-lg py-3 rounded font-label text-label-lg hover:bg-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                local_shipping
              </span>
              <span>مشاهده جزئیات و پیگیری سفارش</span>
            </button>
            <button
              type="button"
              onClick={handleCopyReceipt}
              className="inline-flex items-center justify-center gap-gutter-xs bg-surface-container-high border border-outline-variant text-on-surface px-gutter-md py-3 rounded font-label text-label-md hover:border-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                content_copy
              </span>
              <span>کپی رسید</span>
            </button>
            <a
              href={supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-gutter-xs bg-surface-container-high border border-outline-variant text-on-surface px-gutter-md py-3 rounded font-label text-label-md hover:border-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                send
              </span>
              <span>ارسال به پشتیبانی تلگرام</span>
            </a>
          </div>
        </section>
      )}
    </main>
  );
}
