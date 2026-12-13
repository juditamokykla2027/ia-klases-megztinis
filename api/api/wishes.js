import { list } from '@vercel/blob';
let cache = { t: 0, data: null };
export default async function handler(req, res) {
  const now = Date.now();
  try {
    if (!cache.data || now - cache.t > 2500) {
      const out = []; let cursor;
      do {
        const r = await list({ prefix: 'w/', cursor, limit: 1000 });
        for (const bl of r.blobs) {
          const m = bl.pathname.match(/^w\/([a-z0-9-]+)\.([A-Za-z0-9_-]+)\.txt$/);
          if (!m) continue;
          try {
            const d = JSON.parse(Buffer.from(m[2], 'base64url').toString('utf8'));
            out.push({ id: m[1], t: parseInt(m[1].split('-')[0], 36), w: String(d.w || '').slice(0, 120), n: String(d.n || '').slice(0, 30), c: Math.max(0, Math.min(5, +d.c || 0)) });
          } catch {}
        }
        cursor = r.hasMore ? r.cursor : undefined;
      } while (cursor);
      out.sort((a, b) => a.t - b.t);
      cache = { t: now, data: out };
    }
    res.status(200).json({ wishes: cache.data });
  } catch (e) {
    res.status(500).json({ error: 'store' });
  }
}
