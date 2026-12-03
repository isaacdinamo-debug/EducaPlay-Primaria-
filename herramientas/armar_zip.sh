#!/usr/bin/env bash
# Arma un zip para compartir el prototipo sin internet: los MISMOS archivos que publica
# herramientas/publicar_pages.sh (tomados del último commit, HEAD), dentro de una carpeta
# «EducaPlay-Primaria», con un LEEME.txt corto.
#
# Uso:  herramientas/armar_zip.sh [destino.zip]
#       (por defecto ~/Downloads/EducaPlay-Primaria-AAAA-MM-DD.zip)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
DESTINO="${1:-$HOME/Downloads/EducaPlay-Primaria-$(date +%Y-%m-%d).zip}"

# Misma lista que publicar_pages.sh (se lee de ahí para que no se desincronicen).
eval "$(sed -n '/^INCLUIR=(/,/)/p;/^EXCLUIR=(/p' herramientas/publicar_pages.sh)"
[[ ${#INCLUIR[@]} -gt 5 && ${#EXCLUIR[@]} -ge 1 ]] || { echo "No pude leer INCLUIR/EXCLUIR de publicar_pages.sh" >&2; exit 1; }

TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
CARPETA="$TMP/EducaPlay-Primaria"; mkdir -p "$CARPETA"
git archive HEAD -- "${INCLUIR[@]}" | tar -x -C "$CARPETA"
for x in "${EXCLUIR[@]}"; do rm -rf "${CARPETA:?}/$x"; done

cat > "$CARPETA/LEEME.txt" <<TXT
EducaPlay Primaria · prototipo ($(date +%d/%m/%Y))

Cómo abrirlo
  - Sin internet: hacé doble clic en «index.html» (dentro de esta carpeta).
    Se abre en el navegador (Chrome, Edge, Firefox o Safari).
  - Con internet: https://isaacdinamo-debug.github.io/EducaPlay-Primaria-/

No muevas ni renombres los archivos de la carpeta: el sitio los necesita juntos.
Si el navegador pide un toque para empezar a sonar, tocá la pantalla una vez.
TXT

rm -f "$DESTINO"
( cd "$TMP" && COPYFILE_DISABLE=1 zip -qr -X "$DESTINO" EducaPlay-Primaria )
N="$(find "$CARPETA" -type f | wc -l | tr -d ' ')"
echo "$DESTINO · $N archivos · $(du -h "$DESTINO" | cut -f1) (desde $(git rev-parse --short HEAD))"
