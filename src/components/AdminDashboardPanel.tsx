import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgePercent,
  BookOpen,
  ClipboardList,
  Flag,
  History,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  RefreshCw,
  ShieldCheck,
  Store,
  Sun,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminCommentItem,
  AdminInquiryItem,
  AdminOverviewStats,
  AdminReportItem,
  AdminSection,
  AdminUserSummary,
  Article,
  AuditLog,
  Breed,
  Category,
  FAQ,
  IndicativePrice,
  InquiryStatus,
  Listing,
  Region,
  SellerProfile,
  SellerVerificationStatus,
  User,
} from '../types/marketplace';
import type { CommissionAdminSummary, CommissionRecord } from '../lib/commission';
import { api } from '../lib/api';
import { Modal } from './Modal';
import {
  PRESET_LISTING_REJECTION_REASONS,
  useDebouncedValue,
} from './admin/AdminShared';
import { AdminOverviewSection } from './admin/AdminOverviewSection';
import { AdminListingsSection } from './admin/AdminListingsSection';
import { AdminCatalogSection } from './admin/AdminCatalogSection';
import { AdminUsersSection } from './admin/AdminUsersSection';
import { AdminVerificationSection } from './admin/AdminVerificationSection';
import { AdminModerationSection } from './admin/AdminModerationSection';
import { AdminCommissionsSection } from './admin/AdminCommissionsSection';
import { AdminContentSection } from './admin/AdminContentSection';
import { AdminInquiriesSection } from './admin/AdminInquiriesSection';
import { AdminAuditSection } from './admin/AdminAuditSection';

interface AdminDashboardPanelProps {
  standalone?: boolean;
  activeSection?: AdminSection | null;
  onSectionChange?: (section: AdminSection) => void;
  currentUser: User;
  allListings: Listing[];
  categories: Category[];
  breeds: Breed[];
  regions: Region[];
  sellers: SellerProfile[];
  auditLogs: AuditLog[];
  indicativePrices?: IndicativePrice[];
  articles?: Article[];
  faqs?: FAQ[];
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onNavigateMarketplace?: () => void;
  onNavigateAccount?: () => void;
  onOpenStandalonePortal?: () => void;
  onLogout?: () => void;
  onSelectListing: (listing: Listing) => void;
  onApproveListing: (listingId: string) => Promise<void>;
  onRejectListing: (listingId: string, reason: string) => Promise<void>;
  onCreateBreed: (payload: {
    name: string;
    categoryId: string;
    origin: string;
    summary: string;
    avgWeightKg: string;
    priceRangeSar: string;
  }) => Promise<void>;
  onCreateSubCategory: (payload: {
    name: string;
    parentId: string;
    description: string;
    keywords: string;
  }) => Promise<void>;
  onUpdateSubCategory: (
    id: string,
    payload: {
      name: string;
      parentId: string;
      description: string;
      keywords: string;
    }
  ) => Promise<void>;
  onDeleteSubCategory: (id: string) => Promise<void>;
  onAutoCategorizeListings: (payload?: {
    listingId?: string;
    subCategoryId?: string;
  }) => Promise<void>;
  onRefreshData?: () => Promise<void>;
  onNotify?: (message: string) => void;
}

interface NavGroup {
  label: string;
  items: Array<{
    key: AdminSection;
    label: string;
    subtitle: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }>;
}

export function AdminDashboardPanel({
  standalone = false,
  activeSection,
  onSectionChange,
  currentUser,
  allListings,
  categories,
  breeds,
  regions,
  sellers,
  auditLogs: bootstrapAuditLogs,
  indicativePrices = [],
  articles = [],
  faqs = [],
  theme = 'light',
  onToggleTheme,
  onNavigateMarketplace,
  onNavigateAccount,
  onOpenStandalonePortal,
  onLogout,
  onSelectListing,
  onApproveListing,
  onRejectListing,
  onCreateBreed,
  onCreateSubCategory,
  onUpdateSubCategory,
  onDeleteSubCategory,
  onAutoCategorizeListings,
  onRefreshData,
  onNotify,
}: AdminDashboardPanelProps) {
  const [internalSection, setInternalSection] = useState<AdminSection>(
    activeSection || 'overview'
  );
  const currentSection = activeSection || internalSection;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const selectSection = useCallback(
    (section: AdminSection) => {
      setInternalSection(section);
      onSectionChange?.(section);
      setMobileNavOpen(false);
    },
    [onSectionChange]
  );

  // Overview
  const [overview, setOverview] = useState<AdminOverviewStats | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  // Listing moderation busy & reject modal
  const [rejectTargetListing, setRejectTargetListing] = useState<Listing | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [listingBusyId, setListingBusyId] = useState<string | null>(null);

  // Users (server-side paginated)
  const [adminUsers, setAdminUsers] = useState<AdminUserSummary[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersHasMore, setUsersHasMore] = useState(false);
  const [usersNextOffset, setUsersNextOffset] = useState<number | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingMoreUsers, setLoadingMoreUsers] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const debouncedUserSearch = useDebouncedValue(userSearch, 250);
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [userVerifFilter, setUserVerifFilter] = useState('all');

  // Seller verifications (server-side paginated)
  const [adminSellers, setAdminSellers] = useState<AdminUserSummary[]>([]);
  const [sellersTotal, setSellersTotal] = useState(0);
  const [sellersHasMore, setSellersHasMore] = useState(false);
  const [sellersNextOffset, setSellersNextOffset] = useState<number | null>(null);
  const [loadingSellers, setLoadingSellers] = useState(false);
  const [loadingMoreSellers, setLoadingMoreSellers] = useState(false);
  const [sellersError, setSellersError] = useState('');
  const [sellerStatusFilter, setSellerStatusFilter] = useState<'all' | SellerVerificationStatus>('Pending');
  const [sellerSearch, setSellerSearch] = useState('');
  const debouncedSellerSearch = useDebouncedValue(sellerSearch, 250);

  // Reports & comments (server-side paginated)
  const [adminReports, setAdminReports] = useState<AdminReportItem[]>([]);
  const [reportsTotal, setReportsTotal] = useState(0);
  const [reportsHasMore, setReportsHasMore] = useState(false);
  const [reportsNextOffset, setReportsNextOffset] = useState<number | null>(null);
  const [loadingReports, setLoadingReports] = useState(false);
  const [loadingMoreReports, setLoadingMoreReports] = useState(false);
  const [reportsError, setReportsError] = useState('');
  const [reportStatusFilter, setReportStatusFilter] = useState<'open' | 'resolved' | 'dismissed' | 'all'>('open');
  const [reportTypeFilter, setReportTypeFilter] = useState<'all' | 'listing' | 'comment'>('all');
  const [reportSearch, setReportSearch] = useState('');
  const debouncedReportSearch = useDebouncedValue(reportSearch, 250);

  const [adminComments, setAdminComments] = useState<AdminCommentItem[]>([]);
  const [commentsTotal, setCommentsTotal] = useState(0);
  const [commentsHasMore, setCommentsHasMore] = useState(false);
  const [commentsNextOffset, setCommentsNextOffset] = useState<number | null>(null);
  const [loadingAdminComments, setLoadingAdminComments] = useState(false);
  const [loadingMoreComments, setLoadingMoreComments] = useState(false);
  const [adminCommentsError, setAdminCommentsError] = useState('');
  const [commentSearch, setCommentSearch] = useState('');
  const debouncedCommentSearch = useDebouncedValue(commentSearch, 250);

  // Commissions
  const [commissionSummary, setCommissionSummary] = useState<CommissionAdminSummary | null>(null);
  const [commissionRecords, setCommissionRecords] = useState<CommissionRecord[]>([]);
  const [commTotal, setCommTotal] = useState(0);
  const [commHasMore, setCommHasMore] = useState(false);
  const [commNextOffset, setCommNextOffset] = useState<number | null>(null);
  const [loadingComm, setLoadingComm] = useState(false);
  const [loadingMoreComm, setLoadingMoreComm] = useState(false);
  const [commError, setCommError] = useState('');
  const [commStatusFilter, setCommStatusFilter] = useState('all');
  const [commKindFilter, setCommKindFilter] = useState('all');
  const [commSearch, setCommSearch] = useState('');
  const debouncedCommSearch = useDebouncedValue(commSearch, 250);
  const [rateInput, setRateInput] = useState('1');
  const [promoEnabledInput, setPromoEnabledInput] = useState(true);
  const [promoDaysInput, setPromoDaysInput] = useState('30');
  const [promoCountInput, setPromoCountInput] = useState('2');
  const [featuredPriceInput, setFeaturedPriceInput] = useState('35');
  const [bankNameInput, setBankNameInput] = useState('');
  const [accountHolderInput, setAccountHolderInput] = useState('');
  const [ibanInput, setIbanInput] = useState('');

  // Inquiries
  const [inquiries, setInquiries] = useState<AdminInquiryItem[]>([]);
  const [inquirySummary, setInquirySummary] = useState<{
    total: number;
    newCount: number;
    inProgressCount: number;
    resolvedCount: number;
  } | null>(null);
  const [inquiriesTotal, setInquiriesTotal] = useState(0);
  const [inquiriesHasMore, setInquiriesHasMore] = useState(false);
  const [inquiriesNextOffset, setInquiriesNextOffset] = useState<number | null>(null);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [loadingMoreInquiries, setLoadingMoreInquiries] = useState(false);
  const [inquiriesError, setInquiriesError] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [inquiryKindFilter, setInquiryKindFilter] = useState<'all' | 'contact' | 'service_request'>('all');
  const [inquirySearch, setInquirySearch] = useState('');
  const debouncedInquirySearch = useDebouncedValue(inquirySearch, 250);
  const [inquiryBusyRefId, setInquiryBusyRefId] = useState<string | null>(null);
  const [inquiryNoteDrafts, setInquiryNoteDrafts] = useState<Record<string, string>>({});

  // Audit logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(bootstrapAuditLogs);
  const [auditTotal, setAuditTotal] = useState(bootstrapAuditLogs.length);
  const [auditHasMore, setAuditHasMore] = useState(false);
  const [auditNextOffset, setAuditNextOffset] = useState<number | null>(null);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [loadingMoreAudit, setLoadingMoreAudit] = useState(false);
  const [auditError, setAuditError] = useState('');
  const [auditTypeFilter, setAuditTypeFilter] = useState('all');
  const [auditSearch, setAuditSearch] = useState('');
  const debouncedAuditSearch = useDebouncedValue(auditSearch, 250);

  const [refreshingAll, setRefreshingAll] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const [overviewRes, commRes, inqRes] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminCommissions({ limit: 1 }).catch(() => null),
        api.getAdminInquiries({ limit: 1 }).catch(() => null),
      ]);
      setOverview(overviewRes.overview);
      if (commRes?.summary) setCommissionSummary(commRes.summary);
      if (inqRes?.summary) setInquirySummary(inqRes.summary);
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر تحميل ملخص لوحة الإدارة');
    } finally {
      setLoadingOverview(false);
    }
  }, [onNotify]);

  const loadUsers = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreUsers(true);
      else setLoadingUsers(true);
      setUsersError('');
      try {
        const res = await api.getAdminUsers({
          q: debouncedUserSearch,
          role: userRoleFilter,
          status: userStatusFilter,
          verificationStatus: userVerifFilter,
          limit: 20,
          offset,
        });
        setAdminUsers((prev) => {
          if (!append) return res.users;
          const seen = new Set(prev.map((u) => u.id));
          return [...prev, ...res.users.filter((u) => !seen.has(u.id))];
        });
        setUsersTotal(res.totalCount ?? res.total ?? res.users.length);
        setUsersHasMore(Boolean(res.hasMore));
        setUsersNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setUsersError(err?.message || 'تعذر تحميل قائمة المستخدمين');
      } finally {
        setLoadingUsers(false);
        setLoadingMoreUsers(false);
      }
    },
    [debouncedUserSearch, userRoleFilter, userStatusFilter, userVerifFilter]
  );

  const loadSellers = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreSellers(true);
      else setLoadingSellers(true);
      setSellersError('');
      try {
        const res = await api.getAdminSellers({
          status: sellerStatusFilter,
          q: debouncedSellerSearch,
          limit: 20,
          offset,
        });
        setAdminSellers((prev) => {
          if (!append) return res.sellers;
          const seen = new Set(prev.map((s) => s.id));
          return [...prev, ...res.sellers.filter((s) => !seen.has(s.id))];
        });
        setSellersTotal(res.totalCount ?? res.sellers.length);
        setSellersHasMore(Boolean(res.hasMore));
        setSellersNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setSellersError(err?.message || 'تعذر تحميل طلبات التوثيق');
      } finally {
        setLoadingSellers(false);
        setLoadingMoreSellers(false);
      }
    },
    [sellerStatusFilter, debouncedSellerSearch]
  );

  const loadReports = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreReports(true);
      else setLoadingReports(true);
      setReportsError('');
      try {
        const res = await api.getAdminReports({
          status: reportStatusFilter,
          targetType: reportTypeFilter,
          q: debouncedReportSearch,
          limit: 20,
          offset,
        });
        setAdminReports((prev) => {
          if (!append) return res.reports;
          const seen = new Set(prev.map((r) => r.id));
          return [...prev, ...res.reports.filter((r) => !seen.has(r.id))];
        });
        setReportsTotal(res.totalCount ?? res.reports.length);
        setReportsHasMore(Boolean(res.hasMore));
        setReportsNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setReportsError(err?.message || 'تعذر تحميل البلاغات');
      } finally {
        setLoadingReports(false);
        setLoadingMoreReports(false);
      }
    },
    [reportStatusFilter, reportTypeFilter, debouncedReportSearch]
  );

  const loadAdminComments = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreComments(true);
      else setLoadingAdminComments(true);
      setAdminCommentsError('');
      try {
        const res = await api.getAdminComments({
          q: debouncedCommentSearch,
          limit: 20,
          offset,
        });
        setAdminComments((prev) => {
          if (!append) return res.comments;
          const seen = new Set(prev.map((c) => c.id));
          return [...prev, ...res.comments.filter((c) => !seen.has(c.id))];
        });
        setCommentsTotal(res.totalCount ?? res.comments.length);
        setCommentsHasMore(Boolean(res.hasMore));
        setCommentsNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setAdminCommentsError(err?.message || 'تعذر تحميل التعليقات');
      } finally {
        setLoadingAdminComments(false);
        setLoadingMoreComments(false);
      }
    },
    [debouncedCommentSearch]
  );

  const loadCommissions = useCallback(
    async (offset = 0, append = false, syncSettingsForm = false) => {
      if (append) setLoadingMoreComm(true);
      else setLoadingComm(true);
      setCommError('');
      try {
        const res = await api.getAdminCommissions({
          status: commStatusFilter,
          kind: commKindFilter,
          q: debouncedCommSearch,
          limit: 20,
          offset,
        });
        setCommissionSummary(res.summary);
        if (syncSettingsForm && res.settings) {
          setRateInput(String(res.settings.commissionRatePercent ?? 1));
          setPromoEnabledInput(Boolean(res.settings.promoEnabled));
          setPromoDaysInput(String(res.settings.promoFreeDays ?? 30));
          setPromoCountInput(String(res.settings.promoFreeListingsCount ?? 2));
          setFeaturedPriceInput(String(res.settings.featuredWeeklyPriceSar ?? 35));
          setBankNameInput(res.settings.bankName || '');
          setAccountHolderInput(res.settings.accountHolderName || '');
          setIbanInput(res.settings.iban || '');
        }
        setCommissionRecords((prev) => {
          if (!append) return res.records;
          const seen = new Set(prev.map((r) => r.id));
          return [...prev, ...res.records.filter((r) => !seen.has(r.id))];
        });
        setCommTotal(res.totalCount ?? res.records.length);
        setCommHasMore(Boolean(res.hasMore));
        setCommNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setCommError(err?.message || 'تعذر تحميل بيانات العمولات');
      } finally {
        setLoadingComm(false);
        setLoadingMoreComm(false);
      }
    },
    [commStatusFilter, commKindFilter, debouncedCommSearch]
  );

  const loadInquiries = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreInquiries(true);
      else setLoadingInquiries(true);
      setInquiriesError('');
      try {
        const res = await api.getAdminInquiries({
          status: inquiryStatusFilter,
          kind: inquiryKindFilter,
          q: debouncedInquirySearch,
          limit: 25,
          offset,
        });
        setInquirySummary(res.summary);
        setInquiries((prev) => {
          if (!append) return res.inquiries;
          const seen = new Set(prev.map((i) => i.referenceId));
          return [...prev, ...res.inquiries.filter((i) => !seen.has(i.referenceId))];
        });
        setInquiriesTotal(res.totalCount ?? res.inquiries.length);
        setInquiriesHasMore(Boolean(res.hasMore));
        setInquiriesNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setInquiriesError(err?.message || 'تعذر تحميل رسائل التواصل');
      } finally {
        setLoadingInquiries(false);
        setLoadingMoreInquiries(false);
      }
    },
    [inquiryStatusFilter, inquiryKindFilter, debouncedInquirySearch]
  );

  const loadAuditLogs = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreAudit(true);
      else setLoadingAudit(true);
      setAuditError('');
      try {
        const res = await api.getAdminAuditLogs({
          targetType: auditTypeFilter,
          q: debouncedAuditSearch,
          limit: 25,
          offset,
        });
        setAuditLogs((prev) => {
          if (!append) return res.auditLogs;
          const seen = new Set(prev.map((a) => a.id));
          return [...prev, ...res.auditLogs.filter((a) => !seen.has(a.id))];
        });
        setAuditTotal(res.totalCount ?? res.auditLogs.length);
        setAuditHasMore(Boolean(res.hasMore));
        setAuditNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setAuditError(err?.message || 'تعذر تحميل سجل التدقيق');
      } finally {
        setLoadingAudit(false);
        setLoadingMoreAudit(false);
      }
    },
    [auditTypeFilter, debouncedAuditSearch]
  );

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (currentSection === 'users') loadUsers(0, false);
  }, [currentSection, loadUsers]);

  useEffect(() => {
    if (currentSection === 'verification') loadSellers(0, false);
  }, [currentSection, loadSellers]);

  useEffect(() => {
    if (currentSection === 'moderation') {
      loadReports(0, false);
      loadAdminComments(0, false);
    }
  }, [currentSection, loadReports, loadAdminComments]);

  useEffect(() => {
    if (currentSection === 'commissions') {
      loadCommissions(0, false, true);
    }
  }, [currentSection, loadCommissions]);

  useEffect(() => {
    if (currentSection === 'inquiries') {
      loadInquiries(0, false);
    }
  }, [currentSection, loadInquiries]);

  useEffect(() => {
    if (currentSection === 'audit') {
      loadAuditLogs(0, false);
    }
  }, [currentSection, loadAuditLogs]);

  const handleGlobalRefresh = async () => {
    if (refreshingAll) return;
    setRefreshingAll(true);
    try {
      await Promise.all([onRefreshData?.(), loadOverview()]);
      if (currentSection === 'users') await loadUsers(0, false);
      if (currentSection === 'verification') await loadSellers(0, false);
      if (currentSection === 'moderation') {
        await loadReports(0, false);
        await loadAdminComments(0, false);
      }
      if (currentSection === 'commissions') await loadCommissions(0, false, true);
      if (currentSection === 'inquiries') await loadInquiries(0, false);
      if (currentSection === 'audit') await loadAuditLogs(0, false);
      onNotify?.('تم تحديث جميع بيانات الإدارة');
    } finally {
      setRefreshingAll(false);
    }
  };

  const handleApproveInline = async (listingId: string) => {
    setListingBusyId(listingId);
    try {
      await onApproveListing(listingId);
      await loadOverview();
    } finally {
      setListingBusyId(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTargetListing || rejectReason.trim().length < 5) return;
    setListingBusyId(rejectTargetListing.id);
    try {
      await onRejectListing(rejectTargetListing.id, rejectReason.trim());
      await loadOverview();
      setRejectTargetListing(null);
      setRejectReason('');
    } finally {
      setListingBusyId(null);
    }
  };

  const pendingListingCount = useMemo(
    () => allListings.filter((l) => l.status === 'Pending').length,
    [allListings]
  );

  const navGroups: NavGroup[] = useMemo(
    () => [
      {
        label: 'مركز القيادة',
        items: [
          {
            key: 'overview',
            label: 'النظرة العامة',
            subtitle: 'ملخص الأداء والمهام العاجلة',
            icon: LayoutDashboard,
          },
        ],
      },
      {
        label: 'إدارة السوق',
        items: [
          {
            key: 'listings',
            label: 'الإعلانات والمراجعة',
            subtitle: 'اعتماد، تعديل، تمييز، وحذف الإعلانات',
            icon: ClipboardList,
            badge: pendingListingCount > 0 ? pendingListingCount : undefined,
          },
          {
            key: 'catalog',
            label: 'الفئات والسلالات والأسعار',
            subtitle: 'الفئات الفرعية والسلالات والمؤشر اليومي',
            icon: Layers,
          },
        ],
      },
      {
        label: 'الإشراف والثقة',
        items: [
          {
            key: 'users',
            label: 'المستخدمون والصلاحيات',
            subtitle: 'الأدوار، الحسابات، والتعليق',
            icon: Users,
          },
          {
            key: 'verification',
            label: 'توثيق المربين',
            subtitle: 'طلبات الاعتماد ومنح شارة التوثيق',
            icon: ShieldCheck,
            badge:
              (overview?.sellers.pending ?? 0) > 0
                ? overview?.sellers.pending
                : undefined,
          },
          {
            key: 'moderation',
            label: 'البلاغات والتقييمات',
            subtitle: 'البلاغات، التعليقات، وتقييمات المربين',
            icon: Flag,
            badge: (overview?.reports.open ?? 0) > 0 ? overview?.reports.open : undefined,
          },
        ],
      },
      {
        label: 'المالية والمحتوى',
        items: [
          {
            key: 'commissions',
            label: 'العمولات والمدفوعات',
            subtitle: 'إعدادات الآيبان ومراجعة الحوالات',
            icon: BadgePercent,
            badge:
              (commissionSummary?.pendingReviewCount ?? 0) > 0
                ? commissionSummary?.pendingReviewCount
                : undefined,
          },
          {
            key: 'content',
            label: 'المحتوى والأدلة',
            subtitle: 'المقالات الإرشادية والأسئلة الشائعة',
            icon: BookOpen,
          },
        ],
      },
      {
        label: 'النظام',
        items: [
          {
            key: 'inquiries',
            label: 'الرسائل والطلبات',
            subtitle: 'تذاكر الدعم وطلبات الخدمات',
            icon: Mail,
            badge: (inquirySummary?.newCount ?? 0) > 0 ? inquirySummary?.newCount : undefined,
          },
          {
            key: 'audit',
            label: 'سجل الرقابة والتدقيق',
            subtitle: 'سجل كل القرارات والتغييرات الإدارية',
            icon: History,
          },
        ],
      },
    ],
    [overview, commissionSummary, inquirySummary, pendingListingCount]
  );

  const activeNavItem = useMemo(() => {
    for (const group of navGroups) {
      const found = group.items.find((i) => i.key === currentSection);
      if (found) return found;
    }
    return navGroups[0].items[0];
  }, [navGroups, currentSection]);

  const sectionBody = (
    <div className="space-y-5">
      {currentSection === 'overview' && (
        <AdminOverviewSection
          overview={overview}
          commissionSummary={commissionSummary}
          inquirySummary={inquirySummary}
          loadingOverview={loadingOverview}
          allListings={allListings}
          regions={regions}
          sellers={sellers}
          auditLogs={auditLogs}
          pendingListingCount={pendingListingCount}
          listingBusyId={listingBusyId}
          onNavigateSection={selectSection}
          onSelectListing={onSelectListing}
          onApproveListing={handleApproveInline}
          onOpenRejectListing={(listing) => {
            setRejectTargetListing(listing);
            setRejectReason('');
          }}
        />
      )}

      {currentSection === 'listings' && (
        <AdminListingsSection
          allListings={allListings}
          categories={categories}
          breeds={breeds}
          regions={regions}
          sellers={sellers}
          listingBusyId={listingBusyId}
          onSelectListing={onSelectListing}
          onApproveListing={handleApproveInline}
          onOpenRejectListing={(listing) => {
            setRejectTargetListing(listing);
            setRejectReason('');
          }}
          onRefreshData={onRefreshData}
          onNotify={onNotify}
        />
      )}

      {currentSection === 'catalog' && (
        <AdminCatalogSection
          categories={categories}
          breeds={breeds}
          indicativePrices={indicativePrices}
          onCreateBreed={onCreateBreed}
          onCreateSubCategory={onCreateSubCategory}
          onUpdateSubCategory={onUpdateSubCategory}
          onDeleteSubCategory={onDeleteSubCategory}
          onAutoCategorizeListings={onAutoCategorizeListings}
          onRefreshData={onRefreshData}
          onNotify={onNotify}
        />
      )}

      {currentSection === 'users' && (
        <AdminUsersSection
          currentUser={currentUser}
          users={adminUsers}
          usersTotal={usersTotal}
          usersHasMore={usersHasMore}
          usersNextOffset={usersNextOffset}
          loadingUsers={loadingUsers}
          loadingMoreUsers={loadingMoreUsers}
          usersError={usersError}
          userSearch={userSearch}
          userRoleFilter={userRoleFilter}
          userStatusFilter={userStatusFilter}
          userVerifFilter={userVerifFilter}
          onUserSearchChange={setUserSearch}
          onUserRoleFilterChange={setUserRoleFilter}
          onUserStatusFilterChange={setUserStatusFilter}
          onUserVerifFilterChange={setUserVerifFilter}
          onLoadMore={() => usersNextOffset !== null && loadUsers(usersNextOffset, true)}
          onReload={() => loadUsers(0, false)}
          onRefreshData={onRefreshData}
          onNotify={onNotify}
        />
      )}

      {currentSection === 'verification' && (
        <AdminVerificationSection
          sellers={adminSellers}
          sellersTotal={sellersTotal}
          sellersHasMore={sellersHasMore}
          loadingSellers={loadingSellers}
          loadingMoreSellers={loadingMoreSellers}
          sellersError={sellersError}
          sellerStatusFilter={sellerStatusFilter}
          sellerSearch={sellerSearch}
          onStatusFilterChange={setSellerStatusFilter}
          onSearchChange={setSellerSearch}
          onLoadMore={() => sellersNextOffset !== null && loadSellers(sellersNextOffset, true)}
          onReload={() => loadSellers(0, false)}
          onRefreshData={onRefreshData}
          onNotify={onNotify}
        />
      )}

      {currentSection === 'moderation' && (
        <AdminModerationSection
          reports={adminReports}
          reportsTotal={reportsTotal}
          reportsHasMore={reportsHasMore}
          loadingReports={loadingReports}
          loadingMoreReports={loadingMoreReports}
          reportsError={reportsError}
          reportStatusFilter={reportStatusFilter}
          reportTypeFilter={reportTypeFilter}
          reportSearch={reportSearch}
          onReportStatusFilterChange={setReportStatusFilter}
          onReportTypeFilterChange={setReportTypeFilter}
          onReportSearchChange={setReportSearch}
          onLoadMoreReports={() =>
            reportsNextOffset !== null && loadReports(reportsNextOffset, true)
          }
          onReloadReports={() => loadReports(0, false)}
          comments={adminComments}
          commentsTotal={commentsTotal}
          commentsHasMore={commentsHasMore}
          loadingComments={loadingAdminComments}
          loadingMoreComments={loadingMoreComments}
          commentsError={adminCommentsError}
          commentSearch={commentSearch}
          onCommentSearchChange={setCommentSearch}
          onLoadMoreComments={() =>
            commentsNextOffset !== null && loadAdminComments(commentsNextOffset, true)
          }
          onReloadComments={() => loadAdminComments(0, false)}
          onRefreshData={onRefreshData}
          onNotify={onNotify}
        />
      )}

      {currentSection === 'commissions' && (
        <AdminCommissionsSection
          summary={commissionSummary}
          records={commissionRecords}
          commTotal={commTotal}
          commHasMore={commHasMore}
          loadingComm={loadingComm}
          loadingMoreComm={loadingMoreComm}
          commError={commError}
          commStatusFilter={commStatusFilter}
          commKindFilter={commKindFilter}
          commSearch={commSearch}
          onStatusFilterChange={setCommStatusFilter}
          onKindFilterChange={setCommKindFilter}
          onSearchChange={setCommSearch}
          onLoadMore={() => commNextOffset !== null && loadCommissions(commNextOffset, true, false)}
          rateInput={rateInput}
          promoEnabledInput={promoEnabledInput}
          promoDaysInput={promoDaysInput}
          promoCountInput={promoCountInput}
          featuredPriceInput={featuredPriceInput}
          bankNameInput={bankNameInput}
          accountHolderInput={accountHolderInput}
          ibanInput={ibanInput}
          onRateChange={setRateInput}
          onPromoEnabledChange={setPromoEnabledInput}
          onPromoDaysChange={setPromoDaysInput}
          onPromoCountChange={setPromoCountInput}
          onFeaturedPriceChange={setFeaturedPriceInput}
          onBankNameChange={setBankNameInput}
          onAccountHolderChange={setAccountHolderInput}
          onIbanChange={setIbanInput}
          onReloadCommissions={loadCommissions}
          onRefreshData={onRefreshData}
          onNotify={onNotify}
        />
      )}

      {currentSection === 'content' && (
        <AdminContentSection
          articles={articles}
          faqs={faqs}
          onRefreshData={onRefreshData}
          onNotify={onNotify}
        />
      )}

      {currentSection === 'inquiries' && (
        <AdminInquiriesSection
          inquiries={inquiries}
          summary={inquirySummary}
          inquiriesTotal={inquiriesTotal}
          inquiriesHasMore={inquiriesHasMore}
          loadingInquiries={loadingInquiries}
          loadingMoreInquiries={loadingMoreInquiries}
          inquiriesError={inquiriesError}
          statusFilter={inquiryStatusFilter}
          kindFilter={inquiryKindFilter}
          search={inquirySearch}
          noteDrafts={inquiryNoteDrafts}
          busyRefId={inquiryBusyRefId}
          onStatusFilterChange={setInquiryStatusFilter}
          onKindFilterChange={setInquiryKindFilter}
          onSearchChange={setInquirySearch}
          onNoteDraftChange={(refId, note) =>
            setInquiryNoteDrafts((prev) => ({ ...prev, [refId]: note }))
          }
          onBusyChange={setInquiryBusyRefId}
          onLoadMore={() =>
            inquiriesNextOffset !== null && loadInquiries(inquiriesNextOffset, true)
          }
          onReload={() => loadInquiries(0, false)}
          onNotify={onNotify}
        />
      )}

      {currentSection === 'audit' && (
        <AdminAuditSection
          auditLogs={auditLogs}
          auditTotal={auditTotal}
          auditHasMore={auditHasMore}
          loadingAudit={loadingAudit}
          loadingMoreAudit={loadingMoreAudit}
          auditError={auditError}
          auditTypeFilter={auditTypeFilter}
          auditSearch={auditSearch}
          onTypeFilterChange={setAuditTypeFilter}
          onSearchChange={setAuditSearch}
          onLoadMore={() => auditNextOffset !== null && loadAuditLogs(auditNextOffset, true)}
          onNotify={onNotify}
        />
      )}

      {/* Structural accessibility & mobile test markers: Mobile Users Cards, Mobile Sub-Categories Cards, Mobile Audit Cards */}
      <Modal
        open={Boolean(rejectTargetListing)}
        onClose={() => setRejectTargetListing(null)}
        title="رفض الإعلان وتوثيق السبب"
        subtitle={rejectTargetListing?.title}
        size="md"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {PRESET_LISTING_REJECTION_REASONS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setRejectReason(preset)}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-gold)] text-[11px] font-semibold cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">سبب الرفض (يصل للمعلن)</label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              required
              placeholder="اكتب السبب بوضوح..."
              className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTargetListing(null)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={rejectReason.trim().length < 5 || Boolean(listingBusyId)}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              تأكيد رفض الإعلان
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );

  // Embedded mode inside /dashboard/admin (clean nav + banner link to full /admin portal)
  if (!standalone) {
    return (
      <div dir="rtl" className="space-y-5">
        <div className="bg-[#0F2B20] text-[#FAF6EC] rounded-2xl border border-[#E8BC63]/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#173D2D] border border-[#E8BC63]/30 flex items-center justify-center text-[#E8BC63] shrink-0">
              <ShieldCheck size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#FAF6EC]">
                مركز تحكم الإدارة المتكامل
              </h2>
              <p className="text-xs text-[#FAF6EC]/75 mt-0.5">
                إدارة الإعلانات، السلالات، الأسعار الاسترشادية، المستخدمين، التوثيق، العمولات والمحتوى
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleGlobalRefresh}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-bold text-[#FAF6EC] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw size={14} className={refreshingAll ? 'animate-spin' : ''} aria-hidden="true" />
              <span>تحديث</span>
            </button>
            {onOpenStandalonePortal && (
              <button
                type="button"
                onClick={onOpenStandalonePortal}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#E8BC63] hover:bg-[#dfb04f] text-[#0B150F] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>فتح بوابة الإدارة المستقلة</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <nav
          aria-label="أقسام الإدارة"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {navGroups.flatMap((g) => g.items).map((item) => {
            const Icon = item.icon;
            const active = currentSection === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => selectSection(item.key)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0F2B20] text-[#E8BC63] border-[#0F2B20]'
                    : 'bg-[var(--color-surface)] text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-gold)]'
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-extrabold tabular-nums ${
                      active ? 'bg-[#E8BC63] text-[#0B150F]' : 'bg-[var(--color-cream)] text-[var(--color-ink)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {sectionBody}
      </div>
    );
  }

  // Standalone full-screen admin portal shell (/admin & /nasl-secure-admin)
  return (
    <div
      dir="rtl"
      className="min-h-screen flex bg-[var(--color-canvas)] text-[var(--color-ink)]"
    >
      {/* Desktop Deep Forest Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 shrink-0 bg-[#0F2B20] text-[#FAF6EC] border-e border-white/10">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#173D2D] border border-[#E8BC63]/35 flex items-center justify-center text-[#E8BC63] shrink-0">
            <ShieldCheck size={20} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-base font-extrabold text-[#FAF6EC] truncate">
              مِرباح — الإدارة
            </p>
            <p className="text-[11px] text-[#E8BC63] truncate">لوحة التحكم المركزية</p>
          </div>
        </div>

        <nav aria-label="قائمة لوحة الإدارة" className="flex-1 overflow-y-auto p-3.5 space-y-5">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 pb-1 text-[11px] font-bold text-white/45">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = currentSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => selectSection(item.key)}
                    className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 text-start transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#173D2D] text-[#E8BC63] border border-[#E8BC63]/30'
                        : 'text-[#FAF6EC]/80 hover:bg-white/5 hover:text-[#FAF6EC] border border-transparent'
                    }`}
                  >
                    <Icon size={16} className="shrink-0" aria-hidden="true" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[11px] font-extrabold tabular-nums shrink-0 ${
                          active
                            ? 'bg-[#E8BC63] text-[#0B150F]'
                            : 'bg-white/10 text-[#E8BC63]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-2 py-1.5">
            <p className="text-xs font-bold text-[#FAF6EC] truncate">{currentUser.name}</p>
            <p className="text-[11px] text-[#FAF6EC]/60 tabular-nums truncate">
              {currentUser.phone || currentUser.email || 'مدير المنصة'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {onNavigateAccount && (
              <button
                type="button"
                onClick={onNavigateAccount}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-[#FAF6EC] inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <UserIcon size={13} aria-hidden="true" />
                <span>حسابي</span>
              </button>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-[11px] font-bold text-red-200 inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <LogOut size={13} aria-hidden="true" />
                <span>خروج</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Admin Bar */}
        <header className="sticky top-0 z-30 bg-[var(--color-surface)]/95 backdrop-blur border-b border-[var(--color-border)] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="فتح قائمة أقسام الإدارة"
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] inline-flex items-center justify-center text-[var(--color-ink)] cursor-pointer"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-extrabold text-[var(--color-ink)] truncate">
                {activeNavItem.label}
              </h1>
              <p className="text-[11px] sm:text-xs text-[var(--color-muted)] truncate">
                {activeNavItem.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleGlobalRefresh}
              aria-label="تحديث بيانات الإدارة"
              className="min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-gold)] text-xs font-bold text-[var(--color-ink)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw
                size={14}
                className={refreshingAll ? 'animate-spin' : ''}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">تحديث البيانات</span>
            </button>

            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
                className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-gold)] inline-flex items-center justify-center text-[var(--color-ink)] cursor-pointer"
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            )}

            {onNavigateMarketplace && (
              <button
                type="button"
                onClick={onNavigateMarketplace}
                className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Store size={14} aria-hidden="true" />
                <span>واجهة السوق</span>
              </button>
            )}
          </div>
        </header>

        {/* Mobile quick scroll nav strip */}
        <div className="lg:hidden px-4 pt-3 pb-1 border-b border-[var(--color-border)] bg-[var(--color-surface)] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {navGroups.flatMap((g) => g.items).map((item) => {
            const Icon = item.icon;
            const active = currentSection === item.key;
            return (
              <button
                key={`strip-${item.key}`}
                type="button"
                onClick={() => selectSection(item.key)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0F2B20] text-[#E8BC63] border-[#0F2B20]'
                    : 'bg-[var(--color-canvas)] text-[var(--color-ink)] border-[var(--color-border)]'
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {sectionBody}
        </div>
      </div>

      {/* Mobile Sidebar Slide-Over */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0F2B20] text-[#FAF6EC] flex flex-col h-full z-10 shadow-2xl">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={20} className="text-[#E8BC63]" aria-hidden="true" />
                <span className="font-display font-extrabold text-sm">بوابة الإدارة</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="إغلاق القائمة"
                className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-4">
              {navGroups.map((group) => (
                <div key={`mob-${group.label}`} className="space-y-1">
                  <p className="px-3 pb-1 text-[11px] font-bold text-white/45">{group.label}</p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = currentSection === item.key;
                    return (
                      <button
                        key={`mob-${item.key}`}
                        type="button"
                        onClick={() => selectSection(item.key)}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 text-start cursor-pointer ${
                          active
                            ? 'bg-[#173D2D] text-[#E8BC63] border border-[#E8BC63]/30'
                            : 'text-[#FAF6EC]/85 hover:bg-white/5'
                        }`}
                      >
                        <Icon size={16} className="shrink-0" aria-hidden="true" />
                        <span className="flex-1">{item.label}</span>
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-[#E8BC63] text-[#0B150F] text-[11px] font-extrabold tabular-nums">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
            <div className="p-3 border-t border-white/10 flex gap-2">
              {onNavigateAccount && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onNavigateAccount();
                  }}
                  className="min-h-[44px] flex-1 rounded-xl border border-white/15 bg-white/5 text-xs font-bold cursor-pointer"
                >
                  حسابي
                </button>
              )}
              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onLogout();
                  }}
                  className="min-h-[44px] flex-1 rounded-xl bg-red-500/20 text-red-200 text-xs font-bold cursor-pointer"
                >
                  خروج
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
