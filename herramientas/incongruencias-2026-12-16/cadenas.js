// Saca las cadenas de texto de un .js o de los <script> de un .html (con acorn, sin confundir comentarios ni plantillas).
//   node cadenas.js archivo  → JSON con las cadenas (las plantillas `…${x}…` quedan con «…» en lugar de lo calculado)
const fs = require('fs'), acorn = require('acorn');
const f = process.argv[2]; let src = fs.readFileSync(f, 'utf8').replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '');
const bloques = f.endsWith('.html') ? [...src.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]) : [src];
const out = [];
for (const b of bloques) {
  try {
    let plantilla = null;
    for (const t of acorn.tokenizer(b, { ecmaVersion: 'latest', allowHashBang: true, allowReturnOutsideFunction: true })) {
      if (t.type.label === 'string') out.push(t.value);
      else if (t.type.label === '`') { if (plantilla === null) plantilla = ''; else { out.push(plantilla); plantilla = null; } }
      else if (t.type.label === 'template' && plantilla !== null) plantilla += t.value;
      else if (t.type.label === '${' && plantilla !== null) plantilla += '…';
    }
  } catch (e) { process.stderr.write(f + ': ' + e.message + '\n'); }
}
process.stdout.write(JSON.stringify(out));
