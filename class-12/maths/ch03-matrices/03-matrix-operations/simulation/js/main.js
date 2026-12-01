(() => {
  'use strict';
  const examples={
    add:{compatible:{a:[[1,2],[0,1]],b:[[2,1],[1,0]]},incompatible:{a:[[1,2],[0,1]],b:[[2,1,3],[1,0,2]]}},
    scalar:{compatible:{a:[[1,2,0],[0,1,3]],b:[[2,1,1],[1,0,2]]},incompatible:{a:[[1,2,0],[0,1,3]],b:[[2,1],[1,0]]}},
    multiply:{compatible:{a:[[1,2,0],[0,1,3]],b:[[2,1],[1,0],[1,2]]},incompatible:{a:[[1,2,0],[0,1,3]],b:[[2,1],[1,0]]}}
  };
  let A=examples.add.compatible.a.map(r=>r.slice()),B=examples.add.compatible.b.map(r=>r.slice());
  const op=document.getElementById('operation'),preset=document.getElementById('preset'),host=document.getElementById('matrix-controls'),view=document.getElementById('operation-view'),history=[];
  function makeMatrix(r,c,fill=0){return Array.from({length:r},()=>Array(c).fill(fill))}
  function inputMatrix(name,data){
    const wrap=document.createElement('div');const title=document.createElement('h3');title.textContent=`Matrix ${name} · ${data.length}×${data[0].length}`;wrap.appendChild(title);
    const grid=document.createElement('div');grid.className='matrix';grid.style.setProperty('--cols',data[0].length);
    data.forEach((row,i)=>row.forEach((v,j)=>{const el=document.createElement('input');el.type='number';el.step='1';el.value=v;el.setAttribute('aria-label',`Matrix ${name} row ${i+1}, column ${j+1}`);el.addEventListener('input',()=>{data[i][j]=Number(el.value)||0;preset.value='custom';update(true)});grid.appendChild(el)}));
    wrap.appendChild(grid);return wrap;
  }
  function displayMatrix(name,data){
    const wrap=document.createElement('div');const title=document.createElement('h3');title.textContent=`Matrix ${name} · ${data.length}×${data[0].length}`;wrap.appendChild(title);
    const grid=document.createElement('div');grid.className='matrix result';grid.style.setProperty('--cols',data[0].length);
    data.forEach(row=>row.forEach(value=>{const cell=document.createElement('span');cell.className='cell';cell.textContent=String(value);grid.appendChild(cell)}));
    wrap.appendChild(grid);return wrap;
  }
  function resultGrid(matrix){
    const wrap=document.createElement('div');const title=document.createElement('h3');title.textContent=`Result · ${matrix.length}×${matrix[0].length}`;wrap.appendChild(title);
    const grid=document.createElement('div');grid.className='matrix result';grid.style.setProperty('--cols',matrix[0].length);
    matrix.forEach(row=>row.forEach(v=>{const cell=document.createElement('span');cell.className='cell';cell.textContent=Number.isInteger(v)?String(v):Number(v.toFixed(3)).toString();grid.appendChild(cell)}));wrap.appendChild(grid);return wrap;
  }
  function compute(){
    if(op.value==='add'){
      if(A.length!==B.length||A[0].length!==B[0].length)return {error:'Addition is undefined: A and B must have the same order.'};
      return {matrix:A.map((r,i)=>r.map((v,j)=>v+B[i][j]))};
    }
    if(op.value==='scalar'){const k=Number(document.getElementById('scalar').value)||0;return {matrix:A.map(r=>r.map(v=>v*k))}}
    if(A[0].length!==B.length)return {error:`AB is undefined: columns of A (${A[0].length}) must equal rows of B (${B.length}).`};
    const result=makeMatrix(A.length,B[0].length);
    for(let i=0;i<A.length;i++)for(let j=0;j<B[0].length;j++)for(let k=0;k<B.length;k++)result[i][j]+=A[i][k]*B[k][j];
    return {matrix:result};
  }
  function update(preserveControls=false){
    const kind=op.value,product=compute();
    document.getElementById('scalar-field').hidden=kind!=='scalar';
    document.getElementById('preset-field').hidden=kind==='scalar';
    document.getElementById('operation-label').textContent=kind==='add'?'A + B':kind==='scalar'?'kA':'AB';
    document.getElementById('visual-hint').textContent=kind==='add'?'Addition is entry-by-entry and requires equal matrix orders.':kind==='scalar'?'Multiply every entry of A by the scalar k.':'For AB, the inner dimensions must match; the outer dimensions give the result order.';
    document.getElementById('input-orders').textContent=kind==='scalar'?`${A.length}×${A[0].length}`:`${A.length}×${A[0].length} and ${B.length}×${B[0].length}`;
    document.getElementById('defined').textContent=product.error?'No':'Yes';
    document.getElementById('defined').style.color=product.error?'var(--no)':'var(--ok)';
    document.getElementById('result-order').textContent=product.matrix?`${product.matrix.length}×${product.matrix[0].length}`:'—';
    document.getElementById('working').textContent=product.error|| (kind==='add'?'Add corresponding entries to form A + B.':kind==='scalar'?`Multiply each entry by k = ${Number(document.getElementById('scalar').value)||0}.`:'Each result entry is a row of A dotted with a column of B.');
    if(!preserveControls){host.replaceChildren(inputMatrix('A',A));if(kind!=='scalar')host.appendChild(inputMatrix('B',B))}
    view.replaceChildren(displayMatrix('A',A));
    if(kind!=='scalar'){const sign=document.createElement('span');sign.className='operator';sign.textContent=kind==='add'?'+':'×';view.appendChild(sign);view.appendChild(displayMatrix('B',B))}
    const arrow=document.createElement('span');arrow.className='operator';arrow.textContent='=';view.appendChild(arrow);
    if(product.error){const error=document.createElement('div');error.className='error';error.textContent=product.error;view.appendChild(error)}else view.appendChild(resultGrid(product.matrix));
  }
  function loadExample(kind){const example=examples[op.value][kind];A=example.a.map(r=>r.slice());B=example.b.map(r=>r.slice())}
  op.addEventListener('change',()=>{preset.value='compatible';loadExample('compatible');update()});
  preset.addEventListener('change',()=>{if(preset.value==='custom')return;loadExample(preset.value);update()});
  document.getElementById('scalar').addEventListener('input',()=>update(true));
  document.getElementById('reset').addEventListener('click',()=>{op.value='add';preset.value='compatible';loadExample('compatible');document.getElementById('scalar').value='2';update()});
  function historyRender(){document.getElementById('history').replaceChildren(...history.map((v,i)=>{const d=document.createElement('div');d.textContent=`Trial ${i+1}: ${v}`;return d}))}
  document.getElementById('record').addEventListener('click',()=>{const result=compute();history.push(`${document.getElementById('operation-label').textContent}: ${result.error||`result ${result.matrix.length}×${result.matrix[0].length}`}`);if(history.length>5)history.shift();historyRender()});
  document.getElementById('clear').addEventListener('click',()=>{history.length=0;historyRender()});
  document.querySelectorAll('.quiz-options button').forEach(b=>b.addEventListener('click',()=>{const ok=b.dataset.answer==='right',out=document.getElementById('quiz-result');out.textContent=ok?'Correct: the inner dimensions must match for matrix multiplication.':'Not quite. Match the number of columns in A with the number of rows in B.';out.style.color=ok?'var(--ok)':'var(--no)'}));
  const guide=document.getElementById('guide-panel'),toggle=document.getElementById('guide-toggle');
  function guideSet(open){guide.classList.toggle('open',open);guide.setAttribute('aria-hidden',String(!open));guide.inert=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'‹':'›'}
  toggle.addEventListener('click',()=>guideSet(guide.getAttribute('aria-hidden')==='true'));document.getElementById('guide-close').addEventListener('click',()=>{guideSet(false);toggle.focus()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){guideSet(false);toggle.focus()}});
  update();
})();
