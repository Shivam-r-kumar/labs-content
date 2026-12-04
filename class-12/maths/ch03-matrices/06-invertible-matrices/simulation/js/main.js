(() => {
  'use strict';
  const presets={invertible:[[2,1],[1,3]],identity:[[1,0],[0,1]],singular:[[1,2],[2,4]]};
  let A=presets.invertible.map(r=>r.slice());const history=[],preset=document.getElementById('preset');
  const det=m=>m[0][0]*m[1][1]-m[0][1]*m[1][0],fmt=n=>Number(n.toFixed(3)).toString();
  function matrixUI(id,data,editable){
    const host=document.getElementById(id);host.replaceChildren();
    data.flat().forEach((v,k)=>{
      const el=editable?document.createElement('input'):document.createElement('span');
      if(editable){el.type='number';el.step='1';el.value=String(v);el.setAttribute('aria-label',`Edit matrix entry row ${Math.floor(k/2)+1}, column ${k%2+1}`);el.addEventListener('input',()=>{A[Math.floor(k/2)][k%2]=Number(el.value)||0;preset.value='custom';update()})}
      else{el.className='cell';el.textContent=Number.isFinite(v)?fmt(v):'—'}
      host.appendChild(el);
    });
  }
  function update(){
    const d=det(A),invertible=d!==0,inv=invertible?[[A[1][1]/d,-A[0][1]/d],[-A[1][0]/d,A[0][0]/d]]:[[NaN,NaN],[NaN,NaN]];
    const product=invertible?[[A[0][0]*inv[0][0]+A[0][1]*inv[1][0],A[0][0]*inv[0][1]+A[0][1]*inv[1][1]],[A[1][0]*inv[0][0]+A[1][1]*inv[1][0],A[1][0]*inv[0][1]+A[1][1]*inv[1][1]]]:null;
    matrixUI('matrix-a',A,true);matrixUI('matrix-inv',inv,false);
    document.getElementById('det-label').textContent=`det(A) = ${fmt(d)}`;document.getElementById('det').textContent=fmt(d);
    document.getElementById('status').textContent=invertible?'Yes':'No · singular';document.getElementById('status').style.color=invertible?'var(--ok)':'var(--no)';
    document.getElementById('product').textContent=invertible?'I':'Undefined';
    document.getElementById('working').textContent=invertible?`A⁻¹ = (1/${fmt(d)}) [[${A[1][1]}, ${-A[0][1]}], [${-A[1][0]}, ${A[0][0]}]] = [[${inv[0].map(fmt).join(', ')}], [${inv[1].map(fmt).join(', ')}]]. A·A⁻¹ = [[${product[0].map(fmt).join(', ')}], [${product[1].map(fmt).join(', ')}]].`:'det(A) = 0, so A is singular. Its inverse does not exist.';
  }
  preset.addEventListener('change',()=>{if(preset.value==='custom')return;A=presets[preset.value].map(r=>r.slice());update()});
  document.getElementById('reset').addEventListener('click',()=>{preset.value='invertible';A=presets.invertible.map(r=>r.slice());update()});
  function historyRender(){document.getElementById('history').replaceChildren(...history.map((v,i)=>{const d=document.createElement('div');d.textContent=`Trial ${i+1}: ${v}`;return d}))}
  document.getElementById('record').addEventListener('click',()=>{history.push(`det(A)=${fmt(det(A))}; ${det(A)===0?'singular':'inverse exists'}`);if(history.length>5)history.shift();historyRender()});
  document.getElementById('clear').addEventListener('click',()=>{history.length=0;historyRender()});
  document.querySelectorAll('.quiz-options button').forEach(b=>b.addEventListener('click',()=>{const ok=b.dataset.answer==='right',out=document.getElementById('quiz-result');out.textContent=ok?'Correct: a square matrix is invertible when det(A) ≠ 0.':'Not quite. Zero determinant means there is no inverse.';out.style.color=ok?'var(--ok)':'var(--no)'}));
  const guide=document.getElementById('guide-panel'),toggle=document.getElementById('guide-toggle');
  function guideSet(open){guide.classList.toggle('open',open);guide.setAttribute('aria-hidden',String(!open));guide.inert=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'‹':'›'}
  toggle.addEventListener('click',()=>guideSet(guide.getAttribute('aria-hidden')==='true'));document.getElementById('guide-close').addEventListener('click',()=>{guideSet(false);toggle.focus()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){guideSet(false);toggle.focus()}});
  update();
})();
