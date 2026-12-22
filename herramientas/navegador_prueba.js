// Navegador y servidor de las pruebas (22/12/2026, item 274).
// Por qué existe: las corridas que fallaban «a veces» con «Connection closed» o quedaban trabadas no fallaban por el juego.
//   - Al CERRAR LA TAPA de la notebook, macOS avisa que no hay pantalla y Chrome sin interfaz se cierra solo (unos 0,14 s
//     después). Si la prueba arranca con la tapa ya cerrada, no se cae, pero queda dormida minutos y vencen sus esperas.
//   - Otro proceso mató todos los navegadores de prueba (pkill -f puppeteer_dev_chrome_profile).
//   - Al cortar una prueba con kill, puppeteer cierra Chrome pero el guion seguía y anotaba fallas que no eran.
// Qué hace: detecta esas dos interrupciones (el navegador que se fue sin que la prueba lo cerrara, o la máquina dormida) y
// repite SOLO el tramo interrumpido, con un navegador nuevo, dejándolo escrito en la salida. Una falla sin interrupción
// nunca se repite; y si un tramo se interrumpe REPETIR veces más, cuenta como falla (un juego que tira el navegador abajo
// se cae siempre). También avisa si el PUERTO está ocupado: antes se probaba, sin saberlo, la copia de otro worker.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const path = require('path');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const REPETIR = 2, SIESTA = 15000, DESPIERTA = 60000;   // un hueco de 15 s entre latidos de 1 s es la máquina dormida, no carga
const dormir = ms => new Promise(r => setTimeout(r, ms));

// el latido: cuándo fue la última vez que la máquina durmió (Date.now sigue corriendo mientras duerme)
let ultimo = Date.now(), siestas = 0, finSiesta = 0;
const revisar = () => { const t = Date.now(); if (t - ultimo > SIESTA) { siestas++; finSiesta = t; console.log(`      (la máquina durmió ${Math.round((t - ultimo) / 1000)} s)`); } ultimo = t; };
setInterval(revisar, 1000).unref();

const cerrar = new Set();   // lo que abrió esta prueba: se cierra pase lo que pase
const cerrarTodo = () => { for (const p of cerrar) try { p.kill('SIGKILL'); } catch (e) { } cerrar.clear(); };
process.on('exit', cerrarTodo);
for (const [s, n] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]]) process.on(s, () => { console.log(`prueba cortada a mano (${s}): sin resultado`); process.exit(n); });

async function servidor(RAIZ, PUERTO) {
  const srv = spawn(process.execPath, [path.join(__dirname, 'auditoria-m1', 'fase-c', 'servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: ['ignore', 'pipe', 'ignore'] });
  cerrar.add(srv);
  const ok = await new Promise(r => { srv.stdout.once('data', () => r(true)); srv.once('exit', () => r(false)); setTimeout(() => r(false), 15000).unref(); });
  if (!ok) { console.log(`FALLA el servidor de prueba no arrancó: el puerto ${PUERTO} está ocupado (usar PUERTO=<libre>)`); process.exit(1); }
  return srv;
}

// navegador(opciones) → { tramo(nombre, fn), cerrar() }; fn recibe el navegador vivo. Varios tramos pueden ir a la vez.
let cafeina = false;
function navegador(opciones) {
  let act = null, cerrando = false;
  const abrir = () => {
    if (act && !act.ido) return act;
    const a = act = { ido: false };
    a.p = puppeteer.launch({ executablePath: CHROME, headless: 'new', handleSIGINT: false, handleSIGTERM: false, handleSIGHUP: false, ...opciones }).then(n => {
      const pr = n.process(); cerrar.add(pr); n.on('disconnected', () => { a.ido = true; cerrar.delete(pr); }); return n; });
    // que la máquina no se duerma sola en medio de una prueba (la tapa cerrada no se puede evitar desde acá)
    if (!cafeina && process.platform === 'darwin') { cafeina = true; spawn('/usr/bin/caffeinate', ['-i', '-w', String(process.pid)], { stdio: 'ignore' }).on('error', () => {}).unref(); }
    return a;
  };
  return {
    async tramo(nombre, fn) {
      for (let v = 0; ; v++) {
        const a = abrir(), nav = await a.p, s0 = siestas; let r, error = null;
        // si el navegador se va, lo que quedó esperando puede no contestar nunca: el tramo termina ahí
        let avisar; const seFue = new Promise((_, mal) => { avisar = () => setTimeout(() => mal(new Error('el navegador se cerró')), 500); nav.once('disconnected', avisar); });
        seFue.catch(() => {});
        try { r = await Promise.race([fn(nav), seFue]); } catch (e) { error = e; }
        nav.off('disconnected', avisar);
        await dormir(50); revisar();
        const motivo = a.ido || !nav.connected ? 'el navegador se cerró desde afuera (tapa cerrada u otro proceso)' : siestas > s0 ? 'la máquina se durmió' : '';
        if (!motivo) { if (error) throw error; return r; }
        if (!a.ido) { a.ido = true; try { nav.process().kill('SIGKILL'); } catch (e) { } }
        if (v >= REPETIR) throw new Error(`interrumpido ${v + 1} veces: ${motivo}`);
        console.log(`      (${nombre}: tramo interrumpido, ${motivo}; se repite entero)`);
        await dormir(10000);   // al cerrar la tapa, la máquina se duerme unos 5 s después de que se va el navegador
        while (siestas && Date.now() - finSiesta < DESPIERTA) await dormir(1000);   // dormida se despierta de a ratos de 45 s: se espera a que quede despierta
      }
    },
    async cerrar() { if (cerrando || !act || act.ido) return; cerrando = true; const n = await act.p; await Promise.race([n.close().catch(() => {}), dormir(10000)]); try { n.process()?.kill('SIGKILL'); } catch (e) { } }
  };
}
module.exports = { servidor, navegador };
