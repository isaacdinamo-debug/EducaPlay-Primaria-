#!/usr/bin/env bash
# Sube el estado de main local a origin/main (repo PÚBLICO) sin lo que no debe ser público.
#
# main local tiene versionados documentos internos (devoluciones del Ministerio y .md/.docx
# de la raíz). Si se hiciera «git push origin main» viajarían en la historia. Por eso este
# script NO sube main: arma un commit nuevo cuyo padre es origin/main y cuyo árbol es el de
# main (HEAD) sin los excluidos, verifica y lo sube como fast-forward (sin --force).
# No toca ni reescribe main local ni la carpeta de trabajo.
#
# Uso:  herramientas/publicar_main.sh "Mensaje del commit"     (arma, verifica y sube)
#       herramientas/publicar_main.sh --sin-push "Mensaje"     (arma y verifica, no sube)
# Después: herramientas/publicar_pages.sh para actualizar el sitio.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

PUSH=1
if [[ "${1:-}" == "--sin-push" ]]; then PUSH=0; shift; fi
MENSAJE="${1:-Actualiza el prototipo desde main $(git rev-parse --short HEAD)}"

# Rutas (pathspecs de git) que nunca van al repo público: herramientas/publicacion.txt,
# secciones [repo-excluir], [repo-herramientas] y [repo-herramientas-excluir] (C-07, R-04).
source herramientas/lista_publicacion.sh
leer_lista repo-excluir EXCLUIR
leer_lista repo-herramientas EXT_HERR
leer_lista repo-herramientas-excluir EXCLUIR_HERR
# En la raíz solo se aceptan estos .md; cualquier otro .md/.docx nuevo frena todo para decidirlo.
MD_RAIZ_OK=" README.md LEEME.md "
LIMITE=$((100*1024*1024))

git fetch -q origin main
BASE="$(git rev-parse origin/main)"

IDX="$(mktemp)"; trap 'rm -f "$IDX"' EXIT
export GIT_INDEX_FILE="$IDX"
git read-tree HEAD
for x in "${EXCLUIR[@]}" "${EXCLUIR_HERR[@]}"; do git rm -r -q --cached --ignore-unmatch -- "$x"; done
# R-04: de herramientas/ sólo van los scripts (informes, capturas y datos internos quedan en main local).
EXT_RE="\\.($(IFS='|'; echo "${EXT_HERR[*]}"))\$"
git ls-files -z -- herramientas | tr '\0' '\n' | grep -vE "$EXT_RE" | tr '\n' '\0' | xargs -0 git --literal-pathspecs rm -q --cached --ignore-unmatch -- 2>/dev/null || true
# 9/12: sólo los módulos de [modulos-publicados] (herramientas/publicacion.txt); los demás quedan en main local.
python3 herramientas/arbol_publicado.py
ARBOL="$(git write-tree)"
unset GIT_INDEX_FILE

# --- Verificaciones: si algo falla, no se sube nada ---
falla() { echo "FRENADO: $*" >&2; exit 1; }
for f in $(git ls-tree --name-only "$ARBOL" | grep -E '\.(md|docx)$' || true); do
  [[ "$MD_RAIZ_OK" == *" $f "* ]] || falla "documento en la raíz sin decidir: $f (sumalo a EXCLUIR o a MD_RAIZ_OK)"
done
git ls-tree -r --name-only "$ARBOL" | grep -q '^recomendaciones' && falla "quedó «recomendaciones se susan /»"
git ls-tree -r --name-only "$ARBOL" -- herramientas | grep -qE '\.(html|md)$' && falla "quedaron informes (.html/.md) en herramientas/"
# Ningún excluido puede quedar en el árbol (los que origin/main todavía tenga salen como borrados: eso no frena).
VACIO="$(git hash-object -t tree /dev/null)"
for x in "${EXCLUIR[@]}"; do [[ -z "$(git diff-tree -r --name-only "$VACIO" "$ARBOL" -- "$x")" ]] || falla "quedó $x en el árbol"; done
for x in "${EXCLUIR_HERR[@]}"; do [[ -z "$(git ls-tree --name-only "$ARBOL" -- "$x")" ]] || falla "quedó $x"; done
GRANDES="$(git ls-tree -r -l "$ARBOL" | awk -v L=$LIMITE '$4>L {print $5}')"
[[ -z "$GRANDES" ]] || falla "archivos de más de 100 MB: $GRANDES"
SECRETOS="$(git grep -l -I -E '(BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY|hf_[A-Za-z0-9]{30}|sk-[A-Za-z0-9_-]{30}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30}|xox[bp]-|AIza[0-9A-Za-z_-]{30})' "$ARBOL" || true)"
[[ -z "$SECRETOS" ]] || falla "posibles credenciales: $SECRETOS"
git ls-tree -r --name-only "$ARBOL" | grep -qiE '(^|/)(\.env|.*\.pem|.*\.key|id_rsa|settings\.local\.json)$' && falla "archivo de credenciales en el árbol"

if [[ "$(git rev-parse "$BASE^{tree}")" == "$ARBOL" ]]; then
  echo "origin/main ya tiene este contenido; no hay nada que subir."; exit 0
fi

COMMIT="$(printf '%s\n' "$MENSAJE" | git commit-tree "$ARBOL" -p "$BASE")"
# La historia nueva es un solo commit; igual se revisa que no traiga ningún excluido.
for x in "${EXCLUIR[@]}"; do   # los de herramientas/ se revisan en el árbol: en la historia figuran como borrados
  [[ -z "$(git log --no-renames --diff-filter=d --name-only --format= "$BASE..$COMMIT" -- "$x")" ]] || falla "$x aparece agregado o cambiado en la historia nueva"
done
git update-ref refs/heads/publicado "$COMMIT"
echo "Commit armado: $COMMIT (padre $(git rev-parse --short "$BASE"), rama local «publicado»)"
git diff --stat "$BASE" "$COMMIT" | tail -1

if [[ $PUSH == 1 ]]; then
  git push origin "$COMMIT:refs/heads/main"   # fast-forward: sin --force
  echo "Listo: https://github.com/isaacdinamo-debug/EducaPlay-Primaria-"
fi
