// One score drives the visuals, soundtrack and accessible navigation.
export const score = [
  ['resumen','ignicion','Commits',120,'#ff633f'],
  ['paris','vertigo','Escalones',120,'#ffc660'],
  ['equipo','enlace','Colaboración',100,'#caff50'],
  ['linea','racha','Calendario',120,'#c6a7ff'],
  ['estacion','gravedad','Racha en órbita',120,'#92ceff'],
  ['horario','desvelo','Horas de actividad',80,'#65e5fc'],
  ['finde','domingo','Entre semana y fin de semana',100,'#ff9273'],
  ['lenguajes','prisma','Lenguajes',160,'#ffb75c'],
  ['frase','glifo','Frases de commits',120,'#ff6581'],
  ['identidad','pulso','Personalidad',100,'#ff99ba'],
  ['planetas','eclipse','Planetas',80,'#eeae73'],
  ['galaxia','orbita','Explorar el universo',120,'#83f4ee'],
  ['balance',null,'Resumen del año',null,'#fdb961']
].map(([id,track,label,bpm,color])=>({id,track,label,bpm,color}));

export function amount(n,one,many=one+'s'){
  return n.toLocaleString('es-ES')+' '+(n===1?one:many);
}
export function stairs(n,turn=0){
  const laps=Math.floor(n/1665),left=1665-n%1665;
  if(!n)return [
    'La Torre Eiffel tiene 1665 escalones. Hoy vamos en ascensor.',
    'Un escalón por commit. Desde la planta baja también se ve París.',
    'Cero escalones. El contador de pasos aprueba este descanso.'
  ][turn%3];
  const progress=laps?'Subirías la Torre Eiffel '+amount(laps,'vez','veces')+'.':
    'Para subir los 1665 escalones de la Torre Eiffel te '+(left===1?'faltaría uno':'faltarían '+left)+'.';
  const finish=['Tus pantorrillas agradecen la simulación.','¿Quién dejó el portátil abajo?',
    'El ascensor acaba de abrir una incidencia.','Por suerte, volver a bajar es gratis.'];
  return 'Un escalón por commit. '+progress+' '+finish[turn%finish.length];
}

export function piano(n,turn=0){
  if(!n)return ['El piano descansa. Hasta los silencios cuentan en una partitura.',
    'Ni una tecla. El vecino de abajo manda recuerdos.','Hoy toca un solo de pedal.'][turn%3];
  const left=88-n;
  const keys=left>0?'Para completar las 88 teclas de un piano '+(left===1?'falta una':'faltan '+left)+'.':
    'Eso llena '+amount(Math.floor(n/88),'piano')+' de 88 teclas'+(n%88?' y deja '+amount(n%88,'tecla')+' para el siguiente.':'.');
  const finish=['El vecino pide auriculares.','¿Dónde está la tecla Esc?','El pedal no cuenta como atajo.',
    'Un piano estándar tiene 52 blancas y 36 negras.','Y aquí Ctrl + Z no borra las notas falsas.'];
  return 'Una tecla por commit. '+keys+' '+finish[turn%finish.length];
}

function aside(text){
  if(/\b(test|tests|pruebas?)\b/i.test(text))return 'El botón de «ejecutar todas» acaba de ponerse nervioso.';
  if(/\b(fix|bugs?|corrige|arregla|funciona)\b/i.test(text))return 'El bug ha leído esto y se ha cambiado de carpeta.';
  if(/\b(readme|docs|documentación)\b/i.test(text))return 'Un regalo para quien abra el repo en seis meses.';
  if(/\b(css|diseño|design|estilos?|contraste)\b/i.test(text))return 'Un píxel a la izquierda. Ahora sí. No, el otro.';
  if(/\b(móvil|mobile|responsive)\b/i.test(text))return 'Todo iba bien hasta que alguien giró el teléfono.';
  if(/órbitas?|planetas?|galax/i.test(text))return 'Houston, el cambio ya está en órbita.';
  if(/\b(license|licencia)\b/i.test(text))return 'El único tema del disco que viene con letra pequeña.';
  return '¿Y si le ponemos este título al disco?';
}

export function refrain(phrase,mostCommon=true,turn=0){
  if(!phrase){
    const titles=['Sin estribillo','Versión instrumental','Pausa dramática','Micrófono apagado'];
    const jokes=['Hoy canta el ventilador del portátil.','El teclado se ha pedido un solo.',
      'Hasta el cursor parpadea con intriga.','El mensaje quedó en el camerino.'];
    return [titles[turn%4],'No hay una frase breve que citar en los títulos analizados.',jokes[turn%4]];
  }
  const {text,count}=phrase;
  const quote='«'+text+'»';
  if(count===1){
    const jokes=[aside(text),'Una sola toma. Ni los grupos en directo se atreven a tanto.',
      'Edición limitada. Solo queda una copia entre los títulos.','Un cameo digno de los créditos finales.',
      'El público pide otra. Git dice que hasta aquí.','Encontramos la pista oculta del disco.'];
    return [quote,mostCommon?'Las frases elegidas aparecen una sola vez. Ninguna se repitió.':
      'Esta frase aparece en un solo título.',jokes[turn%jokes.length]];
  }
  const hearts=count%3,animals=Math.floor(count/3);
  const octopus=animals?'Un pulpo tiene tres corazones. A uno por título, '+(animals===1?'sale un pulpo':'salen '+amount(animals,'pulpo'))+(hearts?' y te '+(hearts===1?'sobra uno':'sobran dos'):'')+'.':
    'Un corazón por título y tenemos dos. Al pulpo le falta el tercero.';
  const jokes=[octopus,aside(text),'Esto ya tiene estribillo. Solo falta que alguien entre a tiempo.',
    'Git guarda el historial. El público se aprende el coro.',
    'Primera aparición y '+amount(count-1,'bis','bises')+'. A este paso hay que alquilar un estadio.',
    'Si cada aparición durara un segundo, el coro duraría '+amount(count,'segundo')+'.',
    'El autocompletado ya se la sabe de memoria.'];
  const frequency=(mostCommon?'Una de las frases más frecuentes. Aparece en ':'Aparece en ')+amount(count,'título')+' del historial analizado.';
  return [quote,frequency,jokes[turn%jokes.length]];
}

export function planets(n,turn=0){
  if(!n)return ['Sin repos visibles. Hay sitio para el primer planeta.',
    'El telescopio no encontró repos. Probemos con otra fecha.',
    'Sin planetas a la vista. La estrella se queda con todo el espacio.'][turn%3];
  const comparison=n===8?'Empate con los ocho planetas del sistema solar.':n<8?
    'Te '+(n===7?'falta uno':'faltan '+(8-n))+' para igualar los ocho del sistema solar.':
    'Tienes '+(n-8)+' más que los ocho del sistema solar.';
  const finish=['Plutón pide una revisión.','Cada repo es un planeta. Los bugs viajan de polizones.',
    'Por aquí, hacer un fork es crear un mundo.','En Mercurio el resumen anual llegaría cada 88 días terrestres.'];
  return comparison+' '+finish[turn%finish.length];
}
