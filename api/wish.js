import { put } from '@vercel/blob';
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(405).json({ error: 'method' }); return; }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  const w = clean(b?.w, 120), n = clean(b?.n, 30);
  const c = Math.max(0, Math.min(5, parseInt(b?.c, 10) || 0));
  if (!w) { res.status(400).json({ error: 'empty' }); return; }
  const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  const enc = Buffer.from(JSON.stringify({ w, n, c }), 'utf8').toString('base64url');
  try {
    const path = `w/${id}.${enc}.txt`;
    try { await put(path, '1', { access: 'private', addRandomSuffix: false, contentType: 'text/plain' }); }
    catch { await put(path, '1', { access: 'public', addRandomSuffix: false, contentType: 'text/plain' }); }
    res.status(200).json({ ok: true, id });
  } catch (e) {
    res.status(500).json({ error: 'store' });
  }
}
