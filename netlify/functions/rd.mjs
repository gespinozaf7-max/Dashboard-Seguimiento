// Netlify Function (v2) · almacén de cortes para la Radiografía de ventas
// Ruta: /api/rd   ·   Almacenamiento: Netlify Blobs (incluido en todos los planes)
//
// Variables de entorno (Site configuration → Environment variables):
//   RD_KEY       clave para GUARDAR y ELIMINAR cortes (obligatoria; sin ella nadie puede escribir)
//   RD_VIEW_KEY  (opcional) clave para VER los datos; si no existe, cualquiera con la URL puede leerlos
//
// GET    /api/rd?index=1        → índice liviano de cortes (para el selector y la tendencia)
// GET    /api/rd?snap=2026-12-06 → un corte completo
// PUT    /api/rd?snap=2026-12-06 → guarda un corte  (body: {snap, sum})
// DELETE /api/rd?snap=2026-12-06 → elimina un corte

import { getStore } from '@netlify/blobs';

const ID = /^\d{4}-\d{2}-\d{2}$/;
const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'x-rd': '1', 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });

export async function handle(req, store, env) {
  const url = new URL(req.url), key = req.headers.get('x-key') || '';
  if (req.method === 'GET' && url.searchParams.get('ping')) {
    let blobs = 'ok'; try { await store.get('index'); } catch (e) { blobs = 'error: ' + (e && e.message || e); }
    return json({ ok: true, writeKey: !!env.RD_KEY, viewKey: !!env.RD_VIEW_KEY, blobs });
  }
  const write = req.method === 'PUT' || req.method === 'DELETE';
  if (write) {
    if (!env.RD_KEY) return json({ error: 'RD_KEY no está configurada en Netlify' }, 500);
    if (key !== env.RD_KEY) return json({ error: 'clave incorrecta' }, 401);
  } else if (env.RD_VIEW_KEY && key !== env.RD_VIEW_KEY && key !== env.RD_KEY) {
    return json({ error: 'clave requerida' }, 401);
  }
  const index = async () => (await store.get('index', { type: 'json' })) || { v: 2, ts: 0, snaps: [] };
  const id = url.searchParams.get('snap');

  if (req.method === 'GET') {
    if (url.searchParams.get('index')) { const ix = await index(); return json(ix); }
    if (id && ID.test(id)) { const s = await store.get('snap:' + id, { type: 'json' }); return s ? json(s) : json({ error: 'no existe' }, 404); }
    return json({ error: 'parámetros inválidos' }, 400);
  }
  if (req.method === 'PUT') {
    if (!id || !ID.test(id)) return json({ error: 'id inválido' }, 400);
    let b; try { b = await req.json(); } catch { return json({ error: 'JSON inválido' }, 400); }
    if (!b || !b.snap || !b.snap.D || !Array.isArray(b.snap.D.R) || !b.sum || b.snap.id !== id) return json({ error: 'corte inválido' }, 400);
    await store.setJSON('snap:' + id, b.snap);
    const ix = await index(); ix.snaps = ix.snaps.filter(s => s.id !== id); ix.snaps.push(b.sum);
    ix.snaps.sort((a, c) => (a.corte < c.corte ? -1 : 1)); ix.ts = Date.now();
    await store.setJSON('index', ix);
    return json({ ok: true, ts: ix.ts });
  }
  if (req.method === 'DELETE') {
    if (!id || !ID.test(id)) return json({ error: 'id inválido' }, 400);
    await store.delete('snap:' + id);
    const ix = await index(); ix.snaps = ix.snaps.filter(s => s.id !== id); ix.ts = Date.now();
    await store.setJSON('index', ix);
    return json({ ok: true });
  }
  return json({ error: 'método no permitido' }, 405);
}

export default async (req) => {
  try {
    return await handle(req, getStore({ name: 'radiografia', consistency: 'strong' }), process.env);
  } catch (e) {
    return json({ error: 'fallo interno', detail: String((e && e.message) || e) }, 500);
  }
};

export const config = { path: '/api/rd' };
