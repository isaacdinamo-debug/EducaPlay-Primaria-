#!/bin/zsh
# Item 258: graba, en silencio, los casos de la lámina. Uso: capturar_todo.sh <raíz a servir> <carpeta de salida>
#   (antes: una copia del commit anterior; después: esta rama). De a un navegador por vez.
set -u
RAIZ_SERVIR=$1; SAL=$2; AQUI=${0:A:h}
c(){ RAIZ=$RAIZ_SERVIR node $AQUI/capturar.js "$@" 2>&1 | grep -v '^$' }
YV="(()=>{const t=[...document.querySelectorAll('.tarjeton')].find(e=>e.querySelector('.foto.yvytu')); if(!t) return 'no hay'; t.click(); return 'clic';})()"
# tres Kapi de muestra, cada uno con una de las poses que no tenían boca, marcados como «el que habla»
KP="(()=>{document.querySelectorAll('#escena .pj').forEach(p=>p.remove()); const V=innerWidth<innerHeight; const a=personaje('kapi',V?75:380,545,{brazos:'senala',w:V?100:150}), b=personaje('kapi',V?195:690,545,{sin:true,expr:'neutral',w:V?100:150}), d=personaje('kapi',V?315:1000,545,{w:V?100:150}); d.poner({mira:'der'}); if(V) [a,b,d].forEach((k,i)=>k.style.setProperty('left',(22+28*i)+'%','important')); [a,b,d].forEach(k=>k.classList.add('habla')); return [a,b,d].map(k=>(k.querySelector('img')||{}).className+' '+((k.querySelector('img')||{}).src||'').split('/').pop()).join(' | ');})()"
# Kapi sobre Itá en la apertura: hoy ninguna frase suena en ese plano; se marca a Kapi como el que habla para ver la boca
IK="(()=>{const ap=Apertura.actual; if(!ap) return 'sin apertura'; ap.plano(71); Apertura.voz('kapi',true); return 'plano 71, habla Kapi: '+ap.actores.ita.dataset.habla;})()"
for V in 1366x768 390x844; do
  c 1G-M01-tesoros-en-el-ibera.html p=P5-02 $SAL/tata-llega-$V $V 0 44 110
  c 1G-M01-tesoros-en-el-ibera.html p=P4-01 $SAL/tata-habla-$V $V 3200 28 100
  c 2G-M01-cuidado-con-el-tronco-que-respira.html p=P5-01 $SAL/yvytu-$V $V 16000 30 100 "$YV"
  c 1G-M02-una-pista-una-aventura.html p=P2-01 $SAL/kapi-$V $V 2500 14 100 "$KP"
  c 1G-M03-en-el-camalotal.html p=peces $SAL/itakapi-$V $V 1500 14 100 "$IK"
done
