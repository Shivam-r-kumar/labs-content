(() => {
  'use strict';
  let m=2,n=3,A=[[1,2,3],[4,5,6]];
  const rows=document.getElementById('rows'),cols=document.getElementById('cols'),history=[];
  function grid(id,data,editable){
    const host=document.getElementById(id);host.style.setProperty('--cols',data[0].length);host.replaceChildren();
    data.forEach((row,i)=>row.forEach((v,j)=>{
      if(editable){const input=document.createElement('input');input.type='number';input.step='1';input.value=v;input.setAttribute('aria-label',`Matrix A row ${i+1}, column ${j+1}`);input.addEventListener('input',()=>{A[i][j]=Number(input.value)||0;update()});host.appendChild(input)}
      else{const span=document.createElement('span');span.className='cell';span.textContent=String(v);host.appendChild(span)}
    }));
  }
  function update(){
    const T=Array.from({length:n},(_,j)=>Array.from({length:m},(_,i)=>A[i][j]));
    grid('matrix-a',A,true);grid('matrix-t',T,false);
    document.getElementById('order-label').textContent=`${m}×${n} → ${n}×${m}`;
    document.getElementById('order-a').textContent=`${m} × ${n}`;
    document.getElementById('order-t').textContent=`${n} × ${m}`;
    document.getElementById('double').textContent='A';
  }
  rows.addEventListener('change',()=>{const next=Number(rows.value);A=Array.from({length:next},(_,i)=>Array.from({length:n},(_,j)=>A[i]?.[j]??0));m=next;update()});
  cols.addEventListener('change',()=>{const next=Number(cols.value);A=A.map(row=>Array.from({length:next},(_,j)=>row[j]??0));n=next;update()});
  document.getElementById('reset').addEventListener('click',()=>{m=2;n=3;A=[[1,2,3],[4,5,6]];rows.value='2';cols.value='3';update()});
  function historyRender(){document.getElementById('history').replaceChildren(...history.map((v,i)=>{const d=document.createElement('div');d.textContent=`Trial ${i+1}: ${v}`;return d}))}
  document.getElementById('record').addEventListener('click',()=>{history.push(`${m}×${n} transposed to ${n}×${m}; (Aᵀ)ᵀ = A`);if(history.length>5)history.shift();historyRender()});
  document.getElementById('clear').addEventListener('click',()=>{history.length=0;historyRender()});
  document.querySelectorAll('.quiz-options button').forEach(b=>b.addEventListener('click',()=>{const ok=b.dataset.answer==='right',out=document.getElementById('quiz-result');out.textContent=ok?'Correct: transpose swaps rows and columns.':'Not quite. The transpose reverses the order dimensions m × n to n × m.';out.style.color=ok?'var(--ok)':'var(--no)'}));
  const guide=document.getElementById('guide-panel'),toggle=document.getElementById('guide-toggle');
  function guideSet(open){guide.classList.toggle('open',open);guide.setAttribute('aria-hidden',String(!open));guide.inert=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'‹':'›'}
  toggle.addEventListener('click',()=>guideSet(guide.getAttribute('aria-hidden')==='true'));document.getElementById('guide-close').addEventListener('click',()=>{guideSet(false);toggle.focus()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){guideSet(false);toggle.focus()}});
  update();
})();
