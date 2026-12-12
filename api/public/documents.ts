import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, isSupabaseConfigured } from '../_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isSupabaseConfigured()) {
    return res.status(200).json({ documents: [], source: 'static-fallback' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('portfolio_documents')
      .select(
        'id, slug, title, description, category, portfolio_target, blob_url, file_name, mime_type, file_size, allow_download, version_number, updated_at'
      )
      .eq('is_published', true)
      .eq('is_public', true)
      .order('updated_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to load published documents.' });
    }

    res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=30');
    return res.status(200).json({
      documents: data ?? [],
      source: 'database',
    });
  } catch {
    return res.status(500).json({ error: 'Unable to fetch public documents.' });
  }
}
