export function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function safeSessionGet(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSessionSet(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // ignore session storage errors
  }
}

export function safeSessionRemove(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // ignore session storage errors
  }
}

export function formatToman(num: number): string {
  return Number(num || 0).toLocaleString('fa-IR') + ' تومان';
}

export function formatFaNum(num: number): string {
  return Number(num || 0).toLocaleString('fa-IR');
}

export function normalizeDigits(raw: string): string {
  return raw
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\s\-()]/g, '');
}

export function formatMmSsFa(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  const pad = (n: number) =>
    String(n)
      .padStart(2, '0')
      .replace(/\d/g, (d) => faDigits[Number(d)]);
  return `${pad(m)}:${pad(s)}`;
}

export function cleanTelegramUrl(handle: string): string {
  const clean = (handle || '@velza_order').replace(/^@/, '').trim();
  return `https://t.me/${clean || 'velza_order'}`;
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => false);
  }
  return Promise.resolve(false);
}
