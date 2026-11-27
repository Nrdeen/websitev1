import { useEffect, useState } from 'react';
import type { SellerVerificationStatus } from '../../types/marketplace';

export const AUDIT_TARGET_LABELS: Record<string, string> = {
  user: 'حساب مستخدم',
  seller: 'توثيق مربي',
  listing: 'إعلان',
  report: 'بلاغ',
  comment: 'تعليق',
  category: 'فئة فرعية',
  breed: 'سلالة',
  offer: 'سجل سابق',
  commission: 'العمولة والمدفوعات',
  price: 'السعر الاسترشادي',
  article: 'مقال إرشادي',
  faq: 'سؤال شائع',
  review: 'تقييم مربي',
  inquiry: 'رسالة واستفسار',
};

export const PRESET_LISTING_REJECTION_REASONS = [
  'الصور غير واضحة أو لا تُظهر الحلال بشكل كافٍ',
  'بيانات العمر أو الوزن أو السعر غير مكتملة',
  'سعر غير واقعي أو إعلان مكرر',
  'مخالفة شروط النشر في المنصة',
];

export const PRESET_SUSPENSION_REASONS = [
  'نشر إعلانات وهمية أو مضللة للمشترين',
  'تكرار مخالفة شروط استخدام المنصة',
  'سلوك غير لائق أو إساءة في التعليقات والمحادثات',
];

export function verificationStatusLabel(status: SellerVerificationStatus): string {
  if (status === 'Verified') return 'موثق';
  if (status === 'Rejected') return 'مرفوض';
  return 'قيد المراجعة';
}

export function verificationStatusTextClass(status: SellerVerificationStatus): string {
  if (status === 'Verified') return 'text-[var(--color-green-ink)]';
  if (status === 'Rejected') return 'text-red-700 dark:text-red-400';
  return 'text-[var(--color-gold)]';
}

export function userRoleLabel(role: 'buyer' | 'seller' | 'admin'): string {
  if (role === 'admin') return 'مشرف المنصة';
  if (role === 'seller') return 'مربي / بائع';
  return 'مشتري';
}

export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

export function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const safeFormula = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safeFormula.replace(/"/g, '""')}"`;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([`\uFEFF${lines.join('\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AdminPaginationFooter({
  shownCount,
  totalCount,
  hasMore,
  loadingMore,
  onLoadMore,
  itemLabel = 'عنصر',
}: {
  shownCount: number;
  totalCount: number;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  itemLabel?: string;
}) {
  if (totalCount === 0 && shownCount === 0) return null;
  const remaining = Math.max(0, totalCount - shownCount);
  return (
    <div className="pt-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <p className="text-xs text-[var(--color-muted)] tabular-nums">
        عرض {shownCount.toLocaleString('en-US')} من أصل {totalCount.toLocaleString('en-US')}{' '}
        {itemLabel}
      </p>
      {hasMore && (
        <button
          type="button"
          disabled={loadingMore}
          onClick={onLoadMore}
          className="min-h-[44px] sm:min-h-[38px] px-5 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-cream)] hover:bg-[var(--color-cream-hover)] text-xs font-semibold text-[var(--color-green-ink)] cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {loadingMore
            ? 'جاري تحميل المزيد...'
            : `عرض المزيد (${remaining.toLocaleString('en-US')} متبقٍ)`}
        </button>
      )}
    </div>
  );
}

export function AdminKpiCard({
  label,
  value,
  meta,
  accentClass = 'text-[var(--color-ink)]',
  onClick,
  actionLabel,
}: {
  label: string;
  value: string | number;
  meta?: string;
  accentClass?: string;
  onClick?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 flex flex-col justify-between gap-3 transition-colors">
      <div>
        <p className="text-xs font-semibold text-[var(--color-muted)]">{label}</p>
        <p className={`mt-1.5 font-display text-2xl sm:text-[26px] font-extrabold tabular-nums leading-tight ${accentClass}`}>
          {typeof value === 'number' ? value.toLocaleString('en-US') : value}
        </p>
        {meta && <p className="mt-1 text-[11px] text-[var(--color-muted)] tabular-nums">{meta}</p>}
      </div>
      {onClick && actionLabel && (
        <button
          type="button"
          onClick={onClick}
          className="self-start min-h-[34px] text-xs font-bold text-[var(--color-green-ink)] hover:underline cursor-pointer whitespace-nowrap"
        >
          {actionLabel} ←
        </button>
      )}
    </div>
  );
}
