(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function(){'use strict';
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(id){return document.getElementById(id)}
function v(id){return +$(id).value}
var RESP=2.0,PMAX=30;
// Limiting-factor model, gross rate in umol O2 per m2 per s
function model(L,C,T,S){
  var Ce=Math.max(0,C-50)*(0.15+0.85*S/100);
  var fC=Ce/(Ce+350);
  var fT=T<=30?Math.max(0,(T-2)/28):Math.max(0,1-Math.pow((T-30)/14,2));
  var Lk=8+40*fC,sat=1-Math.exp(-L/Lk),g=PMAX*fC*fT*sat;
  var lim;
  if(L===0)lim='Light (dark)';
  else if(T>40)lim='Temperature (too hot)';
  else if(fT<0.6)lim='Temperature (too cold)';
  else if(sat<0.75)lim='Light';
  else if(S<30)lim='Stomata closed';
  else lim='CO₂';
  var resp=RESP*(T<=40?Math.pow(2,(T-25)/10):2.8*Math.max(0.2,1-(T-40)/20));
  var net=g-resp;
  return{g:g,net:net,lim:lim,fT:fT,bub:Math.max(0,Math.round(g*1.6)),starch:Math.max(0,net)*0.65};
}
function starchWord(s){return s<0.5?'None (iodine stays brown)':s<5?'Little (pale blue-black)':s<12?'Moderate (blue-black)':'Lots (deep blue-black)'}
function setupCanvas(c){var r=c.getBoundingClientRect(),d=window.devicePixelRatio||1;c.width=Math.max(1,Math.round(r.width*d));c.height=Math.max(1,Math.round(r.height*d));var x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return{x:x,w:r.width,h:r.height}}
function lbl(x,t,px,py,col,al){x.fillStyle=col||'#182c46';x.font='600 12px system-ui,sans-serif';x.textAlign=al||'left';x.fillText(t,px,py)}
function arrow(x,x1,y1,x2,y2,c){x.strokeStyle=c;x.fillStyle=c;x.lineWidth=2;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();var a=Math.atan2(y2-y1,x2-x1);x.beginPath();x.moveTo(x2,y2);x.lineTo(x2-9*Math.cos(a-.4),y2-9*Math.sin(a-.4));x.lineTo(x2-9*Math.cos(a+.4),y2-9*Math.sin(a+.4));x.closePath();x.fill()}

// ---------- tabs ----------
var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
function sel(t){tabs.forEach(function(b){var on=b===t;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$(b.dataset.page).hidden=!on});resize();if(RM)draw(0)}
tabs.forEach(function(b,i){b.addEventListener('click',function(){sel(b)});b.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];n.focus();sel(n);e.preventDefault()}})});
tabs.forEach(function(b){b.tabIndex=b.getAttribute('aria-selected')==='true'?0:-1});

// ---------- explore ----------
var st={};
function read(){
  st={L:v('light'),C:v('co2'),T:v('temp'),S:v('stoma')};st.m=model(st.L,st.C,st.T,st.S);
  $('lightout').textContent=st.L+' klx';$('co2out').textContent=st.C+' ppm';$('tempout').textContent=st.T+' °C';$('stomaout').textContent=st.S===0?'closed':st.S+'% open';
  var m=st.m;
  $('r1').textContent=m.g.toFixed(1)+' µmol O₂/m²/s';
  $('r2').textContent=(m.net>=0?'+':'')+m.net.toFixed(1)+(m.net>=0?' (releasing O₂)':' (taking in O₂)');
  $('r3').textContent=starchWord(m.starch);
  $('state').textContent=m.lim;
  $('caption').textContent=m.g<0.3?'No photosynthesis: the leaf only respires':'O₂ bubbles from a water plant ≈ '+m.bub+' per minute';
  var t;
  if(st.L===0)t='<strong>Darkness:</strong> without light energy, chlorophyll cannot split water and no glucose is made. The leaf still respires, taking in O₂ and using up stored starch, so for now it depends on food already made, like a <strong>heterotroph</strong>. This is why a plant is kept in the dark to destarch it before the iodine test.';
  else if(st.T>40)t='<strong>Too hot:</strong> the enzymes that convert CO₂ into carbohydrate denature above about 40 °C, so the rate drops sharply even with plenty of light and CO₂.';
  else if(m.lim==='Stomata closed')t='<strong>Stomata closed:</strong> guard cells have shut the pores (as on a hot, dry day to save water), so little CO₂ can diffuse in. CO₂ supply now limits photosynthesis.';
  else if(m.lim==='Light')t='<strong>Light is limiting:</strong> chlorophyll absorbs light energy, which splits water into hydrogen and oxygen. More light gives a faster rate. Keep raising it and the gain gets smaller as CO₂ begins to limit.';
  else if(m.lim==='CO₂')t='<strong>CO₂ is limiting:</strong> extra light now hardly helps, because the chloroplasts cannot reduce CO₂ to carbohydrate any faster. Raise CO₂ (greenhouses add it) to lift the rate.';
  else t='<strong>Temperature is limiting:</strong> at low temperatures the enzyme-controlled reactions of photosynthesis are slow. Warm the leaf towards 25–35 °C.';
  if(m.net<0&&st.L>0)t+=' Respiration is faster than photosynthesis here, so the leaf takes in O₂ overall.';
  $('insight').innerHTML=t;
}
['light','co2','temp','stoma'].forEach(function(id){$(id).addEventListener('input',function(){read();if(RM)draw(0)})});

var cv=$('model'),G=null,cv2=$('investigation'),G2=null;
function resize(){if(!$('explore').hidden)G=setupCanvas(cv);if(!$('investigate').hidden){G2=setupCanvas(cv2);drawGraph()}}
window.addEventListener('resize',function(){resize();if(RM)draw(0)});

function draw(ts){
  if(G&&!$('explore').hidden){
  var x=G.x,w=G.w,h=G.h,m=st.m,t=RM?0:ts/1000,i,k;x.clearRect(0,0,w,h);
  var Lr=st.L/100;
  x.fillStyle='rgba(255,194,14,'+(0.05+0.18*Lr)+')';x.fillRect(0,0,w,h*0.24);
  var sx=Math.max(28,w*0.08),sy=h*0.1;x.fillStyle=st.L?'#ffc20e':'#9aa8b8';x.beginPath();x.arc(sx,sy,12+10*Lr,0,7);x.fill();
  lbl(x,st.L?'Sunlight':'Dark',sx+26,sy+4);
  x.strokeStyle='rgba(230,165,20,'+(0.25+0.6*Lr)+')';x.lineWidth=2;
  var nr=Math.round(Lr*7);
  for(i=0;i<nr;i++){var rx=w*0.25+i*w*0.08,off=RM?0:((t*60+i*13)%20);x.setLineDash([8,6]);x.lineDashOffset=-off;x.beginPath();x.moveTo(rx,h*0.05);x.lineTo(rx-12,h*0.27);x.stroke()}
  x.setLineDash([]);
  var top=h*0.29,bot=h*0.78,L0=w*0.05,R0=w*0.95;
  x.fillStyle='#d3ebb5';x.fillRect(L0,top,R0-L0,10);lbl(x,'Cuticle + upper epidermis',R0,top-5,'#3b6d1e','right');
  var pal=(bot-top)*0.45,n=Math.max(8,Math.min(14,Math.round(w/45))),cw=(R0-L0)/n,gs=Math.min(1,m.starch/14);
  for(i=0;i<n;i++){var px=L0+i*cw;x.fillStyle='#c9e6a8';x.strokeStyle='#6a9a3a';x.lineWidth=1;x.beginPath();if(x.roundRect)x.roundRect(px+2,top+12,cw-4,pal,8);else x.rect(px+2,top+12,cw-4,pal);x.fill();x.stroke();
    for(k=0;k<4;k++){var cy=top+24+k*pal/4.3;x.fillStyle='#2e8b3a';x.beginPath();x.ellipse(px+cw/2,cy,cw*0.28,5,0,0,7);x.fill();
      if(gs>0.05){x.fillStyle='rgba(25,25,90,'+(0.3+0.6*gs)+')';x.beginPath();x.arc(px+cw/2,cy,1.5+2.5*gs,0,7);x.fill()}}}
  x.fillStyle='rgba(255,255,255,.85)';x.fillRect(L0+2,top+pal+16,Math.min(300,R0-L0-4),18);
  lbl(x,'Palisade cells: chloroplasts (green), starch grains (dark)',L0+6,top+pal+29,'#245c1a');
  var sp=top+pal+38;x.fillStyle='#e7f4d6';
  for(i=0;i<10;i++){x.beginPath();x.ellipse(L0+60+i*(R0-L0-80)/9,sp+((i%2)?14:30),cw*0.42,12,0,0,7);x.fill()}
  lbl(x,'Spongy cells & air spaces',R0,sp+54,'#3b6d1e','right');
  x.fillStyle='#d3ebb5';x.fillRect(L0,bot-10,R0-L0,10);
  var mx=w*0.5,op=st.S/100*8;x.fillStyle='#fff';x.fillRect(mx-op-1,bot-10,2*op+2,10);x.fillStyle='#7fbf4d';
  x.beginPath();x.ellipse(mx-9-op,bot-5,10,7,0,0,7);x.fill();x.beginPath();x.ellipse(mx+9+op,bot-5,10,7,0,0,7);x.fill();
  lbl(x,'Stoma '+(st.S?'open':'closed')+' (guard cells)',mx,bot+20,'#245c1a','center');
  x.fillStyle='#bfdcf5';x.fillRect(L0+14,sp,24,bot-sp-14);lbl(x,'Xylem brings H₂O',L0+10,sp-4,'#1f74d6');
  var rate=m.g/PMAX,co2n=Math.round(st.C/1200*8*(0.15+0.85*st.S/100));
  for(i=0;i<co2n;i++){var ph=((t*0.25+i/Math.max(1,co2n))%1),yy=bot+44-ph*(bot+44-sp);x.fillStyle='#63758b';x.beginPath();x.arc(mx-24+(i%4)*7-(1-ph)*30,yy,4,0,7);x.fill()}
  var o2n=Math.round(rate*8);
  for(i=0;i<o2n;i++){var q=((t*0.3+i/Math.max(1,o2n)+0.5)%1);x.fillStyle='#1f74d6';x.beginPath();x.arc(mx+20+(i%4)*7+q*40,sp+q*(bot+44-sp),4,0,7);x.fill()}
  arrow(x,mx-80,bot+50,mx-56,bot+8,'#63758b');lbl(x,'CO₂ in',mx-84,bot+58,'#63758b','right');
  if(m.net>0){arrow(x,mx+60,bot+8,mx+84,bot+48,'#1f74d6');lbl(x,'O₂ out',mx+90,bot+58,'#1f74d6')}
  else{arrow(x,mx+84,bot+48,mx+60,bot+8,'#dc143c');lbl(x,'O₂ in (respiration)',mx+90,bot+58,'#dc143c')}
  var bw=Math.min(170,w*0.32),bx=R0-bw,by=h*0.05;x.fillStyle='#dce4ee';x.fillRect(bx,by,bw,12);x.fillStyle='#13875b';x.fillRect(bx,by,bw*Math.max(0,Math.min(1,rate)),12);
  lbl(x,'Glucose production: '+Math.round(rate*100)+'% of max',R0,by+28,'#13875b','right');
  }
  if(!RM)requestAnimationFrame(draw);
}

// ---------- investigate ----------
var trials=[];
function iread(){var L=v('ilight'),C=v('ico2'),T=v('itemp');$('ilightout').textContent=L+' klx';$('ico2out').textContent=C+' ppm';$('itempout').textContent=T+' °C';drawGraph();return{L:L,C:C,T:T,m:model(L,C,T,100)}}
['ilight','ico2','itemp'].forEach(function(id){$(id).addEventListener('input',iread)});
function drawGraph(){if(!G2||$('investigate').hidden)return;var x=G2.x,w=G2.w,h=G2.h,p={l:56,r:20,t:34,b:48},C=v('ico2'),T=v('itemp'),b,L;x.clearRect(0,0,w,h);
  var X=function(L){return p.l+L/100*(w-p.l-p.r)},Y=function(b){return h-p.b-b/50*(h-p.t-p.b)};
  x.strokeStyle='#dce4ee';x.lineWidth=1;for(b=0;b<=50;b+=10){x.beginPath();x.moveTo(p.l,Y(b));x.lineTo(w-p.r,Y(b));x.stroke();lbl(x,String(b),p.l-6,Y(b)+4,'#63758b','right')}
  for(L=0;L<=100;L+=20)lbl(x,String(L),X(L),h-p.b+16,'#63758b','center');
  lbl(x,'Light intensity (klx)',(w+p.l)/2,h-10,'#002147','center');x.save();x.translate(16,h/2);x.rotate(-Math.PI/2);lbl(x,'O₂ bubbles / min',0,0,'#002147','center');x.restore();
  var other=C>=1000?400:1000;
  [[other,'rgba(31,116,214,.45)'],[C,'#dc143c']].forEach(function(s){x.strokeStyle=s[1];x.lineWidth=2.5;x.beginPath();for(var L=0;L<=100;L+=2){var y=Y(model(L,s[0],T,100).bub);if(L)x.lineTo(X(L),y);else x.moveTo(X(L),y)}x.stroke();lbl(x,s[0]+' ppm CO₂',w-p.r,Y(model(100,s[0],T,100).bub)-6,s[1],'right')});
  x.strokeStyle='#002147';x.setLineDash([4,4]);x.beginPath();x.moveTo(X(v('ilight')),p.t);x.lineTo(X(v('ilight')),h-p.b);x.stroke();x.setLineDash([]);
  trials.forEach(function(r,i){x.fillStyle='#002147';x.beginPath();x.arc(X(r.L),Y(r.m.bub),5,0,7);x.fill();lbl(x,String(i+1),X(r.L)+7,Y(r.m.bub)-6,'#002147')});
  lbl(x,'Model curves at '+T+' °C (dots = your trials)',p.l,20,'#002147');
}
$('record').addEventListener('click',function(){var r=iread();trials.push(r);var tb=$('trials');if(trials.length===1)tb.innerHTML='';var tr=document.createElement('tr');[trials.length,r.L,r.C,r.T,r.m.bub,r.m.lim].forEach(function(c){var td=document.createElement('td');td.textContent=c;tr.appendChild(td)});tb.appendChild(tr);
  var prev=trials[trials.length-2],f='Trial '+trials.length+': '+r.m.bub+' bubbles/min, limited by '+r.m.lim+'.';
  if(prev&&prev.C===r.C&&prev.T===r.T&&r.L>prev.L)f+=(r.m.bub-prev.m.bub<=1)?' Extra light barely helped: another factor is now limiting.':' More light raised the rate: light was limiting.';
  else if(prev&&prev.L===r.L&&prev.T===r.T&&r.C>prev.C)f+=(r.m.bub>prev.m.bub+1)?' More CO₂ raised the rate: CO₂ was limiting.':' More CO₂ barely helped: '+(r.m.lim==='CO₂'?'another factor':r.m.lim.toLowerCase())+' is limiting here.';
  $('feedback').textContent=f;drawGraph()});
$('clear').addEventListener('click',function(){trials=[];$('trials').innerHTML='<tr><td colspan="6">No readings yet</td></tr>';$('feedback').textContent='Readings cleared.';drawGraph()});

read();resize();iread();
if(RM)draw(0);else requestAnimationFrame(draw);
})();
