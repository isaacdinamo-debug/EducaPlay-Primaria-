"""Genera el catálogo local a partir de los documentos .md descargados de MDDI.

Uso: python3 herramientas/importar_mddi.py /ruta/a/las/descargas
No necesita conexión ni copia los documentos internos al sitio.
"""
import glob
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "Downloads"
FILES = sorted(glob.glob(str(SOURCE / "mddi-*.md")))


def section(text, start, end):
    match = re.search(rf"^## {start}.*?(?=^## {end}|\Z)", text, re.M | re.S)
    return match.group(0) if match else ""


def field(text, name):
    match = re.search(rf"^- {re.escape(name)}:\s*(.*?)(?=^- [A-ZÁÉÍÓÚ¿]|^### |^## |\Z)", text, re.M | re.S)
    return re.sub(r"\s+", " ", match.group(1)).replace("🔹", "• ").replace("👉", "→ ").replace("�", "").strip() if match else ""


# Orientaciones didácticas (sección 11): grupos y campos en el orden de MDDI.
# Los nombres de personajes siguen la devolución del Ministerio (18/11).
# Algunos documentos usan «- Campo: valor» y otros «### Campo» con el valor debajo.
GUIDANCE_GROUPS = [
    ("ficha", "Ficha técnica", ["Duración estimada", "Referencias curriculares"]),
    ("objetivos", "Objetivos de aprendizaje", ["Objetivo(s) de contenido"]),
    ("inicio", "Actividad inicial", ["Relación con el módulo", "Variante elegida", "Mediación docente que habilita",
        "Actividad de Estar Cerca retomada", "Presentación del desafío", "Preguntas disparadoras",
        "Consigna de la actividad de inicio", "Qué observar", "Puente hacia el desarrollo"]),
    ("desarrollo", "Actividad de desarrollo", ["Actividad del módulo propuesta", "Duración aproximada", "Organización del grupo",
        "Para relanzar el interés", "Para profundizar la reflexión", "Errores propios del contenido", "Bloqueos",
        "Desacuerdos entre compañeros", "Conflictos de convivencia", "Indicios de aprendizaje", "Señales para ajustar el ritmo"]),
    ("desconectada", "Actividad desconectada", ["Actividad desconectada — uso", "Tipo de actividad", "Consigna de trabajo",
        "Propuesta de actividad", "Qué hace y dice la maestra", "Qué observar"]),
    ("cierre", "Actividad de cierre", ["Actividad breve de cierre", "Una o dos preguntas concretas", "Aporte del docente",
        "Puesta en común entre subgrupos", "Forma de registrar o visibilizar lo aprendido"]),
    ("cuaderno", "Opciones para el cuaderno", ["Consigna de qué queda registrado", "Momento de la secuencia",
        "Formato de registro", "Mensaje para la familia"]),
    ("materiales", "Materiales y recursos", ["Recursos digitales", "Recursos analógicos", "Preparación previa"]),
    ("referencias", "Referencias bibliográficas", ["Referencia(s)", "Estado"]),
]
GUIDANCE_LABELS = sorted({label for _, _, labels in GUIDANCE_GROUPS for label in labels}, key=len, reverse=True)
# Tabla de normalización de nombres (devolución del Ministerio del 18/11/2026).
# Nombres oficiales: Arandu (el yaguareté), Yvoty (el ciervo de los pantanos),
# Jasy (la aguará guazú), Ñasaindy (la yabirú), Itá (el yacaré), Yrupe (la garza),
# Yvytu (la mona carayá), Yvy (la tortuga), Mbyja (la yarará) y Tatarendy (el guacamayo rojo).
# Se aplica, en este orden, a todo el texto importado (también en mayúsculas sostenidas).
# | Forma en MDDI                        | Forma oficial              |
# |--------------------------------------|----------------------------|
# | Tataendy                             | Tatarendy                  |
# | Yrupé, Irupé                         | Yrupe                      |
# | Yvyty                                | Yvytu                      |
# | Ivoty                                | Yvoty                      |
# | Arandú                               | Arandu                     |
# | el/la jabirú, jabirú                 | la yabirú, yabirú          |
# | el yabirú (tras el reemplazo)        | la yabirú                  |
# | el mono carayá                       | la mona carayá             |
# | la guacamaya (roja), la guacamayo    | el guacamayo rojo          |
# | una guacamaya                        | un guacamayo rojo          |
# | (guacamaya roja), (guacamayo)        | (guacamayo rojo)           |
# | Guacamaya roja                       | Guacamayo rojo             |
# | guacamaya                            | guacamayo                  |
NAMES = [
    (r"Tataendy", "Tatarendy"), (r"TATAENDY", "TATARENDY"),
    (r"Yrupé|Irupé|Irupe", "Yrupe"), (r"YRUPÉ|IRUPÉ", "YRUPE"),
    (r"Yvyty", "Yvytu"), (r"YVYTY", "YVYTU"),
    (r"Ivoty", "Yvoty"),
    (r"Arandú", "Arandu"), (r"ARANDÚ", "ARANDU"),
    (r"\b[Ee]l jabirú|\b[Ll]a jabirú", "la yabirú"), (r"\bjabirú", "yabirú"), (r"\bJabirú", "Yabirú"),
    (r"\b[Ee]l yabirú", "la yabirú"),
    (r"\bel mono carayá", "la mona carayá"),
    (r"\b[Ll]a guacamay[ao](?: roj[ao])?\b", "el guacamayo rojo"),
    (r"\b[Uu]na guacamaya(?: roja)?\b", "un guacamayo rojo"),
    (r"\(guacamaya roja\)|\(guacamayo\)", "(guacamayo rojo)"),
    (r"Guacamaya roja", "Guacamayo rojo"),
    (r"\bguacamaya\b", "guacamayo"),
]


def fix_names(text):
    for wrong, right in NAMES:
        text = re.sub(wrong, right, text)
    return text


# Correcciones puntuales de texto que vienen mal en MDDI (ver ERRORES_MDDI_PARA_DOCENTES.docx).
TEXT_FIXES = [
    ("palabras que suenan parecidas", "palabras que suenan parecido"),  # 2G-L03, título de A4 (M12)
    ("●", "•"),                                                          # 1G-M03, viñetas pegadas (G11)
    ("\nYrupe la garza:", "\n• Yrupe, la garza:"),                     # 1G-M02, consigna de A5 (G3)
    ("\nYvytu la mona:", "\n• Yvytu, la mona carayá:"),
    ("\nÑasaindy la yabirú:", "\n• Ñasaindy, la yabirú:"),
]


def fix_text(text):
    for wrong, right in TEXT_FIXES:
        text = text.replace(wrong, right)
    # Comillas que abren con un tipo y cierran con otro (G9) o que no cierran (E7).
    text = re.sub(r'"([^"“”\n]+)”', r"“\1”", text)
    text = re.sub(r'“([^"“”\n]+)"', r"“\1”", text)
    if text.count("“") > text.count("”"):
        text = text.rstrip(" .") + "”."
    return text


def sentence_case(line):
    """Las consignas en MAYÚSCULAS sostenidas pasan a mayúscula inicial."""
    letters = [c for c in line if c.isalpha()]
    if len(letters) > 12 and sum(c.isupper() for c in letters) / len(letters) > 0.8:
        low = line.lower()
        low = re.sub(r"(^|[.!?¡¿]\s*)([a-záéíóúñ])", lambda m: m.group(1) + m.group(2).upper(), low)
        for name in ("Kapi", "Tatarendy", "Yrupe", "Yvytu", "Ñasaindy", "Itá", "Arandu", "Yvoty", "Jasy", "Yvy", "Mbyja"):
            low = re.sub(rf"\b{name.lower()}\b", name, low)
        return low
    return line


def unquote(line):
    line = line.strip()
    line = re.sub(r"^\d+\.\s*", "", line)
    if re.match(r'^[«“"].*[»”"][.]?$', line):
        line = re.sub(r'[.]$', "", line)[1:-1].strip()
    line = line.strip()
    if line and line[-1].isalnum():
        line += "."
    return line


# La «Consigna (pantalla)» de MDDI a veces trae narración en lugar de la consigna (M11):
# se toma la consigna de la pantalla correspondiente y la narración pasa a «Textos de la actividad».
CONSIGNA_OVERRIDES = {
    ("1g-03", 3): "¿Cuántos patitos había en total antes de que se fueran los 7?",  # P3-02 de MDDI
}


def clean_instruction(text, title=""):
    """Separa el texto que ve el niño de las marcas de producción (G2, M10).
    Devuelve (consigna, extra): la consigna en líneas limpias y, aparte, los textos
    de audio, bandejas y tarjetas que MDDI cargó en el mismo campo, sin perderlos."""
    t = text.replace("→", "\n").replace("•", "\n")
    t = re.sub(r"\(?\bAUD[\s-]*\d+[\s-]*\d+\)?\s*", "", t)
    t = re.sub(r"\((?:pausa|Pausa)[^)]*\)", "", t)
    extra = []
    audios = re.split(r"Audio \d+ \(([^)]*)\):\s*", t)
    if len(audios) > 1:
        t = ""
        for label, body in zip(audios[1::2], audios[2::2]):
            if label.strip().lower() == "consigna":
                t += body
            else:
                extra.append(f"{label.strip().capitalize()}: {unquote(body)}")
    marker = re.search(r"(Textos pirograbados|Bandeja de|Fragmento del mensaje)", t)
    if marker:
        rest = t[marker.start():]
        t = t[:marker.start()]
        extra += [x.strip() for x in re.split(r"(?=Bandeja de|Fragmento del mensaje|\d\. Tatarendy)", rest) if x.strip()]
    cards = re.search(r"((?:\d+ \+ \d+ = \d+\s*){2,})$", t)
    if cards:
        extra.append("Tarjetas: " + " · ".join(re.findall(r"\d+ \+ \d+ = \d+", cards.group(1))) + ".")
        t = t[:cards.start()]
    if title:
        t = re.sub(r'^\s*[«“"]' + re.escape(title) + r'[»”"]\.?\s*', "", t)
    t = re.sub(r"Pantalla \d+ \(P\d-\d+\):\s*", "\n", t)
    t = re.sub(r"(?:Segunda consigna|Consigna \d|Consigna):\s*", "\n", t)
    t = re.sub(r"([»”])\.?\s+([«“])", r"\1\n\2", t)
    t = re.sub(r"([a-záéíóúñ])\.([A-ZÁÉÍÓÚÑ¿¡])", r"\1. \2", t)
    lines = [sentence_case(unquote(x)) for x in t.split("\n")]
    return fix_text("\n".join(x for x in lines if x)), "\n".join(extra)


def clean_axis(text):
    """«Eje curricular: 1. Comprensión…» → «Comprensión…» (G6, M18)."""
    text = re.sub(r"^(?:Eje curricular:\s*)+", "", text.strip())
    return re.sub(r"^\d+\.\s*", "", text)


def clean_code(code, grade, number):
    """«G1- M02-LENG.» → «1G-M02» (G8, M7). Los demás códigos quedan como en MDDI."""
    if re.match(r"^G\d\s*-", code):
        return f"{grade}G-M{int(number):02d}"
    return code


FAMILY_LABELS = ["Sección / Subsección", "Módulo relacionado", "Área y grado", "Docente/s", "A. Título", "Idea breve",
    "Tiempo aproximado", "B. ¿Qué del módulo retoma?", "¿Con qué de la vida cotidiana o la comunidad se conecta?",
    "¿Qué hace el niño o la niña?", "Verbo del Mapa de Verbos", "¿Cómo aparece esto después en la escuela?",
    "C. Consigna principal", "Con quién", "Materiales", "Pregunta 1", "Pregunta 2", "Pregunta 3", "Para quien acompaña",
    "Si quieren seguir", "Para llevar a la escuela", "Otras formas — Si hay poco tiempo", "Otras formas — Si no hay objetos", "Texto fijo"]


def family_fields(text):
    """Sección 12 completa. Las líneas «- …» que no son un campo (1G-M02, «Idea breve»)
    se conservan como lista dentro del campo anterior (E3, M13)."""
    found, current = {}, None
    labels = sorted(FAMILY_LABELS, key=len, reverse=True)
    for line in text.splitlines():
        m = re.match(r"^- (.+?):\s*(.*)$", line)
        label = next((l for l in labels if m and m.group(1).strip() == l), None)
        if label:
            current = label
            found[label] = [m.group(2).strip()]
        elif current and line.startswith("- "):
            found[current].append("• " + line[2:].strip())
        elif current and line.strip() and not line.startswith("#"):
            found[current][-1] += " " + line.strip()
    clean = lambda v: fix_text(re.sub(r"[ \t]+", " ", v).strip())
    return {k: "\n".join(clean(x) for x in v if x.strip()) for k, v in found.items()}


def clean_question(q):
    return re.sub(r'^[«“"]\s*|\s*[»”"]$', "", q.strip()).strip()


def tidy(value):
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in value.replace("�", "").splitlines()]
    lines = [re.sub(r"^-\s*", "• ", line) for line in lines if line]
    text = "\n".join(lines).replace("Texto pegado", "").strip()
    text = re.sub(r'"([^"“”\n]+)”', r"“\1”", text)  # comillas mezcladas (G9)
    return fix_names(re.sub(r'“([^"“”\n]+)"', r"“\1”", text))


def guidance(text):
    labels = "|".join(re.escape(label) for label in GUIDANCE_LABELS)
    start = re.compile(rf"^(?:- |### )({labels})(?::\s*|\s*$)(.*)$")
    found = []
    current = None
    for line in text.splitlines():
        match = start.match(line)
        if match:
            current = [match.group(1), [match.group(2)]]
            found.append(current)
        elif re.match(r"^### ", line):
            current = None
        elif current is not None:
            current[1].append(line)
    groups, cursor = [], 0
    for key, title, labels in GUIDANCE_GROUPS:
        fields = []
        # Los campos aparecen en orden; «Qué observar» se repite en inicio y desconectada.
        while cursor < len(found) and found[cursor][0] in labels and found[cursor][0] not in [f[0] for f in fields]:
            label, lines = found[cursor]
            value = tidy("\n".join(lines))
            fields.append([label, value])
            cursor += 1
        fields = [f for f in fields if f[1]]
        if fields:
            groups.append({"id": key, "title": title, "fields": fields})
    return groups


def verbs(text):
    """Mapa de Verbos (sección 13): tres aprendizajes por módulo."""
    items = []
    exp = field(text, "Actividad o experiencia")
    parts = re.split(r"^(?:- |### )Aprendizaje (\d) — Verbo:?[ \t]*(.*)$", text, flags=re.M)
    for i in range(1, len(parts), 3):
        head, body = parts[i + 1], parts[i + 2]
        verb = re.sub(r"\(.*?\)", "", head).strip().lower()
        items.append({
            "verb": verb,
            "proposal": "propuesta nueva" in head.lower(),
            "other": field(body, "Otro verbo que consideré").lower(),
            "does": fix_names(field(body, "¿Qué hace el niño o la niña?")),
            "understands": fix_names(field(body, "¿Qué puede empezar a comprender, construir o hacer?")),
            "curricular": fix_names(re.sub(r"\s*Texto pegado\s*$", "", field(body, "Referencia curricular"))),
            "experience": fix_names(exp),
        })
    return items


def block_field(text, name):
    """Campo de varios párrafos; conserva los saltos de línea."""
    match = re.search(rf"^- {re.escape(name)}:\s*(.*?)(?=^- [A-ZÁÉÍÓÚ¿]|^### |^## |\Z)", text, re.M | re.S)
    return tidy(match.group(1)) if match else ""


def clean_title(text):
    text = text.strip().strip('"“”').rstrip(". ").strip('"“”')
    if text.endswith("!") and "¡" not in text:  # «La gran misión de Tatarendy!» (G7)
        text = "¡" + text
    return fix_text(text)


modules = []
for filename in FILES:
    text = Path(filename).read_text(encoding="utf-8")
    title_line = re.search(r"^\*\*(\d)º grado · Módulo (\d+) — (.+?)\*\* — v([^\n]+)", text, re.M)
    if not title_line:
        raise ValueError(f"Cabecera MDDI no reconocida: {filename}")
    grade, number, title, version = title_line.groups()
    identity = section(text, r"1\.", r"2\.")
    foundation = section(text, r"2\.", r"3\.")
    architecture = section(text, r"3\.", r"4\.1")
    family = section(text, r"12\.", r"13\.")
    didactic = section(text, r"11\.", r"12\.")
    verb_map = section(text, r"13\.", r"14\.")
    area_match = re.search(r"^- Grado / Área: .*? / ([^\n]+)", identity, re.M)
    code_match = re.search(r"^- Código:\s*([^\n]+)", identity, re.M)
    moments = []
    for match in re.finditer(r"^(\d)\. \*\*(.+?)\*\*:\s*(.*?)(?=^\d\. \*\*|^## |\Z)", architecture, re.M | re.S):
        moments.append({"name": match.group(2).strip(), "description": re.sub(r"\s+", " ", match.group(3)).strip()})
    activities = []
    for match in re.finditer(r"^## 4\.(\d) Actividad \d+ —\s*(.+?)\n(.*?)(?=^## 4\.|^## 5\.|\Z)", text, re.M | re.S):
        act_title = clean_title(match.group(2))
        number_act = len(activities) + 1
        instruction, extra = clean_instruction(fix_names(field(match.group(3), "Consigna (pantalla)")), act_title)
        override = CONSIGNA_OVERRIDES.get((f"{grade}g-{int(number):02d}", number_act))
        if override:
            extra = "\n".join(x for x in ["Narración de inicio: " + instruction.replace("\n", " "), extra] if x)
            instruction = override
        activities.append({
            "title": act_title,
            "objective": field(match.group(3), "Objetivo"),
            "instruction": instruction,
            "instructionExtra": extra,
        })
    if len(moments) != 5 or len(activities) != 5:
        raise ValueError(f"Se esperaban cinco momentos y actividades: {filename} ({len(moments)}, {len(activities)})")
    modules.append({
        "id": f"{grade}g-{int(number):02d}",
        "code": clean_code(code_match.group(1).strip(), grade, number) if code_match else "",
        "grade": int(grade),
        "number": int(number),
        "title": clean_title(title),
        "version": version.strip(),
        "area": area_match.group(1).strip() if area_match else "",
        "axis": clean_axis(field(identity, "Eje curricular")),
        "content": field(identity, "Contenido"),
        "purpose": field(foundation, "Propósito"),
        "expected": field(foundation, "Aprendizaje esperado"),
        "curricular": block_field(foundation, "Relación curricular"),
        "moments": moments,
        "activities": activities,
        "family": (lambda F: {
            "title": clean_title(F.get("A. Título", "")),
            "idea": F.get("Idea breve", ""),
            "time": F.get("Tiempo aproximado", "").rstrip("."),
            "retoma": F.get("B. ¿Qué del módulo retoma?", ""),
            "cotidiana": F.get("¿Con qué de la vida cotidiana o la comunidad se conecta?", ""),
            "hace": F.get("¿Qué hace el niño o la niña?", ""),
            "verbo": F.get("Verbo del Mapa de Verbos", "").strip().lower(),
            "escuela": F.get("¿Cómo aparece esto después en la escuela?", ""),
            "instruction": F.get("C. Consigna principal", ""),
            "with": F.get("Con quién", ""),
            "materials": F.get("Materiales", ""),
            "questions": [clean_question(F.get(f"Pregunta {i}", "")) for i in (1, 2, 3)],
            "guidance": F.get("Para quien acompaña", ""),
            "seguir": F.get("Si quieren seguir", ""),
            "llevar": F.get("Para llevar a la escuela", ""),
            "pocoTiempo": F.get("Otras formas — Si hay poco tiempo", ""),
            "sinObjetos": F.get("Otras formas — Si no hay objetos", ""),
            "fixed": F.get("Texto fijo", ""),
        })(family_fields(family)),
        "didactic": guidance(didactic),
        "verbs": verbs(verb_map),
    })

if len(modules) != 10 or len({m["id"] for m in modules}) != 10:
    raise ValueError(f"Se esperaban diez módulos únicos; hay {len(modules)}")
modules.sort(key=lambda m: (m["grade"], m["number"]))


def fix_text_json(dump):
    """Aplica TEXT_FIXES a los valores ya serializados (sin tocar la estructura JSON)."""
    for wrong, right in TEXT_FIXES:
        dump = dump.replace(wrong, right)
    return dump
out = ROOT / "js" / "mddi.js"
# La fecha sale de la carpeta (mddi-AAAA-MM-DD) o, si no la tiene, de la fecha de los archivos.
stamp = re.search(r"(\d{4})-(\d{2})-(\d{2})", str(SOURCE))
if stamp:
    exported = f"{stamp.group(3)}/{stamp.group(2)}/{stamp.group(1)}"
else:
    from datetime import date
    exported = date.fromtimestamp(max(Path(f).stat().st_mtime for f in FILES)).strftime("%d/%m/%Y")
indice = [{k: m[k] for k in ("id", "code", "grade", "number", "title", "area", "axis", "content")}
          | {"family": {"title": m["family"]["title"], "time": m["family"]["time"]}} for m in modules]
out.write_text(f"/* Índice de módulos MDDI ({exported}); las fichas se cargan al entrar. */\nconst MDDI_MODULES = "
               + fix_text_json(fix_names(json.dumps(indice, ensure_ascii=False, separators=(",", ":")))) + ";\n", encoding="utf-8")
fichas = ROOT / "js" / "mddi-fichas"
fichas.mkdir(exist_ok=True)
for m in modules:
    codigo = "Object.assign(MDDI_MODULES.find(m => m.id === " + json.dumps(m["id"]) + "), "
    codigo += fix_text_json(fix_names(json.dumps(m, ensure_ascii=False, separators=(",", ":")))) + ");\n"
    (fichas / (m["id"] + ".js")).write_text(codigo, encoding="utf-8")
print(f"{len(modules)} módulos / {sum(len(m['activities']) for m in modules)} actividades → índice y {len(modules)} fichas")
