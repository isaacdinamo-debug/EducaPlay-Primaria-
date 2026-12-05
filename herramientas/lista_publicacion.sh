# Se incluye con «source»: lee una sección de herramientas/publicacion.txt (C-07).
#   leer_lista sitio INCLUIR   → llena el arreglo INCLUIR con los renglones de [sitio]
seccion_publicacion() {
  awk -v s="[$1]" '{sub(/\r$/,"")} $0==s{f=1;next} /^\[/{f=0;next} f && $0 !~ /^[[:space:]]*(#|$)/' \
    "$(git rev-parse --show-toplevel)/herramientas/publicacion.txt"
}
leer_lista() {
  local l; eval "$2=()"
  while IFS= read -r l; do eval "$2+=(\"\$l\")"; done < <(seccion_publicacion "$1")
  eval "[[ \${#$2[@]} -gt 0 ]]" || { echo "Sección [$1] vacía en herramientas/publicacion.txt" >&2; return 1; }
}
