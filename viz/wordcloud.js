const palette = ['#ff4767','#f4ede3','#c487ff','#ff9d64','#ff91bc'];
export function renderWords(container, words) {
  container.replaceChildren();
  const limit=innerWidth<680||innerHeight<590?9:16;
  for (const [i, {word,count}] of words.slice(1,limit).entries()) {
    const span = document.createElement('span');
    span.className='word';
    span.textContent=word.length>18?word.slice(0,17)+'…':word;
    span.style.color=palette[i%palette.length];
    span.style.fontSize='calc(12px + min(3.4vw, 4.3dvh) * '+count/words[0].count+')';
    span.style.animationDelay=i*55+'ms';
    span.title=word+' · '+count+(count===1?' aparición':' apariciones');
    container.append(span);
  }
}
