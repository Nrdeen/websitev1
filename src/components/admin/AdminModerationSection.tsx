import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Flag, MessageCircle, Search, Star, Trash2, XCircle } from 'lucide-react';
import type {
  AdminCommentItem,
  AdminReportItem,
  AdminReviewItem,
} from '../../types/marketplace';
import { api } from '../../lib/api';
import { formatRelativeArabicTime } from '../../lib/format';
import { Modal } from '../Modal';
import { AdminPaginationFooter, useDebouncedValue } from './AdminShared';

interface AdminModerationSectionProps {
  reports: AdminReportItem[];
  reportsTotal: number;
  reportsHasMore: boolean;
  loadingReports: boolean;
  loadingMoreReports: boolean;
  reportsError: string;
  reportStatusFilter: 'open' | 'resolved' | 'dismissed' | 'all';
  reportTypeFilter: 'all' | 'listing' | 'comment';
  reportSearch: string;
  onReportStatusFilterChange: (val: 'open' | 'resolved' | 'dismissed' | 'all') => void;
  onReportTypeFilterChange: (val: 'all' | 'listing' | 'comment') => void;
  onReportSearchChange: (val: string) => void;
  onLoadMoreReports: () => void;
  onReloadReports: () => Promise<void>;

  comments: AdminCommentItem[];
  commentsTotal: number;
  commentsHasMore: boolean;
  loadingComments: boolean;
  loadingMoreComments: boolean;
  commentsError: string;
  commentSearch: string;
  onCommentSearchChange: (val: string) => void;
  onLoadMoreComments: () => void;
  onReloadComments: () => Promise<void>;

  onRefreshData?: () => Promise<void>;
  onNotify?: (message: string) => void;
}

type ModSubTab = 'reports' | 'comments' | 'reviews';

export function AdminModerationSection({
  reports,
  reportsTotal,
  reportsHasMore,
  loadingReports,
  loadingMoreReports,
  reportsError,
  reportStatusFilter,
  reportTypeFilter,
  reportSearch,
  onReportStatusFilterChange,
  onReportTypeFilterChange,
  onReportSearchChange,
  onLoadMoreReports,
  onReloadReports,
  comments,
  commentsTotal,
  commentsHasMore,
  loadingComments,
  loadingMoreComments,
  commentsError,
  commentSearch,
  onCommentSearchChange,
  onLoadMoreComments,
  onReloadComments,
  onRefreshData,
  onNotify,
}: AdminModerationSectionProps) {
  const [subTab, setSubTab] = useState<ModSubTab>('reports');

  const [resolveTarget, setResolveTarget] = useState<{
    report: AdminReportItem;
    nextStatus: 'resolved' | 'dismissed';
  } | null>(null);
  const [resolveNote, setResolveNote] = useState('');
  const [reportBusy, setReportBusy] = useState(false);

  const [deleteCommentTarget, setDeleteCommentTarget] = useState<AdminCommentItem | null>(null);
  const [deleteCommentReason, setDeleteCommentReason] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);

  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [reviewsTotal, setReviewsTotal] = useState(0);
  const [reviewsHasMore, setReviewsHasMore] = useState(false);
  const [reviewsNextOffset, setReviewsNextOffset] = useState<number | null>(null);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [loadingMoreReviews, setLoadingMoreReviews] = useState(false);
  const [reviewsError, setReviewsError] = useState('');
  const [reviewSearch, setReviewSearch] = useState('');
  const debouncedReviewSearch = useDebouncedValue(reviewSearch, 250);
  const [deleteReviewTarget, setDeleteReviewTarget] = useState<AdminReviewItem | null>(null);
  const [reviewBusy, setReviewBusy] = useState(false);

  const loadReviews = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreReviews(true);
      else setLoadingReviews(true);
      setReviewsError('');
      try {
        const res = await api.getAdminReviews({
          q: debouncedReviewSearch,
          limit: 20,
          offset,
        });
        setReviews((prev) => {
          if (!append) return res.reviews;
          const seen = new Set(prev.map((r) => r.id));
          return [...prev, ...res.reviews.filter((r) => !seen.has(r.id))];
        });
        setReviewsTotal(res.totalCount ?? res.reviews.length);
        setReviewsHasMore(Boolean(res.hasMore));
        setReviewsNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setReviewsError(err?.message || 'تعذر تحميل تقييمات المربين');
      } finally {
        setLoadingReviews(false);
        setLoadingMoreReviews(false);
      }
    },
    [debouncedReviewSearch]
  );

  useEffect(() => {
    if (subTab === 'reviews') {
      loadReviews(0, false);
    }
  }, [subTab, loadReviews]);

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveTarget || reportBusy) return;
    setReportBusy(true);
    try {
      await api.resolveReport(
        resolveTarget.report.id,
        resolveTarget.nextStatus,
        resolveNote.trim() || undefined
      );
      await onReloadReports();
      await onRefreshData?.();
      onNotify?.(
        resolveTarget.nextStatus === 'resolved'
          ? 'تمت معالجة البلاغ وإغلاقه'
          : 'تم حفظ البلاغ كمرفوض'
      );
      setResolveTarget(null);
      setResolveNote('');
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر معالجة البلاغ');
    } finally {
      setReportBusy(false);
    }
  };

  const handleDeleteCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteCommentTarget || commentBusy) return;
    setCommentBusy(true);
    try {
      await api.deleteListingComment(
        deleteCommentTarget.id,
        deleteCommentReason.trim() || 'حذف إداري لمخالفة ضوابط التعليقات'
      );
      await onReloadComments();
      await onRefreshData?.();
      onNotify?.('تم حذف التعليق وإبلاغ صاحب الحساب عند الاقتضاء');
      setDeleteCommentTarget(null);
      setDeleteCommentReason('');
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر حذف التعليق');
    } finally {
      setCommentBusy(false);
    }
  };

  const handleDeleteReviewConfirm = async () => {
    if (!deleteReviewTarget || reviewBusy) return;
    setReviewBusy(true);
    try {
      await api.deleteAdminReview(deleteReviewTarget.id);
      await loadReviews(0, false);
      await onRefreshData?.();
      onNotify?.('تم حذف التقييم وإعادة احتساب تقييم المربي');
      setDeleteReviewTarget(null);
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر حذف التقييم');
    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'reports' as const, label: `البلاغات (${reportsTotal})`, icon: Flag },
          { key: 'comments' as const, label: `التعليقات العامة (${commentsTotal})`, icon: MessageCircle },
          { key: 'reviews' as const, label: 'تقييمات المربين', icon: Star },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSubTab(tab.key)}
              className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[var(--color-green)] text-white border-[var(--color-green)]'
                  : 'bg-[var(--color-surface)] text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-gold)]'
              }`}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'reports' && (
        <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={reportSearch}
                onChange={(e) => onReportSearchChange(e.target.value)}
                placeholder="بحث في البلاغات..."
                className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={reportStatusFilter}
                onChange={(e) => onReportStatusFilterChange(e.target.value as any)}
                className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
              >
                <option value="open">البلاغات المفتوحة</option>
                <option value="resolved">تمت المعالجة</option>
                <option value="dismissed">تم التجاهل</option>
                <option value="all">كل البلاغات</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={reportTypeFilter}
                onChange={(e) => onReportTypeFilterChange(e.target.value as any)}
                className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
              >
                <option value="all">كل الأنواع</option>
                <option value="listing">بلاغات الإعلانات</option>
                <option value="comment">بلاغات التعليقات</option>
              </select>
            </div>
          </div>

          {reportsError && <p className="text-xs text-red-700">{reportsError}</p>}

          {loadingReports && reports.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--color-muted)]">جاري التحميل...</p>
          ) : reports.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--color-muted)]">لا توجد بلاغات في هذه القائمة.</p>
          ) : (
            <div className="divide-y divide-[var(--color-border)]">
              {reports.map((rep) => (
                <div key={rep.id} className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-red-700 dark:text-red-400">
                        {rep.targetType === 'comment' ? 'بلاغ تعليق' : 'بلاغ إعلان'}
                      </span>
                      <span className="text-[var(--color-muted)]">·</span>
                      <span className="font-semibold text-[var(--color-ink)]">{rep.reason}</span>
                      <span className="text-[var(--color-muted)] tabular-nums">
                        · {formatRelativeArabicTime(rep.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-muted)]">
                      المُبلّغ: {rep.reporterName} · الهدف:{' '}
                      {rep.listingTitle || rep.commentBody || rep.commentId || rep.listingId}
                    </p>
                    {rep.details && <p className="text-xs text-[var(--color-ink)]">{rep.details}</p>}
                  </div>

                  {rep.status === 'open' ? (
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setResolveTarget({ report: rep, nextStatus: 'resolved' });
                          setResolveNote('');
                        }}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[var(--color-green)] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>معالجة وإغلاق</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResolveTarget({ report: rep, nextStatus: 'dismissed' });
                          setResolveNote('');
                        }}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-[var(--color-border)] text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <XCircle size={14} aria-hidden="true" />
                        <span>صرف النظر</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-[var(--color-green-ink)]">
                      {rep.status === 'resolved' ? 'تمت المعالجة' : 'تم التجاهل'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          <AdminPaginationFooter
            shownCount={reports.length}
            totalCount={reportsTotal}
            hasMore={reportsHasMore}
            loadingMore={loadingMoreReports}
            onLoadMore={onLoadMoreReports}
            itemLabel="بلاغ"
          />
        </div>
      )}

      {subTab === 'comments' && (
        <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-4">
          <div className="relative max-w-md">
            <Search
              size={15}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={commentSearch}
              onChange={(e) => onCommentSearchChange(e.target.value)}
              placeholder="بحث في نص التعليق أو اسم الكاتب..."
              className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
            />
          </div>

          {commentsError && <p className="text-xs text-red-700">{commentsError}</p>}

          {loadingComments && comments.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--color-muted)]">جاري التحميل...</p>
          ) : comments.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--color-muted)]">لا توجد تعليقات.</p>
          ) : (
            <div className="divide-y divide-[var(--color-border)]">
              {comments.map((c) => (
                <div key={c.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[var(--color-ink)]">
                      {c.authorName} · <span className="text-[var(--color-muted)] font-normal">{c.listingTitle || c.listingId}</span>
                    </p>
                    <p className="text-sm text-[var(--color-ink)]">{c.body}</p>
                    <p className="text-[11px] text-[var(--color-muted)] tabular-nums">
                      {formatRelativeArabicTime(c.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteCommentTarget(c);
                      setDeleteCommentReason('');
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>حذف التعليق</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          <AdminPaginationFooter
            shownCount={comments.length}
            totalCount={commentsTotal}
            hasMore={commentsHasMore}
            loadingMore={loadingMoreComments}
            onLoadMore={onLoadMoreComments}
            itemLabel="تعليق"
          />
        </div>
      )}

      {subTab === 'reviews' && (
        <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-4">
          <div className="relative max-w-md">
            <Search
              size={15}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={reviewSearch}
              onChange={(e) => setReviewSearch(e.target.value)}
              placeholder="بحث باسم المربي أو المقيّم أو نص التقييم..."
              className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
            />
          </div>

          {reviewsError && <p className="text-xs text-red-700">{reviewsError}</p>}

          {loadingReviews && reviews.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--color-muted)]">جاري تحميل التقييمات...</p>
          ) : reviews.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--color-muted)]">لا توجد تقييمات مسجلة.</p>
          ) : (
            <div className="divide-y divide-[var(--color-border)]">
              {reviews.map((rev) => (
                <div key={rev.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[var(--color-ink)]">
                      {rev.reviewerName} → {rev.sellerName} ·{' '}
                      <span className="text-[var(--color-gold)] tabular-nums">★ {rev.rating}/5</span>
                    </p>
                    <p className="text-sm text-[var(--color-ink)]">{rev.comment}</p>
                    <p className="text-[11px] text-[var(--color-muted)] tabular-nums">
                      {formatRelativeArabicTime(rev.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteReviewTarget(rev)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>حذف التقييم</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          <AdminPaginationFooter
            shownCount={reviews.length}
            totalCount={reviewsTotal}
            hasMore={reviewsHasMore}
            loadingMore={loadingMoreReviews}
            onLoadMore={() => reviewsNextOffset !== null && loadReviews(reviewsNextOffset, true)}
            itemLabel="تقييم"
          />
        </div>
      )}

      <Modal
        open={Boolean(resolveTarget)}
        onClose={() => setResolveTarget(null)}
        title={resolveTarget?.nextStatus === 'resolved' ? 'إغلاق البلاغ بعد المعالجة' : 'صرف النظر عن البلاغ'}
        size="md"
      >
        <form onSubmit={handleResolveSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">ملاحظة المشرف (اختياري)</label>
            <textarea
              rows={2}
              value={resolveNote}
              onChange={(e) => setResolveNote(e.target.value)}
              className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResolveTarget(null)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={reportBusy}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--color-green)] text-white text-xs font-bold cursor-pointer"
            >
              تأكيد
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteCommentTarget)}
        onClose={() => setDeleteCommentTarget(null)}
        title="حذف التعليق إدارياً"
        size="md"
      >
        <form onSubmit={handleDeleteCommentSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">سبب الحذف</label>
            <input
              type="text"
              value={deleteCommentReason}
              onChange={(e) => setDeleteCommentReason(e.target.value)}
              placeholder="مثال: إساءة أو ترويج مخالف"
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteCommentTarget(null)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={commentBusy}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
            >
              حذف التعليق
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteReviewTarget)}
        onClose={() => setDeleteReviewTarget(null)}
        title="حذف تقييم المربي"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-muted)]">
            سيتم حذف التقييم وإعادة احتساب متوسط تقييم المربي تلقائياً.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteReviewTarget(null)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={reviewBusy}
              onClick={handleDeleteReviewConfirm}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
            >
              تأكيد الحذف
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
