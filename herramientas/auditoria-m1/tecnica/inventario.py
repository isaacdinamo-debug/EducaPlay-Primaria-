"""Inventario reproducible del módulo. python3 herramientas/auditoria-m1/tecnica/inventario.py"""
from pathlib import Path
from collections import defaultdict
import base64, csv, hashlib, json, re, subprocess

root = Path(__file__).resolve().parents[3]
out = Path(__file__).resolve().parent
html = root / 'modulos/1G-M01-tesoros-en-el-ibera.html'
assets = root / 'modulos/recursos-1g-m01'
source = html.read_text()
catalog = (assets / 'voces/audios.js').read_text()
files = [html, *sorted(p for p in assets.rglob('*') if p.is_file())]
rows = []
for p in files:
    rel = p.relative_to(root).as_posix()
    ext = p.suffix.lower()
    row = {'archivo': rel, 'tipo': ext or 'html', 'bytes': p.stat().st_size,
           'sha256': hashlib.sha256(p.read_bytes()).hexdigest(),
           'referido_html': p.name in source, 'referido_catalogo': p.name in catalog}
    if ext in ('.webp', '.mp3'):
        pr = subprocess.run(['ffprobe', '-v', 'error', '-show_entries',
                             'stream=width,height,bit_rate,channels,sample_rate,duration:format=duration,bit_rate',
                             '-of', 'json', str(p)], capture_output=True, text=True)
        try:
            info = json.loads(pr.stdout)
            stream = (info.get('streams') or [{}])[0]
            row.update({k: stream.get(k, info.get('format', {}).get(k, ''))
                        for k in ('width', 'height', 'bit_rate', 'channels', 'sample_rate', 'duration')})
        except json.JSONDecodeError:
            pass
    rows.append(row)
with (out / 'inventario.csv').open('w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['archivo','tipo','bytes','width','height','bit_rate','channels','sample_rate','duration','referido_html','referido_catalogo','sha256'], extrasaction='ignore')
    w.writeheader();w.writerows(rows)
css = ''.join(re.findall(r'<style>(.*?)</style>', source, re.S))
js = ''.join(re.findall(r'<script>(.*?)</script>', source, re.S))
fonts = re.findall(r'data:font/woff2;base64,([^)]*)', source)
totals = defaultdict(lambda: {'cantidad': 0, 'bytes': 0})
for r in rows:
    totals[r['tipo']]['cantidad'] += 1
    totals[r['tipo']]['bytes'] += r['bytes']
dupes = defaultdict(list)
for r in rows: dupes[r['sha256']].append(r['archivo'])
summary = {'total_bytes': sum(r['bytes'] for r in rows), 'totales': totals,
           'inline_css_bytes': len(css.encode()), 'inline_js_bytes': len(js.encode()),
           'fuentes_embebidas_bytes': [len(base64.b64decode(s)) for s in fonts],
           'duplicados_identicos': [v for v in dupes.values() if len(v)>1],
           'webp_sin_referencia_literal_html': [r['archivo'] for r in rows if r['tipo']=='.webp' and not r['referido_html']],
           'mp3_sin_referencia_literal_en_html_o_catalogo': [r['archivo'] for r in rows if r['tipo']=='.mp3' and not (r['referido_html'] or r['referido_catalogo'])]}
(out / 'inventario-resumen.json').write_text(json.dumps(summary, indent=2, ensure_ascii=False))
print(json.dumps(summary, indent=2, ensure_ascii=False))
