// ТОЛЬКО ДЛЯ СЕРВЕРА. Профиль доверия: сохранить присланное, проверить, поднять проект на 30 дней.
import { TOP_DAYS, buildPublished } from './firmProfile';

const now = () => new Date().toISOString();

// Фирма прислала данные. То, что покупатели уже видят (published), остаётся до новой проверки.
export async function saveSubmittedProfile(supabase, developerId, data) {
  const { error } = await supabase.from('developer_profiles').upsert({
    developer_id: developerId, data, status: 'submitted', admin_note: null, submitted_at: now(), updated_at: now(),
  }, { onConflict: 'developer_id' });
  return error ? { error: error.message } : { ok: true };
}

// «30 дней наверху»: один раз на фирму, один проект, только когда профиль проверен и проект на сайте.
// Вызывается и при проверке профиля, и при публикации проекта — смотря что случится позже.
export async function startTop(supabase, developerId, projectId = null) {
  if (!developerId) return null;
  const { data: profile } = await supabase.from('developer_profiles').select('published, top_used_at').eq('developer_id', developerId).maybeSingle();
  if (!profile?.published || profile.top_used_at) return null;
  let q = supabase.from('properties').select('id').eq('developer_id', developerId).eq('listing_status', 'confirmed');
  if (projectId) q = q.eq('id', projectId);
  const { data: rows } = await q.order('id', { ascending: false }).limit(1);
  if (!rows?.length) return null;
  const until = new Date(Date.now() + TOP_DAYS * 86400000).toISOString();
  // отметка «использовано» ставится первой и только если её ещё нет: два нажатия не дадут два срока
  const { data: taken } = await supabase.from('developer_profiles').update({ top_used_at: now() }).eq('developer_id', developerId).is('top_used_at', null).select('developer_id');
  if (!taken?.length) return null;
  const { error } = await supabase.from('properties').update({ top_until: until }).eq('id', rows[0].id);
  if (error) { await supabase.from('developer_profiles').update({ top_used_at: null }).eq('developer_id', developerId); return null; }
  return { projectId: rows[0].id, until };
}

export async function verifyProfile(supabase, developerId, data, checks, projectId) {
  const published = buildPublished(data, checks);
  if (!published) return { error: 'Пометка включается только после сверки лицензии (yetki belgesi).' };
  const { error } = await supabase.from('developer_profiles').upsert({
    developer_id: developerId, data, published, status: 'verified', admin_note: null, verified_at: now(), updated_at: now(),
  }, { onConflict: 'developer_id' });
  if (error) return { error: error.message };
  const { error: e } = await supabase.from('developers').update({
    is_verified: true, verified_at: now(), founded_year: published.founded_year, completed_projects_count: published.projects.length || null, updated_at: now(),
  }).eq('id', developerId);
  if (e) return { error: e.message };
  return { ok: true, top: await startTop(supabase, developerId, projectId) };
}

// Попросить исправить: пометка, если она уже есть, не снимается
export async function returnProfile(supabase, developerId, note) {
  const { error } = await supabase.from('developer_profiles').update({ status: 'returned', admin_note: note, updated_at: now() }).eq('developer_id', developerId);
  return error ? { error: error.message } : { ok: true };
}

// Снять пометку: пропадают блок, значок и место наверху
export async function revokeProfile(supabase, developerId) {
  const { error } = await supabase.from('developer_profiles').update({ status: 'revoked', published: null, updated_at: now() }).eq('developer_id', developerId);
  if (error) return { error: error.message };
  await supabase.from('developers').update({ is_verified: false, verified_at: null, completed_projects_count: null, updated_at: now() }).eq('id', developerId);
  await supabase.from('properties').update({ top_until: null }).eq('developer_id', developerId);
  return { ok: true };
}
