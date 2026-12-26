import { useEffect, useId, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { normalizeAuthPhoneIdentifier, useAuth } from '@/lib/auth';
import { normalizeAuthDigits } from '@/lib/auth-phone';

type Mode = 'login' | 'register' | 'forgot';

function LoginBrand() {
  return (
    <div className="login-brand">
      <div className="login-brand-icon"><img src="/icons/injaz-icon.svg" alt="" width={42} height={42} /></div>
      <div><strong>إنجاز</strong><span>بوابة الأغبري لتجارة المواد الغذائية</span></div>
    </div>
  );
}

function LoginNameField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="login-field">
      <span>الاسم الكامل</span>
      <div className="login-input-wrap">
        <User size={18} />
        <input value={value} onChange={(event) => onChange(event.target.value)} autoComplete="name" required />
      </div>
    </label>
  );
}

function LoginBusinessField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="login-field">
      <span>اسم المحل (اختياري)</span>
      <div className="login-input-wrap">
        <User size={18} />
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="organization"
          placeholder="اسم النشاط التجاري"
          maxLength={200}
        />
      </div>
    </label>
  );
}

function LoginEmailField({
  value,
  onChange,
  mode,
  phoneLogin,
  onPhoneLoginChange,
}: {
  value: string;
  onChange: (value: string) => void;
  mode: Mode;
  phoneLogin: boolean;
  onPhoneLoginChange: (value: boolean) => void;
}) {
  const inputId = useId();
  const supportsPhone = mode === "login" || mode === "register";
  const isPhone = supportsPhone && phoneLogin && !value.includes("@");
  const fieldLabel = isPhone ? "رقم الهاتف" : "البريد الإلكتروني";
  const accessibleLabel = supportsPhone && phoneLogin
    ? "رقم الهاتف أو البريد الإلكتروني"
    : fieldLabel;

  return (
    <div className="login-field">
      <label htmlFor={inputId}>
        <span>{fieldLabel}</span>
      </label>
      <div className="login-input-wrap">
        {isPhone ? <User size={18} /> : <Mail size={18} />}
        <input
          id={inputId}
          aria-label={accessibleLabel}
          type={isPhone ? "tel" : "email"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={isPhone ? "tel" : "email"}
          placeholder={isPhone ? "+967 7xxxxxxxx أو 7xxxxxxxx" : "name@example.com"}
          dir="ltr"
          required
        />
      </div>
      {supportsPhone ? (
        <button
          type="button"
          className="sf-link"
          onClick={() => {
            if (isPhone) {
              onPhoneLoginChange(false);
            } else {
              if (value.includes("@")) onChange("");
              onPhoneLoginChange(true);
            }
          }}
        >
          {mode === "register"
            ? isPhone ? "التسجيل بالبريد الإلكتروني" : "التسجيل برقم الهاتف"
            : isPhone ? "تسجيل الدخول بالبريد الإلكتروني" : "تسجيل الدخول برقم الهاتف"}
        </button>
      ) : null}
    </div>
  );
}

function LoginPhoneVerificationField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="login-field">
      <span>رمز التحقق المرسل إلى الهاتف</span>
      <div className="login-input-wrap">
        <ShieldCheck size={18} />
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(normalizeAuthDigits(event.target.value).replace(/\D/g, '').slice(0, 8))}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          dir="ltr"
          maxLength={8}
          required
        />
      </div>
    </label>
  );
}

function LoginPasswordField({
  value,
  visible,
  mode,
  onChange,
  onToggleVisibility,
}: {
  value: string;
  visible: boolean;
  mode: Exclude<Mode, 'forgot'>;
  onChange: (value: string) => void;
  onToggleVisibility: () => void;
}) {
  const inputId = useId();

  return (
    <div className="login-field">
      <label htmlFor={inputId}>
        <span>كلمة المرور</span>
      </label>
      <div className="login-input-wrap">
        <Lock size={18} />
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          required
        />
        <button
          type="button"
          aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          onClick={onToggleVisibility}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function LoginFormIntro({ mode, title, phoneConfirmationPending }: { mode: Mode; title: string; phoneConfirmationPending: boolean }) {
  const description = phoneConfirmationPending
    ? 'أدخل رمز التحقق الذي أرسلناه إلى رقم هاتفك لإكمال إنشاء الحساب.'
    : mode === 'register'
      ? 'ابدأ برقم هاتفك؛ سنرسل رمز تحقق، ثم يُرسل حسابك إلى الإدارة للاعتماد'
      : mode === 'forgot'
        ? 'سنرسل لك رابطاً لتعيين كلمة مرور جديدة'
        : 'أدخل رقم هاتفك وكلمة المرور';

  return (
    <>
      <h1>{title}</h1>
      <p>{description}</p>
    </>
  );
}

function LoginFeedback({ error, info }: { error: string; info: string }) {
  return (
    <>
      {error ? <div className="login-error" role="alert">{error}</div> : null}
      {info ? <div className="login-hint" role="status">{info}</div> : null}
    </>
  );
}

function LoginModeActions({ mode, onModeChange }: { mode: Mode; onModeChange: (mode: Mode) => void }) {
  return (
    <div className="login-hint" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
      {mode !== 'login' ? (
        <button type="button" className="sf-link" onClick={() => onModeChange('login')}>
          لديك حساب؟ سجّل الدخول
        </button>
      ) : null}
      {mode !== 'register' ? (
        <button type="button" className="sf-link" onClick={() => onModeChange('register')}>
          إنشاء حساب جديد
        </button>
      ) : null}
      {mode === 'login' ? (
        <button type="button" className="sf-link" onClick={() => onModeChange('forgot')}>
          نسيت كلمة المرور؟
        </button>
      ) : null}
    </div>
  );
}

function loginTitle(mode: Mode): string {
  if (mode === 'login') return 'تسجيل الدخول';
  if (mode === 'register') return 'إنشاء حساب تجاري';
  return 'استعادة كلمة المرور';
}

function validateLoginInput(mode: Mode, name: string, email: string, password: string, phoneLogin: boolean): string {
  if ((mode === "login" || mode === "register") && phoneLogin) {
    if (!normalizeAuthPhoneIdentifier(email)) return "أدخل رقماً يمنياً يبدأ بـ7 أو رقماً دولياً بصيغة +رمز الدولة.";
  } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return "أدخل بريداً إلكترونياً صحيحاً";
  }
  if (mode === "forgot") return "";
  if (password.length < 8) return "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
  if (mode === "register" && name.trim().length < 2) return "أدخل الاسم الكامل";
  return "";
}

export function Login({
  onDone,
  initialMode = 'login',
}: {
  onDone?: () => void;
  initialMode?: Mode;
}) {
  const { signIn, signUp, verifyPhoneSignup, resendPhoneSignupCode, resetPassword, loading } = useAuth();

  useEffect(() => {
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!themeColor) return;
    const previousColor = themeColor.content;
    themeColor.content = "#0e8fa3";
    return () => {
      themeColor.content = previousColor;
    };
  }, []);

  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneLogin, setPhoneLogin] = useState(initialMode !== 'forgot');
  const [phoneSignupPending, setPhoneSignupPending] = useState(false);
  const [pendingPhone, setPendingPhone] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'register' && phoneSignupPending) {
      if (!/^\d{4,8}$/.test(verificationCode.trim())) {
        setError('أدخل رمز التحقق المكوّن من 4 إلى 8 أرقام.');
        return;
      }
      try {
        await verifyPhoneSignup(pendingPhone, verificationCode);
        setPhoneSignupPending(false);
        setVerificationCode('');
        onDone?.();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'تعذر تأكيد رقم الهاتف.');
      }
      return;
    }

    const usesPhoneIdentifier = phoneLogin && !email.trim().includes("@");
    const validationError = validateLoginInput(mode, name, email, password, usesPhoneIdentifier);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      if (mode === 'forgot') {
        await resetPassword(email);
        setInfo('أرسلنا رابط إعادة تعيين كلمة المرور إلى بريدك');
        return;
      }

      if (mode === 'register') {
        const { needsConfirmation, confirmationType, existingAccount } = await signUp(email, password, name, usesPhoneIdentifier ? 'phone' : 'email', businessName);
        if (existingAccount) {
          setMode('login');
          // Preserve the identifier type so a phone signup retry returns to phone login.
          setPassword('');
          setInfo('لم يكتمل إنشاء الحساب بهذه المحاولة. انتقل إلى تسجيل الدخول، وإذا لم تتذكر كلمة المرور فاستخدم «نسيت كلمة المرور؟». إذا كنت تسجّل لأول مرة واستمرت المشكلة، تواصل مع الإدارة.');
          return;
        }
        if (needsConfirmation && confirmationType === 'phone') {
          setPendingPhone(normalizeAuthPhoneIdentifier(email) ?? email.trim());
          setPhoneSignupPending(true);
          setVerificationCode('');
          setInfo('أرسلنا رمز تحقق إلى هاتفك. أدخل الرمز لإكمال التسجيل وتفعيل الحساب.');
          return;
        }
        if (needsConfirmation) {
          setInfo('تم إنشاء الحساب. افتح بريدك واضغط رابط التفعيل ثم سجّل الدخول.');
          setMode('login');
          setPhoneLogin(false);
          return;
        }
      } else {
        await signIn(email, password);
      }

      onDone?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر إكمال العملية');
    }
  }

  async function handleResendPhoneCode() {
    setError('');
    setInfo('');
    try {
      await resendPhoneSignupCode(pendingPhone);
      setInfo('أعدنا إرسال رمز التحقق إلى هاتفك.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر إعادة إرسال رمز التحقق.');
    }
  }

  return (
    <main className="login-screen" dir="rtl">
      <div className="login-right">
        <section className="login-auth-card" aria-label="بوابة الأغبري لتسجيل الدخول">
          <LoginBrand />
          <form className="login-form" onSubmit={handleSubmit} noValidate>
          <LoginFormIntro mode={mode} title={loginTitle(mode)} phoneConfirmationPending={phoneSignupPending} />
          {mode === 'register' && !phoneSignupPending ? <LoginNameField value={name} onChange={setName} /> : null}
          {mode === 'register' && !phoneSignupPending ? <LoginBusinessField value={businessName} onChange={setBusinessName} /> : null}
          {!phoneSignupPending ? <LoginEmailField value={email} onChange={setEmail} mode={mode} phoneLogin={phoneLogin} onPhoneLoginChange={(next) => { setPhoneLogin(next); setEmail(""); setError(""); setInfo(""); }} /> : null}
          {phoneSignupPending ? <LoginPhoneVerificationField value={verificationCode} onChange={setVerificationCode} /> : null}
          {phoneSignupPending ? <button type="button" className="sf-link" onClick={handleResendPhoneCode} disabled={loading}>إعادة إرسال رمز التحقق</button> : null}
          {mode !== 'forgot' && !phoneSignupPending ? (
            <LoginPasswordField
              value={password}
              visible={show}
              mode={mode}
              onChange={setPassword}
              onToggleVisibility={() => setShow((value) => !value)}
            />
          ) : null}
          <LoginFeedback error={error} info={info} />
          <button className="login-submit" type="submit" disabled={loading}>
            {loading ? 'جارٍ المعالجة...' : phoneSignupPending ? 'تأكيد رقم الهاتف' : mode === 'login' ? 'دخول' : mode === 'register' ? 'إنشاء الحساب' : 'إرسال الرابط'}
          </button>
          <LoginModeActions mode={mode} onModeChange={(next) => { setMode(next); setPhoneLogin(next !== 'forgot'); setPhoneSignupPending(false); setPendingPhone(''); setVerificationCode(''); setEmail(""); setBusinessName(''); setPassword(''); setError(""); setInfo(""); }} />
          </form>
        </section>
      </div>
    </main>
  );
}
