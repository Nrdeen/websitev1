import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { User } from '../../types/marketplace';
import { userRoleLabel } from './AdminShared';

interface AdminLoginPortalProps {
  currentUser: User | null;
  onLogin: (payload: { phone?: string; email?: string; password: string }) => Promise<void>;
  onLogout: () => Promise<void>;
  onBackToMarketplace: () => void;
  onOpenUserAccount: () => void;
}

export function AdminLoginPortal({
  currentUser,
  onLogin,
  onLogout,
  onBackToMarketplace,
  onOpenUserAccount,
}: AdminLoginPortalProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const rawId = identifier.trim();
    if (!rawId || !password) {
      setError('أدخل رقم الجوال أو البريد الإلكتروني وكلمة المرور');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload = rawId.includes('@')
        ? { email: rawId, password }
        : { phone: rawId, password };
      await onLogin(payload);
    } catch (err: any) {
      setError(err?.message || 'بيانات الدخول غير صحيحة أو لا تملك صلاحية الوصول');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#0B150F] text-[#FAF6EC] flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 18%, rgba(232, 188, 99, 0.14), transparent 52%), radial-gradient(circle at 80% 85%, rgba(20, 92, 66, 0.25), transparent 55%)',
        }}
      />

      <div className="relative w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#13291E] border border-[#E8BC63]/35 flex items-center justify-center text-[#E8BC63] shadow-lg">
            <ShieldCheck size={28} aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#E8BC63] tracking-wide">
              مِرباح — سوق الغنم 2.0
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#FAF6EC]">
              بوابة الإدارة الآمنة
            </h1>
            <p className="mt-1.5 text-sm text-[#FAF6EC]/70">
              وصول مخصص لمديري المنصة لإدارة السوق والرقابة والمحتوى والعمولات
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#112319] border border-white/12 p-6 sm:p-7 shadow-2xl space-y-5">
          {currentUser && currentUser.role !== 'admin' ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-red-950/50 border border-red-400/30 p-4 flex items-start gap-3">
                <ShieldAlert size={20} className="text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-red-200">هذا الحساب لا يملك صلاحية الإدارة</p>
                  <p className="text-xs text-red-200/80 leading-relaxed">
                    أنت مسجل الدخول حالياً باسم <strong>{currentUser.name}</strong> ({userRoleLabel(currentUser.role)}).
                    الدخول إلى بوابة الإدارة متاح لحسابات المشرفين المصرح لهم فقط.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#E8BC63] hover:bg-[#dfb04f] text-[#0B150F] text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>تسجيل الخروج والدخول بحساب إداري</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenUserAccount}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-[#FAF6EC] text-sm font-semibold cursor-pointer transition-colors"
                >
                  الانتقال إلى حسابي الشخصي
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-950/55 border border-red-400/35 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-portal-id"
                  className="block text-xs font-bold text-[#FAF6EC]/85 mb-1.5"
                >
                  رقم الجوال أو البريد الإلكتروني الإداري
                </label>
                <input
                  id="admin-portal-id"
                  type="text"
                  dir="ltr"
                  autoComplete="username"
                  placeholder="05XXXXXXXX / admin@souq.sa"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-white/15 bg-[#0B150F] text-sm text-[#FAF6EC] placeholder:text-white/35 text-right focus:outline-none focus:border-[#E8BC63]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="admin-portal-password"
                  className="block text-xs font-bold text-[#FAF6EC]/85 mb-1.5"
                >
                  كلمة المرور
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-portal-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-11 pr-10 pl-10 rounded-xl border border-white/15 bg-[#0B150F] text-sm text-[#FAF6EC] placeholder:text-white/35 focus:outline-none focus:border-[#E8BC63]"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-lg text-white/60 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#E8BC63] hover:bg-[#dfb04f] disabled:opacity-60 text-[#0B150F] text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                <span>{busy ? 'جاري التحقق من الصلاحية...' : 'دخول إلى لوحة الإدارة'}</span>
              </button>
            </form>
          )}
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={onBackToMarketplace}
            className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-[#FAF6EC]/70 hover:text-[#E8BC63] inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ArrowRight size={15} aria-hidden="true" />
            <span>العودة إلى واجهة سوق مِرباح</span>
          </button>
        </div>
      </div>
    </div>
  );
}
