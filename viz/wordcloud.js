const palette = ['#62ffda','#74cfff','#da94ff','#ffad97','#b2b9ff'];
export function renderWords(container, words) {
  container.replaceChildren();
  if (!words.length) { container.textContent = 'Sin palabras frecuentes en esta muestra.'; return; }
  for (const [i, {word,count}] of words.slice(0,32).entries()) {
    const span = document.createElement('span');
    span.className='word';
    span.textContent = word;
    span.style.color = palette[i%palette.length];
    span.style.fontSize = 'calc(15px + min(5vw, 56px) * '+(count/words[0].count)+')';
    span.style.animationDelay = i*35+'ms';
    span.title = count + ' apariciones';
    container.append(span);
  }
}
