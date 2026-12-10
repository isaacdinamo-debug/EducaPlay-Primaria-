# EducaPlay Primaria · prototipo

Prototipo navegable de la plataforma Educaplay Primaria (Descubrir, Proyectar y
Acompañar), con el sistema visual de Kapi y arte flat correntino.

- **Ver en línea:** https://isaacdinamo-debug.github.io/EducaPlay-Primaria-/ (GitHub Pages)
- **Descargar (para usar sin internet):** https://github.com/isaacdinamo-debug/EducaPlay-Primaria-/releases/latest/download/EducaPlay-Primaria.zip
  (sólo el sitio, unos 28 MB; descomprimir y abrir `index.html`)
- **Ver en la computadora:** abrir `index.html`. No necesita servidor ni conexión.

La documentación completa (arte, animación, herramientas y pendientes) está en `LEEME.md`.

Los diez módulos exportados de MDDI el 24/11/2026 (cinco por grado, 50 actividades) se consultan en
Guías docentes (`#/proyectar/guias`), cada uno con sus orientaciones didácticas, sus cinco actividades
de libre acceso y su parte del Mapa de Verbos. Sus ideas para el hogar aparecen en `#/acompanar/estar-cerca`.
En MDDI figuran como contenido **en diseño docente**. En «Descubrir» se ven los diez módulos
en el orden de MDDI. Están abiertos cuatro juegos de cinco actividades cada uno:
**1G-M01 · Tesoros en el Iberá** y **1G-M02 · Una pista, una aventura** (1.º grado),
**2G-M01 · ¡Cuidado con el tronco que respira!** y **2G-M02 · Misión en las alturas** (2.º grado).
Los otros seis figuran «En proceso». Los juegos
siguen sus documentos MDDI y todavía necesitan validación didáctica, activos y audio finales.
La auditoría detallada de las 50 actividades y la propuesta de producción de los 10 módulos son
documentos internos del equipo y no se publican en este repositorio.
Para actualizar el catálogo, descargá los diez documentos `.md` desde MDDI y ejecutá
`python3 herramientas/importar_mddi.py /ruta/de/las/descargas`.
