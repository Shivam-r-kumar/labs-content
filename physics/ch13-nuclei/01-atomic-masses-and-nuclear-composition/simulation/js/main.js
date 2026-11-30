(() => {
  const pageTitle = document.querySelector('h1').textContent;
  const title = pageTitle.toLowerCase();
  const configs = [
    { key:'composition', match:'atomic masses', heading:'Nuclear composition', choices:['Carbon-12','Carbon-14','Uranium-238'], presets:[[6,6],[6,8],[92,146]], controls:[['Protons Z','Number of protons'],['Neutrons N','Number of neutrons']], labels:['Proton number Z','Neutron number N','Mass number A'], note:'Atomic number Z counts protons. Mass number A = Z + N. Isotopes have the same Z but different N.' },
    { key:'radius', match:'size of the nucleus', heading:'Nuclear size', choices:['Helium-4','Iron-56','Uranium-238'], presetA:[4,56,238], controls:[['Mass number A','Nucleon count A'],['Diagram zoom','Visual zoom']], labels:['Mass number A','Nuclear radius R','Atom / nucleus radius'], note:'R = R₀ A⅓ with R₀ ≈ 1.2 fm. Nuclear radius grows slowly with A; an atom is about 10⁵ times wider.' },
    { key:'binding', match:'binding energy', heading:'Mass defect and binding energy', choices:['He-4','C-12','Fe-56','U-238'], presets:[[2,2],[6,6],[26,30],[92,146]], controls:[['Protons Z','Number of protons'],['Neutrons N','Number of neutrons']], labels:['Mass defect Δm','Binding energy B','Binding energy per nucleon'], note:'The bound nucleus has less mass than its separated protons and neutrons: B = Δm c². Values for the four presets use measured binding energies; other Z,N combinations use the semi-empirical mass formula.' },
    { key:'force', match:'nuclear force', heading:'Nuclear force vs separation', choices:['p–p pair','p–n pair','n–n pair'], controls:[['Separation r','Nucleon separation, fm'],['Nuclear strength','Relative force strength']], labels:['Separation r','Potential energy V(r)','Interaction'], note:'The nuclear interaction is attractive over about 0.5–3 fm, strongly repulsive at very short separation, and negligible beyond a few femtometres. A p–p pair also has Coulomb repulsion.' },
    { key:'reaction', match:'fission and fusion', heading:'Nuclear energy reactions', choices:['U-235 fission','D–T fusion'], controls:[['Reaction count','Number of identical reactions'],['Progress','Reaction progress, percent']], labels:['Reaction','Q per reaction','Total energy released'], note:'U-235 fission releases about 200 MeV per event. Deuterium–tritium fusion releases 17.6 MeV. Total energy scales with completed reaction count.' }
  ];
  const cfg=configs.find(x=>title.includes(x.match))||configs[0];
  const oldTabs=document.querySelector('.tabs');
  oldTabs.setAttribute('role','group');oldTabs.setAttribute('aria-label','Choose a comparison or reaction');
  oldTabs.innerHTML='<span class="selector-label">Choose:</span>'+cfg.choices.map((s,i)=>'<button type="button" data-choice="'+i+'" aria-pressed="'+(i===0)+'">'+s+'</button>').join('');
  const main=document.querySelector('main');
  const fields=cfg.controls.map((v,i)=>'<label class="field">'+v[0]+' <output id="v'+i+'"></output><input id="c'+i+'" type="range" aria-label="'+v[1]+'"></label>').join('');
  const animateButton=cfg.key==='force'||cfg.key==='reaction'?'<button id="animate" class="primary">Run simulation</button>':'';
  main.innerHTML='<section class="act"><div class="stage"><canvas id="lab" role="img" aria-label="Interactive diagram: '+pageTitle+'"></canvas></div><aside class="panel"><div class="card"><h2>'+cfg.heading+'</h2>'+fields+'<div class="btns">'+animateButton+'<button id="reset" class="ghost">Reset</button></div></div><div class="card readout"><h2>Live readings</h2>'+cfg.labels.map((s,i)=>'<div class="row'+(i===2?' total':'')+'"><span>'+s+'</span><b id="r'+i+'"></b></div>').join('')+'<div id="formula" class="formula"></div></div><div class="card note"><h3>What to notice</h3><p>'+cfg.note+'</p></div></aside></section>';
  document.querySelector('footer').innerHTML='<span><i class="dot"></i> Proton</span><span><i class="dot y"></i> Neutron / energy</span><span>Class 12 Physics · Chapter 13</span>';
  const canvas=document.getElementById('lab'),ctx=canvas.getContext('2d'),sliders=[...document.querySelectorAll('input[type="range"]')];
  const palette={blue:'#002147',blue2:'#0a3a73',red:'#DC143C',yellow:'#FFC20E',electron:'#1f74d6',pale:'#eef2f8',soft:'#f6f8fc',line:'#c7d2e0',muted:'#5a6b84'};
  const presets=cfg.key==='binding'?[[2,2],[6,6],[26,30],[92,146]]:cfg.key==='composition'?[[6,6],[6,8],[92,146]]:[[4,0],[26,30],[92,146]];
  let choice=0,running=false,time=0;
  const isotopeMass={ '2,2':28.296,'6,6':92.162,'26,30':492.254,'92,146':1801.7 };
  function resize(){const d=window.devicePixelRatio||1,b=canvas.getBoundingClientRect();canvas.width=Math.max(1,b.width*d);canvas.height=Math.max(1,b.height*d);ctx.setTransform(d,0,0,d,0,0);draw()}
  function txt(s,x,y,size=14,color=palette.blue,bold=false,align='center'){ctx.fillStyle=color;ctx.font=(bold?'700 ':'')+size+'px system-ui,Segoe UI,Arial,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(s),x,y)}
  function ln(x,y,X,Y,color=palette.blue,width=2){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
  function circ(x,y,r,fill,stroke=null,sw=1){ctx.beginPath();ctx.arc(x,y,Math.max(.5,r),0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.stroke()}}
  function pill(x,y,w,h,s,fill,color=palette.blue){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fill();txt(s,x+w/2,y+h/2,13,color,true)}
  function semf(z,n){const A=z+n;if(A<2)return 0;const av=15.75,as=17.8,ac=.711,aa=23.7,ap=34;let pairing=0;if(A%2===0)pairing=(z%2===0&&n%2===0?1:z%2===1&&n%2===1?-1:0)*ap/Math.pow(A,.75);return av*A-as*Math.pow(A,2/3)-ac*z*(z-1)/Math.pow(A,1/3)-aa*Math.pow(A-2*z,2)/A+pairing}
  function stableZ(A){return Math.max(1,Math.round(A/(2+.015*Math.pow(A,2/3))))}
  function nuclearPotential(r,type=choice,strength=1){const rep=250*Math.exp(-Math.pow(r/.28,2));const att=50*Math.exp(-Math.pow((r-1)/.82,2));const coulomb=type===0?1.44/Math.max(r,.1):0;return strength*(rep-att)+coulomb}
  function readControls(){return sliders.map(s=>+s.value)}
  function update(){
    const val=readControls(),[a=5,b=5]=val;
    sliders.forEach((s,i)=>{s.style.setProperty('--pct',((+s.value-+s.min)/(+s.max-+s.min)*100)+'%');document.getElementById('v'+i).textContent=cfg.key==='force'&&i===0?((+s.value)/10).toFixed(1)+' fm':cfg.key==='reaction'&&i===1?s.value+'%':s.value});
    let r1='',r2='',r3='',formula='';
    if(cfg.key==='composition'){const z=a,n=b,A=z+n;r1='Z = '+z;r2='N = '+n;r3='A = '+A;const names={6:'C',92:'U'};const sup=v=>String(v).replace(/[0-9]/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);const sub=v=>String(v).replace(/[0-9]/g,d=>'₀₁₂₃₄₅₆₇₈₉'[+d]);formula='Isotope:  '+(names[z]?sup(A)+sub(z)+names[z]:'A='+A+', Z='+z)+'   ·   proton = red   ·   neutron = yellow'}
    if(cfg.key==='radius'){const A=a,R=1.2*Math.pow(A,1/3);r1=String(A);r2=R.toFixed(2)+' fm';r3='≈ 10⁵';formula='R = 1.2 A⅓ fm   ·   nucleus is not drawn to the atom’s scale'}
    if(cfg.key==='binding'){const z=a,n=b,A=z+n,key=z+','+n,B=isotopeMass[key]??Math.max(0,semf(z,n)),dm=B/931.494;r1=dm.toFixed(4)+' u';r2=B.toFixed(2)+' MeV';r3=(A?B/A:0).toFixed(2)+' MeV / nucleon';formula='Δm = B / 931.494   ·   B = Δm c²   ·   A = Z + N'}
    if(cfg.key==='force'){const r=a/10,V=nuclearPotential(r,choice,b/5);r1=r.toFixed(1)+' fm';r2=V.toFixed(1)+' MeV';r3=r<.5?'Repulsive core':r<3?'Attractive range':'Nuclear force negligible';formula=choice===0?'p–p: nuclear potential + Coulomb repulsion':'Nuclear potential only; force is short-range'}
    if(cfg.key==='reaction'){const fission=choice===0,Q=fission?200:17.6,per=fission?.2147:.0189,count=a*val[1]/100,total=Q*count;r1=fission?'U-235 + n → fission fragments':'²H + ³H → ⁴He + n';r2=Q.toFixed(1)+' MeV';r3=total.toFixed(1)+' MeV';formula='Δm per reaction ≈ '+(fission?.2147:.0189).toFixed(4)+' u   ·   Q = Δm × 931.494 MeV/u'}
    [r1,r2,r3].forEach((v,i)=>document.getElementById('r'+i).textContent=v);document.getElementById('formula').textContent=formula;
    document.querySelectorAll('[data-choice]').forEach((q,i)=>q.setAttribute('aria-pressed',String(i===choice)));draw()
  }
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const cx=w/2,cy=cfg.key==='reaction'?Math.min(h*.4,h-170):h/2,[a=5,b=5]=readControls();ctx.clearRect(0,0,w,h);ctx.fillStyle='#fbfcfe';ctx.fillRect(0,0,w,h);
    if(cfg.key==='composition'){
      const z=a,n=b,A=z+n,R=Math.min(118,Math.min(w*.34,h*.22,22+Math.sqrt(A)*6)),dotR=A>120?3.3:A>60?4:5;
      for(let i=0;i<A;i++){const rad=R*Math.sqrt((i+.5)/A),ang=i*2.399963;const proton=i<z;circ(cx+Math.cos(ang)*rad,cy-4+Math.sin(ang)*rad,dotR,proton?palette.red:palette.yellow,'#fff',.7)}
      txt(z+' protons',cx-105,cy+R+34,14,palette.red,true);txt(n+' neutrons',cx+105,cy+R+34,14,'#947000',true);pill(cx-76,cy-R-38,152,28,'A = Z + N',palette.pale);
      txt('Each dot is one nucleon',cx,cy+R+60,12,palette.muted)
    }else if(cfg.key==='radius'){
      const A=a,R=1.2*Math.cbrt(A),zoom=b/5,maxRad=Math.max(24,Math.min(90,w*.22,h*.24)),rad=Math.min(maxRad,(16+Math.cbrt(A)*5)*zoom);
      const atomX=cx-Math.min(180,w*.28),nucX=cx+Math.min(100,w*.22);txt('ATOM',atomX,cy-105,12,palette.muted,true);circ(atomX,cy,Math.min(92,w*.24),palette.pale,palette.line,2);circ(atomX,cy,4,palette.blue2);txt('Nucleus',atomX,cy+112,12,palette.blue,true);
      txt('NUCLEUS · enlarged',nucX,cy-105,12,palette.muted,true);circ(nucX,cy,rad,palette.soft,palette.blue2,3);
      const particles=Math.min(22,Math.max(5,Math.round(A/10)));for(let i=0;i<particles;i++){const rr=rad*.74*Math.sqrt((i+.5)/particles),ang=i*2.399963;circ(nucX+Math.cos(ang)*rr,cy+Math.sin(ang)*rr,3.6,i%3?palette.yellow:palette.red)}
      txt('R = '+R.toFixed(2)+' fm',nucX,cy+rad+25,14,palette.blue,true);pill(cx-110,Math.min(h-28,cy+Math.min(155,h*.32)),220,30,'Atom / nucleus ≈ 100,000',palette.pale)
    }else if(cfg.key==='binding'){
      const left=72,right=w-40,top=64,bottom=h-86,plotW=right-left,plotH=bottom-top,maxE=10;
      ln(left,top,left,bottom,palette.blue,2);ln(left,bottom,right,bottom,palette.blue,2);txt('Binding energy per nucleon (MeV)',left,top-28,13,palette.blue,true,'left');txt('Mass number A',right,bottom+30,12,palette.blue,true,'right');
      for(let tick=0;tick<=10;tick+=2){const y=bottom-tick/maxE*plotH;ln(left,y,right,y,'#e5eaf1',1);txt(tick,left-12,y,11,palette.muted,false,'right')}
      for(const A of [1,56,100,150,200,240])txt(A,left+(A/240)*plotW,bottom+15,10,palette.muted);
      ctx.beginPath();let started=false;for(let A=2;A<=240;A+=2){const z=stableZ(A),B=Math.max(0,semf(z,A-z)),x=left+A/240*plotW,y=bottom-Math.min(maxE,B/A)/maxE*plotH;if(!started){ctx.moveTo(x,y);started=true}else ctx.lineTo(x,y)}ctx.strokeStyle=palette.blue2;ctx.lineWidth=3;ctx.stroke();
      const Z=a,N=b,A=Z+N,B=isotopeMass[Z+','+N]??Math.max(0,semf(Z,N)),px=left+Math.min(A,240)/240*plotW,py=bottom-Math.min(maxE,A?B/A:0)/maxE*plotH;ln(px,py,px,bottom,palette.red,1.5);circ(px,py,7,palette.red,'#fff',2);pill(Math.max(left,Math.min(right-110,px-55)),Math.max(top+16,py-24),110,26,(A?B/A:0).toFixed(2)+' MeV / nucleon','#fde7ec',palette.red)
    }else if(cfg.key==='force'){
      const left=64,right=w-36,top=56,bottom=h-76,plotW=right-left,plotH=bottom-top,yMin=-60,yMax=260;
      const mapY=v=>bottom-(Math.max(yMin,Math.min(yMax,v))-yMin)/(yMax-yMin)*plotH;
      for(const v of [-50,0,50,100,200]){const y=mapY(v);ln(left,y,right,y,v===0?palette.blue:'#e5eaf1',v===0?2:1);txt(v,left-10,y,11,palette.muted,false,'right')}
      ln(left,top,left,bottom,palette.blue,2);ln(left,bottom,right,bottom,palette.blue,2);txt('Potential energy V (MeV)',left,top-26,13,palette.blue,true,'left');txt('Separation r (fm)',right,bottom+28,12,palette.blue,true,'right');for(let r=0;r<=5;r++)txt(r,left+r/5*plotW,bottom+13,10,palette.muted)
      ctx.beginPath();for(let px=0;px<=plotW;px++){const r=.1+px/plotW*4.9,V=nuclearPotential(r,choice,b/5),x=left+px,y=mapY(V);px===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.strokeStyle=palette.blue2;ctx.lineWidth=3;ctx.stroke();
      const r=Math.max(.1,sliders[0].value/10+(running?Math.sin(time*3)*.05:0)),x=left+r/5*plotW,y=mapY(nuclearPotential(r,choice,b/5));ln(x,y,x,bottom,palette.red,1.5);circ(x,y,7,palette.red,'#fff',2);pill(Math.max(left,Math.min(right-94,x-45)),Math.max(top+12,Math.min(bottom-20,y-20)),90,25,r.toFixed(1)+' fm','#fde7ec',palette.red)
    }else{
      const fission=choice===0,progress=sliders[1].value/100,shift=progress*Math.min(80,w*.14);
      if(fission){
        const scale=Math.min(1,w/620),ur=45*scale,offset=135*scale,fy=cy-22;circ(cx-offset,fy,ur,'#dcecff',palette.blue2,2);for(let i=0;i<16;i++){const rr=ur*.72*Math.sqrt((i+.5)/16),ang=i*2.4;circ(cx-offset+Math.cos(ang)*rr,fy+Math.sin(ang)*rr,5*scale,i%2?palette.yellow:palette.red)}
        ln(cx-72*scale,fy,cx-34*scale,fy,palette.blue,3);txt('n',cx-53*scale,fy-16*scale,13,palette.blue,true);txt('→',cx-51*scale,fy+1,18,palette.blue,true)
        circ(cx+4*scale-shift,fy-12*scale,27*scale,'#fde7ec',palette.red,2);circ(cx+4*scale-shift,fy+20*scale,23*scale,'#fff3c4','#c59b00',2);circ(cx+86*scale+shift,fy,4*progress*scale,palette.blue2);circ(cx+111*scale+shift,fy-12*scale,4*progress*scale,palette.blue2);circ(cx+111*scale+shift,fy+12*scale,4*progress*scale,palette.blue2);
        txt('U-235 + n',cx-offset,fy+78*scale,13,palette.blue,true);txt('fragments + 3n',cx+55*scale,fy+78*scale,13,palette.blue,true)
      }else{
        const scale=Math.min(1,w/620);circ(cx-100*scale-shift,cy,27*scale,'#dcecff',palette.blue2,2);circ(cx-42*scale-shift,cy,31*scale,'#fff3c4','#c59b00',2);txt('²H',cx-100*scale-shift,cy,15,palette.blue,true);txt('³H',cx-42*scale-shift,cy,15,palette.blue,true);
        ln(cx+4*scale,cy,cx+50*scale,cy,palette.blue,3);txt('→',cx+28*scale,cy-15*scale,18,palette.blue,true);
        circ(cx+99*scale,cy,38*scale,'#fde7ec',palette.red,2);for(let i=0;i<4;i++){const ang=i*1.57;circ(cx+99*scale+Math.cos(ang)*20*scale,cy+Math.sin(ang)*20*scale,5*scale,i%2?palette.yellow:palette.red)}
        circ(cx+162*scale+shift,cy,5*progress*scale,palette.blue2);txt('²H + ³H',cx-70*scale,cy+76*scale,13,palette.blue,true);txt('⁴He + n',cx+124*scale,cy+76*scale,13,palette.blue,true)
      }
      const particles=Math.max(1,Math.round(10*progress));for(let i=0;i<particles;i++){const xx=cx-18+i*4,yy=cy-100-Math.sin(i*2)*12;circ(xx,yy,2.5,palette.yellow)}txt((progress*100).toFixed(0)+'% complete',cx,cy+132,14,palette.blue,true);txt((fission?'≈ 200':'17.6')+' MeV per reaction',cx,cy+158,13,palette.red,true)
    }
  }
  document.querySelectorAll('[data-choice]').forEach((button,i)=>button.addEventListener('click',()=>{choice=i;if(cfg.key==='composition'||cfg.key==='binding'){sliders[0].value=presets[i][0];sliders[1].value=presets[i][1]}if(cfg.key==='radius')sliders[0].value=cfg.presetA[i];document.querySelectorAll('[data-choice]').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));sliders.forEach(s=>s.dispatchEvent(new Event('input',{bubbles:true})));update()}));
  sliders.forEach(s=>s.addEventListener('input',update));
  function configRanges(){if(cfg.key==='composition'){sliders[0].min=1;sliders[0].max=92;sliders[0].step=1;sliders[0].value=6;sliders[1].min=0;sliders[1].max=146;sliders[1].step=1;sliders[1].value=6}
    if(cfg.key==='radius'){sliders[0].min=4;sliders[0].max=238;sliders[0].step=1;sliders[0].value=4;sliders[1].min=1;sliders[1].max=8;sliders[1].step=1;sliders[1].value=5}
    if(cfg.key==='binding'){sliders[0].min=1;sliders[0].max=92;sliders[0].step=1;sliders[0].value=2;sliders[1].min=0;sliders[1].max=146;sliders[1].step=1;sliders[1].value=2}
    if(cfg.key==='force'){sliders[0].min=1;sliders[0].max=50;sliders[0].step=1;sliders[0].value=10;sliders[1].min=1;sliders[1].max=10;sliders[1].step=1;sliders[1].value=5}
    if(cfg.key==='reaction'){sliders[0].min=1;sliders[0].max=10;sliders[0].step=1;sliders[0].value=5;sliders[1].min=0;sliders[1].max=100;sliders[1].step=1;sliders[1].value=0}}
  const animate=document.getElementById('animate');if(animate)animate.addEventListener('click',e=>{if(!running&&cfg.key==='reaction'&&+sliders[1].value>=100)sliders[1].value=0;running=!running;e.currentTarget.textContent=running?'Pause simulation':'Run simulation';update()});
  document.getElementById('reset').addEventListener('click',()=>{configRanges();choice=0;running=false;time=0;if(animate)animate.textContent='Run simulation';document.querySelectorAll('[data-choice]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===0)));update()});
  window.addEventListener('resize',resize);configRanges();resize();update();function frame(){if(running){time+=.025;if(cfg.key==='reaction'){sliders[1].value=Math.min(100,+sliders[1].value+.5);update();if(+sliders[1].value>=100){running=false;if(animate)animate.textContent='Run simulation'}}}draw();requestAnimationFrame(frame)}frame()
})();
