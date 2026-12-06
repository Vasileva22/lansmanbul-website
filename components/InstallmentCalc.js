import { useMemo, useState } from 'react';
import { useT } from '../lib/i18n';

// Калькулятор рассрочки застройщика: только факты — (цена − первый взнос) / месяцы, без придуманных ставок.
const toNum = (v) => {
  const n = Number(String(v ?? '').replace(/[^0-9]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export default function InstallmentCalc({ layouts = [], basePrice, downPercent, months, interestFree }) {
  const { t, num, locale } = useT();
  const pct = (n) => (locale === 'tr' ? `%${n}` : `${n}%`);
  const options = useMemo(() => {
    const list = layouts
      .filter((l) => toNum(l.price) && String(l.status || '') !== 'tukendi' && String(l.status || '') !== 'sold')
      .map((l) => ({ label: `${String(l.rooms || '').replace(/\s*-\s*[A-Z]$/, '')}${l.area ? ` · ${l.area} m²` : ''}`, price: toNum(l.price) }));
    if (!list.length && toNum(basePrice)) list.push({ label: t('calc.startPrice'), price: toNum(basePrice) });
    return list;
  }, [layouts, basePrice, t]);

  const maxMonths = Number(months) || 0;
  const [idx, setIdx] = useState(0);
  const [down, setDown] = useState(Math.min(100, Math.max(0, Number(downPercent) || 0)));
  const [m, setM] = useState(maxMonths);
  if (!options.length || maxMonths < 2) return null;

  const price = options[Math.min(idx, options.length - 1)].price;
  const downAmount = Math.round((price * down) / 100);
  const monthly = m > 0 ? Math.round((price - downAmount) / m) : 0;
  const minDown = Math.min(100, Math.max(0, Number(downPercent) || 0));

  return (
    <div id="block-calc" className="rounded-2xl p-4 flex flex-col gap-3" style={{ background: '#F5F4EF' }}>
      <div className="text-sm font-black text-slate-800">{t('calc.title')}</div>
      {options.length > 1 && (
        <label className="text-xs text-slate-500 flex flex-col gap-1">
          {t('calc.layout')}
          <select value={idx} onChange={(e) => setIdx(Number(e.target.value))} className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 bg-white" style={{ fontSize: 16 }}>
            {options.map((o, i) => <option key={i} value={i}>{o.label} — {num(o.price)} TL</option>)}
          </select>
        </label>
      )}
      <label className="text-xs text-slate-500 flex flex-col gap-1">
        <span className="flex justify-between"><span>{t('calc.down')}</span><b className="text-slate-800">{pct(down)} · {num(downAmount)} TL</b></span>
        <input type="range" min={minDown} max={100} step={5} value={down} onChange={(e) => setDown(Number(e.target.value))} aria-label={t('calc.down')} />
      </label>
      <label className="text-xs text-slate-500 flex flex-col gap-1">
        <span className="flex justify-between"><span>{t('calc.months')}</span><b className="text-slate-800">{t('detail.months', { n: m })}</b></span>
        <input type="range" min={1} max={maxMonths} step={1} value={m} onChange={(e) => setM(Number(e.target.value))} aria-label={t('calc.months')} />
      </label>
      <div className="rounded-xl bg-white p-3 text-center">
        <div className="text-xs text-slate-500">{t('calc.monthly')}</div>
        <div className="text-2xl font-black" style={{ color: '#0F6E56' }}>{num(monthly)} TL</div>
        <div className="text-[11px] text-slate-400 mt-1">{interestFree ? t('calc.noteFree') : t('calc.noteMarkup')}</div>
      </div>
    </div>
  );
}
