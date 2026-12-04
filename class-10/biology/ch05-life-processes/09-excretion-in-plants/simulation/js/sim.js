(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// Model: photosynthesis saturates with light; respiration is constant. Net O2 = P - R.
function model(L,age,W){
  var P=22*L/(L+25), R=2.5, net=P-R;
  var stom=L<5?0.15:Math.min(1,0.3+0.7*L/60)*(W<30?0.45:1); // fraction open
  var E=(0.4+5*stom*L/100)*W/100*(stom>0.2?1:0.5); // mmol H2O /m2/s
  var waste=Math.min(100,Math.round(4*age+0.25*age*age)); // % of vacuole capacity
  var fate=waste>=90?'Shed (falls off)':waste>=60?'Yellowing, storing waste':'Healthy, storing little';
  var route=net>0.3?'O₂ out via stomata':net<-0.3?'CO₂ out via stomata':'Gases balanced';
  return {P:P,R:R,net:net,stom:stom,E:E,waste:waste,fate:fate,route:route};
}
function setupCanvas(c){
  var ctx=c.getContext('2d');
  function fit(){var r=c.getBoundingClientRect(),d=window.devicePixelRatio||1;c.width=Math.max(1,r.width*d);c.height=Math.max(1,r.height*d);ctx.setTransform(d,0,0,d,0,0);}
  fit();window.addEventListener('resize',fit);
  return {ctx:ctx,w:function(){return c.getBoundingClientRect().width;},h:function(){return c.getBoundingClientRect().height;},fit:fit};
}
function lbl(ctx,t,x,y,col,al){ctx.fillStyle=col||'#002147';ctx.font='600 12px system-ui';ctx.textAlign=al||'left';ctx.fillText(t,x,y);}
function draw(cv,s,L,W,t){
  var ctx=cv.ctx,w=cv.w(),h=cv.h(),i,q;ctx.clearRect(0,0,w,h);
  var sky=L/100;ctx.fillStyle='rgba(255,236,150,'+(0.15+0.35*sky)+')';ctx.fillRect(0,0,w,h*0.72);
  if(L===0){ctx.fillStyle='rgba(20,30,70,.25)';ctx.fillRect(0,0,w,h*0.72);}
  ctx.fillStyle='rgba(255,194,14,'+(0.2+0.8*sky)+')';ctx.beginPath();ctx.arc(46,46,18+10*sky,0,7);ctx.fill();lbl(ctx,'Light '+L+' klux',20,92);
  ctx.fillStyle='hsl(30,'+(30+W/3)+'%,'+(55-W/4)+'%)';ctx.fillRect(0,h*0.72,w,h*0.28);lbl(ctx,'Soil water '+W+'%',12,h-12,'#fff');
  var sx=w*0.22;ctx.fillStyle='#7a5230';ctx.fillRect(sx-12,h*0.25,24,h*0.47);
  ctx.fillStyle='#c98a1a';for(i=0;i<3;i++){ctx.beginPath();ctx.arc(sx+8,h*0.4+i*h*0.09,4,0,7);ctx.fill();}
  lbl(ctx,'Resins & gums stored',sx+18,h*0.42,'#7a4b00');lbl(ctx,'in old xylem',sx+18,h*0.42+14,'#7a4b00');
  ctx.strokeStyle='#6b4a2a';ctx.lineWidth=3;[-30,0,30].forEach(function(d){ctx.beginPath();ctx.moveTo(sx,h*0.72);ctx.quadraticCurveTo(sx+d,h*0.82,sx+d*1.6,h*0.93);ctx.stroke();});
  for(i=0;i<5;i++){var p=((t/2500+i/5)%1);ctx.fillStyle='rgba(160,60,160,'+(1-p)+')';ctx.beginPath();ctx.arc(sx-50+i*25,h*0.8+p*25,3,0,7);ctx.fill();}
  lbl(ctx,'Some wastes released into soil',sx+40,h*0.86,'#fff');
  var yel=s.waste/100;ctx.fillStyle='hsl('+(110-80*yel)+',60%,'+(40+15*yel)+'%)';
  var drop=s.waste>=90?((t/40)%(h*0.4)):0;
  ctx.save();ctx.translate(sx-50,h*0.3+drop);ctx.rotate(-0.5+(drop?t/600:0));ctx.beginPath();ctx.ellipse(0,0,30,12,0,0,7);ctx.fill();ctx.restore();
  lbl(ctx,'Old leaf: '+s.waste+'% waste',Math.max(6,sx-100),h*0.22);
  var lx=w*0.44,ly=h*0.14,lw=w*0.52,lh=h*0.38;
  ctx.fillStyle='#d9f0c8';ctx.strokeStyle='#3d7a2a';ctx.lineWidth=2;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(lx,ly,lw,lh,18);else ctx.rect(lx,ly,lw,lh);ctx.fill();ctx.stroke();
  lbl(ctx,'Leaf cross-section',lx+10,ly-6);
  var n=5;for(i=0;i<n;i++){var cx=lx+24+i*(lw-48)/(n-1);ctx.fillStyle='#8fcf6b';ctx.beginPath();ctx.ellipse(cx,ly+lh*0.38,(lw-40)/(n*2.4),lh*0.22,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(190,120,40,'+(0.15+0.7*yel)+')';ctx.beginPath();ctx.arc(cx,ly+lh*0.38,(lw/n)*0.16*(0.4+yel),0,7);ctx.fill();}
  lbl(ctx,'Vacuoles store waste',lx+10,ly+lh*0.8,'#7a4b00');
  var gx=lx+lw/2,gy=ly+lh,open=s.stom*10;
  ctx.fillStyle='#4f9a3a';ctx.beginPath();ctx.ellipse(gx-8-open/2,gy,9,6,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(gx+8+open/2,gy,9,6,0,0,7);ctx.fill();
  lbl(ctx,'Stoma ('+Math.round(s.stom*100)+'% open)',gx+30,gy+4);
  var nO=Math.max(1,Math.round(Math.abs(s.net)/2)),gas=s.net>=0?'O₂':'CO₂',col=s.net>=0?'#1f74d6':'#dc143c';
  if(Math.abs(s.net)<0.3)nO=0;
  for(i=0;i<nO;i++){q=((t/1800+i/nO)%1);var px=gx+Math.sin(i*2.1+q*3)*30,py=gy+10+q*h*0.22;ctx.fillStyle=col;ctx.beginPath();ctx.arc(px,py,5,0,7);ctx.fill();}
  if(nO)lbl(ctx,gas+' = waste gas',gx+20,gy+h*0.15,col);
  var nH=Math.round(s.E*2);for(i=0;i<nH;i++){q=((t/1400+i/nH)%1);ctx.fillStyle='rgba(90,160,220,'+(0.8-q*0.7)+')';ctx.beginPath();ctx.arc(gx-40-i*5+Math.sin(q*6)*6,gy+8+q*h*0.2,2.5,0,7);ctx.fill();}
  lbl(ctx,'Water vapour (transpiration)',gx-20,gy+h*0.25,'#1f5f9a','right');
}
var cv=setupCanvas($('model')),ci=setupCanvas($('investigation'));
var units={light:' klux',age:' weeks',water:' %',ilight:' klux',iage:' weeks'};
function val(id){return +$(id).value;}
var drawMain=function(){},drawInv=function(){};
function update(){
  Object.keys(units).forEach(function(k){$(k+'out').textContent=$(k).value+units[k];});
  var L=val('light'),a=val('age'),W=val('water'),s=model(L,a,W);
  $('r1').textContent=(s.net>=0?'+':'')+s.net.toFixed(1)+' µmol/m²/s';
  $('r2').textContent=(-s.net>=0?'+':'')+(-s.net).toFixed(1)+' µmol/m²/s';
  $('r3').textContent=s.E.toFixed(1)+' mmol/m²/s';
  $('r4').textContent=s.waste+'% · '+s.fate;
  $('state').textContent=s.route;$('r5').textContent=Math.round(s.stom*100)+'% open';
  $('equation').textContent='Net O₂ released = photosynthesis ('+s.P.toFixed(1)+') − respiration ('+s.R.toFixed(1)+')';
  $('caption').textContent=L===0?'Dark: only respiration — CO₂ is the waste gas':s.net>0.3?'Light: photosynthesis > respiration — O₂ is the waste gas':s.net<-0.3?'Dim light: respiration > photosynthesis — CO₂ released':'Near the compensation point';
  var msg;
  if(s.net>0.3)msg='In light, photosynthesis is faster than respiration, so <strong>oxygen is the waste gas</strong> and diffuses out through the stomata. CO₂ from respiration is reused in photosynthesis.';
  else if(s.net<-0.3)msg='With little or no light, respiration outpaces photosynthesis, so <strong>carbon dioxide is the waste gas</strong> released through the stomata.';
  else msg='Here photosynthesis and respiration nearly balance (the <strong>compensation point</strong>), so little net gas is exchanged.';
  msg+=' Excess water is removed by <strong>transpiration</strong> ('+s.E.toFixed(1)+' mmol/m²/s).';
  msg+=s.waste>=90?' This old leaf is full of stored waste and is being <strong>shed</strong> — plants get rid of wastes by dropping leaves.':' Other wastes are stored in <strong>cellular vacuoles</strong> and in leaves that later fall off; resins and gums collect in old xylem, and some wastes are released into the soil.';
  $('insight').innerHTML=msg;
  var si=model(val('ilight'),val('iage'),70),IL=val('ilight');
  drawInv=function(t){draw(ci,si,IL,70,t);};
  drawMain=function(t){draw(cv,s,L,W,t);};
  if(reduce){drawMain(0);drawInv(0);}
}
Object.keys(units).forEach(function(k){$(k).addEventListener('input',update);});
function loop(t){drawMain(t);if(!$('investigate').hidden)drawInv(t);requestAnimationFrame(loop);}
update();
if(reduce)window.addEventListener('resize',function(){drawMain(0);drawInv(0);});else requestAnimationFrame(loop);
var tabs=[].slice.call(document.querySelectorAll('.tabs button'));
function show(btn){tabs.forEach(function(b){var on=b===btn;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$(b.dataset.page).hidden=!on;});cv.fit();ci.fit();if(reduce){drawMain(0);drawInv(0);}}
tabs.forEach(function(b,i){b.addEventListener('click',function(){show(b);});b.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var nb=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];nb.focus();show(nb);}});});
var trials=[];
function render(){$('trials').innerHTML=trials.length?trials.map(function(r,i){return '<tr><td>'+(i+1)+'</td><td>'+r.L+'</td><td>'+r.a+'</td><td>'+r.net+'</td><td>'+r.gas+'</td><td>'+r.w+'%</td><td>'+r.f+'</td></tr>';}).join(''):'<tr><td colspan="7">No readings yet</td></tr>';}
$('record').addEventListener('click',function(){var L=val('ilight'),a=val('iage'),s=model(L,a,70);
  trials.push({L:L,a:a,net:s.net.toFixed(1),gas:s.net>0.3?'O₂':s.net<-0.3?'CO₂':'≈ none',w:s.waste,f:s.fate});render();
  $('feedback').textContent=trials.length<3?'Recorded. Try '+(3-trials.length)+' more setting(s), including darkness (0 klux).':'Compare: which gas is released in dark vs bright light? At what age is the leaf shed?';});
$('clear').addEventListener('click',function(){trials=[];render();$('feedback').textContent='Readings cleared.';});
})();
