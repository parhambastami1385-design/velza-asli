import { useMemo, useState } from 'react';
import { useVelza } from '../../context/VelzaContext';
import { OrderRecord } from '../../types/velza';
import { copyToClipboard, formatFaNum, formatToman } from '../../utils/format';

const STATUS_FILTERS = [
  { key: 'all', label: 'همه' },
  { key: 'در انتظار تایید رسید', label: 'در انتظار تایید رسید' },
  { key: 'در حال بررسی', label: 'در حال بررسی' },
  { key: 'در حال انجام', label: 'در حال انجام' },
  { key: 'تکمیل شده', label: 'تکمیل شده' },
  { key: 'لغو شده', label: 'لغو شده' },
];

const CANCEL_PRESETS = [
  { label: 'عدم تطابق رسید', reason: 'عدم تطابق یا ناخوانا بودن رسید پرداخت' },
  { label: 'آیدی تلگرام نامعتبر', reason: 'آیدی تلگرام نامعتبر یا بسته بودن دریافت پیام' },
  { label: 'عدم موجودی سرویس', reason: 'اختلال موقت یا عدم موجودی سرویس درخواستی' },
];

export function AdminOrdersTab() {
  const { orders, updateOrder, deleteOrder, notifyCustomerOrderStatus, showToast } = useVelza();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [openCancelIdx, setOpenCancelIdx] = useState<number | null>(null);
  const [cancelReasonMap, setCancelReasonMap] = useState<Record<number, string>>({});
  const [zoomImg, setZoomImg] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .map((ord, idx) => ({ ord, idx }))
      .filter(({ ord }) => {
        const st = ord.status === 'تکمیل‌شده' ? 'تکمیل شده' : ord.status;
        const matchFilter = filter === 'all' || st === filter;
        const haystack = `${ord.id || ''} ${ord.customerName || ''} ${ord.telegramId || ''}`.toLowerCase();
        const matchSearch = !q || haystack.includes(q);
        return matchFilter && matchSearch;
      });
  }, [orders, filter, search]);

  const handleStatusChange = (idx: number, nextStatus: string) => {
    const updated = updateOrder(idx, (prev) => ({ ...prev, status: nextStatus }));
    if (updated) {
      const sent = notifyCustomerOrderStatus(updated);
      showToast(sent ? 'وضعیت سفارش تغییر کرد و پیامک به مشتری ارسال شد' : 'وضعیت سفارش تغییر کرد');
    }
  };

  const handleQuickComplete = (idx: number) => {
    const updated = updateOrder(idx, (prev) => ({ ...prev, status: 'تکمیل شده' }));
    if (updated) {
      const sent = notifyCustomerOrderStatus(updated);
      showToast(sent ? 'سفارش تکمیل شد و پیامک تحویل به مشتری ارسال شد' : 'سفارش با موفقیت تکمیل شد');
    }
  };

  const handleConfirmCancel = (idx: number, ord: OrderRecord) => {
    const reason = (cancelReasonMap[idx] ?? ord.cancelReason ?? '').trim();
    if (!reason) {
      showToast('لطفاً علت لغو یا مشکل سفارش را وارد کنید');
      return;
    }
    const updated = updateOrder(idx, (prev) => ({ ...prev, status: 'لغو شده', cancelReason: reason }));
    if (updated) {
      const sent = notifyCustomerOrderStatus(updated);
      setOpenCancelIdx(null);
      showToast(sent ? 'مشکل ثبت شد، سفارش لغو گردید و به مشتری پیامک شد' : 'مشکل ثبت شد و سفارش لغو گردید');
    }
  };

  const handleCopyTg = async (tg: string) => {
    const ok = await copyToClipboard(tg);
    if (ok) showToast(`آیدی تلگرام کپی شد: ${tg}`);
  };

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-on-surface">مدیریت سفارش‌ها</h2>
          <p className="text-body-md text-on-surface-variant">
            جستجو، فیلتر، بررسی رسید و تغییر وضعیت سفارش‌های مشتریان.
          </p>
        </div>
        <div className="w-full sm:w-72">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو با کد سفارش، نام یا آیدی..."
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-full px-4 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-xs">
        {STATUS_FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={
                active
                  ? 'px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-label-md cursor-pointer'
                  : 'px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant text-label-md text-on-surface-variant hover:border-primary cursor-pointer'
              }
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-xl text-center text-on-surface-variant">
          هنوز سفارشی ثبت نشده است.
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-xl text-center text-on-surface-variant">
          سفارشی با این فیلتر یا جستجو پیدا نشد.
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {filtered.map(({ ord, idx }) => {
            const isDone = ord.status === 'تکمیل شده' || ord.status === 'تکمیل‌شده';
            const cancelOpen = openCancelIdx === idx;
            const cancelInputVal = cancelReasonMap[idx] ?? ord.cancelReason ?? '';

            return (
              <div
                key={ord.id}
                className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-md text-primary" dir="ltr">
                      {ord.id}
                    </span>
                    <span className="text-body-sm text-on-surface-variant">{ord.createdAt}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <select
                      value={isDone ? 'تکمیل شده' : ord.status}
                      onChange={(e) => handleStatusChange(idx, e.target.value)}
                      className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-1.5 text-label-md text-on-surface"
                    >
                      <option value="جدید">جدید</option>
                      <option value="در انتظار تایید رسید">در انتظار تایید رسید</option>
                      <option value="در حال بررسی">در حال بررسی</option>
                      <option value="در حال انجام">در حال انجام</option>
                      <option value="تکمیل شده">تکمیل شده</option>
                      <option value="لغو شده">لغو شده</option>
                    </select>

                    {!isDone && ord.status !== 'لغو شده' && (
                      <button
                        type="button"
                        onClick={() => handleQuickComplete(idx)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-surface-container-high border border-success/50 text-label-sm text-success hover:border-success cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          check_circle
                        </span>
                        <span>تکمیل سفارش</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setOpenCancelIdx(cancelOpen ? null : idx)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-surface-container-high border border-outline-variant text-label-sm text-error hover:border-error cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        cancel
                      </span>
                      <span>ثبت مشکل و لغو</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteOrder(idx)}
                      aria-label="حذف سفارش"
                      className="text-on-surface-variant hover:text-error p-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm text-body-sm">
                  <div>
                    <span className="text-on-surface-variant">مشتری: </span>
                    <span className="text-on-surface">{ord.customerName}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-on-surface-variant">تلگرام: </span>
                    <span className="font-mono text-primary" dir="ltr">
                      {ord.telegramId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyTg(ord.telegramId)}
                      title="کپی آیدی تلگرام"
                      className="text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        content_copy
                      </span>
                    </button>
                  </div>
                  <div>
                    <span className="text-on-surface-variant">مبلغ کل: </span>
                    <span className="font-headline text-primary tabular-nums">
                      {formatToman(ord.total)}
                    </span>
                  </div>
                </div>

                {(ord.paymentMethod || ord.discountCode || ord.loyaltyDiscount) && (
                  <div className="flex flex-wrap gap-gutter-md text-body-sm text-on-surface-variant">
                    {ord.paymentMethod && (
                      <span>
                        پرداخت: <strong className="text-on-surface">{ord.paymentMethod}</strong>
                        {ord.paymentRef ? ` (${ord.paymentRef})` : ''}
                      </span>
                    )}
                    {ord.discountCode && (
                      <span className="text-success">کد تخفیف: {ord.discountCode}</span>
                    )}
                    {ord.loyaltyDiscount ? (
                      <span className="text-success">
                        تخفیف وفاداری: −{formatToman(ord.loyaltyDiscount)}
                      </span>
                    ) : null}
                  </div>
                )}

                {ord.cancelReason && (
                  <div className="bg-error-container text-on-error-container border border-error/40 rounded-lg p-gutter-sm flex items-start gap-gutter-xs text-body-sm">
                    <span className="material-symbols-outlined text-title-sm shrink-0 mt-0.5" aria-hidden="true">
                      report
                    </span>
                    <div>
                      <strong>علت لغو / مشکل ثبت‌شده: </strong>
                      <span>{ord.cancelReason}</span>
                    </div>
                  </div>
                )}

                {cancelOpen && (
                  <div className="bg-surface-container-low border border-error/50 rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
                    <span className="text-label-md text-error">
                      ثبت مشکل و لغو سفارش {ord.id}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {CANCEL_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setCancelReasonMap((prev) => ({ ...prev, [idx]: preset.reason }))
                          }
                          className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant text-label-sm text-on-surface-variant hover:border-primary hover:text-on-surface cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={cancelInputVal}
                      onChange={(e) =>
                        setCancelReasonMap((prev) => ({ ...prev, [idx]: e.target.value }))
                      }
                      placeholder="توضیح مشکل یا علت لغو سفارش را بنویسید..."
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <div className="flex items-center justify-end gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => setOpenCancelIdx(null)}
                        className="px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-label-sm text-on-surface-variant hover:border-primary cursor-pointer"
                      >
                        انصراف
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmCancel(idx, ord)}
                        className="px-4 py-1.5 rounded bg-error-container text-on-error-container border border-error text-label-sm hover:opacity-90 cursor-pointer"
                      >
                        ثبت مشکل و کنسل کردن سفارش
                      </button>
                    </div>
                  </div>
                )}

                {ord.paymentReceiptImage && (
                  <div className="flex items-center justify-between gap-gutter-sm bg-surface-container-low rounded p-gutter-sm border border-outline-variant">
                    <div className="flex items-center gap-gutter-sm">
                      <img
                        src={ord.paymentReceiptImage}
                        alt="فیش واریزی"
                        className="w-16 h-16 rounded object-cover border border-outline-variant"
                      />
                      <span className="text-body-sm text-success">تصویر فیش واریزی پیوست شده است</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setZoomImg(ord.paymentReceiptImage!)}
                      className="px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-label-sm text-primary hover:border-primary cursor-pointer"
                    >
                      بزرگ‌نمایی رسید
                    </button>
                  </div>
                )}

                <ul className="flex flex-col gap-1 bg-surface-container-low rounded p-gutter-sm">
                  {ord.items.map((it, itemIdx) => (
                    <li
                      key={`${it.id}-${itemIdx}`}
                      className="flex justify-between text-body-sm text-on-surface-variant"
                    >
                      <span>
                        {it.name} ({formatFaNum(it.quantity)} {it.unitLabel})
                      </span>
                      <span className="tabular-nums text-on-surface">
                        {formatToman(it.unitPrice * it.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {/* Receipt Zoom Modal */}
      {zoomImg && (
        <div
          onClick={() => setZoomImg(null)}
          className="fixed inset-0 z-50 bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center p-gutter-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface-container border border-outline-variant rounded-xl max-w-2xl w-full p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <span className="font-title text-title-md text-on-surface">پیش‌نمایش تصویر رسید پرداخت</span>
              <button
                type="button"
                onClick={() => setZoomImg(null)}
                className="px-3 py-1 rounded bg-surface-container-high border border-outline-variant text-label-md text-on-surface hover:border-primary cursor-pointer"
              >
                بستن
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto flex items-center justify-center bg-surface-container-lowest rounded-lg p-2">
              <img
                src={zoomImg}
                alt="تصویر رسید"
                className="max-w-full max-h-[70vh] object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
