/* Educaplay Primaria · service worker (Fase C, auditoría del módulo 1).
   Para que el módulo 1 se pueda volver a abrir y jugar sin internet después de la primera visita
   (por ejemplo, si se corta el wifi de la escuela). Sólo funciona servido por http(s): abriendo
   index.html con doble clic (file://) no se registra y todo sigue como siempre.
   - Páginas (HTML): primero la red; si no hay, lo guardado.
   - Lo demás (imágenes, voces, estilos, scripts, fuentes): lo guardado al instante y, por detrás,
     se actualiza desde la red para la próxima vez.
   - Cuando la actividad 1 ya se puede jugar, el juego pide «precargar»: se baja en segundo plano el
     resto del módulo (lista en modulos/recursos-1g-m01/precarga.json, ver herramientas/generar_precarga.py). */
const VERSION = 'educaplay-cambios-3-12-1';   // 3/12: tarjetas nuevas de P3-02 y sus voces (antes: cambios de los docentes del 2/12)
const CACHE = VERSION;
const LISTO = '/__educaplay/precarga-modulo-1-lista';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())
));

const esPagina = req => req.mode === 'navigate' || req.destination === 'document' || req.destination === 'iframe' || /\.html(\?|$)/.test(new URL(req.url).pathname + '');
// las voces y los videos se piden «por partes» (Range): se guardan enteros y se sirven enteros
const sinRango = req => req.headers.has('range') ? new Request(req.url, { credentials: 'same-origin' }) : req;

async function guardar(req, res) {
  if (res && res.ok && res.status === 200 && res.type === 'basic') { const c = await caches.open(CACHE); await c.put(req, res.clone()); }
  return res;
}
async function pagina(req) {
  try {
    const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(req, { signal: ctrl.signal }); clearTimeout(t);
    return guardar(req, res);
  } catch (e) {
    const c = await caches.open(CACHE);
    return (await c.match(req)) || (await c.match(req, { ignoreSearch: true })) || (await c.match('index.html', { ignoreSearch: true })) || Response.error();
  }
}
async function recurso(event, req) {
  const c = await caches.open(CACHE), pedido = sinRango(req);
  const guardado = await c.match(pedido);
  const red = fetch(pedido).then(res => guardar(pedido, res)).catch(() => null);
  if (guardado) { event.waitUntil(red); return guardado; }
  const res = await red;
  if (res) return res;
  return (await c.match(pedido, { ignoreSearch: true })) || Response.error();
}
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/__educaplay/')) return;
  e.respondWith(esPagina(req) ? pagina(req) : recurso(e, req));
});

/* precarga del módulo 1, de a 3 archivos por vez, sin volver a bajar lo que ya está */
let precargando = null;
async function precargar(lista) {
  const c = await caches.open(CACHE);
  const base = new URL('./', self.registration.scope);
  const res = await fetch(new URL(lista, base), { cache: 'no-store' }); const { rutas, huella } = await res.json();
  const marca = LISTO + '-' + huella;   // si cambian los archivos del módulo, cambia la huella y se vuelve a precargar
  if (await c.match(marca)) return;
  const cola = rutas.map(r => new URL(r, base).href);
  const uno = async () => { while (cola.length) { const u = cola.shift(); try { if (!(await c.match(u))) await guardar(new Request(u), await fetch(u)); } catch (e) { /* sin red: queda para la próxima */ } } };
  await Promise.all([uno(), uno(), uno()]);
  const todos = await Promise.all(rutas.map(r => c.match(new URL(r, base).href)));
  if (todos.every(Boolean)) await c.put(marca, new Response(String(Date.now())));
  (await self.clients.matchAll()).forEach(cl => cl.postMessage({ educaplay: 'precarga', lista: todos.every(Boolean) }));
}
self.addEventListener('message', e => {
  if (e.data && e.data.tipo === 'precargar' && !precargando) {
    precargando = precargar(e.data.lista || 'modulos/recursos-1g-m01/precarga.json').finally(() => { precargando = null; });
    e.waitUntil(precargando);
  }
});
