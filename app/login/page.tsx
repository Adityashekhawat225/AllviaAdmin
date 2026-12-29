'use client';

import { useEffect, useState, type FormEvent } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type FieldErrors = { email?: string; password?: string; twoFactorCode?: string };

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/admin/auth/session`, { credentials: 'include', cache: 'no-store' })
      .then(response => { if (response.ok && !cancelled) window.location.replace('/'); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  const clearFormMessage = (field?: keyof FieldErrors) => {
    setError('');
    if (field) setFieldErrors(current => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const nextErrors: FieldErrors = {};
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) nextErrors.email = 'Email address is required.';
    else if (normalizedEmail.length > 254 || !emailPattern.test(normalizedEmail)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Password is required.';
    else if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    else if (password.length > 72) nextErrors.password = 'Password must be 72 characters or fewer.';
    if (requiresTwoFactor && !/^\d{6}$/.test(twoFactorCode)) nextErrors.twoFactorCode = 'Enter the 6-digit authenticator code.';
    setFieldErrors(nextErrors);
    return { normalizedEmail, valid: Object.keys(nextErrors).length === 0 };
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const { normalizedEmail, valid } = validate();
    if (!valid) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/admin/auth/login`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password, ...(twoFactorCode ? { twoFactorCode } : {}) }),
      });
      const payload = await response.json().catch(() => ({})) as { code?: string; message?: string };
      if (response.status === 401 && payload.code === 'TWO_FACTOR_REQUIRED') {
        setRequiresTwoFactor(true);
        setFieldErrors({ twoFactorCode: 'Enter the 6-digit code from your authenticator app.' });
        throw new Error('Two-factor authentication is required.');
      }
      if (response.status === 401) throw new Error('Email or password is incorrect. Please try again.');
      if (!response.ok) throw new Error(payload.message || 'Unable to sign in right now.');
      window.location.replace('/');
    } catch (loginError) {
      setPassword('');
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in right now.');
    } finally { setLoading(false); }
  };

  return (
    <main className="loginPage">
      <div className="loginGlow loginGlowOne" /><div className="loginGlow loginGlowTwo" />
      <section className="loginShell">
        <div className="loginStory">
          <div className="loginBrand"><span className="loginBrandMark">A</span><span>Allvia</span><small>CONTROL CENTRE</small></div>
          <div className="loginStoryCopy"><span className="loginKicker">PRIVATE ADMIN ACCESS</span><h1>Every service.<br /><em>One intelligent view.</em></h1><p>Manage bookings, services, content and customer activity from a calm, premium workspace built for your brand.</p></div>
          <div className="loginProof"><span><b>LIVE</b><small>website signals</small></span><span><b>24/7</b><small>control centre</small></span><span><b>60s</b><small>data refresh</small></span></div>
        </div>
        <div className="loginCard">
          <div className="loginCardTop"><span className="loginMiniIcon">↗</span><span>SECURE SIGN IN</span></div>
          <h2>Welcome back.</h2><p className="loginSubtitle">Sign in to continue to your admin workspace.</p>
          <form onSubmit={submit} noValidate>
            <label>Email address
              <input className={fieldErrors.email ? 'loginInvalid' : ''} type="email" value={email} onChange={event => { setEmail(event.target.value); clearFormMessage('email'); }} placeholder="Enter your email address" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={254} required aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'admin-email-error' : undefined} />
              {fieldErrors.email && <small id="admin-email-error" className="loginFieldError">{fieldErrors.email}</small>}
            </label>
            <label>Password
              <div className="passwordField"><input className={fieldErrors.password ? 'loginInvalid' : ''} type={showPassword ? 'text' : 'password'} value={password} onChange={event => { setPassword(event.target.value); clearFormMessage('password'); }} placeholder="Enter your password" autoComplete="current-password" minLength={8} maxLength={72} required aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? 'admin-password-error' : undefined} /><button type="button" onClick={() => setShowPassword(current => !current)}>{showPassword ? 'Hide' : 'Show'}</button></div>
              {fieldErrors.password && <small id="admin-password-error" className="loginFieldError">{fieldErrors.password}</small>}
            </label>
            {requiresTwoFactor && <label>Authenticator code
              <input className={fieldErrors.twoFactorCode ? 'loginInvalid' : ''} type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={twoFactorCode} onChange={event => { setTwoFactorCode(event.target.value.replace(/\D/g, '').slice(0, 6)); clearFormMessage('twoFactorCode'); }} placeholder="6-digit code" autoComplete="one-time-code" aria-invalid={Boolean(fieldErrors.twoFactorCode)} aria-describedby={fieldErrors.twoFactorCode ? 'admin-2fa-error' : undefined} />
              {fieldErrors.twoFactorCode && <small id="admin-2fa-error" className="loginFieldError">{fieldErrors.twoFactorCode}</small>}
            </label>}
            {error && <p className="loginError" role="alert" aria-live="polite">{error}</p>}
            <button className="loginSubmit" type="submit" disabled={loading}>{loading ? 'Verifying access...' : 'Enter control centre'}<span>→</span></button>
          </form>
          <div className="loginSecureNote"><span>✦</span><p>Protected admin access<br /><small>Your session is encrypted and expires automatically.</small></p></div>
        </div>
      </section>
    </main>
  );
}
