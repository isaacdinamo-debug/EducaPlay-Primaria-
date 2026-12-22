/* Educaplay Primaria · service worker (Fase C, auditoría del módulo 1).
   Para que el módulo 1 se pueda volver a abrir y jugar sin internet después de la primera visita
   (por ejemplo, si se corta el wifi de la escuela). Sólo funciona servido por http(s): abriendo
   index.html con doble clic (file://) no se registra y todo sigue como siempre.
   - Páginas (HTML): primero la red; si no hay, lo guardado.
   - Lo demás (imágenes, voces, estilos, scripts, fuentes): lo guardado al instante y, por detrás,
     se actualiza desde la red para la próxima vez.
   - Cuando la actividad 1 ya se puede jugar, el juego pide «precargar»: se baja en segundo plano el
     resto del módulo (lista en modulos/recursos-<módulo>/precarga.json, ver herramientas/generar_precarga.py).
     9/12: una lista por módulo abierto (1G-M01, 1G-M02, 2G-M01 y 2G-M02); 14/12: también 1G-M03 y 2G-M03.
   E-07 (auditoría 12/2026): dos cachés. «núcleo»: lo de la precarga, las páginas, los estilos, los scripts y las
   fuentes (sin tope). «extra»: lo demás (otras imágenes y voces), con tope de 40 entradas: al pasarse se borra
   la más vieja. Los videos (webm/mp4) que no están en la precarga no se guardan. Un pedido por partes (Range)
   de algo guardado se responde 206 con ese pedazo. */
const VERSION = 'educaplay-pub-fad35dc54288';
const NUCLEO = VERSION + '-nucleo', EXTRA = VERSION + '-extra', TOPE_EXTRA = 40;
const LISTO = '/__educaplay/precarga-modulo-lista';
const LISTA = 'modulos/recursos-1g-m01/precarga.json';
const LISTAS = ['modulos/recursos-1g-m01/precarga.json', 'modulos/recursos-1g-m02/precarga.json', 'modulos/recursos-1g-m03/precarga.json', 'modulos/recursos-2g-m01/precarga.json', 'modulos/recursos-2g-m02/precarga.json', 'modulos/recursos-2g-m03/precarga.json'];
const base = () => new URL('./', self.registration.scope);

// C-02 (9/12/2026): el motor común de los juegos se guarda al instalar, así un juego abierto sin red siempre lo encuentra
// (los que no se publican faltan en lo publicado: se ignoran)
const MOTOR = ['js/voz-comun.js', 'js/motor-juego.js', 'js/motor-juego-vertical.js', 'js/motor-juego-2g.js'];
self.addEventListener('install', e => { self.skipWaiting();
  e.waitUntil(caches.open(NUCLEO).then(c => Promise.all(MOTOR.map(m => fetch(new URL(m, base()), { cache: 'no-store' }).then(r => r.ok ? c.put(new URL(m, base()).href, r) : null).catch(() => null))))
    .then(conservar).catch(() => {})); });

/* 14/12/2026 (peso): cada publicación cambia VERSION y al activarse se borran las cachés viejas. Antes de eso, lo que ya
   estaba guardado para un módulo y no cambió (misma firma en su precarga.json vieja y en la nueva) pasa a la caché nueva:
   así un chico no vuelve a bajar el módulo entero (≈ 5 MB; hasta 50 MB por grado) en cada actualización del sitio. Lo que
   cambió, o lo que no tiene firma (listas viejas, version 1), se baja otra vez como siempre. Si algo falla, no se conserva nada. */
async function conservar() {
  const viejas = (await caches.keys()).filter(n => n.endsWith('-nucleo') && n !== NUCLEO);
  if (!viejas.length) return;
  const nueva = await caches.open(NUCLEO);
  for (const nombre of viejas) {
    const vieja = await caches.open(nombre);
    for (const l of LISTAS) {
      const href = new URL(l, base()).href;
      const antes = await vieja.match(href, { ignoreSearch: true });
      if (!antes) continue;   // ese módulo no se había guardado
      let firmasViejas, r, nuevaLista;
      try { firmasViejas = (await antes.json()).firmas; } catch (e) { continue; }
      if (!firmasViejas) continue;
      try { r = await fetch(new URL(l, base()), { cache: 'no-store' }); if (!r.ok) continue; nuevaLista = await r.clone().json(); } catch (e) { continue; }
      if (!nuevaLista.firmas) continue;
      await nueva.put(href, r);
      for (const x of nuevaLista.rutas) {
        if (!nuevaLista.firmas[x] || nuevaLista.firmas[x] !== firmasViejas[x]) continue;
        const u = new URL(x, base()).href;
        if (await nueva.match(u)) continue;
        const guardado = await vieja.match(u);
        if (guardado) await nueva.put(u, guardado);
      }
    }
  }
}
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n !== NUCLEO && n !== EXTRA).map(n => caches.delete(n)))).then(() => self.clients.claim())
));

const esPagina = req => req.mode === 'navigate' || req.destination === 'document' || req.destination === 'iframe' || /\.html(\?|$)/.test(new URL(req.url).pathname + '');
// las voces y los videos se piden «por partes» (Range): se guardan enteros y, si el pedido trae Range, se sirve el pedazo
const sinRango = req => req.headers.has('range') ? new Request(req.url, { credentials: 'same-origin' }) : req;

// lo que va al núcleo: la lista de la precarga (se lee una vez) y los tipos que hacen funcionar el sitio
let nucleo = null;
function listaNucleo() {
  if (!nucleo) nucleo = (async () => {
    const todas = new Set();
    for (const l of LISTAS) {
      try { const r = (await caches.match(new URL(l, base()).href, { ignoreSearch: true })) || await fetch(new URL(l, base()), { cache: 'no-store' });
        const { rutas } = await r.clone().json(); rutas.forEach(x => todas.add(new URL(x, base()).href.split('?')[0])); }
      catch (e) { if (l === LISTA) { nucleo = null; return new Set(); } }
    }
    return todas;
  })();
  return nucleo;
}
async function destino(req) {
  const u = new URL(req.url), sinQ = u.href.split('?')[0];
  if (esPagina(req) || /\.(css|js|woff2|json)$/.test(u.pathname)) return NUCLEO;
  if ((await listaNucleo()).has(sinQ)) return NUCLEO;
  if (/\.(webm|mp4)$/.test(u.pathname)) return null;   // videos fuera de la precarga: no se guardan
  return EXTRA;
}
async function recortarExtra(c) {
  const k = await c.keys();
  for (let i = 0; i < k.length - TOPE_EXTRA; i++) await c.delete(k[i]);   // las más viejas primero
}
async function guardar(req, res) {
  if (res && res.ok && res.status === 200 && res.type === 'basic') {
    const d = await destino(req); if (!d) return res;
    const c = await caches.open(d); await c.put(req, res.clone());
    if (d === EXTRA) await recortarExtra(c);
  }
  return res;
}
const buscar = (req, o) => caches.match(req, o);   // busca en el núcleo y en extra
async function conRango(req, res) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m || !res) return res;
  const b = await res.blob(), total = b.size;
  const i = m[1] ? +m[1] : Math.max(0, total - +m[2]), j = m[1] && m[2] ? Math.min(+m[2], total - 1) : total - 1;
  return new Response(b.slice(i, j + 1), { status: 206, statusText: 'Partial Content',
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Content-Range': `bytes ${i}-${j}/${total}`, 'Content-Length': String(j - i + 1), 'Accept-Ranges': 'bytes' } });
}
async function pagina(req) {
  try {
    const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(req, { signal: ctrl.signal }); clearTimeout(t);
    return guardar(req, res);
  } catch (e) {
    return (await buscar(req)) || (await buscar(req, { ignoreSearch: true })) || (await buscar('index.html', { ignoreSearch: true })) || Response.error();
  }
}
async function recurso(event, req) {
  const pedido = sinRango(req), rango = req.headers.has('range');
  const guardado = await buscar(pedido);
  const red = fetch(pedido).then(res => guardar(pedido, res)).catch(() => null);
  if (guardado) { event.waitUntil(red); return rango ? conRango(req, guardado) : guardado; }
  if (rango) {   // no está guardado: el pedido por partes va directo a la red (y se guarda entero por detrás)
    event.waitUntil(red); return fetch(req).catch(async () => conRango(req, await buscar(pedido, { ignoreSearch: true })) || Response.error());
  }
  const res = await red;
  if (res) return res;
  return (await buscar(pedido, { ignoreSearch: true })) || Response.error();
}
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/__educaplay/')) return;
  e.respondWith(esPagina(req) ? pagina(req) : recurso(e, req));
});

/* precarga del módulo 1, de a 3 archivos por vez, sin volver a bajar lo que ya está.
   14/12/2026: lo que falta se pide revalidando (cache: 'no-cache', 304 si no cambió), así nunca se guarda una copia vieja
   que el navegador tenía en su caché HTTP (Pages manda max-age=600).
   R-03: avisa el avance a las pantallas abiertas ({educaplay:'precarga', hechos, total}) y al final {lista}. */
async function precargar(lista) {
  const c = await caches.open(NUCLEO);
  const res = await fetch(new URL(lista, base()), { cache: 'no-store' }); const { rutas, huella } = await res.clone().json();
  await c.put(new URL(lista, base()).href, res);
  const marca = LISTO + '-' + huella;   // si cambian los archivos del módulo, cambia la huella y se vuelve a precargar
  const avisar = async m => (await self.clients.matchAll({ includeUncontrolled: true })).forEach(cl => cl.postMessage(Object.assign({ educaplay: 'precarga' }, m)));
  if (await c.match(marca)) { await avisar({ hechos: rutas.length, total: rutas.length, lista: true }); return; }
  const cola = rutas.map(r => new URL(r, base()).href); let hechos = 0, ultimo = 0;
  const uno = async () => { while (cola.length) { const u = cola.shift();
    try { if (!(await c.match(u))) { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok && r.status === 200) await c.put(u, r); } } catch (e) { /* sin red: queda para la próxima */ }
    hechos++; if (Date.now() - ultimo > 250) { ultimo = Date.now(); avisar({ hechos, total: rutas.length }); } } };
  await Promise.all([uno(), uno(), uno()]);
  const todos = await Promise.all(rutas.map(r => c.match(new URL(r, base()).href)));
  if (todos.every(Boolean)) await c.put(marca, new Response(String(Date.now())));
  await avisar({ hechos: todos.filter(Boolean).length, total: rutas.length, lista: todos.every(Boolean) });
}
const pedidos = new Map(); let cola = Promise.resolve();
self.addEventListener('message', e => {
  if (e.data && e.data.tipo === 'precargar') {
    // 14/12/2026: una cola, un módulo por vez; un pedido de otro módulo mientras corre uno ya no se pierde
    const l = e.data.lista || LISTA;
    if (!pedidos.has(l)) { const p = cola.then(() => precargar(l)).catch(() => {}).finally(() => pedidos.delete(l)); cola = p; pedidos.set(l, p); }
    e.waitUntil(pedidos.get(l));
  }
});
