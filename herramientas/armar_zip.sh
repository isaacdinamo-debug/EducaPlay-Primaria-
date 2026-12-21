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

# Misma lista que publicar_pages.sh: herramientas/publicacion.txt (C-07).
source herramientas/lista_publicacion.sh
leer_lista sitio INCLUIR
leer_lista sitio-excluir EXCLUIR

TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
CARPETA="$TMP/EducaPlay-Primaria"; mkdir -p "$CARPETA"
# 9/12: el mismo árbol que se publica (sólo los módulos de [modulos-publicados]; herramientas/arbol_publicado.py)
IDX="$TMP/indice"
GIT_INDEX_FILE="$IDX" git read-tree --empty
git ls-tree -r -z HEAD -- "${INCLUIR[@]}" | GIT_INDEX_FILE="$IDX" git update-index -z --index-info
for x in "${EXCLUIR[@]}"; do GIT_INDEX_FILE="$IDX" git rm -r -q --cached --ignore-unmatch -- "$x"; done
# Item 252: sin los originales ni las niveladas de las voces que tienen copia a 24k (como Pages).
GIT_INDEX_FILE="$IDX" python3 herramientas/voces/voces_reemplazadas.py
GIT_INDEX_FILE="$IDX" python3 herramientas/arbol_publicado.py
git archive "$(GIT_INDEX_FILE="$IDX" git write-tree)" | tar -x -C "$CARPETA"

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
