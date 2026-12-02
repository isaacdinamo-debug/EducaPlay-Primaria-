"""Coteja las 50 actividades MDDI con las implementaciones infantiles.

Uso: python3 herramientas/auditar_actividades_mddi.py [carpeta_con_mddi_md]
Genera MDDI_AUDITORIA_ACTIVIDADES.md dentro del prototipo.
"""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Downloads'
FILES = sorted(SOURCE.glob('mddi-*.md'))
_stamp = re.search(r'(\d{4})-(\d{2})-(\d{2})', str(SOURCE))
EXPORTED = f'{_stamp.group(3)}/{_stamp.group(2)}/{_stamp.group(1)}' if _stamp else 'la fecha de la última descarga'


def compact(value):
    return re.sub(r'\s+', ' ', value or '').strip().replace('|', '\\|')


def block(body, heading):
    match = re.search(rf'^### {re.escape(heading)}\n(.*?)(?=^### |^## |\Z)', body, re.M | re.S)
    return match.group(1).strip() if match else ''


def field(body, name):
    match = re.search(rf'^- {re.escape(name)}:\s*(.*?)(?=^- [A-ZÁÉÍÓÚ]|^### |^## |\Z)', body, re.M | re.S)
    return compact(match.group(1)) if match else ''


def screen_names(body):
    names = []
    for match in re.finditer(r'^- \*\*(P\d+-\d+)\*\*\s*\((.*?)\):', block(body, 'Pantallas'), re.M):
        names.append(f'{match.group(1)} {compact(match.group(2))}')
    return names


def feedback(body):
    source = block(body, 'Estados y feedback')
    entries = []
    for line in source.splitlines():
        if line.startswith('- **'):
            entries.append(compact(line).removeprefix('- '))
    return entries


if len(FILES) != 10:
    raise SystemExit(f'Se esperaban 10 documentos mddi-*.md en {SOURCE}; hay {len(FILES)}')

modules = []
for file in FILES:
    text = file.read_text(encoding='utf-8')
    title = re.search(r'^\*\*(\d)º grado · Módulo (\d+) — (.+?)\*\*', text, re.M)
    if not title:
        raise SystemExit(f'Cabecera no reconocida: {file}')
    grade, number, name = title.groups()
    activities = []
    for found in re.finditer(r'^## 4\.(\d) Actividad \d+ —\s*(.+?)\n(.*?)(?=^## 4\.|^## 5\.|\Z)', text, re.M | re.S):
        index, activity_name, body = found.groups()
        screens = screen_names(body)
        activities.append({
            'index': int(index), 'name': compact(activity_name).strip('"“” .'),
            'objective': field(body, 'Objetivo'),
            'instruction': field(body, 'Consigna (pantalla)'),
            'answer': compact(block(body, 'Datos y respuestas')),
            'screens': screens,
            'feedback': feedback(body),
            'navigation': field(body, 'Relación anterior / siguiente'),
            'source_line': text[:found.start()].count('\n') + 1,
        })
    if len(activities) != 5:
        raise SystemExit(f'{file}: se esperaban cinco actividades, hay {len(activities)}')
    modules.append({'file': file, 'grade': int(grade), 'number': int(number), 'name': compact(name), 'activities': activities})

modules.sort(key=lambda m: (m['grade'], m['number']))
total_screens = sum(len(a['screens']) for m in modules for a in m['activities'])
out = [
    '# Auditoría de las 50 actividades infantiles de MDDI',
    '',
    f'Fuente: diez documentos completos `mddi-*.md` exportados de MDDI el {EXPORTED}. Este registro extrae literalmente la estructura didáctica para cotejarla con el prototipo; los documentos originales siguen siendo la fuente de verdad.',
    '',
    f'**Alcance:** {len(modules)} módulos, 50 actividades y {total_screens} pantallas identificadas. Estado del prototipo: los tres primeros módulos de 1.º tienen quince actividades en versión piloto; las otras 35 todavía no tienen interacción infantil implementada. Los pilotos tampoco reproducen todos los audios, activos, animaciones ni casos límite especificados.',
    '',
    '## Criterio de aceptación por actividad',
    '',
    'Una actividad sólo se considera fiel cuando conserva la secuencia de pantallas, la acción real del niño, las respuestas admitidas, la ayuda, la devolución sin penalización, el cierre y el progreso al reingresar. Una pantalla que sólo muestra la consigna no cuenta como actividad realizada.',
    '',
    '## Matriz de cobertura',
    '',
    '| Grado · módulo | Actividad | Pantallas | Interacción infantil | Estado |',
    '| --- | --- | ---: | --- | --- |',
]
for m in modules:
    for a in m['activities']:
        answer = a['answer']
        kind = re.search(r'Tipo:\s*(.*?)(?:\\?\||Esperada:|$)', answer)
        mode = compact(kind.group(1)) if kind else 'Consultar documento'
        mode = mode[:95] + ('…' if len(mode) > 95 else '')
        status = 'Piloto parcial' if m['grade'] == 1 and m['number'] in (1, 2, 3) else 'Pendiente de juego'
        out.append(f"| {m['grade']}.º · M{m['number']:02d} | A{a['index']}: {a['name']} | {len(a['screens'])} | {mode} | {status} |")

out.extend([
    '', '## Cambios de la exportación del 24/11/2026', '',
    '- **1.º M01:** la consigna de pantalla de la actividad 1 queda sólo como «Reuní los frutos necesarios para que cada pichón reciba uno, sin que sobre ni falte ninguno.» (sale el rótulo «Juntando frutos»); P1-03 suma el globo de pensamiento con los pichones; las interacciones pasan al formato «Tocar: … (en P1-0X)» y los estados se renombran a respuesta correcta, parcialmente correcta, incorrecta y sin respuesta. En la actividad 2, P2-03 pasa a llamarse «Contemos de nuevo» y se quitan comillas de las devoluciones. Los dos pilotos de 1G-M01 ya usaban esos textos.',
    '- **1.º M05:** las orientaciones didácticas (inicio, desarrollo, desconectada, cierre, cuaderno, materiales y referencias) pasan de títulos vacíos a campos completos. Las actividades infantiles no cambian.',
    '- **2.º M03:** se corrige el objetivo duplicado de la actividad 3, cambia la idea de Estar cerca y se reescriben las orientaciones de inicio, desarrollo, desconectada, cierre, cuaderno y materiales.',
    '- **2.º M05:** cambia el contenido (recorte en un solo párrafo), la relación curricular de la fundamentación y las orientaciones de inicio (relación con el módulo, mediación, Estar Cerca retomada) y de organización del grupo.',
    '', '## Hallazgos que requieren revisión didáctica', '',
    '- **1.º M02, actividad 5:** «Datos y respuestas» señala a Yvyty como elección esperada, mientras las pantallas P5-03a, P5-03b y P5-03c y la matriz niño/sistema desarrollan desenlaces de Yrupé, Yvyty y Ñasaindy. El piloto permite las tres rutas para conservar los desenlaces documentados; hay que definir si las tres son válidas o si alguna debe activar una devolución distinta.',
    '- **1.º M02, actividad 4:** el bloque «Pantallas» enumera cuatro pantallas P4-01 a P4-04, pero el texto de accesibilidad describe nueve pasos y la secuencia de aparición de seis tarjetas. Hace falta fijar la granularidad de pantalla antes de producir animación y audio final.',
    '- **1.º M01, actividad 1:** el bloque «Datos y respuestas» habla de elegir alimentos adecuados; las pantallas P1-01 a P1-03 y el cierre se centran en reunir exactamente siete frutos para siete pichones. El piloto sigue las pantallas y el cierre explícito.',
    '- **1.º M03, actividad 4:** el documento describe tres escenas, cinco tarjetas y cuatro asociaciones válidas: las dos expresiones de los patitos (4 + 7 = 11 y 7 + 4 = 11) deben vincularse a la misma escena. El piloto conserva esta doble vinculación y deja 5 + 5 = 10 sin usar.',
    '- **1.º M04, actividad 1:** P1-01 exige narrar el cuento «A mover el nido» durante seis a siete minutos (AUD-1-02), con escenas y subtítulos sincronizados. El documento remite a ese audio, pero no incluye el cuento íntegro y marca las ilustraciones GRA-02 como pendientes. No se puede validar ni producir una versión fiel de esa pantalla sólo con el documento exportado.',
    '- **1.º M05, actividades 2 y 5:** se define cuál camino es más corto (2) y qué pieza encaja en cada hueco (1–C, 2–A, 3–B), pero no se proporcionan longitudes reproducibles para dibujar los caminos, huecos y piezas a escala bajo las tres unidades. La interacción de medición requiere esos recursos o medidas para que la respuesta se deduzca de lo que ve el niño.',
    '- **Estado de producción:** en el panel MDDI revisado el 17/11/2026 había cero módulos «Ready for Dev». Los documentos se toman como autoridad de contenido, y los pilotos se mantienen señalados como parciales hasta que se resuelvan estas diferencias y se aprueben sus activos.',
    '', '## Recursos marcados como pendientes en los documentos', '',
    'Conteo de referencias con `Estado: Pendiente` en cada exportación. Estas referencias necesitan revisión de disponibilidad antes de validar las pantallas finales.', '',
    '| Módulo | Referencias pendientes |', '| --- | ---: |',
])
for m in modules:
    source = m['file'].read_text(encoding='utf-8')
    pending = len(re.findall(r'Estado:\s*Pendiente', source, re.I))
    out.append(f"| {m['grade']}.º · M{m['number']:02d} | {pending} |")
out.extend(['', '## Fichas de cotejo por actividad', ''])
for m in modules:
    out.extend([f"### {m['grade']}.º · M{m['number']:02d} — {m['name']}", ''])
    for a in m['activities']:
        out.extend([
            f"#### Actividad {a['index']} — {a['name']}",
            '',
            f"- **Objetivo:** {a['objective'] or 'No extraído; revisar documento.'}",
            f"- **Consigna de pantalla:** {a['instruction'] or 'No extraída; revisar documento.'}",
            f"- **Pantallas ({len(a['screens'])}):** {'; '.join(a['screens']) or 'Nombres no extraídos; revisar documento.'}",
            f"- **Datos y respuestas admitidas:** {a['answer'] or 'No extraídos; revisar documento.'}",
            f"- **Feedback:** {' '.join(a['feedback']) or 'No extraído; revisar documento.'}",
            f"- **Estado:** {'Piloto interactivo parcial: falta cotejo fino de activos, audio, navegación y casos límite.' if m['grade']==1 and m['number'] in (1,2,3) else 'Sin juego infantil; la ficha está disponible para docentes.'}",
            f"- **Fuente:** `{m['file'].name}:{a['source_line']}`.",
            '',
        ])

output = ROOT / 'MDDI_AUDITORIA_ACTIVIDADES.md'
output.write_text('\n'.join(out), encoding='utf-8')
print(f'{output.name}: 50 actividades, {total_screens} pantallas, {output.stat().st_size} bytes')
