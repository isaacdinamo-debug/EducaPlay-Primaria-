#!/usr/bin/env bash
# E-08: sube el zip para docentes (herramientas/armar_zip.sh) como archivo de la Release
# «prototipo» de GitHub. El enlace del README apunta a
#   https://github.com/isaacdinamo-debug/EducaPlay-Primaria-/releases/latest/download/EducaPlay-Primaria.zip
# y baja sólo el sitio (≈28 MB), no todo el repositorio.
#
# Uso:  herramientas/publicar_zip.sh            (arma el zip y lo sube, reemplazando el anterior)
#       herramientas/publicar_zip.sh --sin-push (sólo lo arma en una carpeta temporal)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
REPO="isaacdinamo-debug/EducaPlay-Primaria-"; TAG="prototipo"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
ZIP="$TMP/EducaPlay-Primaria.zip"
herramientas/armar_zip.sh "$ZIP"
[[ "${1:-}" == "--sin-push" ]] && { ls -lh "$ZIP"; exit 0; }
NOTAS="Prototipo para usar sin internet: descomprimir y abrir index.html. Armado desde $(git rev-parse --short HEAD) el $(date +%d/%m/%Y)."
if gh release view "$TAG" -R "$REPO" >/dev/null 2>&1; then
  gh release upload "$TAG" "$ZIP" --clobber -R "$REPO"
  gh release edit "$TAG" --notes "$NOTAS" -R "$REPO" >/dev/null
else
  gh release create "$TAG" "$ZIP" --title "EducaPlay Primaria · prototipo" --notes "$NOTAS" --latest -R "$REPO"
fi
echo "Listo: https://github.com/$REPO/releases/latest/download/EducaPlay-Primaria.zip"
