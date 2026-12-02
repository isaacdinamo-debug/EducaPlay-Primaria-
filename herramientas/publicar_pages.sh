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
# arte/originales/ y arte/estilo-prueba/.
#
# Uso:  herramientas/publicar_pages.sh            (arma y sube)
#       herramientas/publicar_pages.sh --sin-push  (solo arma la rama local gh-pages)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

INCLUIR=(index.html sw.js actividades.css bienvenida.css botones.css estilos.css habitar.css
         juego-1g01.css mddi-ninos.css js fuentes kapi modulos materiales arte)
EXCLUIR=(arte/originales arte/estilo-prueba)

# Si aparece un .css nuevo en la raíz, avisar para sumarlo a la lista.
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
ARBOL="$(git write-tree)"
unset GIT_INDEX_FILE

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
