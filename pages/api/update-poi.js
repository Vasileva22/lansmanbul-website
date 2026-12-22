import { locateProperty } from '../../services/geocodeService';
import { requireAdminSecret } from '../../lib/requireAdminSecret';

// Вебхук базы (триггер auto_update_poi): проект добавлен или изменён → находим точку по адресу.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  // Вызывать может только вебхук Supabase (он передаёт пароль в заголовке x-admin-secret)
  if (!requireAdminSecret(req, res)) return;

  const { type, table, record, old_record: old } = req.body || {};
  if (table !== 'properties' || !record?.id) return res.status(400).json({ error: 'Invalid payload' });

  // Адрес не менялся — делать нечего (и защита от бесконечного круга: запись точки снова вызывает вебхук)
  const same = (k) => String(record[k] || '').trim() === String(old?.[k] || '').trim();
  if (type === 'UPDATE' && old && same('address') && same('city') && same('district')) return res.status(200).json({ result: 'unchanged' });

  try {
    return res.status(200).json({ result: await locateProperty(record.id) });
  } catch (err) {
    console.error('[update-poi]', record.id, err.message);
    return res.status(500).json({ error: err.message });
  }
}
