import React, { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, ShieldAlert } from 'lucide-react';

const MAX_ATTEMPTS = 3;

interface AuthStatusResponse {
  authenticated: boolean;
  configured: boolean;
  locked: boolean;
  attempts: number;
  maxAttempts: number;
  remainingSeconds: number;
  error?: string;
}

interface AdminGateProps {
  onBackToSite: () => void;
  children: (logout: () => void) => React.ReactNode;
}

export const AdminGate: React.FC<AdminGateProps> = ({ onBackToSite, children }) => {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [remainingSec, setRemainingSec] = useState(0);

  // Check session and lockout status directly from the server
  useEffect(() => {
    let active = true;
    fetch('/api/auth/status', { credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) throw new Error('status failed');
        const data = (await res.json()) as AuthStatusResponse;
        if (!active) return;
        setAuthenticated(data.authenticated);
        setAttempts(data.attempts || 0);
        setRemainingSec(data.remainingSeconds || 0);
        if (!data.configured) {
          setError('لم يتم تعيين ADMIN_PASSWORD في ملف .env على السيرفر.');
        }
      })
      .catch(() => {
        if (!active) return;
        setError('تعذر الاتصال بالسيرفر (تأكد من تشغيل Backend عبر npm run server).');
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Countdown ticker while server reports lockout
  useEffect(() => {
    if (remainingSec <= 0) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setAttempts(0);
          setError(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [remainingSec > 0]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore
    }
    setAuthenticated(false);
    setPassword('');
    setError(null);
  };

  if (checking) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#111315] text-[#F5F3EF] flex items-center justify-center p-5"
      >
        <div className="flex items-center gap-3 text-sm font-bold text-[#999D9F]">
          <Loader2 className="w-5 h-5 animate-spin text-[#D6FF3F]" />
          <span>جاري التحقق من الجلسة...</span>
        </div>
      </div>
    );
  }

  if (authenticated) {
    return <>{children(handleLogout)}</>;
  }

  const isLocked = remainingSec > 0;
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as Partial<AuthStatusResponse>;

      if (res.ok && data.authenticated) {
        setAuthenticated(true);
        setAttempts(0);
        setRemainingSec(0);
        setPassword('');
        return;
      }

      setPassword('');
      if (typeof data.attempts === 'number') setAttempts(data.attempts);
      if (typeof data.remainingSeconds === 'number') {
        setRemainingSec(data.remainingSeconds);
      }
      setError(data.error || 'كلمة السر غير صحيحة.');
    } catch {
      setError('تعذر الاتصال بالسيرفر (تأكد من تشغيل Backend).');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#111315] text-[#F5F3EF] flex items-center justify-center p-5 relative bg-noise"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#191C1F] border border-white/10 p-7 sm:p-9 shadow-[0_30px_90px_rgba(0,0,0,0.85)] space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111315] border border-white/10 text-xs font-bold text-[#999D9F] hover:text-[#F5F3EF] hover:border-[#D6FF3F]/50 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة للموقع</span>
          </button>
          <span className="font-mono-tech text-[11px] text-[#999D9F]">/#/admin</span>
        </div>

        <div className="text-center space-y-3 pt-1">
          <div
            className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center border ${
              isLocked
                ? 'bg-red-500/10 border-red-500/40 text-red-400'
                : 'bg-[#292D30] border-[#D6FF3F]/40 text-[#D6FF3F]'
            }`}
          >
            {isLocked ? <ShieldAlert className="w-7 h-7" /> : <Lock className="w-7 h-7" />}
          </div>
          <h1 className="font-display text-2xl font-black text-[#F5F3EF]">
            {isLocked ? 'تم إيقاف الدخول مؤقتاً' : 'دخول لوحة التحكم'}
          </h1>
          <p className="text-xs text-[#999D9F] leading-relaxed">
            {isLocked
              ? 'تم إدخال كلمة السر خطأ 3 مرات متتالية. يرجى الانتظار حتى انتهاء العد التنازلي.'
              : 'التحقق يتم بشكل آمن عبر السيرفر وملف .env.'}
          </p>
        </div>

        {isLocked ? (
          <div className="rounded-xl bg-[#111315] border border-red-500/35 p-6 text-center space-y-2">
            <div className="text-xs font-bold text-red-300">الوقت المتبقي للمحاولة مرة أخرى</div>
            <div className="font-mono-tech text-4xl font-extrabold text-[#F5F3EF]" dir="ltr">
              {mm}:{ss}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#999D9F]">
                كلمة السر
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة السر"
                  dir="ltr"
                  className="w-full px-4 py-3.5 pe-11 rounded-xl bg-[#111315] border border-white/15 text-sm font-mono-tech text-[#F5F3EF] placeholder:text-[#999D9F]/50 placeholder:font-sans focus:outline-none focus:border-[#D6FF3F]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999D9F] hover:text-[#F5F3EF] cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs font-bold text-red-300 text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#D6FF3F] text-[#111315] font-extrabold text-sm hover:bg-[#e4ff75] transition-colors cursor-pointer disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{submitting ? 'جاري التحقق...' : 'دخول للوحة الأدمن'}</span>
            </button>

            <p className="text-[11px] text-[#999D9F] text-center">
              المحاولات الخاطئة: <span className="font-mono-tech text-[#F5F3EF]">{attempts}</span> /{' '}
              <span className="font-mono-tech text-[#F5F3EF]">{MAX_ATTEMPTS}</span> (بعدها إيقاف 10 دقائق من السيرفر)
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
