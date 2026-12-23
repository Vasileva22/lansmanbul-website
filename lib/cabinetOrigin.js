// ТОЛЬКО ДЛЯ СЕРВЕРА. Проект заполнял застройщик в кабинете: создал его там
// или забрал справочную карточку («Bu proje benim») и отправил на проверку.
export async function cameFromCabinet(supabase, project) {
  if (!project) return false;
  if (project.created_via === 'cabinet') return true;
  const { data } = await supabase.from('project_changes').select('id, changes').eq('property_id', project.id).order('created_at', { ascending: false }).limit(100);
  return (data || []).some((x) => x.changes?._event === 'submitted');
}
