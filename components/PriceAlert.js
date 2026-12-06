import { useState } from 'react';
import Link from 'next/link';
import { useT } from '../lib/i18n';

// «Fiyat açıklanınca haber ver» — для проектов без цены. E-mail только с явного согласия.
export default function PriceAlert({ projectId }) {
  const { t, locale } = useT();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState('idle'); // idle | sending | done | error
  const [err, setErr] = useState('');
  const [hp, setHp] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setErr(t('alert.badEmail'));
    if (!consent) return setErr(t('alert.needConsent'));
    setState('sending');
    try {
      const r = await fetch('/api/price-alert', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: projectId, email: email.trim(), consent: true, locale, website: hp }) });
      if (!r.ok) throw new Error(String(r.status));
      setState('done');
    } catch {
      setState('error');
      setErr(t('alert.failed'));
    }
  };

  if (state === 'done') {
    return (
      <div className="rounded-2xl p-4 text-sm" style={{ background: '#E1F5EE', color: '#085041' }} role="status">
        <div className="font-extrabold mb-1">✓ {t('alert.doneTitle')}</div>
        {t('alert.doneText')}
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ position: 'relative' }} className="rounded-2xl border border-slate-100 p-4 flex flex-col gap-3" noValidate>
      <div>
        <div className="font-extrabold text-slate-800">🔔 {t('alert.title')}</div>
        <div className="text-xs text-slate-500 mt-1">{t('alert.text')}</div>
      </div>
      <label className="sr-only" htmlFor={`pa-email-${projectId}`}>{t('alert.emailLabel')}</label>
      <input
        id={`pa-email-${projectId}`}
        type="email"
        inputMode="email"
        autoComplete="email"
        dir="ltr"
        placeholder={t('alert.placeholder')}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
        style={{ fontSize: 16 }}
      />
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0, opacity: 0 }} name="website" />
      <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" style={{ width: 18, height: 18, flexShrink: 0 }} />
        <span>
          {t('alert.consent')} <Link href="/kisisel-verilerin-korunmasi" className="underline" style={{ color: '#0F6E56' }}>{t('alert.kvkk')}</Link>
        </span>
      </label>
      {err && <div className="text-xs font-bold" style={{ color: '#b42318' }} role="alert">{err}</div>}
      <button type="submit" disabled={state === 'sending'} className="w-full rounded-xl py-3 font-extrabold text-sm" style={{ background: '#0F6E56', color: '#fff', opacity: state === 'sending' ? 0.6 : 1 }}>
        {state === 'sending' ? '…' : t('alert.button')}
      </button>
    </form>
  );
}
