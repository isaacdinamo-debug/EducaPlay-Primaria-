import json
D={}
D['intro']=('Documento de los docentes «Cambios para desarrollo 1G-M01, devolución del 2/12/2026». La estética (colores, ilustración, animaciones, Tatarendy C, Kapi, fondo B, botones semilla) '
 'queda como estaba; la narrativa, el orden, las consignas, los textos y lo que se le pide al chico vuelven a ser los del prototipo de referencia. '
 'La referencia publicada (claude.ai/artifact/LytTe2K3uMxoDG17SwJ4jw) no se pudo abrir desde acá (pide la sesión de otra persona); se usó el juego de los docentes de '
 '<code>borradores de los profes /plataforma</code>, que es la misma base, y las 15 capturas del documento.')
D['cambios']=[
 dict(n=1,que='Mapa de 1.º: sólo Tesoros en el Iberá habilitado; los demás «En proceso», sin abrirse (también 1G-M02/03)',estado='hecho',
  como='Lugares 2 y 3 pasan a «En proceso» como 4 y 5 (<code>js/datos.js</code>). <code>MODULOS_ABIERTOS</code> y <code>gradoAbierto</code> en <code>js/vistas.js</code>; el ruteo (<code>js/app.js</code>) muestra «En proceso» para cualquier otro módulo, el catálogo de 2.º, las guías y las propuestas para casa aunque se entre por dirección. En «Elegí tu grado», 2.º se ve con «En proceso» y no entra.',
  capturas=['sitio-mapa','sitio-mundos']),
 dict(n=2,que='Al tocar Tesoros en el Iberá: la frase del desafío (texto y voz)',estado='hecho',
  como='Tocar el lugar ya no abre el juego de un toque (Fase A · G-4): abre la tarjeta con «Kapi y Tatarendy juntan frutos de pindó para los pichones, sin que sobre ni falte ninguno.», la dice Tatarendy con su voz del juego y se entra con «Entrar». En celular acostado la tarjeta entra entera.',
  capturas=['sitio-mapa-tesoros']),
 dict(n=3,que='Voces: narrador con una sola voz; Kapi siempre la misma; Tatarendy siempre la misma y distinta de Kapi',estado='hecho',
  como='Cada línea del guion lleva quién la dice (<code>[\'narrador\'|\'kapi\'|\'tata\', texto]</code>) y esa marca elige la voz. Al volver al guion de la referencia dejaron de sonar las frases clonadas de Kapi que no estaban en la referencia (entre ellas «¡Misión cumplida! Ya estamos listos…», la que cambiaba de voz). Las 110 frases del juego tienen grabación: 103 son las originales de los docentes y 7 del narrador son clones de su voz (Seed Audio 1.5, Higgsfield), 3 generadas hoy: «La vuelta a casa», «Cuando termines, tocá LISTO.» y «Para volver a elegir los frutos, tocá VOLVER.». Medición de tono de todos los archivos: narrador 198–250 Hz, Tatarendy 276–348 Hz, Kapi 348–471 Hz (sin frases fuera de su grupo). <code>herramientas/voces/GUION_LOCUTORES.md</code> regenerado.',
  capturas=[]),
 dict(n=4,que='Barra del módulo siempre visible con «Mapa» y «Para casa»; controles del juego con nombre',estado='hecho',
  como='La barra del sitio ya no se esconde cuando carga el juego y sus botones dicen «Mapa» y «Para casa» también en el celular. En el juego vuelven PAUSAR, SONIDO, VOZ y AYUDA (SONIDO se había sacado), cada uno con su nombre debajo, y el narrador los presenta la primera vez como en la referencia («Con PAUSAR, detenés el juego.»…). Los botones de la pausa también dicen qué hacen.',
  capturas=['sitio-modulo','p1-01','pausa']),
 dict(n=5,que='Actividad 2: el árbol de los nidos es un ceibo',estado='hecho',
  como='Tres variantes con Higgsfield a partir del árbol R08 (mismo trazo y mismos claros). Se eligió la C: racimos rojos de ceibo en el borde de la copa, lejos de los cuatro claros de los nidos (C4: no se confunden con las crías, que son redondas y con cara). Los claros se volvieron a medir sobre el dibujo nuevo.',
  capturas=['p2-01']),
 dict(n=6,que='Actividad 2: todos los números del conteo visibles',estado='hecho',
  como='El número ya no es hijo de la cría: va en una capa propia por encima de nidos, hojas y crías (z 30), sobre la cabeza de cada pichón.',
  capturas=['p2-01-conteo','p2-03']),
 dict(n=7,que='Actividad 2: pindó reconocible y consigna «Elegí tantos frutos como pichones.»',estado='hecho',
  como='Consigna de la referencia (texto y voz original de los docentes). Pindó nuevo con su racimo colgante y la espata (Higgsfield, sobre la palmera plumosa actual). Como en la referencia, los 12 frutos están en el suelo en 3 filas de 4, separados de los nidos (ya no se ven los pichones: hay que recordar la cantidad).',
  capturas=['p2-02']),
 dict(n=8,que='«Contemos juntos»: cada pichón se marca cuando se dice su número',estado='hecho',
  como='Como en la referencia, cuenta Kapi (antes esperaba 5 s a que contara el chico). Cada número se marca en el instante en que su audio empieza a sonar (evento <code>playing</code>), así que con red lenta tampoco se adelanta ni se atrasa.',
  capturas=['p2-03']),
 dict(n=9,que='Se mantiene: entre 7 y 10 pichones',estado='hecho',
  como='Antes salía entre 6 y 10; ahora 7 a 10 (un avance guardado con 6 se vuelve a sortear).',capturas=[]),
 dict(n=10,que='Actividad 3: tarjetas de la referencia y «Elegí las tarjetas iguales»',estado='hecho',
  como='Mazos de la referencia: 6 (puntos, 5 frutos en otra disposición, «6», 6 frutos) y 7 (7 en espejo, puntos, frutos, «7»), con las disposiciones de la referencia. Consigna, ayuda y devoluciones de la referencia («Mmm… no todas son iguales…», «Todavía hay otra tarjeta igual…»). Por el documento de los docentes, el mazo del 6 suma una quinta tarjeta, también igual: seis frutos con su número del 1 al 6 al lado (la estrategia de relacionar cada número con un objeto); ninguna captura la muestra, así que va en la disposición de la tarjeta de 6 frutos (2 × 3). Antes, la tira «1 2 3 / 4 5 6» era nuestra tarjeta «trampa».',
  capturas=['p3-02']),
 dict(n=11,que='Final: botones con nombre',estado='hecho',
  como='REINICIAR (jugar de nuevo, con «Para jugar otra vez, tocá REINICIAR.» como la referencia) y, dentro del sitio, VOLVER AL MAPA. Vuelven el título «¡Módulo completado!» y «Contaste, comparaste y ayudaste a todos los pichones.»; «Para casa» queda en la barra.',
  capturas=['fin']),
 dict(n=12,que='Proyectar: Guía docente y Aprendizajes en acción sólo del módulo 1, con la estructura de la referencia',estado='hecho',
  como='Guías docentes lista sólo Tesoros en el Iberá con la tarjeta de la referencia (Módulo 1 · 1G-M01, frase, Matemática · 1.º, 5 actividades, 50 min, «Guía docente» y «Probar el módulo») y un aviso «En proceso»; grados 2.º a 6.º y otras áreas, en proceso. La guía del módulo 1 ya tenía las siete solapas de la referencia (Ficha, Inicio, Las 5 actividades, Desarrollo, Sin pantalla, Cierre, Materiales para imprimir). Aprendizajes en acción y el buscador, sólo con el módulo 1.',
  capturas=['sitio-guias','sitio-guia-m1','sitio-aprendizajes']),
 dict(n=13,que='Acompañar · Estar cerca: sólo la propuesta del módulo 1',estado='hecho',
  como='Queda la tarjeta de Tesoros en el Iberá y una tarjeta «Los demás módulos · En proceso». Las propuestas de otros módulos no se abren.',
  capturas=['sitio-estar-cerca']),
 dict(n=14,que='Habitar lo digital: no se toca',estado='no',como='Sin cambios (sus pruebas pasan igual).',capturas=[]),
]
D['variantes_txt']='Elegida: C (racimos en punta en el borde de la copa; lejos de los claros, no se confunden con las crías). A tiene flores colgantes que bajan cerca del nido de abajo a la izquierda; B cambia más el tronco y las hojas. Pindó: una sola toma.'
D['variantes']=[('ceibo-c.webp','C · elegida'),('ceibo-a.webp','A'),('ceibo-b.webp','B'),('pindo.webp','Pindó con racimo')]
D['recorrido']=[
 ('Mapa','(sitio) Tesoros en el Iberá: frase del desafío','Igual'),
 ('P1-01 Juntando frutos','Narrador presenta PAUSAR/SONIDO/VOZ/AYUDA · «Es una mañana en los Esteros del Iberá. ¡Ahí está Kapi!» · Kapi «¡Ay, perdí mi mapa! ¿Cómo vuelvo a casa?» · «¿Qué viene volando? ¡Es Tatarendy!» · Tatarendy «¡Hola, Kapi! Yo te ayudo a volver, pero antes, ¿me ayudás con frutos para mis pichones?» · Kapi «¡Claro que sí! ¡Vamos!» · CONTINUAR','Igual'),
 ('P1-02','Tatarendy «Necesito un fruto para cada pichón. ¿Me ayudás a buscarlos?» · Kapi «¡Claro! Algunos frutos se cayeron. ¡Hay que encontrarlos!» · CONTINUAR','Igual (los 7 pichones en su nido en vez del globo de pensamiento: estética)'),
 ('P1-03','«Juntá un fruto para cada pichón.» · «Cuando termines, tocá LISTO.» · faltan/sobran · «¡Lo hicimos!» / «¡Gracias, Kapi! Cada pichón tiene su fruto.»','Igual'),
 ('P2-01 Camino al nido','«¡Estos pichones también tienen hambre!» · «Voy a buscar frutos a la palmera, pero desde allá no veo los nidos.» · «¿Cómo sabremos cuántos frutos traer? ¡Hay que recordarlo!» · tocar para contar · CONTINUAR','Igual (7 a 10 pichones en vez de 8 fijos, pedido 9)'),
 ('P2-02','«Elegí tantos frutos como pichones.» · LISTO','Igual'),
 ('P2-03','«Contemos juntos.» · Kapi cuenta marcando cada pichón · «Para volver a elegir los frutos, tocá VOLVER.»','Igual'),
 ('P2-04','«¡Lo logramos, Kapi! ¡Cada pichón tiene su fruto!» · «¡Mirá! ¡Hay más pichones esperando!»','Igual'),
 ('P3-01','Narrador «Tatarendy salió a buscar más frutos. Kapi le deja mensajes…» · Kapi «¡Uy! ¡Se me mezclaron los mensajes!»','Igual'),
 ('P3-02','«Elegí las tarjetas iguales.» · mazo del 6 y del 7 · «¡Entendido! Con estos mensajes ya sé cuántos frutos buscar.» · «¡Ahora los mensajes del otro nido!»','Igual'),
 ('P4-01 La vuelta a casa','«¡Cada pichón tiene su fruto, Kapi! ¿Qué aprendimos?» · «Aprendimos a contar para saber cuántos hay.» · «Y que una misma cantidad…» · «¡Lo guardo en mi bolsito…»','Igual'),
 ('P4-02 / P4-03','«Contar para saber cuántos hay»: «Primero, contamos los pichones.» «Son seis.» «Así sabemos cuántos frutos buscar.» · «Una misma cantidad, distintas formas»: «Seis dibujos.» «El número seis.» «Seis puntitos.» «Todos muestran la misma cantidad.»','Igual'),
 ('P4-04','«¡Ya sabemos cómo averiguar cuántos frutos traer!» · «¡Y nos va a servir en la próxima misión!»','Igual'),
 ('P5-01 ¡La gran misión de Tatarendy!','«Quiero ayudar a más pichones…» · «¡Sí! Así sabrás cuántos frutos traer.» · «Formá un grupo de pichones.» · «Elegí el número de pichones del nido.» · «¡Muy bien! Ahora Tatarendy puede llevar el mensaje.»','Igual'),
 ('P5-02','Narrador «Es hora de que Kapi busque el camino a casa…» · «Encontré este pedacito de mapa…» · «¡Genial, ya tengo una pista!…»','Igual'),
 ('Final','«¡Módulo completado! Ganaste la medalla de los pichones felices.» · «¡Gracias por ayudarnos!» · REINICIAR','Igual, más VOLVER AL MAPA (pedido 11)'),
]
D['diferencias']=[
 'La referencia publicada en claude.ai no se pudo abrir (es de otra cuenta). Si es más nueva que el juego de <code>plataforma</code> (27/11), puede haber diferencias que no se ven en las capturas: conviene que los docentes recorran el sitio.',
 'Dentro del sitio no hay portada con COMENZAR: el toque en «Entrar» del mapa ya es el comienzo (lo necesita el audio en iPhone). Abierto suelto, la portada es la de la referencia.',
 'Diferencias sólo de estética, según la regla del documento: los 7 pichones de P1 en su nido (no en un globo de pensamiento), los escondites, los botones semilla con el nombre debajo en lugar de la barra de texto, y el ceibo y el pindó en nuestro trazo.',
 'Siete frases del narrador son clones de su voz (no grabaciones de los docentes): las tres de hoy y «Juntando frutos», «Camino al nido», «¡La gran misión de Tatarendy!» y «Para jugar otra vez, tocá REINICIAR.» (no venían en el juego de referencia local). Su tono cae dentro del narrador, pero conviene escucharlas o regrabarlas con locutor.',
 'No se probó en un iPhone/iPad real (sólo Chrome simulando celular).',
]
D['pruebas']=[
 '<code>node herramientas/probar_vistas.js</code>: 71 vistas, 0 con problemas (actualizada a las reglas nuevas: mapa con 1 lugar abierto y 4 «En proceso», frase del desafío, Guías/Aprendizajes/Estar cerca sólo con el módulo 1, rutas de otros módulos y 2.º que muestran «En proceso»).',
 '<code>node herramientas/probar_sonido.js</code>: pasa.',
 '<code>node herramientas/probar_voces.js</code> (voces reales, ahora con P1-01 y P1-02 de la referencia y «Contemos juntos» automático): red normal 81/81, 4G lenta con CPU ×4 82/82, 3G con CPU ×4 82/82, sin red 85/85 y dentro del sitio 11/11; ninguna se corta, ninguna se pisa, ninguna cae a la voz del dispositivo.',
 'Fase B 5×5 (<code>herramientas/auditoria-m1/fase-b/probar_fase_b.js</code>): las 5 actividades en 390×844, 844×390, 768×1024, 1024×768 y 1366×768, con giro: 0 errores, nada tapado (en la primera pasada LISTO tapaba un fruto y pichones en 844×390; se corrigió poniendo su nombre al costado).',
 '<code>node herramientas/voces/frases_modulo1.js</code>: 110 tramos, 110 con audio. Tono medido de todas las voces: narrador 198–250 Hz, Tatarendy 276–348 Hz, Kapi 348–471 Hz.',
 'Capturas: <code>herramientas/cambios-2-12/capturar.js</code> sobre la versión anterior (antes) y la nueva (después).'
]
json.dump(D,open('herramientas/cambios-2-12/informe.json','w'),ensure_ascii=False,indent=1)
