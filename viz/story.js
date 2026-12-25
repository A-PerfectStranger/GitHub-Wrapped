// One score drives the visuals, soundtrack and accessible navigation.
export const score = [
  ['resumen','ignicion','Commits',120,'#ff633f'],
  ['paris','vertigo','Escalones',120,'#ffc660'],
  ['equipo','enlace','Colaboración',100,'#caff50'],
  ['linea','racha','Calendario',120,'#c6a7ff'],
  ['estacion','gravedad','Racha en órbita',120,'#92ceff'],
  ['horario','desvelo','Hora punta',80,'#65e5fc'],
  ['finde','domingo','Fin de semana',100,'#ff9273'],
  ['lenguajes','prisma','Lenguajes',160,'#ffb75c'],
  ['frase','glifo','Frase más común',120,'#ff6581'],
  ['identidad','pulso','Personalidad',100,'#ff99ba'],
  ['planetas','eclipse','Planetas',80,'#eeae73'],
  ['galaxia','orbita','Explorar el universo',120,'#83f4ee']
].map(([id,track,label,bpm,color])=>({id,track,label,bpm,color}));

export function amount(n,one,many=one+'s'){
  return n.toLocaleString('es-ES')+' '+(n===1?one:many);
}
export function stairs(n){
  const laps=Math.floor(n/1665),left=1665-n%1665;
  if(!n)return 'La Torre Eiffel tiene 1665 escalones. Hoy vamos en ascensor.';
  if(!laps)return 'Con un escalón por commit, te '+(left===1?'faltaría uno':'faltarían '+left)+' para subir los 1665 de la Torre Eiffel. ¿Día de piernas?';
  return 'Con un escalón por commit, subirías la Torre Eiffel '+amount(laps,'vez','veces')+' completa'+(laps===1?'':'s')+'. Tus gemelos agradecen el teclado.';
}
export function piano(n){
  if(!n)return 'Tu teclado descansó el fin de semana. El del piano también.';
  if(n===88)return 'Una tecla por commit y tienes las 88 de un piano. Ya puedes dar el concierto.';
  if(n<88)return 'Con una tecla por commit te '+(n===87?'falta una':'faltan '+(88-n))+' para las 88 de un piano. El lunes ensayamos.';
  return 'A una tecla por commit, llenarías '+amount(Math.floor(n/88),'piano')+' de 88 teclas. El vecino pide auriculares.';
}
export function refrain(phrase){
  if(!phrase)return ['Sin estribillo','No hay suficientes títulos de commits para encontrar una frase.','Tu pulpo sigue esperando la letra.'];
  const {text,count}=phrase;
  if(count===1)return ['«'+text+'»','Una frase de tus commits. Ninguna se repitió.','Ni un bis. Un pulpo tiene tres corazones y acabas de romperle los tres.'];
  const hearts=count%3,animals=Math.floor(count/3);
  const joke=animals?'Un pulpo tiene tres corazones. A uno por repetición, te alcanza para '+amount(animals,'pulpo')+(hearts?' y te '+(hearts===1?'sobra uno':'sobran dos'):' exactos')+'.':
    'Dos repeticiones, dos corazones. A un pulpo todavía le faltaría uno.';
  return ['«'+text+'»','Tu frase más común apareció en '+amount(count,'commit')+'.',joke];
}
export function planets(n){
  if(!n)return 'No encontramos repos con commits. Tu estrella tiene sitio para el primero.';
  if(n===8)return 'Empate con el sistema solar. Con la ventaja de que tú puedes añadir otro mañana.';
  if(n<8)return 'Te '+(n===7?'falta uno':'faltan '+(8-n))+' para igualar los ocho del sistema solar. Plutón pide una revisión.';
  return 'Tienes '+(n-8)+' más que los ocho del sistema solar. Plutón quiere hacer un fork.';
}
