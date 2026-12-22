// ТОЛЬКО ДЛЯ СЕРВЕРА: проверка ссылки /onay/[token] для API
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Действующая ссылка → запись одобрения. Иначе сразу отвечает ошибкой и возвращает null.
export async function loadOpenApproval(req, res, supabase) {
  const token = String(req.query.token || '');
  if (!/^[a-f0-9]{32,64}$/.test(token)) {
    await wait(800);
    res.status(404).json({ error: 'Bağlantı geçersiz.' });
    return null;
  }
  const { data: approval } = await supabase.from('project_approvals').select('id, property_id, status, expires_at, sent_to_phone').eq('token', token).single();
  if (!approval) { res.status(404).json({ error: 'Bağlantı geçersiz.' }); return null; }
  if (!['sent', 'opened'].includes(approval.status)) { res.status(400).json({ error: 'Bu bağlantı daha önce kullanılmış.' }); return null; }
  if (new Date(approval.expires_at) < new Date()) { res.status(400).json({ error: 'Bağlantının süresi dolmuş. Lütfen bizimle iletişime geçin.' }); return null; }
  return approval;
}
