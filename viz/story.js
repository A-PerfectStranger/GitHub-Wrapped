// One score drives the visuals, soundtrack and accessible navigation.
export const score = [
  ['resumen','ignicion','Commits',120,'#ff633f'],
  ['paris','vertigo','Tus commits en perspectiva',120,'#ffc660'],
  ['equipo','enlace','Colaboración',100,'#caff50'],
  ['linea','racha','Calendario',120,'#c6a7ff'],
  ['estacion','gravedad','Tu racha más larga',120,'#92ceff'],
  ['horario','desvelo','Horas de actividad',80,'#65e5fc'],
  ['finde','domingo','Entre semana y fin de semana',100,'#ff9273'],
  ['lenguajes','prisma','Lenguajes',160,'#ffb75c'],
  ['frase','glifo','Frases de commits',120,'#ff6581'],
  ['identidad','pulso','Personalidad',100,'#ff99ba'],
  ['planetas','eclipse','Repositorios con commits',80,'#eeae73'],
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

// The comparison and its illustration always share a motif.
export const references={
  paris:['tower','film','book','track'],
  estacion:['orbit','clock','beat','vinyl'],
  finde:['piano','chess','guitar','cards'],
  planetas:['orion','dipper','cross','triangle']
};

export function comparison(id,motif,n,turn){
  if(motif==='tower')return [amount(n,'escalón','escalones'),stairs(n,turn)];
  if(motif==='piano')return [amount(n,'tecla'),piano(n,turn)];
  if(id==='planetas'){
    const [name,size]={
      orion:['el cinturón de Orión',3],dipper:['el Carro de la Osa Mayor',7],
      cross:['la cruz principal de la Cruz del Sur',4],triangle:['el Triángulo de Verano',3]
    }[motif];
    const diff=n-size;
    const text=!n?'Con '+amount(size,'estrella')+' se dibuja '+name+'. Este año no hay repos con commits visibles.':
      !diff?'Una por repo. Justo las que forman '+name+'.':
      'Una por repo. Tienes '+Math.abs(diff)+(diff>0?' más':' menos')+' que las que forman '+name+'.';
    return [amount(n,'estrella'),text];
  }
  if(id==='estacion'){
    const [value,unit,description]={
      orbit:[16,'vuelta','a la Tierra en la Estación Espacial Internacional, a unas 16 órbitas por día.'],
      clock:[2,'vuelta','de la aguja de las horas en un reloj de 12 horas.'],
      beat:[24*60*120,'pulso','de un metrónomo a 120 pulsos por minuto, sin parar ni para dormir.'],
      vinyl:[24*60*45,'vuelta','de un vinilo a 45 rpm, sin levantar la aguja.']
    }[motif];
    return [amount(n*value,unit),description];
  }
  if(motif==='film'){
    const frames=(n/24).toLocaleString('es-ES',{maximumFractionDigits:2});
    return [amount(n,'fotograma'),'Un fotograma por commit. A 24 por segundo, tu película dura '+frames+(n===24?' segundo.':' segundos.')];
  }
  if(motif==='track'){
    const kilometers=(n*.4).toLocaleString('es-ES',{maximumFractionDigits:1});
    return [amount(n,'vuelta'),'Una vuelta por commit en una pista de atletismo de 400 metros. En total, '+kilometers+' km.'];
  }
  const [unit,size,group]={
    book:['página',200,'un libro de 200 páginas'],chess:['casilla',64,'un tablero de ajedrez'],
    guitar:['cuerda',6,'una guitarra de seis cuerdas'],cards:['carta',52,'una baraja de póquer sin comodines']
  }[motif];
  const full=Math.floor(n/size),missing=size-n%size;
  const progress=!full?'Para completar '+group+' '+(missing===1?'falta una':'faltan '+missing)+'.':
    'Puedes completar '+group+' '+amount(full,'vez','veces')+(n%size?' y te '+(n%size===1?'sobra una':'sobran '+n%size):'')+'.';
  return [amount(n,unit),'Una '+unit+' por commit. '+progress];
}
