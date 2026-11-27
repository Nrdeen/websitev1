import { useState } from 'react';
import { CheckCircle2, RotateCcw, Search, ShieldCheck, XCircle } from 'lucide-react';
import type { AdminUserSummary, SellerVerificationStatus } from '../../types/marketplace';
import { api } from '../../lib/api';
import { Modal } from '../Modal';
import {
  AdminPaginationFooter,
  verificationStatusLabel,
  verificationStatusTextClass,
} from './AdminShared';

interface AdminVerificationSectionProps {
  sellers: AdminUserSummary[];
  sellersTotal: number;
  sellersHasMore: boolean;
  loadingSellers: boolean;
  loadingMoreSellers: boolean;
  sellersError: string;
  sellerStatusFilter: 'all' | SellerVerificationStatus;
  sellerSearch: string;
  onStatusFilterChange: (status: 'all' | SellerVerificationStatus) => void;
  onSearchChange: (q: string) => void;
  onLoadMore: () => void;
  onReload: () => Promise<void>;
  onRefreshData?: () => Promise<void>;
  onNotify?: (message: string) => void;
}

export function AdminVerificationSection({
  sellers,
  sellersTotal,
  sellersHasMore,
  loadingSellers,
  loadingMoreSellers,
  sellersError,
  sellerStatusFilter,
  sellerSearch,
  onStatusFilterChange,
  onSearchChange,
  onLoadMore,
  onReload,
  onRefreshData,
  onNotify,
}: AdminVerificationSectionProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminUserSummary | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [modalError, setModalError] = useState('');

  const handleUpdateStatus = async (
    seller: AdminUserSummary,
    status: SellerVerificationStatus,
    reason?: string
  ) => {
    setBusyId(seller.id);
    try {
      await api.reviewSellerVerification(seller.id, { status, reason });
      await onReload();
      await onRefreshData?.();
      onNotify?.(
        status === 'Verified'
          ? `تم توثيق المربي «${seller.sellerProfile?.displayName || seller.name}»`
          : status === 'Pending'
          ? 'تمت إعادة طلب التوثيق للمراجعة'
          : 'تم رفض طلب التوثيق وتوثيق السبب'
      );
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر تحديث حالة التوثيق');
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectReason.trim().length < 5) {
      setModalError('يرجى كتابة سبب الرفض بوضوح ليظهر للمربي');
      return;
    }
    setModalError('');
    await handleUpdateStatus(rejectTarget, 'Rejected', rejectReason.trim());
    setRejectTarget(null);
    setRejectReason('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: 'Pending', label: 'بانتظار التوثيق' },
              { value: 'Verified', label: 'الموثقون' },
              { value: 'Rejected', label: 'المرفوضون' },
              { value: 'all', label: 'الكل' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => onStatusFilterChange(tab.value)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap ${
                sellerStatusFilter === tab.value
                  ? 'bg-[var(--color-green)] text-white border-[var(--color-green)]'
                  : 'bg-[var(--color-canvas)] text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-gold)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={15}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={sellerSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="بحث باسم المراح أو المدينة أو الجوال..."
            className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
          />
        </div>
      </div>

      {sellersError && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 text-xs text-red-700">
          {sellersError}
        </div>
      )}

      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-3">
        {loadingSellers && sellers.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--color-muted)]">
            جاري تحميل طلبات التوثيق...
          </p>
        ) : sellers.length === 0 ? (
          <div className="py-8 text-center space-y-1">
            <ShieldCheck size={28} className="mx-auto text-[var(--color-muted)]" aria-hidden="true" />
            <p className="text-sm font-bold text-[var(--color-ink)]">لا توجد طلبات في هذه القائمة</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {sellers.map((s) => {
              const status = s.sellerProfile?.verificationStatus || 'Pending';
              return (
                <div
                  key={s.id}
                  className="py-4 first:pt-1 last:pb-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-base font-extrabold text-[var(--color-ink)]">
                        {s.sellerProfile?.displayName || s.name}
                      </p>
                      <span className={`text-xs font-bold ${verificationStatusTextClass(status)}`}>
                        · {verificationStatusLabel(status)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-muted)]">
                      المربي: {s.name} · المدينة: {s.sellerProfile?.city || 'غير محدد'} · التخصص:{' '}
                      {s.sellerProfile?.specialty || '—'} · خبرة{' '}
                      {s.sellerProfile?.yearsExperience ?? 0} سنوات
                    </p>
                    <p className="text-xs text-[var(--color-muted)] tabular-nums">
                      الجوال: <span dir="ltr">{s.phone || '—'}</span> · الإعلانات: {s.listingsCount} (
                      {s.publishedListingsCount} منشور)
                    </p>
                    {s.sellerProfile?.verificationNote && (
                      <p className="text-xs text-red-700 dark:text-red-400">
                        ملاحظة المراجعة: {s.sellerProfile.verificationNote}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {status !== 'Verified' && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleUpdateStatus(s, 'Verified')}
                        className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>اعتماد التوثيق</span>
                      </button>
                    )}
                    {status !== 'Rejected' && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => {
                          setRejectTarget(s);
                          setRejectReason('');
                          setModalError('');
                        }}
                        className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-xl border border-red-300 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <XCircle size={14} aria-hidden="true" />
                        <span>رفض</span>
                      </button>
                    )}
                    {status !== 'Pending' && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleUpdateStatus(s, 'Pending')}
                        className="min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold text-[var(--color-ink)] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                        <span>إعادة للمراجعة</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <AdminPaginationFooter
          shownCount={sellers.length}
          totalCount={sellersTotal}
          hasMore={sellersHasMore}
          loadingMore={loadingMoreSellers}
          onLoadMore={onLoadMore}
          itemLabel="مربي"
        />
      </div>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="رفض طلب توثيق المربي"
        subtitle={rejectTarget?.sellerProfile?.displayName || rejectTarget?.name}
        size="md"
      >
        <form onSubmit={handleRejectConfirm} className="space-y-4">
          {modalError && (
            <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {modalError}
            </p>
          )}
          <div>
            <label className="block text-xs font-bold mb-1.5">سبب الرفض (يصل للمربي في الإشعارات)</label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              required
              placeholder="مثال: رقم التواصل غير مطابق أو بيانات المراح غير مكتملة"
              className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
            >
              تأكيد الرفض
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
