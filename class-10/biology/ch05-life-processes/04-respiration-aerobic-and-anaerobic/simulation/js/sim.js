(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var C={navy:'#002147',blue:'#1f74d6',red:'#dc143c',gold:'#ffc20e',ink:'#182c46',muted:'#63758b',line:'#dce4ee',green:'#2e9d57',purple:'#8a3fbf',cyto:'#fff6e3',mito:'#ffe0d6'};

// Model: fraction of pyruvate oxidised aerobically follows a saturating curve of O2 supply.
function model(cell,o2,glu){
  var f=o2<=0?0:Math.min(1,1.12*o2/(o2+12));
  var aer=glu*f, ana=glu-aer;
  var atp=aer*38+ana*2;
  var co2=aer*6+(cell==='yeast'?ana*2:0);
  var water=aer*6;
  var by=ana*2; // ethanol (yeast) or lactic acid (muscle), molecules
  var path=f>=0.98?'Aerobic':f<=0.02?'Anaerobic':'Mixed';
  return {f:f,atp:atp,co2:co2,water:water,by:by,path:path,per:atp/glu};
}
function byName(cell){return cell==='yeast'?'Ethanol':'Lactic acid';}
function r1(x){return (Math.round(x*10)/10).toString();}

function setupCanvas(cv){
  var ctx=cv.getContext('2d'),st={w:0,h:0,ctx:ctx};
  st.fit=function(){var d=window.devicePixelRatio||1,r=cv.getBoundingClientRect();st.w=r.width;st.h=r.height;cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));ctx.setTransform(d,0,0,d,0,0);};
  st.fit();
  return st;
}
function label(ctx,t,x,y,col,size,align){ctx.fillStyle=col||C.ink;ctx.font='700 '+(size||12)+'px system-ui,sans-serif';ctx.textAlign=align||'center';ctx.textBaseline='middle';ctx.fillText(t,x,y);}
function dot(ctx,x,y,r,col,t){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=col;ctx.fill();if(t){label(ctx,t,x,y,'#fff',Math.max(8,r*0.85));}}
function lerp(a,b,t){return a+(b-a)*t;}

/* ---------- Explore ---------- */
var E={cell:$('cell'),o2:$('o2'),glu:$('glu')};
var cv=setupCanvas($('model'));
var parts=[],spawnT=0,last=0,state=null;

function read(){return {cell:E.cell.value,o2:+E.o2.value,glu:+E.glu.value};}
function update(){
  var s=read(),m=model(s.cell,s.o2,s.glu);state={s:s,m:m};
  $('o2out').textContent=s.o2+'% of normal';
  $('gluout').textContent=s.glu+' molecule'+(s.glu>1?'s':'');
  $('r1').textContent=r1(m.atp)+' ATP ('+r1(m.per)+'/glucose)';
  $('r2').textContent=r1(m.co2)+' molecules';
  $('r3l').textContent=byName(s.cell)+' formed';
  $('r3').textContent=r1(m.by)+' molecules';
  $('state').textContent=m.path+' ('+Math.round(m.f*100)+'% aerobic)';
  var an=s.cell==='yeast'?'glucose → pyruvate → ethanol + CO₂ + energy (2 ATP)':'glucose → pyruvate → lactic acid + energy (2 ATP)';
  $('equation').textContent=m.path==='Aerobic'?'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + energy (≈38 ATP)':m.path==='Anaerobic'?an:'Both run: aerobic (≈38 ATP) + '+an;
  $('caption').textContent='Glycolysis (cytoplasm): glucose → 2 pyruvate + 2 ATP';
  var t;
  if(m.path==='Aerobic')t='With enough oxygen, pyruvate enters the <strong>mitochondria</strong> and is broken down completely to CO₂ and water. One glucose releases about <strong>38 ATP</strong>, far more energy than without oxygen.';
  else if(s.cell==='yeast')t='Short of oxygen, yeast keeps pyruvate in the cytoplasm and <strong>ferments</strong> it to ethanol and CO₂. Only the <strong>2 ATP</strong> from glycolysis are gained. This CO₂ makes dough rise, and the ethanol is why yeast is used in brewing.';
  else t='Short of oxygen (e.g. during a sprint), muscle cells convert pyruvate to <strong>lactic acid</strong> in the cytoplasm. No CO₂ is made and only <strong>2 ATP</strong> per glucose are gained; lactic acid build-up causes <strong>cramps</strong>.';
  if(m.path==='Mixed')t+=' Right now '+Math.round(m.f*100)+'% of pyruvate goes the aerobic way, giving '+r1(m.per)+' ATP per glucose.';
  $('insight').innerHTML=t;
}

function drawCell(ctx,w,h){
  var cx=w/2,cy=h*0.55,rx=w*0.44,ry=h*0.36;
  ctx.fillStyle=C.cyto;ctx.strokeStyle='#d8a94a';ctx.lineWidth=4;
  ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.fill();ctx.stroke();
  var mx=cx+rx*0.5,my=cy-ry*0.1,mw=rx*0.36,mh=ry*0.4,i;
  ctx.globalAlpha=0.4+0.6*state.m.f;
  ctx.fillStyle=C.mito;ctx.strokeStyle=C.red;ctx.lineWidth=2.5;
  ctx.beginPath();ctx.ellipse(mx,my,mw,mh,0,0,7);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#e88a77';ctx.lineWidth=1.6;ctx.beginPath();
  for(i=0;i<=12;i++){var x=mx-mw*0.8+i*mw*1.6/12,y=my+(i%2?-1:1)*mh*0.5;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
  ctx.stroke();ctx.globalAlpha=1;
  label(ctx,'Mitochondrion',mx,my+mh+12,C.red,12);
  label(ctx,'Cytoplasm',cx-rx*0.45,cy+ry*0.62,'#a87818',12);
  label(ctx,state.s.cell==='yeast'?'Yeast cell':'Muscle cell',cx,cy-ry-12,C.navy,14);
  var n=Math.round(state.s.o2/20);
  for(i=0;i<n;i++)label(ctx,'O₂',mx-mw*0.6+i*mw*0.3,cy-ry+12,C.blue,11);
  if(!n)label(ctx,'no O₂',mx,cy-ry+12,C.muted,11);
  label(ctx,'glucose in →',cx-rx*0.92,cy-ry*0.1-22,'#a87818',11,'left');
  return {cx:cx,cy:cy,rx:rx,ry:ry,mx:mx,my:my,mw:mw,mh:mh};
}
function drawParticle(ctx,p,g){
  var gx=g.cx-g.rx*0.95,px=g.cx-g.rx*0.25,py=g.cy-g.ry*0.1;
  var t=p.t,r=Math.max(7,g.ry*0.07),k,off,v;
  if(t<0.35){dot(ctx,lerp(gx,px,t/0.35),py,r*1.3,C.gold,'G');return;}
  var u=(t-0.35)/0.65;
  for(k=0;k<2;k++){
    off=(k?1:-1)*r*1.4;
    if(p.aer){
      if(u<0.62){var a=Math.min(1,u/0.62);dot(ctx,lerp(px,g.mx,a),lerp(py+off,g.my+off*0.6,a),r,C.purple,'P');}
      else{v=(u-0.62)/0.38;dot(ctx,g.mx+v*g.mw*1.4,g.my+off-v*g.mh*1.5,r*0.95,C.muted,'CO₂');dot(ctx,g.mx-v*g.mw*0.4,g.my+off+v*g.mh*1.6,r*0.95,C.blue,'H₂O');}
    }else{
      var ey=py+off+u*g.ry*0.45;
      if(u<0.4)dot(ctx,px,ey,r,C.purple,'P');
      else if(p.cell==='yeast'){v=(u-0.4)/0.6;dot(ctx,px-v*g.rx*0.12,ey,r,C.green,'Et');dot(ctx,px+v*g.rx*0.15,ey-v*g.ry*0.8,r*0.95,C.muted,'CO₂');}
      else dot(ctx,px,ey,r,C.red,'LA');
    }
  }
  if(t<0.5)label(ctx,'+2 ATP',px,py-r*3.4,C.green,12);
  if(p.aer&&u>0.62&&u<0.9)label(ctx,'+36 ATP',g.mx,g.my-g.mh-14,C.green,13);
}
function drawATP(ctx,w){
  var m=state.m,bw=Math.min(w*0.5,280),x=16,y=16;
  label(ctx,'ATP per glucose: '+r1(m.per)+' / 38',x,y+6,C.navy,13,'left');
  ctx.fillStyle='#e8eef6';ctx.fillRect(x,y+18,bw,10);
  ctx.fillStyle=m.per>20?C.green:C.red;ctx.fillRect(x,y+18,bw*m.per/38,10);
}
function render(dt){
  var ctx=cv.ctx,w=cv.w,h=cv.h;
  ctx.clearRect(0,0,w,h);
  if(!state||w<2)return;
  var g=drawCell(ctx,w,h);
  if(reduce){
    [{t:0.2,aer:true},{t:0.88,aer:true},{t:0.88,aer:false}].forEach(function(p){
      p.cell=state.s.cell;
      if(p.aer&&state.m.f<0.02)return;
      if(!p.aer&&state.m.f>0.98)return;
      drawParticle(ctx,p,g);
    });
  }else{
    spawnT-=dt;
    var rate=0.35+state.s.glu*0.12;
    if(spawnT<=0&&parts.length<14){parts.push({t:0,aer:Math.random()<state.m.f,cell:state.s.cell});spawnT=1/rate;}
    parts.forEach(function(p){p.t+=dt*0.28;drawParticle(ctx,p,g);});
    parts=parts.filter(function(p){return p.t<1;});
  }
  label(ctx,'G glucose · P pyruvate · '+(state.s.cell==='yeast'?'Et ethanol':'LA lactic acid'),w/2,h-14,C.muted,11);
  drawATP(ctx,w);
}
function loop(ts){var dt=last?Math.min(0.05,(ts-last)/1000):0;last=ts;render(dt);requestAnimationFrame(loop);}

[E.cell,E.o2,E.glu].forEach(function(el){
  el.addEventListener('input',function(){update();if(reduce)render(0);});
  el.addEventListener('change',function(){parts=[];update();if(reduce)render(0);});
});
update();
if(reduce)render(0);else requestAnimationFrame(loop);

/* ---------- Investigate ---------- */
var I={cell:$('icell'),o2:$('io2'),glu:$('iglu')};
var ic=setupCanvas($('investigation')),trials=[];
function iRead(){return {cell:I.cell.value,o2:+I.o2.value,glu:+I.glu.value};}
function iUpdate(){var s=iRead();$('io2out').textContent=s.o2+'% of normal';$('igluout').textContent=s.glu+' molecule'+(s.glu>1?'s':'');drawChart();}
function drawChart(){
  var ctx=ic.ctx,w=ic.w,h=ic.h;ctx.clearRect(0,0,w,h);
  if(w<2)return;
  var s=iRead(),cur=model(s.cell,s.o2,s.glu);
  var list=trials.slice(-7).concat([{n:'now',s:s,m:cur,live:true}]);
  var L=46,B=h-46,T=50,R=w-16,ch=B-T;
  label(ctx,'ATP released per glucose molecule',w/2,22,C.navy,14);
  ctx.strokeStyle=C.line;ctx.lineWidth=1;
  [0,2,10,20,30,38].forEach(function(v){var y=B-ch*v/38;ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(R,y);ctx.stroke();label(ctx,String(v),L-8,y,C.muted,11,'right');});
  var bw=(R-L)/list.length;
  list.forEach(function(t,i){
    var bh=ch*t.m.per/38,x=L+i*bw+bw*0.18,ww=bw*0.64;
    ctx.globalAlpha=t.live?0.45:1;ctx.fillStyle=t.m.per>20?C.green:t.m.per>4?C.gold:C.red;ctx.fillRect(x,B-bh,ww,bh);ctx.globalAlpha=1;
    label(ctx,r1(t.m.per),x+ww/2,B-bh-10,C.ink,12);
    label(ctx,t.live?'Now':'T'+t.n,x+ww/2,B+14,C.navy,12);
    label(ctx,t.s.o2+'% O₂',x+ww/2,B+30,C.muted,10);
  });
}
function addTrial(){
  var s=iRead(),m=model(s.cell,s.o2,s.glu);trials.push({n:trials.length+1,s:s,m:m});
  var ana=s.cell==='yeast'?'ethanol + CO₂':'lactic acid';
  var prod=m.path==='Aerobic'?'CO₂ + H₂O':m.path==='Mixed'?'CO₂ + H₂O + '+ana:ana;
  var tb=$('trials');if(trials.length===1)tb.innerHTML='';
  var tr=document.createElement('tr');
  [trials.length,s.cell==='yeast'?'Yeast':'Muscle',s.o2+'%',s.glu,r1(m.atp),r1(m.per),prod].forEach(function(v){var td=document.createElement('td');td.textContent=v;tr.appendChild(td);});
  tb.appendChild(tr);
  var pers=trials.map(function(t){return t.m.per;}),mx=Math.max.apply(null,pers),mn=Math.min.apply(null,pers);
  $('feedback').textContent=trials.length<3?'Trial '+trials.length+' recorded: '+r1(m.per)+' ATP per glucose. Try another oxygen level.':
    (mn<=2.05&&mx>=37.9?'Full oxygen gives '+r1(mx/mn)+'× more ATP per glucose than none (38 vs 2). Was your prediction close?':'Highest '+r1(mx)+', lowest '+r1(mn)+' ATP per glucose. Include 0% and 100% oxygen to compare fully.');
  drawChart();
}
$('record').addEventListener('click',addTrial);
$('clear').addEventListener('click',function(){trials=[];$('trials').innerHTML='<tr><td colspan="7">No readings yet</td></tr>';$('feedback').textContent='Run a trial to begin.';drawChart();});
[I.cell,I.o2,I.glu].forEach(function(el){el.addEventListener('input',iUpdate);el.addEventListener('change',iUpdate);});

function refit(){cv.fit();ic.fit();drawChart();if(reduce)render(0);}
if(window.ResizeObserver){var ro=new ResizeObserver(refit);ro.observe($('model'));ro.observe($('investigation'));}
else window.addEventListener('resize',refit);
iUpdate();

/* ---------- Tabs ---------- */
var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
function show(btn){
  tabs.forEach(function(b){var on=b===btn;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$(b.dataset.page).hidden=!on;});
  setTimeout(refit,30);
}
tabs.forEach(function(b,i){
  b.tabIndex=i?-1:0;
  b.addEventListener('click',function(){show(b);});
  b.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];n.focus();show(n);e.preventDefault();}});
});
})();
