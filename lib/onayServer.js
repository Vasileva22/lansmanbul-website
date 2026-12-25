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

const DAYS = 90; // после отправки по ссылке можно завести вход в течение 90 дней

// Ссылка, по которой проект уже отправлен: можно ли завести вход
export async function approvalForAccount(supabase, token) {
  if (!/^[a-f0-9]{32,64}$/.test(token)) return { error: 'Bağlantı geçersiz.', code: 404 };
  const { data: a } = await supabase.from('project_approvals')
    .select('id, property_id, status, decided_at, company_name, tax_number, approver_name, approver_title, approver_phone')
    .eq('token', token).maybeSingle();
  if (!a) return { error: 'Bağlantı geçersiz.', code: 404 };
  if (!['approved', 'published'].includes(a.status)) return { error: 'Hesap, proje gönderildikten sonra açılabilir.', code: 400 };
  if (a.decided_at && Date.now() - new Date(a.decided_at).getTime() > DAYS * 864e5) return { error: 'Bu bağlantının süresi doldu. Kayıt sayfasından hesap açabilirsiniz.', code: 400 };
  const { data: member } = await supabase.from('developer_members').select('user_id').eq('approval_id', a.id).maybeSingle();
  return { approval: a, hasAccount: Boolean(member) };
}

