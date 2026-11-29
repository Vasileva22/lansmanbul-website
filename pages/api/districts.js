// Районы, где есть опубликованные проекты, с количеством — для ссылок в подвале
import { getSupabaseAdmin } from '../../lib/supabaseAdmin';

const PUBLIC_OR = 'created_via.is.null,listing_status.eq.confirmed';

export default async function handler(req, res) {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from('properties')
      .select('district')
      .neq('listing_status', 'archived')
      .or(PUBLIC_OR)
      .eq('city', 'Ankara');
    if (error) throw error;
    const counts = {};
    for (const r of data || []) {
      const d = String(r.district || '').trim();
      if (d) counts[d] = (counts[d] || 0) + 1;
    }
    const districts = Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr'))
      .slice(0, 6);
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
    return res.status(200).json({ districts });
  } catch {
    return res.status(200).json({ districts: [] });
  }
}
