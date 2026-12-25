// Общие элементы форм застройщика: кабинет (/gelistirici) и страница по ссылке (/onay)
import { useState } from 'react';
import { C, Field, inputStyle } from './CabinetLayout';

export const ghostBtn = { padding: '12px 16px', borderRadius: 10, border: `1.5px solid ${C.line}`, background: '#fff', color: C.dark, fontWeight: 700, fontSize: 15, fontFamily: 'inherit', cursor: 'pointer' };

export const fmtMoney = (v) => {
  const d = String(v ?? '').replace(/[^\d]/g, '');
  return d ? Number(d).toLocaleString('tr-TR') : '';
};
export const fmtPhone = (v) => {
  let d = String(v || '').replace(/[^\d]/g, '');
  if (d.startsWith('90')) d = '0' + d.slice(2);
  return d;
};

export function Pill({ active, children, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ padding: '9px 14px', borderRadius: 999, fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', border: `1.5px solid ${active ? C.green : '#cbd5e1'}`, background: active ? C.mint : '#fff', color: active ? '#085041' : '#334155' }}>
      {children}
    </button>
  );
}

export function Check({ checked, onChange, children }) {
  return (
    <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.45, cursor: 'pointer' }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ width: 18, height: 18, marginTop: 1, accentColor: C.green }} />
      <span>{children}</span>
    </label>
  );
}

// Переключатель из двух-трёх вариантов (Satışta / Tükendi)
export function Segmented({ value, options, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'grid', gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`, background: '#f1f5f4', borderRadius: 10, padding: 3, gap: 3 }}>
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            style={{ minHeight: 40, border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: on ? 800 : 700, background: on ? '#fff' : 'transparent', color: on ? o.color : C.muted, boxShadow: on ? '0 1px 2px rgba(0,0,0,.08)' : 'none' }}>
            {on ? '● ' : ''}{o.label}
          </button>
        );
      })}
    </div>
  );
}

// Телефон отдела продаж и WhatsApp: чаще всего это один номер, поэтому спрашиваем один раз.
// onChange({ contact_phone, contact_whatsapp }) — меняем сразу оба поля.
export function ContactFields({ phone, whatsapp, onChange, errors = {}, input = inputStyle, required }) {
  const only = (v) => String(v || '').replace(/\D/g, '');
  const [same, setSame] = useState(!phone || (Boolean(whatsapp) && only(whatsapp) === only(phone)));
  return (
    <>
      <Field label={`Satış ofisi telefonu${required ? ' *' : ''}`} error={errors.contact_phone} hint="Alıcılar sitedeki «Ara» butonuyla bu numarayı arar.">
        <input inputMode="tel" value={phone} onChange={(e) => onChange({ contact_phone: e.target.value, contact_whatsapp: same ? e.target.value : whatsapp })} placeholder="05XX XXX XX XX" style={input} />
      </Field>
      <Check checked={same} onChange={(v) => { setSame(v); onChange({ contact_phone: phone, contact_whatsapp: v ? phone : '' }); }}>Bu numarada WhatsApp var</Check>
      {(!same || errors.contact_whatsapp) && (
        <Field label="WhatsApp numarası (varsa)" error={errors.contact_whatsapp} hint="Boş bırakırsanız sitede yalnızca «Ara» butonu görünür.">
          <input inputMode="tel" value={whatsapp} onChange={(e) => { setSame(false); onChange({ contact_phone: phone, contact_whatsapp: e.target.value }); }} placeholder="05XX XXX XX XX" style={input} />
        </Field>
      )}
    </>
  );
}

export const SOLD = { bg: '#ffedd5', fg: '#9a3412' };
