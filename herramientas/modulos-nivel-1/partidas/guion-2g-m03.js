// 2G-M03 «Adivina adivinador»: partida completa con aciertos y errores (ver jugar.js y probar_voces_juegos.js).
// Las cinco actividades: la adivinanza de las pajas (P1), las sombras (P2), ¿te deja adivinar? (P3), el puente de las
// palabras que riman (P4) y la adivinanza para Mbyja (P5), hasta el collar del final.
module.exports.pasos = [
  ['portada → COMENZAR', async () => { await T.pantalla('portada'); await T.tocar('COMENZAR'); }],
  ['P1-01 · las pajas cierran el camino', async () => { await T.pantalla('P1-01'); await T.pantalla('P1-02'); }],
  ['P1-02 · el aguará (no) y Morotí', async () => {
    await T.pantalla('P1-02'); await T.quieto(300);
    const carta = k => document.querySelector(`.carta3[data-k="${k}"]`);
    await T.hasta(() => carta('aguara')); carta('aguara').click(); await T.z(300); await T.quieto(300);
    carta('moroti').click(); await T.pantalla('P1-03'); }],
  ['P1-03 y P1-04 · Morotí y la primera clave', async () => { await T.pantalla('P1-04', 120000); await T.pantalla('P2-01', 120000); }],
  ['P2-01 · las sombras', async () => { await T.pantalla('P2-02', 120000); }],
  ['P2-02 · la piedra (no) y el yacaré', async () => {
    await T.quieto(300);
    const forma = k => document.querySelector(`.forma[data-k="${k}"]`);
    forma('piedra').click(); await T.z(400); await T.quieto(300);
    forma('yacare').click(); await T.pantalla('P2-03'); }],
  ['P2-03, P2-04 y P3-01 · el yacaré se va, llega Tatarendy', async () => { await T.pantalla('P2-04', 120000); await T.pantalla('P3-01', 120000); await T.pantalla('P3-02', 120000); }],
  ['P3-02 · las tres frutas: la primera mal y después bien', async () => {
    await T.quieto(300);
    const RESP = [true, false, true];
    for (let i = 0; i < 3; i++) {
      await T.hasta(() => !document.querySelector('.idea.decide3'), 30000, 'sin decisión abierta'); await T.quieto(300);
      document.querySelector(`.fruta[data-i="${i}"]`).click();
      const op = dice => [...document.querySelectorAll('.idea.decide3')].find(b => /ADIVINANZA/.test(b.textContent) === dice);
      await T.hasta(() => op(true) && op(false), 60000, 'las dos opciones de la fruta ' + (i + 1)); await T.quieto(300);
      if (i === 0) { op(!RESP[i]).click(); await T.z(400); await T.quieto(400); }
      op(RESP[i]).click(); await T.z(300);
      await T.hasta(() => document.querySelector(`.fruta[data-i="${i}"]`)?.classList.contains('oida') || S.id !== 'P3-02', 60000, 'la fruta ' + (i + 1) + ' marcada');
    }
    await T.pantalla('P3-06', 60000); }],
  ['P3-06 → CONTINUAR', async () => { await T.quieto(300); await T.tocar('CONTINUAR'); }],
  ['P3-07 y P4-01 · las luciérnagas', async () => { await T.pantalla('P4-01', 60000); await T.pantalla('P4-02', 120000); }],
  ['P4-02 · un par que no rima y los tres que sí', async () => {
    await T.quieto(300);
    const luci = w => [...document.querySelectorAll('.luci')].find(l => l.querySelector('.pal')?.textContent === w);
    const par = async (a, b) => { await T.hasta(() => luci(a) && !luci(a).classList.contains('farol')); luci(a).click(); await T.z(300); await T.quieto(200);
      luci(b).click(); await T.z(300); await T.quieto(400); await T.z(700); };
    await par('flaquito', 'dura');
    await par('flaquito', 'apetito'); await par('dura', 'figura'); await par('saltando', 'colgando');
    await T.pantalla('P4-03', 60000); }],
  ['P4-03 · la rima y la tercera clave → CONTINUAR', async () => { await T.tocar('CONTINUAR', 120000); }],
  ['P4-04 · «nube» (no) y «luna»; el carpincho (no) y la garza', async () => {
    await T.pantalla('P4-04');
    const pal = w => document.querySelector(`.palabra3[data-w="${w}"]`);
    await T.hasta(() => pal('nube') && document.querySelector('.consigna') && !Voz.hablando && !(Voz.n > 0), 60000, 'las tres palabras'); await T.quieto(300);
    pal('nube').click(); await T.z(400); await T.quieto(400);
    pal('luna').click(); await T.z(400);
    const ans = k => document.querySelector(`.quien3[data-k="${k}"]`);
    await T.hasta(() => ans('carpincho'), 60000, 'las tres respuestas'); await T.quieto(300);
    ans('carpincho').click(); await T.z(400); await T.quieto(400);
    ans('garza').click(); await T.tocar('CONTINUAR', 60000); }],
  ['P4-05 · las tres claves → CONTINUAR', async () => { await T.pantalla('P4-05'); await T.tocar('CONTINUAR', 60000); }],
  ['P4-07 y P5-01 · Mbyja → CONTINUAR', async () => { await T.pantalla('P4-07'); await T.pantalla('P5-01', 120000); await T.tocar('CONTINUAR', 120000); }],
  ['P5-02 · una pista que no sirve, una pista y un cierre → LISTO', async () => {
    await T.pantalla('P5-02'); await T.quieto(300);
    const pz = (g, i) => document.querySelector(`.pieza[data-g="${g}"][data-i="${i}"]`);
    pz('a', 'd0').click(); await T.z(400); await T.quieto(400);
    pz('a', '0').click(); await T.z(400); await T.quieto(300);
    pz('v', '0').click(); await T.z(400);
    await T.tocar('LISTO', 60000); }],
  ['P5-03 y P5-04 · dos palabras que no riman y «deslizo» y «rizo»', async () => {
    await T.pantalla('P5-04', 120000); await T.hasta(() => document.querySelector('.consigna'), 60000, 'la consigna'); await T.quieto(300);
    const p = w => [...document.querySelectorAll('.cartel .p')].find(x => limpio(x.textContent) === w);
    for (const w of ['gruesa', 'parda']) { await T.hasta(() => p(w)); p(w).click(); await T.z(300); await T.quieto(300); }
    await T.z(900);
    for (const w of ['deslizo', 'rizo']) { p(w).click(); await T.z(300); await T.quieto(300); }
    await T.pantalla('P5-05'); }],
  ['P5-05 y fin · el mensaje y el collar', async () => { await T.pantalla('fin', 180000); await T.hasta(() => T.boton('REINICIAR'), 60000, 'REINICIAR'); await T.quieto(); }]
];
module.exports.esperadas = [
  'Yo también tengo hocico largo', '¡Eso es! Es Morotí', 'Primera clave', '¡Ahí está! El yacaré', 'Segunda clave',
  'Volvamos a escuchar. ¿Nos pide que adivinemos', '¡Es la mona carayá!', 'Dos palabras que suenan parecido', '¡Lo lograron!', 'Tercera clave',
  'Laguna y nube no suenan parecido', '¡Luna! Laguna y luna riman', 'Volvamos a escuchar las pistas', '¡Es la garza!',
  'Mbyja no tiene pelos', 'Ya tenés tu adivinanza', '¡La respuesta es la yarará!', 'El agua sube por el bañado.', '¡Módulo completado!'
];
