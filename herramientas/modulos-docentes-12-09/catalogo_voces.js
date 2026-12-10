// Voces que faltan en los juegos de los docentes (9/12): abre el juego, le pide su guion de locución
// (guionCompleto(): todas las frases, partidas como las dice el juego) y anota en el catálogo del módulo
// (modulos/recursos-<mod>/voces/catalogo.json) cada frase que todavía no tiene grabación, con la voz fija
// que le corresponde. Después se generan con herramientas/generar_voces.py (ver LEEME.md de esta carpeta).
//   python3 -m http.server 8791   (desde la raíz del sitio)
//   NODE_PATH=node_modules node herramientas/modulos-docentes-12-09/catalogo_voces.js 2g-m01 2g-m02
const puppeteer = require('puppeteer-core');
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const JUEGOS = { '1g-m02': '1G-M02-una-pista-una-aventura', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas' };
// narrador, Kapi y Tatarendy: las voces fijas del juego (clones); los demás, voces del elenco Higgsfield del sitio
const VOZ = { narrador: 'narrador-juego', kapi: 'kapi-juego', guacamayo: 'guacamayo-juego' };

(async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] });
  for (const k of process.argv.slice(2)) {
    const p = await browser.newPage();
    await p.goto(BASE + `modulos/${JUEGOS[k]}.html?prueba`, { waitUntil: 'networkidle2' });
    const lista = await p.evaluate(() => guionCompleto().filter(x => !x.grabada));
    const dir = path.join(RAIZ, 'modulos', 'recursos-' + k, 'voces'); fs.mkdirSync(dir, { recursive: true });
    const archivo = path.join(dir, 'catalogo.json');
    const cat = fs.existsSync(archivo) ? JSON.parse(fs.readFileSync(archivo, 'utf8')) : [];
    const ya = new Set(cat.map(x => x.personaje + '|' + x.texto));
    let nuevos = 0;
    for (const x of lista) {
      const clave = x.clave + '|' + x.texto;
      if (ya.has(clave)) continue; ya.add(clave);
      const item = { id: crypto.createHash('sha256').update(clave).digest('hex').slice(0, 16), personaje: x.clave, texto: x.texto, actividad: x.actividad,
        voz: VOZ[x.clave] || x.clave, origen: 'guionCompleto() de ' + JUEGOS[k] };
      if (x.locucion && x.locucion !== x.texto) item.texto_locucion = x.locucion;
      cat.push(item); nuevos++;
    }
    fs.writeFileSync(archivo, JSON.stringify(cat, null, 2) + '\n');
    console.log(`${k}: ${lista.length} frases sin grabación, ${nuevos} nuevas en ${path.relative(RAIZ, archivo)}`);
    await p.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
