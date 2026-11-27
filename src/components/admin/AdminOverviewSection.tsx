import { lazy, Suspense } from 'react';
import {
  BadgePercent,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Flag,
  Mail,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type {
  AdminOverviewStats,
  AdminSection,
  AuditLog,
  Listing,
  Region,
  SellerProfile,
} from '../../types/marketplace';
import type { CommissionAdminSummary } from '../../lib/commission';
import { formatPriceSar, formatRelativeArabicTime } from '../../lib/format';
import { SafeImage } from '../SafeImage';
import { AdminKpiCard, AUDIT_TARGET_LABELS } from './AdminShared';

const DashboardAnalytics = lazy(() =>
  import('../DashboardAnalytics').then((m) => ({ default: m.DashboardAnalytics }))
);

interface AdminOverviewSectionProps {
  overview: AdminOverviewStats | null;
  commissionSummary: CommissionAdminSummary | null;
  inquirySummary: {
    total: number;
    newCount: number;
    inProgressCount: number;
    resolvedCount: number;
  } | null;
  loadingOverview: boolean;
  allListings: Listing[];
  regions: Region[];
  sellers: SellerProfile[];
  auditLogs: AuditLog[];
  pendingListingCount: number;
  listingBusyId: string | null;
  onNavigateSection: (section: AdminSection) => void;
  onSelectListing: (listing: Listing) => void;
  onApproveListing: (listingId: string) => Promise<void>;
  onOpenRejectListing: (listing: Listing) => void;
}

export function AdminOverviewSection({
  overview,
  commissionSummary,
  inquirySummary,
  loadingOverview,
  allListings,
  regions,
  sellers,
  auditLogs,
  pendingListingCount,
  listingBusyId,
  onNavigateSection,
  onSelectListing,
  onApproveListing,
  onOpenRejectListing,
}: AdminOverviewSectionProps) {
  const pendingListings = allListings.filter((l) => l.status === 'Pending');
  const recentAudit = auditLogs.slice(0, 6);

  const pendingVerifs = overview?.sellers.pending ?? 0;
  const openReports = overview?.reports.open ?? 0;
  const pendingCommissions = commissionSummary?.pendingReviewCount ?? 0;
  const newInquiries = inquirySummary?.newCount ?? 0;

  const urgentItems = [
    {
      key: 'listings',
      label: 'إعلانات بانتظار المراجعة والاعتماد',
      count: pendingListingCount,
      section: 'listings' as AdminSection,
      icon: ClipboardList,
      tone: pendingListingCount > 0 ? 'text-[var(--color-gold)]' : 'text-[var(--color-muted)]',
    },
    {
      key: 'verification',
      label: 'طلبات توثيق المربين المعلقة',
      count: pendingVerifs,
      section: 'verification' as AdminSection,
      icon: ShieldCheck,
      tone: pendingVerifs > 0 ? 'text-[var(--color-gold)]' : 'text-[var(--color-muted)]',
    },
    {
      key: 'moderation',
      label: 'بلاغات مفتوحة تحتاج معالجة',
      count: openReports,
      section: 'moderation' as AdminSection,
      icon: Flag,
      tone: openReports > 0 ? 'text-red-700 dark:text-red-400' : 'text-[var(--color-muted)]',
    },
    {
      key: 'commissions',
      label: 'حوالات عمولة وتمييز بانتظار المراجعة',
      count: pendingCommissions,
      section: 'commissions' as AdminSection,
      icon: BadgePercent,
      tone: pendingCommissions > 0 ? 'text-[var(--color-green-ink)]' : 'text-[var(--color-muted)]',
    },
    {
      key: 'inquiries',
      label: 'رسائل واستفسارات جديدة غير مقروءة',
      count: newInquiries,
      section: 'inquiries' as AdminSection,
      icon: Mail,
      tone: newInquiries > 0 ? 'text-[var(--color-green-ink)]' : 'text-[var(--color-muted)]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <AdminKpiCard
          label="إجمالي المستخدمين والمربين"
          value={overview ? overview.users.total : loadingOverview ? '...' : 0}
          meta={
            overview
              ? `${overview.users.sellers.toLocaleString('en-US')} مربي · ${overview.sellers.verified.toLocaleString('en-US')} موثق · ${overview.users.suspended.toLocaleString('en-US')} موقوف`
              : undefined
          }
          onClick={() => onNavigateSection('users')}
          actionLabel="إدارة المستخدمين"
        />

        <AdminKpiCard
          label="إعلانات السوق النشطة"
          value={
            overview
              ? overview.listings.published
              : allListings.filter((l) => l.status === 'Published').length
          }
          meta={`${pendingListingCount.toLocaleString('en-US')} قيد المراجعة · ${allListings.length.toLocaleString('en-US')} إجمالي`}
          accentClass="text-[var(--color-green-ink)]"
          onClick={() => onNavigateSection('listings')}
          actionLabel="مراجعة الإعلانات"
        />

        <AdminKpiCard
          label="ملفات الرقابة والتوثيق"
          value={pendingVerifs + openReports + newInquiries}
          meta={`${pendingVerifs} توثيق · ${openReports} بلاغ · ${newInquiries} استفسار`}
          accentClass="text-[var(--color-gold)]"
          onClick={() => onNavigateSection('moderation')}
          actionLabel="مركز الرقابة"
        />

        <AdminKpiCard
          label="إيرادات العمولات المؤكدة"
          value={formatPriceSar(commissionSummary?.totalApprovedSar ?? 0)}
          meta={`${pendingCommissions.toLocaleString('en-US')} حوالة للمراجعة · ${(commissionSummary?.pendingPaymentCount ?? 0).toLocaleString('en-US')} مستحقة`}
          accentClass="text-[var(--color-green-ink)]"
          onClick={() => onNavigateSection('commissions')}
          actionLabel="سجل العمولات"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-7 bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)]">
            <div>
              <h3 className="font-display text-base font-extrabold text-[var(--color-ink)]">
                طابور المهام العاجلة
              </h3>
              <p className="text-xs text-[var(--color-muted)]">
                اعتماد الإعلانات الجديدة أو الانتقال السريع لأي ملف معلق
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('listings')}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-cream)] hover:bg-[var(--color-cream-hover)] text-xs font-bold text-[var(--color-green-ink)] cursor-pointer whitespace-nowrap shrink-0"
            >
              كل الإعلانات
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {urgentItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigateSection(item.section)}
                  className="min-h-[44px] p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-gold)] flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon size={16} className={`${item.tone} shrink-0`} aria-hidden="true" />
                    <span className="text-xs font-semibold text-[var(--color-ink)] truncate">
                      {item.label}
                    </span>
                  </span>
                  <span className={`font-display text-sm font-extrabold tabular-nums shrink-0 ${item.tone}`}>
                    {item.count.toLocaleString('en-US')}
                  </span>
                </button>
              );
            })}
          </div>

          {pendingListings.length > 0 ? (
            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-bold text-[var(--color-muted)]">
                أحدث الإعلانات المنتظرة للاعتماد ({pendingListings.length})
              </p>
              <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] rounded-xl overflow-hidden bg-[var(--color-canvas)]">
                {pendingListings.slice(0, 4).map((listing) => {
                  const sellerName =
                    sellers.find((s) => s.userId === listing.sellerId)?.displayName || 'مربي';
                  const regionName =
                    regions.find((r) => r.id === listing.regionId)?.name || listing.city;
                  return (
                    <div
                      key={listing.id}
                      className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SafeImage
                          src={listing.images[0]?.url}
                          alt={listing.title}
                          className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[var(--color-border)]"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--color-ink)] truncate">
                            {listing.title}
                          </p>
                          <p className="text-xs text-[var(--color-muted)] truncate tabular-nums">
                            {sellerName} · {regionName} · {formatPriceSar(listing.priceAmount)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectListing(listing)}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-cream)] text-xs font-semibold text-[var(--color-ink)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <ExternalLink size={13} aria-hidden="true" />
                          <span>معاينة</span>
                        </button>
                        <button
                          type="button"
                          disabled={listingBusyId === listing.id}
                          onClick={() => onApproveListing(listing.id)}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <CheckCircle2 size={13} aria-hidden="true" />
                          <span>اعتماد</span>
                        </button>
                        <button
                          type="button"
                          disabled={listingBusyId === listing.id}
                          onClick={() => onOpenRejectListing(listing)}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-60 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <XCircle size={13} aria-hidden="true" />
                          <span>رفض</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4 text-center text-xs text-[var(--color-muted)]">
              لا توجد إعلانات معلقة في طابور المراجعة حالياً.
            </div>
          )}
        </section>

        <section className="xl:col-span-5 bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)]">
              <div>
                <h3 className="font-display text-base font-extrabold text-[var(--color-ink)]">
                  آخر عمليات الإدارة
                </h3>
                <p className="text-xs text-[var(--color-muted)]">
                  توثيق فوري للإجراءات الإدارية في المنصة
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateSection('audit')}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-cream)] hover:bg-[var(--color-cream-hover)] text-xs font-bold text-[var(--color-green-ink)] cursor-pointer whitespace-nowrap shrink-0"
              >
                السجل الكامل
              </button>
            </div>

            {recentAudit.length === 0 ? (
              <p className="text-xs text-[var(--color-muted)] py-6 text-center">
                لا توجد عمليات مسجلة بعد.
              </p>
            ) : (
              <div className="divide-y divide-[var(--color-border)]">
                {recentAudit.map((entry) => (
                  <div key={entry.id} className="py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[var(--color-green-ink)]">
                        {AUDIT_TARGET_LABELS[entry.targetType] || entry.targetType}
                      </span>
                      <span className="text-[11px] text-[var(--color-muted)] tabular-nums">
                        {formatRelativeArabicTime(entry.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-ink)] leading-relaxed">
                      {entry.note || `${entry.actorName}: ${entry.action}`}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 sm:p-5">
        <Suspense
          fallback={
            <div className="py-10 text-center text-xs text-[var(--color-muted)]">
              جاري تحميل المؤشرات البيانية...
            </div>
          }
        >
          <DashboardAnalytics
            listings={allListings}
            conversations={[]}
            regions={regions}
            isAdmin
          />
        </Suspense>
      </div>
    </div>
  );
}
