// ТОЛЬКО ДЛЯ СЕРВЕРА. Одобрение со страницы /onay: застройщик отправляет, публикует только администратор.
// submitApproval — застройщик нажал «Onayla ve gönder»: проект ждёт проверки, данные карточки не меняются;
// publishApproval — администратор проверил и публикует: только здесь правки застройщика попадают на сайт.
import { normalizePhone, diffForLog } from './cabinetProject';
import { saveSubmittedProfile, startTop } from './firmProfileServer';

const PROJECT_SELECT = 'id, name, property_type, project_status, construction_stage, delivery_year, delivery_month, district, neighborhood, address, latitude, longitude, block_count, floor_count, unit_count, description, amenities, features, layouts, room_types, area_min, area_max, price_min, price_max, down_payment_percent, installment_months, interest_free, contact_whatsapp, city, listing_kind, listing_status, created_via, developer_id, location_verified, building_permit_path';
const DEV_SELECT = 'id, name, tax_number, phone, account_status, is_verified';

// Проект и фирма: закреплённая за проектом, иначе — с таким же vergi no
async function loadSides(supabase, approval) {
  const { data: project } = await supabase.from('properties').select(PROJECT_SELECT).eq('id', approval.property_id).single();
  if (!project) return {};
  let developer = null;
  if (project.developer_id) {
    ({ data: developer } = await supabase.from('developers').select(DEV_SELECT).eq('id', project.developer_id).maybeSingle());
  }
  if (!developer && approval.tax_number) {
    const { data } = await supabase.from('developers').select(DEV_SELECT).eq('tax_number', approval.tax_number).order('id').limit(1);
    developer = data?.[0] || null;
  }
  return { project, developer };
}

// Номер WhatsApp, который не совпал с известными номерами фирмы (по пересланной ссылке его мог вписать посторонний)
function unknownWhatsapp(approval, project, developer) {
  const phone = approval.edits?.contact_whatsapp;
  if (!phone) return null;
  const known = [approval.sent_to_phone, project.contact_whatsapp, project.developer_id ? developer?.phone : null].map(normalizePhone).filter(Boolean);
  return known.includes(phone) ? null : phone;
}

// На что администратору посмотреть внимательно
function warningsFor(approval, project, developer) {
  const list = [];
  if (project.listing_status === 'archived') list.push('проект в архиве');
  if (developer?.account_status === 'rejected') list.push('эта фирма у вас отклонена');
  if (developer?.tax_number && developer.tax_number !== approval.tax_number) list.push('vergi no не совпадает с фирмой, за которой закреплён проект');
  // vergi no легко узнать: чужой проект не должен получить значок «Doğrulanmış firma»
  if (!project.developer_id && developer?.is_verified && normalizePhone(developer.phone) !== normalizePhone(approval.sent_to_phone)) {
    list.push('указан vergi no проверенной фирмы, но ссылка отправлялась на другой телефон');
  }
  return list;
}

// Застройщик одобрил: ставим в очередь на проверку. На сайт ничего не выходит.
export async function submitApproval(supabase, approval) {
  const { project, developer } = await loadSides(supabase, approval);
  if (!project) return { error: 'Проект не найден' };
  const { error } = await supabase.from('project_approvals').update({
    hold_reason: warningsFor(approval, project, developer).join('; ') || null,
    pending_whatsapp: unknownWhatsapp(approval, project, developer),
  }).eq('id', approval.id);
  // Черновик → «На проверке». Справочную карточку, которая уже на сайте, не прячем: она остаётся прежней.
  if (['draft', 'pending_approval'].includes(project.listing_status)) {
    const { error: e } = await supabase.from('properties').update({ listing_status: 'in_review', submitted_at: approval.decided_at, updated_at: new Date().toISOString() }).eq('id', project.id);
    if (e) return { error: e.message };
  }
  return error ? { error: error.message } : { ok: true };
}

// acceptPhone — администратор позвонил и проверил новый номер WhatsApp; иначе номер остаётся скрытым от покупателей.
// Возвращает { ok } | { error }
export async function publishApproval(supabase, approval, { acceptPhone = false } = {}) {
  const { project, developer: found } = await loadSides(supabase, approval);
  if (!project) return { error: 'Проект не найден' };
  let developer = found;
  if (project.listing_status === 'archived') return { error: 'Проект в архиве. Сначала поменяйте его статус и сохраните.' };
  if (developer?.account_status === 'rejected') return { error: 'Фирма отклонена. Сначала поменяйте её статус в разделе «Застройщики».' };

  if (!developer && approval.company_name) {
    const { data: created, error } = await supabase.from('developers').insert({
      name: approval.company_name,
      tax_number: approval.tax_number,
      phone: approval.approver_phone,
      account_status: 'active', // публикует администратор — значит, фирму проверил
    }).select(DEV_SELECT).single();
    if (error) return { error: error.message };
    developer = created;
  } else if (developer) {
    const upd = {};
    if (!developer.tax_number && approval.tax_number) upd.tax_number = approval.tax_number;
    if (developer.account_status === 'pending') upd.account_status = 'active';
    if (Object.keys(upd).length) await supabase.from('developers').update(upd).eq('id', developer.id);
  }

  // ——— Проект ———
  const now = new Date().toISOString();
  const data = { ...(approval.edits && typeof approval.edits === 'object' ? approval.edits : {}) };

  // Незнакомый номер WhatsApp не показываем покупателям, пока администратор его не проверит:
  // иначе по пересланной ссылке посторонний мог бы увести покупателей на свой телефон.
  const pendingWhatsapp = acceptPhone ? null : unknownWhatsapp(approval, project, found);
  if (pendingWhatsapp) delete data.contact_whatsapp;

  if (Number.isFinite(data.latitude) && Number.isFinite(data.longitude)) {
    data.location_verified = true; // точку подтвердил сам застройщик
  } else if ('address' in data && (data.address || '') !== (project.address || '')) {
    data.latitude = null; // адрес другой — старая точка неверна, пересчитается по адресу
    data.longitude = null;
    data.location_verified = false;
  }
  if ('construction_stage' in data && data.construction_stage !== project.construction_stage) data.stage_updated_at = now;
  if (approval.permit_path && approval.permit_path !== project.building_permit_path) {
    data.building_permit_path = approval.permit_path;
    data.has_building_permit = null; // «Ruhsatlı» — только после проверки администратором
  }

  Object.assign(data, {
    listing_status: 'confirmed',
    listing_kind: project.listing_kind || 'project',
    city: project.city || 'Ankara',
    publish_photos: approval.allow_photos === true,
    publish_prices: approval.allow_prices === true,
    developer_id: developer?.id || null,
    submitted_at: approval.decided_at || now,
    ...(approval.consent_media_rights ? { photo_rights_confirmed_at: approval.decided_at || now } : {}),
  });
  const changes = diffForLog(project, data);
  changes._event = 'admin_published';

  // ——— Фото: на сайт идут только те, что застройщик видел и оставил ———
  if (Array.isArray(approval.photos)) {
    const { data: rows, error: readErr } = await supabase.from('property_images').select('id, image_url, Construction, planfoto').eq('property_id', project.id).order('id');
    if (readErr) return { error: readErr.message };
    const next = { image_url: approval.photos, Construction: [], planfoto: [] };
    const { error } = rows?.length
      ? await supabase.from('property_images').update(next).eq('id', rows[0].id)
      : await supabase.from('property_images').insert({ property_id: project.id, ...next });
    if (error) return { error: error.message };
    if (rows?.length > 1) await supabase.from('property_images').update({ image_url: [], Construction: [], planfoto: [] }).in('id', rows.slice(1).map((r) => r.id));
    // прежние списки сохраняем в журнале, чтобы можно было вернуть
    if (rows?.length) changes.photos_before = [rows.map(({ image_url, Construction, planfoto }) => ({ image_url, Construction, planfoto })), null];
    changes.photos = [rows?.[0]?.image_url?.length || 0, approval.photos.length];
  }

  const { error } = await supabase.from('properties').update({ ...data, updated_at: now }).eq('id', project.id);
  if (error) return { error: error.message };

  await supabase.from('project_approvals').update({ status: 'published', self_published: false, reviewed_at: now, pending_whatsapp: pendingWhatsapp, hold_reason: null }).eq('id', approval.id);
  await supabase.from('project_changes').insert({ property_id: project.id, developer_id: developer?.id || null, changes });
  // «О фирме» со страницы /onay ждёт отдельной проверки в разделе «Застройщики»
  if (developer && approval.firm_profile) await saveSubmittedProfile(supabase, developer.id, approval.firm_profile);
  else if (developer) await startTop(supabase, developer.id, project.id); // профиль уже проверен — проект встаёт наверх
  return { ok: true, profileFor: developer && approval.firm_profile ? developer.id : null };
}
