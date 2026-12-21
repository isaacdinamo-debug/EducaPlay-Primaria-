#!/usr/bin/env bash
# Publica el prototipo en GitHub Pages.
#
# Arma la rama gh-pages como un único commit huérfano (sin la historia de main) con SOLO
# los archivos que el sitio sirve, tomados del último commit de la rama actual (HEAD; lo
# que no esté commiteado no se publica). La sube a origin con --force y Pages la sirve en
#   https://isaacdinamo-debug.github.io/EducaPlay-Primaria-/
#
# Quedan afuera: las devoluciones del Ministerio («recomendaciones se susan /»), los
# documentos internos de la raíz (.md/.docx), herramientas/, prueba-botones.html,
# arte/originales/ y arte/estilo-prueba/, y (item 252) el original y la copia nivelada de cada voz que
# tiene copia a 24 kbps en voces-24k/ (quedan en el repo; herramientas/voces/voces_reemplazadas.py).
#
# Lo que se publica sale de herramientas/publicacion.txt ([sitio] y [sitio-excluir]).
# Antes de subir, el árbol armado se sirve como Pages y se recorre (recorrer_sitio.js rapido):
# si una pantalla pide algo que no está (404) o deja un error de JS, no se publica.
#
# Uso:  herramientas/publicar_pages.sh            (arma, prueba y sube)
#       herramientas/publicar_pages.sh --sin-push  (arma y prueba la rama local gh-pages)
#       SIN_PRUEBA=1 herramientas/publicar_pages.sh (sin el recorrido; sólo para emergencias)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
python3 herramientas/versionar.py --revisar

# C-07: una sola lista para Pages, el zip y el repo público.
source herramientas/lista_publicacion.sh
leer_lista sitio INCLUIR
leer_lista sitio-excluir EXCLUIR

# Si aparece un .css nuevo en la raíz, avisar para sumarlo a herramientas/publicacion.txt.
for f in $(git ls-tree --name-only HEAD | grep '\.css$'); do
  [[ " ${INCLUIR[*]} " == *" $f "* ]] || { echo "Falta en INCLUIR: $f" >&2; exit 1; }
done

IDX="$(mktemp)"; trap 'rm -f "$IDX"' EXIT
export GIT_INDEX_FILE="$IDX"
git read-tree --empty
git ls-tree -r -z HEAD -- "${INCLUIR[@]}" | git update-index -z --index-info
for x in "${EXCLUIR[@]}"; do git rm -r -q --cached --ignore-unmatch -- "$x"; done
# .nojekyll: que Pages sirva los archivos tal cual, sin procesarlos con Jekyll.
printf '' | git hash-object -w --stdin | xargs -I{} git update-index --add --cacheinfo 100644,{},.nojekyll
# Item 252: fuera el original y la nivelada de las voces con copia a 24k (frena si algo publicado todavía las nombra).
python3 herramientas/voces/voces_reemplazadas.py
# 9/12: sólo los módulos de [modulos-publicados]; los demás juegos y sus recursos no se suben.
python3 herramientas/arbol_publicado.py
ARBOL="$(git write-tree)"
unset GIT_INDEX_FILE

# C-07: probar el árbol tal como va a quedar publicado antes de mover la rama.
if [[ -z "${SIN_PRUEBA:-}" ]]; then
  PRUEBA="$(mktemp -d)"; trap 'rm -f "$IDX"; rm -rf "$PRUEBA"' EXIT
  mkdir -p "$PRUEBA/sitio" "$PRUEBA/salida"
  git archive "$ARBOL" | tar -x -C "$PRUEBA/sitio"
  echo "Probando el árbol a publicar (recorrer_sitio.js rapido)…"
  RAIZ="$PRUEBA/sitio" MEDIR_OUT="$PRUEBA/salida" node herramientas/auditoria-proyecto-2026-12/medir/recorrer_sitio.js rapido > "$PRUEBA/recorrido.txt" 2>&1 \
    || { cat "$PRUEBA/recorrido.txt" >&2; echo "FRENADO: falló el recorrido del árbol a publicar" >&2; exit 1; }
  node -e '
    const r = require(process.argv[1]).rutas; const malos = r.filter(x => (x.fallidos||[]).length || (x.errores||[]).filter(e => !/^warning/.test(e)).length);
    if (malos.length) { for (const x of malos) console.error("  " + x.vista + " " + x.ruta + ": " + [...(x.fallidos||[]), ...(x.errores||[])].slice(0, 4).join(" · ")); process.exit(1); }
    console.log("Recorrido del árbol a publicar: " + r.length + " pantallas sin 404 ni errores.");' "$PRUEBA/salida/datos/rutas.json" \
    || { echo "FRENADO: el árbol a publicar tiene pedidos fallidos (404) o errores; no se publica." >&2; exit 1; }
fi

ORIGEN="$(git rev-parse --short HEAD)"
COMMIT="$(echo "Sitio publicado desde $ORIGEN ($(date '+%Y-%m-%d %H:%M'))" | git commit-tree "$ARBOL")"
git update-ref refs/heads/gh-pages "$COMMIT"

N="$(git ls-tree -r --name-only gh-pages | wc -l | tr -d ' ')"
PESO="$(git ls-tree -r -l gh-pages | awk '{s+=$4} END {printf "%.1f MB", s/1048576}')"
echo "gh-pages = $COMMIT · $N archivos · $PESO (desde $ORIGEN)"

if [[ "${1:-}" != "--sin-push" ]]; then
  git push --force origin gh-pages
  echo "Listo: https://isaacdinamo-debug.github.io/EducaPlay-Primaria-/ (tarda uno o dos minutos en actualizarse)"
fi
