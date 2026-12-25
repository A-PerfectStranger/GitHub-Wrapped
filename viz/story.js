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
  ['galaxia','orbita','Explorar el universo',120,'#83f4ee']
].map(([id,track,label,bpm,color])=>({id,track,label,bpm,color}));

export function amount(n,one,many=one+'s'){
  return n.toLocaleString('es-ES')+' '+(n===1?one:many);
}
export function stairs(n,alternate=false){
  const laps=Math.floor(n/1665),left=1665-n%1665;
  if(alternate&&!laps)return 'A un escalón por commit, ya llevas el '+Math.floor(n*100/1665)+'% de los 1665 escalones de la Torre Eiffel.';
  if(alternate)return 'A un escalón por commit, la cuenta marca '+amount(laps,'subida completa','subidas completas')+' a la Torre Eiffel. Para la siguiente '+(left===1?'falta un escalón':'faltan '+amount(left,'escalón','escalones'))+'.';
  if(!n)return 'La Torre Eiffel tiene 1665 escalones. Hoy vamos en ascensor.';
  if(!laps)return 'Con un escalón por commit, te '+(left===1?'faltaría uno':'faltarían '+left)+' para subir los 1665 de la Torre Eiffel. ¿Día de piernas?';
  return 'Con un escalón por commit, subirías la Torre Eiffel '+amount(laps,'vez','veces')+' completa'+(laps===1?'':'s')+'. Tus gemelos agradecen el teclado.';
}
export function piano(n,weekdays=false){
  if(weekdays){
    if(!n)return 'En esta muestra, el piano solo sonó el fin de semana.';
    if(n<=88)return 'Una tecla por commit. Eso cubre el '+Math.round(n*100/88)+'% de un piano de 88 teclas.';
    return 'A una tecla por commit, ya tienes '+amount(Math.floor(n/88),'piano')+' de 88 teclas y '+amount(n%88,'tecla')+' para el siguiente.';
  }
  if(!n)return 'En la muestra no hay commits de fin de semana. El piano descansa.';
  if(n===88)return 'Una tecla por commit y tienes las 88 de un piano. Ya puedes dar el concierto.';
  if(n<88)return 'Con una tecla por commit te '+(n===87?'falta una':'faltan '+(88-n))+' para las 88 de un piano. El lunes ensayamos.';
  return 'A una tecla por commit, llenarías '+amount(Math.floor(n/88),'piano')+' de 88 teclas. El vecino pide auriculares.';
}
export function refrain(phrase,mostCommon=true,turn=0){
  if(!phrase)return turn%2?['Sin letra','No encontramos una frase en los títulos disponibles.','Esta vez toca un solo instrumental.']:
    ['Sin estribillo','Sin frases de dos a seis palabras en la muestra.','Tu pulpo sigue esperando la letra.'];
  const {text,count}=phrase;
  if(count===1){
    const frequency=mostCommon?'Una frase de tus commits. Ninguna se repitió.':'Esta frase aparece en un solo título de la muestra.';
    return ['«'+text+'»',frequency,turn%2?'Una sola toma. Sin estribillo.':'Ni un bis. Un pulpo tiene tres corazones y acabas de romperle los tres.'];
  }
  const hearts=count%3,animals=Math.floor(count/3);
  const joke=animals?'Un pulpo tiene tres corazones. A uno por repetición, te alcanza para '+amount(animals,'pulpo')+(hearts?' y te '+(hearts===1?'sobra uno':'sobran dos'):'')+'.':
    'Dos repeticiones, dos corazones. A un pulpo todavía le faltaría uno.';
  const frequency=(mostCommon?'Una de las frases más frecuentes. Aparece en ':'Esta frase apareció en ')+amount(count,'commit')+'.';
  return ['«'+text+'»',frequency,turn%2?'A un latido por título, el ritmo suma '+amount(count,'latido')+'.':joke];
}
export function planets(n){
  if(!n)return 'No encontramos repos con commits. Tu estrella tiene sitio para el primero.';
  if(n===8)return 'Empate con el sistema solar. Con la ventaja de que tú puedes añadir otro mañana.';
  if(n<8)return 'Te '+(n===7?'falta uno':'faltan '+(8-n))+' para igualar los ocho del sistema solar. Plutón pide una revisión.';
  return 'Tienes '+(n-8)+' más que los ocho del sistema solar. Plutón quiere hacer un fork.';
}
