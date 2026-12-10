// G1-M02 «Una pista, una aventura»: partida completa con aciertos y errores (ver jugar.js)
module.exports.pasos = [
  ['portada → COMENZAR', async () => { await T.pantalla('portada'); await T.tocar('COMENZAR'); }],
  ['P1-01 cuento', async () => { await T.seguir('P1-01'); }],
  ['P1-03 · REPETIR, VER OTRO, un error y el morral', async () => {
    await T.pantalla('P1-03'); await T.hasta(() => !document.querySelector('#escena .consigna:not(.panelA1)'), 30000, 'que la consigna baje');
    const el = l => document.querySelector(`.elem[data-l=${l}]`), pan = a => document.querySelector(`.panelA1 [data-a=${a}]`);
    const listos = () => pan('elegir') && !pan('elegir').disabled;
    T.ev(el('A'), 'pointerdown'); await T.hasta(listos, 20000, 'panel listo'); await T.quieto();
    pan('oir').click(); await T.quieto();                       // REPETIR
    pan('otro').click(); await T.z(400);                         // VER OTRO
    T.ev(el('B'), 'pointerdown'); await T.hasta(listos, 20000, 'panel B'); await T.quieto();
    pan('elegir').click(); await T.quieto(600);                  // error: era un tronco
    T.ev(el('C'), 'pointerdown'); await T.hasta(listos, 20000, 'panel C'); await T.quieto();
    pan('elegir').click(); await T.quieto(600);                  // error: era un tatú
    T.ev(el('D'), 'pointerdown'); await T.hasta(listos, 20000, 'panel D'); await T.quieto();
    pan('elegir').click(); await T.tocar('CONTINUAR'); }],
  ['P1-04', async () => { await T.seguir('P1-04'); }],
  ['P2-01', async () => { await T.seguir('P2-01'); }],
  ['P2-02 memoria · dos huellas, dos descripciones, un par que no va y los tres pares', async () => {
    await T.pantalla('P2-02'); await T.hasta(() => !document.querySelector('#escena .consigna'), 30000, 'consigna abajo');
    const cs = () => [...document.querySelectorAll('.memo')];
    const una = (t, k, no) => cs().find(c => c.dataset.t === t && (!k || c.dataset.k === k) && (!no || c.dataset.k !== no) && !c.classList.contains('ok'));
    const toca = async c => { T.ev(c, 'pointerup'); await T.z(200); await T.quieto(350); };
    const cerradas = () => !cs().some(c => c.classList.contains('vuelta') && !c.classList.contains('ok'));
    const h1 = una('huella'); await toca(h1); await toca(una('huella', null, h1.dataset.k)); await T.hasta(cerradas, 20000, 'que se cierren');
    const d1 = una('desc'); await toca(d1); await toca(una('desc', null, d1.dataset.k)); await T.hasta(cerradas, 20000, 'que se cierren');
    const h2 = una('huella'); await toca(h2); await toca(una('desc', null, h2.dataset.k)); await T.hasta(cerradas, 20000, 'que se cierren');
    const h3 = una('huella'); await toca(h3); await toca(una('desc', null, h3.dataset.k)); await T.hasta(cerradas, 20000, 'que se cierren');
    for (const k of ['garza', 'ciervo', 'aguara']) { if (cs().find(c => c.dataset.k === k && c.classList.contains('ok'))) continue; await toca(una('huella', k)); await toca(una('desc', k)); await T.quieto(300); }
    await T.tocar('CONTINUAR'); }],
  ['P2-03 · la garza (no) y el ciervo', async () => {
    await T.pantalla('P2-03'); await T.hasta(() => !document.querySelector('#escena .consigna'), 30000, 'consigna abajo');
    const o = n => [...document.querySelectorAll('.opcA2')].find(x => x.getAttribute('aria-label') === n);
    T.ev(o('Garza'), 'pointerup'); await T.quieto(500);
    T.ev(o('Aguará guazú'), 'pointerup'); await T.quieto(500);
    T.ev(o('Ciervo de los pantanos'), 'pointerup'); await T.tocar('CONTINUAR'); }],
  ['P2-04', async () => { await T.seguir('P2-04'); }],
  ['P3-01', async () => { await T.seguir('P3-01'); }],
  ['P3-02 · cuatro rondas, cada una con un error', async () => {
    await T.pantalla('P3-02'); await T.tocar('REPETIR'); await T.quieto();
    for (let r = 0; r < RONDAS_A3.length; r++) {
      const R = RONDAS_A3[r];
      await T.hasta(() => [...document.querySelectorAll('.pieza')].filter(x => x.isConnected).length === R.piezas.length && document.querySelector(`.pieza[data-k="${R.piezas[0].k}"]`), 20000, 'piezas ronda ' + r);
      await T.quieto(300);
      const mala = R.piezas.find(x => x.err), buena = R.piezas.find(x => !x.err);
      T.ev(document.querySelector(`.pieza[data-k="${mala.k}"]`), 'pointerup'); await T.quieto(400);
      T.ev(document.querySelector(`.pieza[data-k="${buena.k}"]`), 'pointerup'); await T.z(300); await T.quieto(500);
    }
    await T.tocar('CONTINUAR'); }],
  ['P4-01', async () => { await T.seguir('P4-01'); }],
  ['P4-02 · una pregunta que no se usó y las cuatro que sí', async () => {
    await T.pantalla('P4-02'); await T.hasta(() => !document.querySelector('#escena .consigna'), 30000, 'consigna abajo');
    const c = q => [...document.querySelectorAll('.tarjeta.preg4')].find(x => x.getAttribute('aria-label') === q);
    const elegir = async q => { T.ev(c(q), 'pointerup'); await T.quieto(200); await T.tocar('ELEGIR'); await T.quieto(500); };
    await elegir('¿Qué come?');
    for (const q of PREG4.correctas) await elegir(q);
    await T.tocar('CONTINUAR'); }],
  ['P4-03', async () => { await T.seguir('P4-03'); }],
  ['P4-04', async () => { await T.seguir('P4-04'); }],
  ['P5-01', async () => { await T.seguir('P5-01'); }],
  ['P5-02 · Yrupe y Mbyja (no) y Yvyty', async () => {
    await T.pantalla('P5-02'); await T.hasta(() => !document.querySelector('#escena .consigna'), 30000, 'consigna abajo');
    const c = id => document.querySelector(`.cand5[data-c="${id}"]`);
    for (const id of ['yrupe', 'mbyja', 'yvyty']) { T.ev(c(id), 'pointerup'); await T.quieto(200); await T.tocar('ELEGIR'); await T.quieto(500); }
    await T.tocar('CONTINUAR'); }],
  ['P5-03 · cinco cruces, cada uno con el camino equivocado primero', async () => {
    await T.pantalla('P5-03');
    for (let k = 0; k < INST5.length; k++) {
      const I = INST5[k], f = l => [...document.querySelectorAll('.flecha5')].find(x => x.getAttribute('aria-label') === (l === 'izq' ? 'Camino de la izquierda' : 'Camino de la derecha'));
      await T.hasta(() => f(I.lado), 30000, 'flechas cruce ' + k); await T.quieto(300);
      f(I.lado === 'izq' ? 'der' : 'izq').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await T.z(400); await T.quieto(400);
      await T.hasta(() => f(I.lado), 30000, 'flechas de nuevo ' + k);
      f(I.lado).dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await T.z(400); await T.quieto(400);
    }
    await T.tocar('CONTINUAR'); }],
  ['P5-04', async () => { await T.seguir('P5-04'); }],
  ['fin', async () => { await T.pantalla('fin'); await T.hasta(() => T.boton('REINICIAR'), 20000, 'REINICIAR'); document.querySelector('#ayuda').click(); await T.quieto(); }]
];
// devoluciones que tienen que haberse dicho (errores y aciertos)
module.exports.esperadas = [
  'es un tronco!', 'es un tatú mulita!', 'Seguí mirando', '¡es el morral!',
  'Esas dos son huellas', 'Esas dos son descripciones', 'no van juntas', '¡Encontramos todos los pares!',
  'Mirá nuevamente su forma y sus partes', '¡Coincide!',
  'Eso es una orilla', '¡Ahora me acuerdo! Es una palmera pindó.',
  'no hablamos de comida', 'Cuantas más pistas damos',
  'mis alas son grandes', 'no tengo manos para agarrar el papel', '¡Yo subo! Me encanta trepar.',
  'Esas enredaderas te atrapan', 'Las hojas secas se quiebran', 'Shh… ahí hay pichones', '¡Las avispas!', '¡La telaraña es pegajosa!',
  '¡Gracias por ayudarnos!'
];
