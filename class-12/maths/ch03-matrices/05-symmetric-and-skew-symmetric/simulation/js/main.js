(() => {
  'use strict';
  const presets={
    symmetric:[[1,2,3],[2,4,5],[3,5,6]],
    skew:[[0,2,-1],[-2,0,4],[1,-4,0]],
    general:[[1,2,0],[3,4,1],[2,0,5]]
  };
  let A=presets.symmetric.map(r=>r.slice());const history=[],preset=document.getElementById('preset');
  function transpose(m){return m[0].map((_,j)=>m.map(row=>row[j]))}
  function matrixUI(id,data,editable){
    const host=document.getElementById(id);host.style.setProperty('--cols',data[0].length);host.replaceChildren();
    data.forEach((row,i)=>row.forEach((v,j)=>{
      if(editable){const input=document.createElement('input');input.type='number';input.step='1';input.value=v;input.setAttribute('aria-label',`Edit matrix entry row ${i+1}, column ${j+1}`);input.addEventListener('input',()=>{A[i][j]=Number(input.value)||0;preset.value='custom';update()});host.appendChild(input)}
      else{const span=document.createElement('span');span.className='cell';span.textContent=String(v);host.appendChild(span)}
    }));
  }
  function update(){
    const T=transpose(A),symmetric=A.every((r,i)=>r.every((v,j)=>v===T[i][j])),skew=A.every((r,i)=>r.every((v,j)=>v===-T[i][j]));
    const S=A.map((r,i)=>r.map((v,j)=>(v+T[i][j])/2)),K=A.map((r,i)=>r.map((v,j)=>(v-T[i][j])/2));
    matrixUI('matrix-a',A,true);matrixUI('matrix-t',T,false);
    document.getElementById('type-label').textContent=symmetric?'Symmetric':skew?'Skew-symmetric':'Neither';
    document.getElementById('symmetric').textContent=symmetric?'Yes':'No';document.getElementById('skew').textContent=skew?'Yes':'No';
    document.getElementById('s-part').textContent=`${S.flat().map(v=>Number(v.toFixed(2))).join(', ')}`;
    document.getElementById('decomposition').textContent=`S = ½(A + Aᵀ) = [[${S.map(r=>r.map(v=>Number(v.toFixed(2))).join(', ')).join('], [')}]] is symmetric.`;
    document.getElementById('k-part').textContent=`K = ½(A − Aᵀ) = [[${K.map(r=>r.map(v=>Number(v.toFixed(2))).join(', ')).join('], [')}]] is skew-symmetric.`;
  }
  preset.addEventListener('change',()=>{if(preset.value==='custom')return;A=presets[preset.value].map(r=>r.slice());update()});
  document.getElementById('reset').addEventListener('click',()=>{preset.value='symmetric';A=presets.symmetric.map(r=>r.slice());update()});
  function historyRender(){document.getElementById('history').replaceChildren(...history.map((v,i)=>{const d=document.createElement('div');d.textContent=`Trial ${i+1}: ${v}`;return d}))}
  document.getElementById('record').addEventListener('click',()=>{history.push(`A is ${document.getElementById('type-label').textContent}; A = S + K`);if(history.length>5)history.shift();historyRender()});
  document.getElementById('clear').addEventListener('click',()=>{history.length=0;historyRender()});
  document.querySelectorAll('.quiz-options button').forEach(b=>b.addEventListener('click',()=>{const ok=b.dataset.answer==='right',out=document.getElementById('quiz-result');out.textContent=ok?'Correct: aᵢᵢ = −aᵢᵢ, so each diagonal entry is zero.':'Not quite. A skew-symmetric matrix equals the negative of its transpose, including on the diagonal.';out.style.color=ok?'var(--ok)':'var(--no)'}));
  const guide=document.getElementById('guide-panel'),toggle=document.getElementById('guide-toggle');
  function guideSet(open){guide.classList.toggle('open',open);guide.setAttribute('aria-hidden',String(!open));guide.inert=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'‹':'›'}
  toggle.addEventListener('click',()=>guideSet(guide.getAttribute('aria-hidden')==='true'));document.getElementById('guide-close').addEventListener('click',()=>{guideSet(false);toggle.focus()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){guideSet(false);toggle.focus()}});
  update();
})();
