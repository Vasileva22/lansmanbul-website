// ВРЕМЕННАЯ ВЕТКА: вид на телефоне 390×844
import { useRouter } from 'next/router';
export default function K() { const { query } = useRouter(); const w = Number(query.w) || 390; return query.u ? <iframe id="f" title="telefon" src={String(query.u)} style={{ width: w, height: Number(query.h) || 844, border: 0, display: 'block', margin: 0 }} /> : null; }
