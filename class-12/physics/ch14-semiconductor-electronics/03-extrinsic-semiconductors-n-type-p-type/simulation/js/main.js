(() => {
  const title = document.querySelector('h1').textContent.toLowerCase();
  const topics = [
    { key:'classify', match:'classification', title:'Classification of solids', tabs:['Metal','Semiconductor','Insulator'], controls:[['Temperature','Temperature, K'],['Carrier density','Relative carrier concentration'],['Band gap','Energy gap, eV']], buttons:['Metal','Semiconductor','Insulator'], labels:['Material','Band gap Eg','Conductivity'], notes:'Metals have overlapping bands, semiconductors have a small forbidden gap, and insulators have a large gap.' },
    { key:'intrinsic', match:'intrinsic', title:'Intrinsic semiconductor', tabs:['Cool · 200 K','Room temperature','Warm · 600 K'], controls:[['Temperature','Temperature, K'],['Band gap','Band gap, eV'],['Carrier density','Relative carrier density']], buttons:['Cool','Room temperature','Warm'], labels:['Temperature','Electron–hole pairs','Conductivity'], notes:'Thermal energy promotes electrons across the band gap, creating equal numbers of electrons and holes.' },
    { key:'extrinsic', match:'extrinsic', title:'Extrinsic semiconductor', tabs:['n-type · donor','p-type · acceptor'], controls:[['Concentration','Dopant concentration'],['Temperature','Temperature, K'],['Carrier density','Relative mobile carriers']], buttons:['n-type · donor','p-type · acceptor'], labels:['Dopant type','Majority carrier','Dopant concentration'], notes:'Donors supply free electrons (n-type); acceptors create holes (p-type). The dopant charge remains fixed in the lattice.' },
    { key:'junction', match:'junction', title:'p–n junction formation', tabs:['Before contact','Diffusion','Equilibrium'], controls:[['Doping','Dopant concentration'],['Temperature','Temperature, K'],['Time','Diffusion progress']], buttons:['Start diffusion','Equilibrium'], labels:['Depletion width','Built-in field','Junction state'], notes:'Diffusion and recombination leave fixed ions. Their electric field opposes further diffusion; at equilibrium drift balances diffusion.' },
    { key:'diode', match:'diode — forward', title:'Diode bias', tabs:['Forward bias','Reverse bias'], controls:[['Applied voltage','Applied voltage, V'],['Doping','Relative doping concentration'],['Temperature','Temperature, K']], buttons:['Forward bias','Reverse bias'], labels:['Bias mode','Diode voltage Vd','Diode current Id'], notes:'Forward bias narrows the depletion region and permits current above the silicon knee (~0.7 V). Reverse bias widens it and permits only small leakage.' },
    { key:'rectifier', match:'rectifier', title:'Diode rectifier', tabs:['Half-wave','Full-wave bridge'], controls:[['Input frequency','Frequency, Hz'],['Input amplitude','Peak voltage, V'],['Load resistance','Relative resistance']], buttons:['Half-wave','Full-wave'], labels:['Input frequency','Output waveform','Ripple frequency'], notes:'The diode passes one polarity. A bridge full-wave rectifier flips the negative half-cycles, doubling ripple frequency.' }
  ];
  const cfg = topics.find(t => title.includes(t.match)) || topics[0];
  const oldTitle = document.querySelector('h1').textContent;
  const tabs = document.querySelector('.tabs');
  tabs.setAttribute('role','group'); tabs.setAttribute('aria-label','Select experiment');
  tabs.innerHTML = `<span class="selector-label">Experiment:</span>`+cfg.tabs.map((s,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===0}">${s}</button>`).join('');
  const main = document.querySelector('main');
  main.innerHTML = `<section class="act"><div class="stage"><canvas id="lab" aria-label="Live diagram for ${oldTitle}"></canvas></div><aside class="panel"><div class="card"><h2>${cfg.title}</h2>${cfg.controls.map((c,i)=>`<label class="field">${c[0]} <output id="v${i}"></output><input id="c${i}" type="range" min="1" max="10" step="1" value="5" aria-label="${c[1]}"></label>`).join('')}<div class="btns"><button id="animate" class="primary">Run simulation</button><button id="reset" class="ghost">Reset</button></div></div><div class="card readout"><h2>Live readings</h2>${cfg.labels.map((s,i)=>`<div class="row${i===2?' total':''}"><span>${s}</span><b id="r${i}"></b></div>`).join('')}<div id="formula" class="formula"></div></div><div class="card note"><h3>What to notice</h3><p>${cfg.notes}</p></div></aside></section>`;
  document.querySelector('footer').innerHTML = '<span><i class="dot"></i> Electron / n-type</span><span><i class="dot y"></i> Hole / p-type</span><span>Class 12 Physics · Chapter 14</span>';
  const canvas=document.getElementById('lab'),ctx=canvas.getContext('2d'), sliders=[...document.querySelectorAll('input[type=range]')];
  let choice=0,step=0,running=false,time=0;
  const C={blue:'#002147',blue2:'#0a3a73',red:'#DC143C',yellow:'#FFC20E',pale:'#eef2f8',muted:'#5a6b84',electron:'#1f74d6'};
  function size(){const d=devicePixelRatio||1,b=canvas.getBoundingClientRect();canvas.width=Math.max(1,b.width*d);canvas.height=Math.max(1,b.height*d);ctx.setTransform(d,0,0,d,0,0);draw()}
  function text(s,x,y,size=14,color=C.blue,bold=false,align='center'){ctx.fillStyle=color;ctx.font=`${bold?'700 ':''}${size}px system-ui,Segoe UI,Arial`;ctx.textAlign=align;ctx.fillText(s,x,y)}
  function line(x,y,X,Y,color=C.blue,w=2){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
  function dot(x,y,color,r=6,label=''){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();if(label)text(label,x,y+4,10,'#fff',true)}
  function chip(x,y,label,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();text(label,x,y+4,10,'#fff',true)}
  function update(){let v=sliders.map(x=>+x.value);const [a=5,b=5,c=5]=v;sliders.forEach((s,i)=>{s.style.setProperty('--pct',((+s.value-+s.min)/(+s.max-+s.min)*100)+'%');let shown=s.value;if(cfg.key==='classify'&&i===0)shown=(160+40*a)+' K';if(cfg.key==='intrinsic'&&i===0)shown=(150+50*a)+' K';if(cfg.key==='intrinsic'&&i===1)shown=(.4+b*.1).toFixed(1)+' eV';if(cfg.key==='extrinsic'&&i===0)shown=(a*1e14).toExponential(1)+' cm⁻³';if(cfg.key==='junction'&&i===0)shown=(a*1e14).toExponential(1)+' cm⁻³';if(cfg.key==='diode'&&i===0)shown=(((a-1)*.12)*(choice?-1:1)).toFixed(2)+' V';if(cfg.key==='rectifier'&&i===0)shown=(20+a*10)+' Hz';document.getElementById('v'+i).textContent=shown});let r1,r2,r3,formula='';
    if(cfg.key==='classify'){r1=['Metal','Semiconductor','Insulator'][choice];r2=choice===0?'Bands overlap':choice===1?(0.6+c*.1).toFixed(2)+' eV':(2.5+c*.2).toFixed(2)+' eV';r3=choice===0?'Very high':choice===1?(a>5?'Rises with temperature':'Low'):'Very low';formula=choice===0?'Metal: valence and conduction bands overlap (Eg = 0)':choice===1?'Semiconductor: small forbidden energy gap':'Insulator: large forbidden energy gap';}
    if(cfg.key==='intrinsic'){r1=(150+50*a)+' K';r2=Math.max(0,Math.round((a-2)*(a-1)*.2*c*(1.5-b*.08)))+' pairs';r3=a>5?'Increasing with temperature':'Low';formula='nᵢ ∝ exp(−Eᵍ / 2kT)  ·  n = p';}
    if(cfg.key==='extrinsic'){r1=choice?'Acceptor · p-type':'Donor · n-type';r2=choice?'Holes':'Electrons';r3=(a*1e14).toExponential(1)+' cm⁻³';formula='Dopant dots and mobile carriers both increase with concentration';}
    if(cfg.key==='junction'){r1=(5+2*a+Math.max(0,5-b)).toFixed(1)+' nm (relative)';r2=(.04*a).toFixed(2)+' V (relative)';r3=step===2?'Equilibrium: drift = diffusion':step===1?'Diffusion in progress':'Junction ready';formula='The depletion band width tracks doping and temperature';}
    if(cfg.key==='diode'){let volts=(a-1)*.12*(choice?-1:1),current=choice?.002:(volts<.7?.001:Math.min(25,(Math.exp((volts-.7)*3)-1)*.12));r1=choice?'Reverse':'Forward';r2=volts.toFixed(2)+' V';r3=current.toFixed(3)+' mA';formula=choice?'Reverse current ≈ leakage':'Silicon knee ≈ 0.7 V';}
    if(cfg.key==='rectifier'){r1=(20+10*a)+' Hz';r2=choice?'Full-wave pulsating DC':'Half-wave pulsating DC';r3=(20+10*a)*(choice?2:1)+' Hz';formula='Cycles per screen increase with input frequency';}
    [r1,r2,r3].forEach((v,i)=>document.getElementById('r'+i).textContent=v);document.getElementById('formula').textContent=formula;
    document.querySelectorAll('[data-choice]').forEach((x,i)=>x.setAttribute('aria-pressed',String(i===choice))); draw();
  }
  function draw(){if(!canvas.clientWidth)return;const w=canvas.clientWidth,h=canvas.clientHeight,cx=w/2,cy=h/2;ctx.clearRect(0,0,w,h);ctx.fillStyle='#fbfcfe';ctx.fillRect(0,0,w,h);const [a=5,b=5,c=5]=sliders.map(x=>+x.value);
    if(cfg.key==='classify'){
      const left=66,right=w-66,bandW=right-left,bandH=44;
      const gapPx=choice===0?-30:choice===1?24+c*4:92+c*2;
      const cb=cy-gapPx/2,vb=cy+gapPx/2;
      const cTop=cb-bandH,vBottom=vb+bandH;
      ctx.fillStyle='#dcecff';ctx.fillRect(left,cTop,bandW,bandH);
      ctx.fillStyle='#fde2e8';ctx.fillRect(left,vb,bandW,bandH);
      line(left,cTop,right,cTop,C.blue2,2);line(left,cb,right,cb,C.blue2,3);
      line(left,vb,right,vb,C.red,3);line(left,vBottom,right,vBottom,C.red,2);
      if(choice===0){ctx.fillStyle='rgba(113,145,199,.38)';ctx.fillRect(left,vb,bandW,Math.max(0,cb-vb));text('OVERLAP REGION',cx,cy+4,12,C.blue,true)}
      text('CONDUCTION BAND',left+8,cTop-12,12,C.blue,true,'left');
      text('VALENCE BAND',left+8,vBottom+18,12,'#a00f2d',true,'left');
      text('Energy ↑',right-2,cTop-17,12,C.muted,true,'right');
      if(choice!==0){const gx=right-10;line(gx,cb,gx,vb,C.yellow,3);line(gx-7,cb,gx+7,cb,C.yellow,2);line(gx-7,vb,gx+7,vb,C.yellow,2);text('Eg = '+(choice===1?(0.6+c*.1).toFixed(2): (2.5+c*.2).toFixed(2))+' eV',right-18,(cb+vb)/2-7,13,C.red,true,'right');text(choice===1?'SMALL GAP':'LARGE GAP',left+8,(cb+vb)/2+17,11,C.muted,true,'left')}
      const carrierCount=Math.min(12,Math.max(2,Math.round(b)));
      for(let i=0;i<carrierCount;i++){const x=left+24+(i*73)%(bandW-48);dot(x,vBottom-13,C.red,4);if(choice===0&&a>6)dot(x,cTop+13,C.electron,4)}
      if(choice===1&&a>6){for(let i=0;i<Math.min(5,a-5);i++){const x=left+40+i*53;line(x,vb-3,x,cb+3,C.yellow,2);dot(x,cb+5,C.electron,4)}}
    } else if(cfg.key==='intrinsic'){
      const gap=Math.max(18,b*11),left=65,right=w-65,bandW=right-left,bandH=42,cb=cy-gap/2,vb=cy+gap/2,cTop=cb-bandH,vBottom=vb+bandH;
      ctx.fillStyle='#dcecff';ctx.fillRect(left,cTop,bandW,bandH);ctx.fillStyle='#fde2e8';ctx.fillRect(left,vb,bandW,bandH);line(left,cb,right,cb,C.blue2,3);line(left,vb,right,vb,C.red,3);
      text('CONDUCTION BAND',left+8,cTop-12,12,C.blue,true,'left');text('VALENCE BAND',left+8,vBottom+18,12,'#a00f2d',true,'left');
      const gx=right-10;line(gx,cb,gx,vb,C.yellow,3);line(gx-7,cb,gx+7,cb,C.yellow,2);line(gx-7,vb,gx+7,vb,C.yellow,2);text('Eg = '+(gap/100).toFixed(2)+' eV',right-18,(cb+vb)/2-7,13,C.red,true,'right');
      const pairs=Math.min(10,Math.round(a*c/5));for(let i=0;i<Math.max(2,Math.round(c));i++){const x=left+32+(i*77)%(bandW-64);dot(x,vBottom-13,C.red,4);if(i<pairs){dot(x,cTop+13,C.electron,4);line(x,vb-2,x,cb+2,C.yellow,2)}}
    } else if(cfg.key==='extrinsic'){
      const x0=72,y0=cy-85;for(let row=0;row<4;row++)for(let col=0;col<7;col++){let x=x0+col*52,y=y0+row*52;line(x,y,x+52,y,C.line,1);line(x,y,x,y+52,C.line,1);dot(x,y,C.blue2,8);if((row*7+col)%Math.max(2,12-a)===0){dot(x+24,y+22,choice?C.yellow:C.electron,10,choice?'−':'+');if(choice)text('h⁺',x+24,y+7,11,C.red,true);else dot(x+39,y+12,C.electron,4)}}for(let i=0;i<Math.min(12,c);i++){let y=y0+75+Math.sin(i*2.4)*(b*5);dot(x0+38+(i*61)%(w-160),y,choice?C.yellow:C.electron,4)}text(choice?'Acceptor atoms leave mobile holes':'Donor atoms release mobile electrons',cx,h-56,14,C.blue,true);
    } else if(cfg.key==='junction'){
      const width=20+2*a+Math.max(0,5-b)*3,edge=cx-width/2;ctx.fillStyle='#e4efff';ctx.fillRect(45,cy-105,edge-45,210);ctx.fillStyle='#fff1d0';ctx.fillRect(cx+width/2,cy-105,w-cx-width/2-45,210);ctx.fillStyle='#eef2f8';ctx.fillRect(edge,cy-105,width,210);line(cx,cy-115,cx,cy+110,C.blue,2);text('p-type',95,cy-120,14,C.blue,true);text('n-type',w-95,cy-120,14,C.blue,true);for(let i=0;i<Math.min(12,4+a);i++){let y=cy-85+i*16;dot(edge+4,y,C.red,5,'−');dot(cx+width/2-4,y,C.blue,5,'+')}text('Depletion region',cx,cy+135,13,C.blue,true);if(step===1){for(let i=0;i<Math.round(c/2);i++){let y=cy-65+i*20,shift=running?(time*55+i*30)%(width+60):(c/10)*(width+40);dot(edge-15+shift,y,i%2?C.red:C.electron,4)}}
    } else if(cfg.key==='diode'){
      const forward=choice===0,voltage=sliders[0].value,baseWidth=90-b*6+(c-5)*2,width=Math.max(18,baseWidth+(forward?-1:1)*voltage*3),gap=cx-width/2;ctx.fillStyle='#ffe9ee';ctx.fillRect(45,cy-72,gap-45,144);ctx.fillStyle='#e7f0ff';ctx.fillRect(cx+width/2,cy-72,w-cx-width/2-45,144);ctx.fillStyle='#fff';ctx.fillRect(gap,cy-72,width,144);line(cx,cy-82,cx,cy+80,C.blue,2);text('p',cx-70,cy+7,18,C.red,true);text('n',cx+70,cy+7,18,C.electron,true);text('Depletion layer',cx,cy+112,13,C.blue,true);for(let i=0;i<6;i++){let y=cy-50+i*20;dot(gap+4,y,C.red,4);dot(cx+width/2-4,y,C.blue,4);if(forward&&running){let offset=(time*80+i*19)%(w-130);dot(60+offset,y,i%2?C.red:C.electron,4)}}text(forward?'− battery → p | n ← + battery':'+ battery → p | n ← − battery',cx,cy-112,14,C.blue,true);
    } else {
      const top=cy-h*.12,bottom=cy+h*.16,left=68,right=w-62,amp=Math.min(48,h*.09),periods=1+Math.round(a/2),phase=time*(.6+a*.09);text('AC input',left,top-amp-8,13,C.blue,true,'left');text(choice?'Full-wave output':'Half-wave output',left,bottom+amp+14,13,C.blue,true,'left');line(left,top,right,top,C.line,1);line(left,bottom,right,bottom,C.line,1);ctx.beginPath();for(let x=left;x<=right;x++){let s=Math.sin((x-left)/(right-left)*Math.PI*2*periods+phase),y=top-s*amp*b/5;x===left?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.strokeStyle=C.yellow;ctx.lineWidth=3;ctx.stroke();ctx.beginPath();for(let x=left;x<=right;x++){let s=Math.sin((x-left)/(right-left)*Math.PI*2*periods+phase),out=choice?Math.abs(s):Math.max(0,s),y=bottom-out*amp*b/5*(1-(c-1)*.04);x===left?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.strokeStyle=C.red;ctx.lineWidth=3;ctx.stroke();
    }
    if(cfg.key==='intrinsic'){text('−',w-72,cy-85,18,C.electron,true);text('+',w-72,cy+85,18,C.red,true)}
  }
  document.querySelectorAll('[data-choice]').forEach((button,i)=>button.addEventListener('click',()=>{choice=i;if(cfg.key==='junction'){step=i;running=i===1}if(cfg.key==='intrinsic')sliders[0].value=[1,5,10][i];document.querySelectorAll('[data-choice]').forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));update()}));
  document.querySelectorAll('[data-step]').forEach((button,i)=>button.addEventListener('click',()=>{step=i;document.querySelectorAll('[data-step]').forEach((x,j)=>x.setAttribute('aria-selected',String(i===j)));if(cfg.key==='junction'&&i===1){running=true;document.getElementById('animate').textContent='Pause diffusion'}if(cfg.key==='junction'&&i===2){running=false;document.getElementById('animate').textContent='Run simulation'}update()}));
  sliders.forEach((s)=>s.addEventListener('input',update));
  document.getElementById('animate').addEventListener('click',e=>{running=!running;e.currentTarget.textContent=running?(cfg.key==='junction'?'Pause diffusion':'Pause simulation'):'Run simulation'});
  document.getElementById('reset').addEventListener('click',()=>{sliders.forEach(s=>s.value=5);choice=0;step=0;running=false;time=0;document.getElementById('animate').textContent='Run simulation';document.querySelectorAll('[data-choice]').forEach((x,i)=>x.setAttribute('aria-pressed',String(i===0)));update()});
  window.addEventListener('resize',size);function frame(){if(running)time+=.025;draw();raf=requestAnimationFrame(frame)}update();size();frame();
})();
