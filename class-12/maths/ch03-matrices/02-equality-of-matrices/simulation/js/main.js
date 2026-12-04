(() => {
  'use strict';
  const examples={
    equal:{a:[[1,2],[3,4]],b:[[1,2],[3,4]]},
    entry:{a:[[1,2],[3,4]],b:[[1,2],[3,5]]},
    order:{a:[[1,2],[3,4]],b:[[1,2,3],[4,5,6]]}
  };
  let A=examples.equal.a.map(r=>r.slice()),B=examples.equal.b.map(r=>r.slice());
  const history=[],preset=document.getElementById('preset');
  function matrixUI(id,data,label){
    const host=document.getElementById(id);host.style.setProperty('--cols',data[0].length);host.replaceChildren();
    data.forEach((row,i)=>row.forEach((v,j)=>{const input=document.createElement('input');input.type='number';input.step='1';input.value=v;input.setAttribute('aria-label',`${label} row ${i+1}, column ${j+1}`);input.addEventListener('input',()=>{data[i][j]=Number(input.value)||0;preset.value='custom';update()});host.appendChild(input)}));
  }
  function update(){
    matrixUI('matrix-a',A,'Matrix A');matrixUI('matrix-b',B,'Matrix B');
    const sameOrder=A.length===B.length&&A[0].length===B[0].length;
    const matches=sameOrder?A.every((row,i)=>row.every((v,j)=>v===B[i][j])):false;
    document.getElementById('size-label').textContent=`A: ${A.length}×${A[0].length} · B: ${B.length}×${B[0].length}`;
    document.getElementById('same-order').textContent=sameOrder?'Yes':'No';
    document.getElementById('matching').textContent=sameOrder?`${A.flat().filter((v,k)=>v===B.flat()[k]).length} / ${A.flat().length}`:'Not comparable';
    document.getElementById('result').textContent=matches?'A = B':'A ≠ B';
    document.getElementById('comparison').textContent=matches?'=':'≠';
    document.getElementById('explanation').textContent=!sameOrder?'The orders differ, so the matrices cannot be equal.':matches?'The orders match and every corresponding entry matches. Therefore A = B.':'The orders match, but at least one pair of corresponding entries differs. Therefore A ≠ B.';
  }
  preset.addEventListener('change',()=>{if(preset.value==='custom')return;A=examples[preset.value].a.map(r=>r.slice());B=examples[preset.value].b.map(r=>r.slice());update()});
  document.getElementById('reset').addEventListener('click',()=>{preset.value='equal';A=examples.equal.a.map(r=>r.slice());B=examples.equal.b.map(r=>r.slice());update()});
  function historyRender(){document.getElementById('history').replaceChildren(...history.map((v,i)=>{const d=document.createElement('div');d.textContent=`Trial ${i+1}: ${v}`;return d}))}
  document.getElementById('record').addEventListener('click',()=>{history.push(`${A.length}×${A[0].length} and ${B.length}×${B[0].length}: ${document.getElementById('result').textContent}`);if(history.length>5)history.shift();historyRender()});
  document.getElementById('clear').addEventListener('click',()=>{history.length=0;historyRender()});
  document.querySelectorAll('.quiz-options button').forEach(b=>b.addEventListener('click',()=>{const ok=b.dataset.answer==='right',out=document.getElementById('quiz-result');out.textContent=ok?'Correct: equality requires the same order and every matching entry.':'Not quite. First check dimensions; then compare corresponding entries.';out.style.color=ok?'var(--ok)':'var(--no)'}));
  const guide=document.getElementById('guide-panel'),toggle=document.getElementById('guide-toggle');
  function guideSet(open){guide.classList.toggle('open',open);guide.setAttribute('aria-hidden',String(!open));guide.inert=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'‹':'›'}
  toggle.addEventListener('click',()=>guideSet(guide.getAttribute('aria-hidden')==='true'));document.getElementById('guide-close').addEventListener('click',()=>{guideSet(false);toggle.focus()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){guideSet(false);toggle.focus()}});
  update();
})();
