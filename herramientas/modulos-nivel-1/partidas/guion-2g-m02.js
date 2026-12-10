// 2G-M02 «Misión en las alturas»: partida completa con aciertos y errores (ver jugar.js)
module.exports.pasos = [
  ['portada → COMENZAR', async () => { await T.pantalla('portada'); await T.tocar('COMENZAR'); }],
  ['P1-01 · una pareja que no suma 10, una que suma pero no está junta y las cuatro parejas', async () => {
    await T.pantalla('P1-01'); const tab = await T.hasta(() => document.querySelector('.tablero:not(.bloq)'), 60000, 'tablero activo'); await T.quieto(300);
    const cel = (r, c) => tab.querySelector(`.celda[data-r="${r}"][data-c="${c}"]`), toca = async (r, c) => { T.ev(cel(r, c), 'pointerdown'); T.ev(cel(r, c), 'pointerup'); await T.z(150); };
    const libre = () => T.hasta(() => !tab.classList.contains('bloq') && !S.bloqueo, 20000, 'tablero libre');
    await toca(0, 0); await toca(0, 1); await T.quieto(300); await libre();          // 7 + 3 = 10 sí… se usa abajo; primero un error: 5 + 2
    await toca(0, 2); await toca(0, 3); await T.quieto(300); await libre();          // 5 + 2 no suma 10
    await toca(1, 2); await toca(4, 0); await T.quieto(300); await libre();          // 1 + 9 suman 10 pero no están juntos
    const usada = (r, c) => cel(r, c).classList.contains('usada');
    for (const [r, c, r2, c2] of paresValidos()) { if (usada(r, c) || usada(r2, c2)) continue; if (document.querySelectorAll('.ranura.llena').length >= 4) break; await libre(); const antes = document.querySelectorAll('.ranura.llena').length; await toca(r, c); await toca(r2, c2); await T.hasta(() => document.querySelectorAll('.ranura.llena').length > antes, 20000, 'la pareja en el panel'); await T.quieto(400); }   // 10/12: el «¡Muy bien!» repetido seguido no vuelve a sonar (cola de voces): se espera el panel, no la voz
    await T.tocar('CONTINUAR'); }],
  ['P2-01 → COMENZAR', async () => { await T.pantalla('P2-01'); await T.tocar('COMENZAR'); }],
  ['P2-02 · un alguacil a la rama que no le sirve (tres veces) y los seis', async () => {
    await T.pantalla('P2-02'); await T.quieto(300);
    const alg = id => document.querySelector(`.alg[data-id="${id}"]`), cartel = r => document.querySelector(`.cartel[data-rama="${r}"]`);
    const libre = () => T.hasta(() => !S.bloqueo, 20000, 'libre');
    for (let i = 0; i < 3; i++) { await libre(); alg('a63').click(); await T.z(150); cartel('r12').click(); await T.z(900); }
    await T.quieto(300);
    for (const A of ALGS) { await libre(); alg(A.id).click(); await T.z(150); cartel(A.ok[0]).click(); await T.z(700); await T.quieto(300); }
    await T.tocar('LISTO'); await T.tocar('CONTINUAR'); }],
  ['P3-01', async () => { await T.seguir('P3-01'); }],
  ['P3-02 · mirar un dibujo, tres tarjetas en el lugar equivocado (aparece Kapi) y las tres bien', async () => {
    await T.pantalla('P3-02'); await T.quieto(300);
    const vin = i => document.querySelector(`.vin3[data-i="${i}"]`), tj = id => document.querySelector(`.tarjeta3[data-id="${id}"]`), enc = i => document.querySelector(`.encastre[data-i="${i}"]`);
    vin(0).click(); await T.z(600); await T.quieto(300);
    for (const [id, i] of [['t4', 0], ['t1', 1], ['t2', 2]]) { await T.hasta(() => !S.bloqueo); tj(id).click(); await T.z(150); enc(i).click(); await T.z(700); }
    await T.quieto(300);
    for (const t of TARJ3.filter(t => t.v >= 0)) { await T.hasta(() => !S.bloqueo, 30000, 'libre'); tj(t.id).click(); await T.z(150); enc(t.v).click(); await T.z(500); await T.hasta(() => !S.bloqueo || S.id !== 'P3-02', 60000, 'la viñeta'); }
    await T.seguir('P3-04'); }],
  ['P4-01', async () => { await T.pantalla('P4-01'); await T.pantalla('P4-02'); }],
  ['P4-02 · 6 + 5: el 12 y «sumar 3» (no) y «restar 1»', async () => {
    const ap = id => document.querySelector(`.cartel.apoyo[data-id="${id}"]`), aj = id => document.querySelector(`.ajuste[data-id="${id}"]`);
    await T.hasta(() => ap('a12') && !document.querySelector('#escena .consigna.suena'), 30000, 'sumas conocidas'); await T.quieto(300);
    ap('a12').click(); await T.quieto(300); aj('s3').click(); await T.quieto(400); aj('r1').click(); await T.seguir('P4-02'); }],
  ['P4-04 · 6 + 7: el 10 y «sumar 1» (no) y «sumar 3»', async () => {
    await T.pantalla('P4-04'); const ap = id => document.querySelector(`.cartel.apoyo[data-id="${id}"]`), aj = id => document.querySelector(`.ajuste[data-id="${id}"]`);
    await T.hasta(() => ap('a10'), 60000, 'sumas conocidas'); await T.quieto(300);
    ap('a10').click(); await T.quieto(300); aj('s1').click(); await T.quieto(400); aj('s3').click(); await T.seguir('P4-04'); }],
  ['P5-01 → COMENZAR', async () => { await T.pantalla('P5-01'); await T.tocar('COMENZAR'); }],
  ['P5-02 y P5-03 · una tarjeta que no completa y la que sí', async () => {
    for (const id of ['P5-02', 'P5-03']) {
      await T.pantalla(id); await T.quieto(300); const P = PASOS5[id], pz = n => [...document.querySelectorAll('.pieza')].find(x => +x.dataset.n === n);
      document.querySelector('#r5').click(); await T.z(300);                       // la ranura sin tarjeta: titilan las tarjetas
      pz(P.tarjetas.find(n => n !== P.ok)).click(); await T.z(150); document.querySelector('#r5').click(); await T.z(300); await T.quieto(400);
      await T.hasta(() => !S.bloqueo); pz(P.ok).click(); await T.z(150); document.querySelector('#r5').click(); await T.hasta(() => S.id !== id, 30000, 'siguiente');
    } }],
  ['P5-04 · LISTO antes, una tarjeta que se pasa y los dos saltos', async () => {
    await T.pantalla('P5-04'); await T.quieto(300);
    const pz = n => [...document.querySelectorAll('.pieza')].find(x => +x.dataset.n === n), r = id => document.querySelector('#' + id);
    await T.tocar('LISTO'); await T.quieto(300);                                   // pista: falta llegar al 20
    pz(4).click(); await T.z(150); r('s1').click(); await T.z(400);                // 4 se pasa del 20
    pz(3).click(); await T.z(150); r('s1').click(); await T.z(300); await T.quieto(300);
    await T.tocar('LISTO'); await T.quieto(300);                                   // pista: falta lo que queda del 6
    pz(3).click(); await T.z(150); r('s2').click(); await T.z(300);
    await T.tocar('LISTO'); await T.pantalla('P5-05'); }],
  ['P5-05', async () => { await T.pantalla('P5-05'); await T.hasta(() => T.boton('REINICIAR'), 60000, 'REINICIAR'); document.querySelector('#ayuda').click(); await T.quieto(); }]
];
module.exports.esperadas = [
  'Probemos si juntos suman 10.', 'tienen que estar juntos', 'Esa pareja suma diez',
  'Mirá los números del alguacil', 'Como 6 + 4 = 10, entonces', 'Apoyarse en el 10 y en los dobles',
  '¡Podés tocar las tarjetas!',
  '¿Lo probamos juntos? Seis más seis es igual a doce, y doce más tres', '¿Lo probamos juntos? Seis más cuatro es igual a diez, y diez más uno',
  'Probá con otra opción.', 'Apoyarse en la decena hace más fácil el salto.', 'Ahora falta sumar lo que queda del 6',
  'Misión cumplida'
];
