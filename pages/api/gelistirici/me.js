import { requireDeveloper, getDeveloperContext } from '../../../lib/developerAuth';
import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';

// Что видит застройщик, пока вход не открыт: состояние проекта, отправленного по ссылке
async function waiting(ctx) {
  let project = null;
  if (ctx.member.approval_id) {
    const { data: a } = await getSupabaseAdmin().from('project_approvals').select('status, property:properties(id, name, district, listing_status)').eq('id', ctx.member.approval_id).maybeSingle();
    if (a?.property) project = { name: a.property.name, district: a.property.district, live: a.status === 'published' && a.property.listing_status === 'confirmed', id: a.property.id };
  }
  return { access: ctx.member.access_status, firmName: ctx.developer?.name || '', email: ctx.user.email, project };
}

// Кабинет: данные компании и её проекты
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method Not Allowed' });
  // Вход со страницы /onay ждёт администратора: показываем только, что с проектом
  const early = await getDeveloperContext(req);
  if (early?.member && early.member.access_status !== 'active') return res.status(200).json(await waiting(early));
  const ctx = await requireDeveloper(req, res, { ctx: early });
  if (!ctx) return;

  const { data: projects } = await getSupabaseAdmin()
    .from('properties')
    .select('id, name, district, neighborhood, listing_status, created_via, construction_stage, project_status, delivery_year, delivery_month, updated_at')
    .eq('developer_id', ctx.developer.id)
    .neq('listing_status', 'archived')
    .order('updated_at', { ascending: false });

  // Запросы «Bu proje benim», которые ещё ждут решения или отклонены недавно
  const { data: claims } = await getSupabaseAdmin()
    .from('project_claims')
    .select('id, status, created_at, admin_note, draft_property_id, property:properties(id, name, district)')
    .eq('developer_id', ctx.developer.id)
    .in('status', ['pending', 'rejected'])
    .order('created_at', { ascending: false })
    .limit(20);

  // Статистика за 30 дней: по каждому проекту и всего
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  const { data: rows } = await getSupabaseAdmin().rpc('developer_stats', { dev_id: ctx.developer.id, since });
  const empty = () => ({ view: 0, whatsapp: 0, favorite: 0 });
  const total = empty();
  const byProject = {};
  (rows || []).forEach((r) => {
    const n = Number(r.n) || 0;
    if (!(r.event_type in total)) return;
    total[r.event_type] += n;
    byProject[r.property_id] = byProject[r.property_id] || empty();
    byProject[r.property_id][r.event_type] += n;
  });

  // Проект, отправленный по ссылке /onay, ещё не закреплён за фирмой (закрепится при публикации): показываем без правки
  const list = projects || [];
  if (ctx.member.approval_id) {
    const { data: a } = await getSupabaseAdmin().from('project_approvals').select('status, property:properties(id, name, district, neighborhood, listing_status, created_via, construction_stage, project_status, developer_id)').eq('id', ctx.member.approval_id).maybeSingle();
    const p = a?.property;
    if (p && p.developer_id !== ctx.developer.id && a.status === 'approved' && p.listing_status !== 'archived') {
      const { developer_id: _d, ...rest } = p;
      list.unshift({ ...rest, listing_status: 'in_review', readOnly: true });
    }
  }

  const { data: firmProfile } = await getSupabaseAdmin().from('developer_profiles').select('status, top_used_at').eq('developer_id', ctx.developer.id).maybeSingle();

  return res.status(200).json({
    firmProfile: firmProfile || null,
    stats: { days: 30, total, byProject },
    user: { email: ctx.user.email, emailConfirmed: Boolean(ctx.user.email_confirmed_at) },
    member: { contact_name: ctx.member.contact_name, contact_title: ctx.member.contact_title, phone: ctx.member.phone, role: ctx.member.role },
    developer: ctx.developer,
    projects: list,
    claims: (claims || []).filter((c) => !(c.status === 'pending' && c.draft_property_id)), // по остальным черновик уже виден в списке проектов
  });
}
