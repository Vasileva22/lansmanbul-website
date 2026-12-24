// ВРЕМЕННАЯ ВЕТКА: сравнение шрифтов
import Head from 'next/head';
const F = [['Сейчас: Plus Jakarta Sans', "'Plus Jakarta Sans'", 800, 700], ['Вариант: Inter', "'Inter'", 600, 500], ['Советую: IBM Plex Sans', "'IBM Plex Sans'", 600, 500]];
export default function Y() {
  return (<><Head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap" /></Head>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0, background: '#fff', color: '#1B2B29' }}>
      {F.map(([n, f, h, m]) => (
        <div key={n} style={{ padding: '26px 28px 30px', borderRight: '1px solid #E2DDD1' }}>
          <div style={{ fontSize: 15, color: '#55645F', marginBottom: 20 }}>{n}</div>
          <div style={{ fontFamily: f, fontSize: 32, lineHeight: 1.2, fontWeight: h }}>Ankara’nın yeni konut projeleri</div>
          <div style={{ fontFamily: f, fontSize: 32, lineHeight: 1.2, fontWeight: h, marginTop: 12 }}>Новостройки Анкары</div>
          <div style={{ fontFamily: f, fontSize: 19, fontWeight: h, marginTop: 26 }}>Relax Bulvar Plus</div>
          <div style={{ fontFamily: f, fontSize: 15.5, marginTop: 4, color: '#55645F' }}>Saraycık, Sincan</div>
          <div style={{ fontFamily: f, fontSize: 15.5, marginTop: 14, display: 'grid', gridTemplateColumns: '1fr auto', rowGap: 8 }}><span>Daire tipleri</span><b style={{ fontWeight: m }}>2+1, 3+1, 4+1</b><span>Alan</span><b style={{ fontWeight: m }}>95–165 m²</b><span>Teslim</span><b style={{ fontWeight: m }}>Haziran 2027</b></div>
          <p style={{ fontFamily: f, fontSize: 15.5, lineHeight: 1.6, marginTop: 18 }}>Kat mülkiyeti, tamamlanmış binadaki dairenin kendi mülkiyetidir. Право собственности на саму квартиру в готовом доме.</p>
        </div>))}
    </div></>);
}
