// Ограничение неудачных попыток входа в админку.
// 5 неверных паролей с одного адреса за 15 минут — вход с него закрыт на 15 минут.
// 30 неверных паролей со всех адресов за 15 минут — вход закрыт для всех на 15 минут
// (защита от подбора с многих адресов). Верный пароль снимает блок со своего адреса.
// Если база недоступна, вход не блокируем (остаётся задержка), чтобы не запереть владелицу.
import crypto from 'crypto';
import { getSupabaseAdmin } from './supabaseAdmin';

const WINDOW_MIN = 15;
const PER_IP = 5;
const GLOBAL = 30;
const TABLE = 'admin_login_attempts';

export function clientIpHash(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = String(req.headers['x-real-ip'] || '').trim() || fwd || req.socket?.remoteAddress || 'unknown';
  const salt = String(process.env.ADMIN_API_SECRET || '').trim();
  return crypto.createHmac('sha256', salt).update(ip).digest('hex');
}

function since() {
  return new Date(Date.now() - WINDOW_MIN * 60 * 1000).toISOString();
}

// true — вход сейчас закрыт
export async function isLoginBlocked(ipHash) {
  try {
    const db = getSupabaseAdmin();
    const from = since();
    const [mine, all] = await Promise.all([
      db.from(TABLE).select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', from),
      db.from(TABLE).select('id', { count: 'exact', head: true }).gte('created_at', from),
    ]);
    if (mine.error || all.error) return false;
    return (mine.count || 0) >= PER_IP || (all.count || 0) >= GLOBAL;
  } catch {
    return false;
  }
}

export async function recordFailedLogin(ipHash) {
  try {
    const db = getSupabaseAdmin();
    await db.from(TABLE).insert({ ip_hash: ipHash });
    // старые записи не копим
    await db.from(TABLE).delete().lt('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
  } catch {
    /* не мешаем входу */
  }
}

export async function clearFailedLogins(ipHash) {
  try {
    await getSupabaseAdmin().from(TABLE).delete().eq('ip_hash', ipHash);
  } catch {
    /* не мешаем входу */
  }
}

export const LOGIN_BLOCK_MINUTES = WINDOW_MIN;
