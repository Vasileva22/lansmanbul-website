// Абсолютный адрес сайта для og:image и canonical (нужен WhatsApp/Telegram)
export function siteOrigin(req) {
  const env = String(process.env.SITE_URL || '').trim().replace(/\/$/, '');
  if (env) return env;
  const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host || '';
  const proto = req?.headers?.['x-forwarded-proto'] || 'https';
  return host ? `${proto}://${host}` : '';
}
