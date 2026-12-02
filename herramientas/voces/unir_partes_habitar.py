"""Une las partes de las escenas largas de Habitar (Martina, Valentina, Mateo) en un solo audio
por frase: arte/voces/<id>.mp3, el archivo que busca el sitio. Seed Audio 1.5 leía solo la cita
cuando iba todo junto, así que la narración y la cita se generan por separado
(herramientas/voces/partes-habitar/catalogo.json) y acá se pegan con una pausa corta.
Al pasar a locutor se graba la frase entera y se reemplaza arte/voces/<id>.mp3, como cualquier otra.
Uso: python3 herramientas/voces/unir_partes_habitar.py"""
import json, os, subprocess, datetime
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[2]
partes = json.load(open(RAIZ/'herramientas/voces/partes-habitar/catalogo.json'))
cat_p = RAIZ/'arte/voces/catalogo.json'; cat = json.load(open(cat_p))
PAUSA = 0.35
for item in cat:
    ps = [p for p in partes if p['frase'] == item['id']]
    if not ps: continue
    if not all(p.get('src') and (RAIZ/p['src']).exists() for p in ps):
        print('faltan partes de', item['id']); continue
    ins = []; filtro = ''
    for i, p in enumerate(ps):
        ins += ['-i', str(RAIZ/p['src'])]
    n = len(ps)
    silencio = f'anullsrc=r=44100:cl=mono,atrim=0:{PAUSA}'
    cadena = ''.join(f'[{i}:a]' + (f'[s{i}]' if i < n-1 else '') for i in range(n))
    filtro = ';'.join(f'{silencio}[s{i}]' for i in range(n-1)) + (';' if n > 1 else '') + f'{cadena}concat=n={2*n-1}:v=0:a=1[a]'
    destino = RAIZ/'arte/voces'/(item['id']+'.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', filtro, '-map', '[a]', '-ar', '24000', '-ac', '1', '-b:a', '48k', str(destino)], check=True)
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(destino)]))
    item.pop('error', None)
    item.update(src=f'arte/voces/{item["id"]}.mp3', duration=round(dur, 3), status='generated', generado_en=datetime.date.today().isoformat(),
                partes=[p['id'] for p in ps], qa='Unida de partes generadas por separado; pendiente de escucha editorial')
    print(item['id'], round(dur, 1), 's')
cat_p.write_text(json.dumps(cat, indent=2, ensure_ascii=False)+'\n')
m = {x['personaje']+'|'+x['texto']: x['src'] for x in cat if x.get('src') and (RAIZ/x['src']).exists()}
(RAIZ/'arte/voces/audios.js').write_text('const AUDIOS_VOZ = '+json.dumps(m, indent=2, ensure_ascii=False)+';\n')
