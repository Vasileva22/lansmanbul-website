// После отправки проекта по ссылке /onay: предложение завести вход в кабинет (только почта и пароль).
// Новая фирма входит сразу; если фирма уже есть в базе — вместе с публикацией проекта.
import { useState } from 'react';
import { C, Field, inputStyle, primaryBtn } from '../cabinet/CabinetLayout';

const box = { background: '#fff', borderRadius: 16, padding: '22px 20px', border: `1px solid ${C.line}`, marginTop: 14 };

export default function AccountOffer({ token, hasAccount }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);

  if (hasAccount) {
    return (
      <div style={{ ...box, textAlign: 'center', fontSize: 15 }}>
        Bu proje için hesabınız var. <a href="/gelistirici/giris" style={{ color: C.green, fontWeight: 700 }}>Giriş yapın →</a>
      </div>
    );
  }
  if (done) {
    return (
      <div style={{ ...box, textAlign: 'center' }}>
        <h2 style={{ fontSize: 19, fontWeight: 800, margin: '0 0 8px' }}>E-postanızı kontrol edin</h2>
        <p style={{ color: C.muted, margin: 0, lineHeight: 1.6, fontSize: 15 }}>
          {done.confirm ? <><b style={{ color: '#0f172a' }}>{done.email}</b> adresine bir onay bağlantısı gönderdik. Bağlantıya tıklayın. </> : null}
          {done.access === 'active' ? 'Paneliniz hazır: projenizin durumunu orada görürsünüz.' : 'Projeniz yayınlandığında paneliniz açılır.'}
        </p>
        <a href="/gelistirici/giris" style={{ display: 'inline-block', marginTop: 12, color: C.green, fontWeight: 700 }}>Giriş sayfası →</a>
      </div>
    );
  }

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Geçerli bir e-posta girin';
    if (password.length < 8) errs.password = 'En az 8 karakter';
    if (Object.keys(errs).length) { setErrors(errs); setMessage(''); return; }
    setSending(true); setErrors({}); setMessage('');
    try {
      const res = await fetch(`/api/onay/${token}/hesap`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim(), password }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setErrors(json.fields || {}); throw new Error(json.error || 'Bir hata oluştu, tekrar deneyin.'); }
      setDone(json);
    } catch (err) {
      setMessage(err.message);
    } finally { setSending(false); }
  }

  const border = (k) => ({ ...inputStyle, borderColor: errors[k] ? C.danger : '#cbd5e1' });
  return (
    <form onSubmit={submit} noValidate style={box}>
      <h2 style={{ fontSize: 19, fontWeight: 800, margin: '0 0 6px' }}>Projelerinizi tek yerden yönetin</h2>
      <p style={{ color: C.muted, margin: '0 0 14px', lineHeight: 1.55, fontSize: 15 }}>
        Bir giriş oluşturun: projelerinizin durumunu görün, fiyatları ve inşaat aşamasını güncelleyin, yeni proje ekleyin. Ücretsiz.
      </p>
      <div style={{ display: 'grid', gap: 12 }}>
        <Field label="E-posta" error={errors.email?.trim()}>
          <input type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: undefined })); }} style={border('email')} />
        </Field>
        <Field label="Şifre" error={errors.password?.trim()} hint="En az 8 karakter">
          <input type="password" autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setErrors((x) => ({ ...x, password: undefined })); }} style={border('password')} />
        </Field>
        {message && <div role="alert" style={{ color: C.danger, fontSize: 14, fontWeight: 600 }}>{message}</div>}
        <button type="submit" disabled={sending} style={{ ...primaryBtn(sending), padding: '14px 18px', fontSize: 16, fontWeight: 800 }}>{sending ? 'Oluşturuluyor…' : 'Giriş oluştur'}</button>
        <p style={{ fontSize: 12, color: C.muted, margin: 0, lineHeight: 1.5, textAlign: 'center' }}>
          Verileriniz <a href="/kisisel-verilerin-korunmasi" target="_blank" rel="noopener noreferrer" style={{ color: C.green }}>KVKK aydınlatma metnine</a> göre işlenir · <a href="/kullanim-kosullari" target="_blank" rel="noopener noreferrer" style={{ color: C.green }}>Kullanım koşulları</a>
        </p>
      </div>
    </form>
  );
}
