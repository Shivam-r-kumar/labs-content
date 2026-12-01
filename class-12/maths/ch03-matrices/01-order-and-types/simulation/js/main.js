(() => {
  'use strict';
  let m = 3, n = 3, data = [[1,0,0],[0,1,0],[0,0,1]];
  const grid = document.getElementById('matrix'), rows = document.getElementById('rows'), cols = document.getElementById('cols'), preset = document.getElementById('preset'), history = [];
  function same(x,y){return JSON.stringify(x)===JSON.stringify(y)}
  function classify(){
    const square=m===n, zero=data.every(row=>row.every(v=>v===0)), diagonal=square&&data.every((row,i)=>row.every((v,j)=>i===j||v===0));
    const scalar=diagonal&&data.every((row,i)=>row[i]===data[0][0]);
    const identity=square&&same(data,Array.from({length:m},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0)));
    const upper=square&&data.every((row,i)=>row.every((v,j)=>i<=j||v===0)), lower=square&&data.every((row,i)=>row.every((v,j)=>i>=j||v===0));
    const types=[]; if(square)types.push('Square');if(zero)types.push('Zero');if(diagonal)types.push('Diagonal');if(scalar)types.push('Scalar');if(identity)types.push('Identity');if(upper&&!diagonal)types.push('Upper triangular');if(lower&&!diagonal)types.push('Lower triangular');if(!types.length)types.push(square?'Square':'Rectangular');
    return {square,zero,diagonal,scalar,identity,upper,lower,types};
  }
  function draw(){
    grid.style.setProperty('--cols',n);grid.replaceChildren();
    data.forEach((row,i)=>row.forEach((v,j)=>{const input=document.createElement('input');input.type='number';input.step='1';input.value=String(v);input.setAttribute('aria-label',`Matrix entry row ${i+1}, column ${j+1}`);input.addEventListener('input',()=>{data[i][j]=Number(input.value)||0;preset.value='custom';update()});grid.appendChild(input)}));
  }
  function makePattern(kind){
    data=Array.from({length:m},(_,i)=>Array.from({length:n},(_,j)=>{
      if(kind==='zero')return 0;if(kind==='ones')return 1;
      if(kind==='identity')return m===n&&i===j?1:0;
      if(kind==='diagonal')return i===j?(i+1)*2:0;
      return 0;
    }));draw();update();
  }
  function update(){
    const c=classify();document.getElementById('order-label').textContent=`${m} × ${n}`;document.getElementById('order').textContent=`${m} × ${n}`;document.getElementById('shape').textContent=c.square?'Square':'Rectangular';document.getElementById('types').textContent=c.types.join(' · ');
    document.getElementById('explanation').textContent=`This ${m} × ${n} matrix is ${c.types.join(', ').toLowerCase()}. ${c.square?'A square matrix has the same number of rows and columns.':'Its row and column counts differ, so square-only types do not apply.'}`;
  }
  rows.addEventListener('change',()=>{m=Number(rows.value);data=Array.from({length:m},(_,i)=>Array.from({length:n},(_,j)=>data[i]?.[j]??0));preset.value='custom';draw();update()});
  cols.addEventListener('change',()=>{n=Number(cols.value);data=data.map(row=>Array.from({length:n},(_,j)=>row[j]??0));preset.value='custom';draw();update()});
  preset.addEventListener('change',()=>{if(preset.value!=='custom')makePattern(preset.value)});
  document.getElementById('reset').addEventListener('click',()=>{m=3;n=3;rows.value='3';cols.value='3';preset.value='identity';makePattern('identity')});
  function historyRender(){document.getElementById('history').replaceChildren(...history.map((v,i)=>{const d=document.createElement('div');d.textContent=`Trial ${i+1}: ${v}`;return d}))}
  document.getElementById('record').addEventListener('click',()=>{history.push(`${m} × ${n}; ${classify().types.join(', ')}`);if(history.length>5)history.shift();historyRender()});
  document.getElementById('clear').addEventListener('click',()=>{history.length=0;historyRender()});
  document.querySelectorAll('.quiz-options button').forEach(b=>b.addEventListener('click',()=>{const ok=b.dataset.answer==='right';const out=document.getElementById('quiz-result');out.textContent=ok?'Correct: a square matrix has equal row and column counts.':'Not quite. The order is rows × columns; square matrices have m = n.';out.style.color=ok?'var(--ok)':'var(--no)'}));
  const guide=document.getElementById('guide-panel'),toggle=document.getElementById('guide-toggle');
  function guideSet(open){guide.classList.toggle('open',open);guide.setAttribute('aria-hidden',String(!open));guide.inert=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'‹':'›'}
  toggle.addEventListener('click',()=>guideSet(guide.getAttribute('aria-hidden')==='true'));document.getElementById('guide-close').addEventListener('click',()=>{guideSet(false);toggle.focus()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){guideSet(false);toggle.focus()}});
  draw();update();
})();
