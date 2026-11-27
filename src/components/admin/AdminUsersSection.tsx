import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import type { AdminUserSummary, User } from '../../types/marketplace';
import { api } from '../../lib/api';
import { formatRelativeArabicTime } from '../../lib/format';
import { Modal } from '../Modal';
import { VerifiedSellerBadge } from '../VerifiedSellerBadge';
import {
  AdminPaginationFooter,
  downloadCsv,
  PRESET_SUSPENSION_REASONS,
  userRoleLabel,
  verificationStatusLabel,
  verificationStatusTextClass,
} from './AdminShared';

interface AdminUsersSectionProps {
  currentUser: User;
  users: AdminUserSummary[];
  usersTotal: number;
  usersHasMore: boolean;
  usersNextOffset: number | null;
  loadingUsers: boolean;
  loadingMoreUsers: boolean;
  usersError: string;
  userSearch: string;
  userRoleFilter: string;
  userStatusFilter: string;
  userVerifFilter: string;
  onUserSearchChange: (val: string) => void;
  onUserRoleFilterChange: (val: string) => void;
  onUserStatusFilterChange: (val: string) => void;
  onUserVerifFilterChange: (val: string) => void;
  onLoadMore: () => void;
  onReload: () => Promise<void>;
  onRefreshData?: () => Promise<void>;
  onNotify?: (message: string) => void;
}

export function AdminUsersSection({
  currentUser,
  users,
  usersTotal,
  usersHasMore,
  loadingUsers,
  loadingMoreUsers,
  usersError,
  userSearch,
  userRoleFilter,
  userStatusFilter,
  userVerifFilter,
  onUserSearchChange,
  onUserRoleFilterChange,
  onUserStatusFilterChange,
  onUserVerifFilterChange,
  onLoadMore,
  onReload,
  onRefreshData,
  onNotify,
}: AdminUsersSectionProps) {
  const [inspectTarget, setInspectTarget] = useState<AdminUserSummary | null>(null);
  const [roleTarget, setRoleTarget] = useState<AdminUserSummary | null>(null);
  const [nextRole, setNextRole] = useState<'buyer' | 'seller' | 'admin'>('seller');
  const [suspendTarget, setSuspendTarget] = useState<AdminUserSummary | null>(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [reactivateTarget, setReactivateTarget] = useState<AdminUserSummary | null>(null);
  const [reactivateNote, setReactivateNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [modalError, setModalError] = useState('');

  const handleOpenRoleModal = (u: AdminUserSummary) => {
    setRoleTarget(u);
    setNextRole(u.role);
    setModalError('');
  };

  const handleChangeRoleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleTarget || busy) return;
    if (nextRole === roleTarget.role) {
      setRoleTarget(null);
      return;
    }
    setBusy(true);
    setModalError('');
    try {
      await api.changeAdminUserRole(roleTarget.id, nextRole);
      await onReload();
      await onRefreshData?.();
      onNotify?.(`تم تغيير صلاحية «${roleTarget.name}» إلى ${userRoleLabel(nextRole)}`);
      setRoleTarget(null);
    } catch (err: any) {
      setModalError(err?.message || 'تعذر تغيير صلاحية الحساب');
    } finally {
      setBusy(false);
    }
  };

  const handleSuspendConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suspendTarget || busy) return;
    if (suspendReason.trim().length < 5) {
      setModalError('يرجى كتابة سبب الإيقاف بوضوح (5 أحرف على الأقل)');
      return;
    }
    setBusy(true);
    setModalError('');
    try {
      await api.suspendAdminUser(suspendTarget.id, suspendReason.trim());
      await onReload();
      await onRefreshData?.();
      onNotify?.(`تم إيقاف حساب «${suspendTarget.name}»`);
      setSuspendTarget(null);
      setSuspendReason('');
    } catch (err: any) {
      setModalError(err?.message || 'تعذر إيقاف الحساب');
    } finally {
      setBusy(false);
    }
  };

  const handleReactivateConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reactivateTarget || busy) return;
    setBusy(true);
    setModalError('');
    try {
      await api.reactivateAdminUser(reactivateTarget.id, reactivateNote.trim() || undefined);
      await onReload();
      await onRefreshData?.();
      onNotify?.(`تمت إعادة تفعيل حساب «${reactivateTarget.name}»`);
      setReactivateTarget(null);
      setReactivateNote('');
    } catch (err: any) {
      setModalError(err?.message || 'تعذر إعادة تفعيل الحساب');
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      `mirbah-users-${new Date().toISOString().slice(0, 10)}.csv`,
      ['المعرف', 'الاسم', 'الجوال', 'الدور', 'الحالة', 'حالة التوثيق', 'الإعلانات'],
      users.map((u) => [
        u.id,
        u.name,
        u.phone || '',
        userRoleLabel(u.role),
        u.status === 'active' ? 'نشط' : 'موقوف',
        u.sellerProfile ? verificationStatusLabel(u.sellerProfile.verificationStatus) : '—',
        u.listingsCount,
      ])
    );
    onNotify?.('تم تصدير قائمة المستخدمين بصيغة CSV');
  };

  return (
    <div className="space-y-4">
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search
              size={15}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={userSearch}
              onChange={(e) => onUserSearchChange(e.target.value)}
              placeholder="بحث بالاسم أو الجوال أو المدينة..."
              className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <select
              value={userRoleFilter}
              onChange={(e) => onUserRoleFilterChange(e.target.value)}
              aria-label="تصفية حسب الدور"
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
            >
              <option value="all">كل الأدوار</option>
              <option value="seller">مربون</option>
              <option value="buyer">مشترون</option>
              <option value="admin">مشرفون</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={userStatusFilter}
              onChange={(e) => onUserStatusFilterChange(e.target.value)}
              aria-label="تصفية حسب حالة الحساب"
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
            >
              <option value="all">كل الحالات</option>
              <option value="active">نشط</option>
              <option value="suspended">موقوف</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={userVerifFilter}
              onChange={(e) => onUserVerifFilterChange(e.target.value)}
              aria-label="تصفية حسب حالة التوثيق"
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
            >
              <option value="all">كل التوثيقات</option>
              <option value="Verified">موثق</option>
              <option value="Pending">قيد المراجعة</option>
              <option value="Rejected">مرفوض</option>
            </select>
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={handleExportCsv}
              className="w-full md:w-auto min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-cream)] hover:bg-[var(--color-cream-hover)] text-xs font-bold text-[var(--color-green-ink)] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download size={14} aria-hidden="true" />
              <span>تصدير CSV</span>
            </button>
          </div>
        </div>
      </div>

      {usersError && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-700 dark:text-red-300">
          {usersError}
        </div>
      )}

      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] overflow-hidden">
        {loadingUsers && users.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--color-muted)]">
            جاري تحميل المستخدمين...
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--color-muted)]">
            لا يوجد مستخدمون مطابقون للبحث الحالي.
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[var(--color-cream)]/60 border-b border-[var(--color-border)] text-[var(--color-muted)] font-bold">
                  <tr>
                    <th className="py-3 px-4">المستخدم</th>
                    <th className="py-3 px-3">الجوال والمدينة</th>
                    <th className="py-3 px-3">الدور</th>
                    <th className="py-3 px-3">التوثيق</th>
                    <th className="py-3 px-3">الإعلانات</th>
                    <th className="py-3 px-3">الحالة</th>
                    <th className="py-3 px-4 text-left">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-[var(--color-cream)]/20">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-[var(--color-ink)]">{u.name}</span>
                          {u.sellerProfile?.verificationStatus === 'Verified' && (
                            <VerifiedSellerBadge variant="compact" />
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--color-muted)] tabular-nums mt-0.5">
                          {u.id} · مسجل {formatRelativeArabicTime(u.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 px-3 tabular-nums">
                        <p dir="ltr" className="text-right font-medium text-[var(--color-ink)]">
                          {u.phone || '—'}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          {u.sellerProfile?.city || '—'}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-bold text-[var(--color-ink)]">
                        {userRoleLabel(u.role)}
                      </td>
                      <td className="py-3 px-3">
                        {u.sellerProfile ? (
                          <span
                            className={`font-bold ${verificationStatusTextClass(u.sellerProfile.verificationStatus)}`}
                          >
                            {verificationStatusLabel(u.sellerProfile.verificationStatus)}
                          </span>
                        ) : (
                          <span className="text-[var(--color-muted)]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 tabular-nums font-bold text-[var(--color-ink)]">
                        {u.listingsCount} ({u.publishedListingsCount} منشور)
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`font-bold ${
                            u.status === 'active'
                              ? 'text-[var(--color-green-ink)]'
                              : 'text-red-700 dark:text-red-400'
                          }`}
                        >
                          {u.status === 'active' ? 'نشط' : 'موقوف'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInspectTarget(u)}
                            className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Eye size={13} aria-hidden="true" />
                            <span>تفاصيل</span>
                          </button>
                          <button
                            type="button"
                            disabled={u.id === currentUser.id}
                            onClick={() => handleOpenRoleModal(u)}
                            className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] hover:border-[var(--color-gold)] disabled:opacity-45 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <ShieldCheck size={13} aria-hidden="true" />
                            <span>الصلاحية</span>
                          </button>
                          {u.status === 'active' ? (
                            <button
                              type="button"
                              disabled={u.id === currentUser.id || u.role === 'admin'}
                              onClick={() => {
                                setSuspendTarget(u);
                                setSuspendReason('');
                                setModalError('');
                              }}
                              className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 disabled:opacity-40 text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                            >
                              <UserX size={13} aria-hidden="true" />
                              <span>إيقاف</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setReactivateTarget(u);
                                setReactivateNote('');
                                setModalError('');
                              }}
                              className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[var(--color-green)] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                            >
                              <UserCheck size={13} aria-hidden="true" />
                              <span>تفعيل</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden divide-y divide-[var(--color-border)]">
              {users.map((u) => (
                <div key={`mob-${u.id}`} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-[var(--color-ink)]">{u.name}</p>
                        {u.sellerProfile?.verificationStatus === 'Verified' && (
                          <VerifiedSellerBadge variant="compact" />
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-muted)] tabular-nums mt-0.5">
                        {userRoleLabel(u.role)} · {u.phone || '—'}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold shrink-0 ${
                        u.status === 'active'
                          ? 'text-[var(--color-green-ink)]'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {u.status === 'active' ? 'نشط' : 'موقوف'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--color-muted)] tabular-nums">
                    الإعلانات: {u.listingsCount} ({u.publishedListingsCount} منشور)
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setInspectTarget(u)}
                      className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
                    >
                      التفاصيل
                    </button>
                    <button
                      type="button"
                      disabled={u.id === currentUser.id}
                      onClick={() => handleOpenRoleModal(u)}
                      className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--color-border)] disabled:opacity-45 text-xs font-semibold cursor-pointer"
                    >
                      تغيير الدور
                    </button>
                    {u.status === 'active' ? (
                      <button
                        type="button"
                        disabled={u.id === currentUser.id || u.role === 'admin'}
                        onClick={() => {
                          setSuspendTarget(u);
                          setSuspendReason('');
                          setModalError('');
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-lg border border-red-300 text-red-700 dark:text-red-400 disabled:opacity-40 text-xs font-bold cursor-pointer"
                      >
                        إيقاف
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setReactivateTarget(u);
                          setReactivateNote('');
                          setModalError('');
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-lg bg-[var(--color-green)] text-white text-xs font-bold cursor-pointer"
                      >
                        تفعيل
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="px-4 pb-4">
          <AdminPaginationFooter
            shownCount={users.length}
            totalCount={usersTotal}
            hasMore={usersHasMore}
            loadingMore={loadingMoreUsers}
            onLoadMore={onLoadMore}
            itemLabel="مستخدم"
          />
        </div>
      </div>

      <Modal
        open={Boolean(inspectTarget)}
        onClose={() => setInspectTarget(null)}
        title="ملف المستخدم الكامل"
        subtitle={inspectTarget?.name}
        size="md"
      >
        {inspectTarget && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]">
              <div>
                <p className="text-[var(--color-muted)]">المعرّف</p>
                <p className="font-bold text-[var(--color-ink)] tabular-nums mt-0.5">
                  {inspectTarget.id}
                </p>
              </div>
              <div>
                <p className="text-[var(--color-muted)]">الصلاحية</p>
                <p className="font-bold text-[var(--color-ink)] mt-0.5">
                  {userRoleLabel(inspectTarget.role)}
                </p>
              </div>
              <div>
                <p className="text-[var(--color-muted)]">الجوال</p>
                <p dir="ltr" className="text-right font-bold text-[var(--color-ink)] tabular-nums mt-0.5">
                  {inspectTarget.phone || 'غير مسجل'}
                </p>
              </div>
              <div>
                <p className="text-[var(--color-muted)]">تاريخ التسجيل</p>
                <p className="font-bold text-[var(--color-ink)] mt-0.5">
                  {formatRelativeArabicTime(inspectTarget.createdAt)}
                </p>
              </div>
            </div>

            {inspectTarget.sellerProfile && (
              <div className="p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] space-y-1.5">
                <p className="font-bold text-[var(--color-green-ink)]">ملف المربي</p>
                <p>اسم المراح: {inspectTarget.sellerProfile.displayName}</p>
                <p>
                  المدينة: {inspectTarget.sellerProfile.city} · التخصص:{' '}
                  {inspectTarget.sellerProfile.specialty}
                </p>
                <p>
                  التقييم: ★ {inspectTarget.sellerProfile.rating.toFixed(1)} (
                  {inspectTarget.sellerProfile.ratingCount} تقييم)
                </p>
              </div>
            )}

            {inspectTarget.suspensionReason && (
              <div className="p-3 rounded-xl border border-red-200 bg-red-50 text-red-700">
                سبب الإيقاف: {inspectTarget.suspensionReason}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(roleTarget)}
        onClose={() => setRoleTarget(null)}
        title="تعديل صلاحية الحساب"
        subtitle={roleTarget?.name}
        size="md"
      >
        {roleTarget && (
          <form onSubmit={handleChangeRoleConfirm} className="space-y-4">
            {modalError && (
              <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {modalError}
              </p>
            )}
            <div className="space-y-2">
              {(
                [
                  { value: 'buyer', title: 'مشتري', desc: 'تصفح وشراء وتقييم المربين' },
                  { value: 'seller', title: 'مربي / بائع', desc: 'نشر الإعلانات وإدارة المبيعات' },
                  { value: 'admin', title: 'مشرف المنصة', desc: 'وصول كامل لبوابة الإدارة' },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer ${
                    nextRole === opt.value
                      ? 'border-[var(--color-green)] bg-[var(--color-cream)]/60'
                      : 'border-[var(--color-border)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="admin-user-role"
                    value={opt.value}
                    checked={nextRole === opt.value}
                    onChange={() => setNextRole(opt.value)}
                    className="mt-1 accent-[var(--color-green)]"
                  />
                  <div>
                    <p className="text-xs font-bold text-[var(--color-ink)]">{opt.title}</p>
                    <p className="text-[11px] text-[var(--color-muted)]">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRoleTarget(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--color-green)] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{busy ? 'جاري التحديث...' : 'حفظ الصلاحية'}</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(suspendTarget)}
        onClose={() => setSuspendTarget(null)}
        title="إيقاف حساب المستخدم"
        subtitle={suspendTarget?.name}
        size="md"
      >
        {suspendTarget && (
          <form onSubmit={handleSuspendConfirm} className="space-y-4">
            {modalError && (
              <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {modalError}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {PRESET_SUSPENSION_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSuspendReason(preset)}
                  className="px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-gold)] text-[11px] font-semibold cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">سبب الإيقاف</label>
              <textarea
                rows={3}
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                required
                className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSuspendTarget(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
              >
                {busy ? 'جاري التنفيذ...' : 'تأكيد الإيقاف'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(reactivateTarget)}
        onClose={() => setReactivateTarget(null)}
        title="إعادة تفعيل الحساب"
        subtitle={reactivateTarget?.name}
        size="md"
      >
        {reactivateTarget && (
          <form onSubmit={handleReactivateConfirm} className="space-y-4">
            {modalError && (
              <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {modalError}
              </p>
            )}
            <div>
              <label className="block text-xs font-bold mb-1.5">ملاحظة (اختياري)</label>
              <input
                type="text"
                value={reactivateNote}
                onChange={(e) => setReactivateNote(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReactivateTarget(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--color-green)] text-white text-xs font-bold cursor-pointer"
              >
                {busy ? 'جاري التفعيل...' : 'إعادة تفعيل الحساب'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
