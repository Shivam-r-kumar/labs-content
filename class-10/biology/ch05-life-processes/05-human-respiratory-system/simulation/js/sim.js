(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function(){
'use strict';
var DEAD=150; // anatomical dead space, mL
var $=function(id){return document.getElementById(id);};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function model(rate,tv){
  var mv=rate*tv/1000, av=rate*Math.max(0,tv-DEAD)/1000;
  var o2=av*1000*0.045, co2=o2*0.8; // mL/min; ~4.5% of alveolar air volume taken up as O2, RQ 0.8
  var cls=av<2.5?'Too little air reaches alveoli':av>9?'Heavy breathing (exercise)':'Normal resting range';
  return {mv:mv,av:av,o2:o2,co2:co2,cls:cls};
}
var tabs=document.querySelectorAll('.tabs button');
tabs.forEach(function(b){b.addEventListener('click',function(){tabs.forEach(function(t){var on=t===b;t.setAttribute('aria-selected',on);$(t.dataset.page).hidden=!on;});resize();});});
function setup(c){return {c:c,ctx:c.getContext('2d'),w:0,h:0};}
var A=setup($('model')),B=setup($('investigation'));
function resize(){[A,B].forEach(function(s){var r=s.c.getBoundingClientRect();if(!r.width)return;var d=window.devicePixelRatio||1;s.c.width=r.width*d;s.c.height=r.height*d;s.w=r.width;s.h=r.height;s.ctx.setTransform(d,0,0,d,0,0);});}
window.addEventListener('resize',resize);
var phase=0.25,last=0,parts=[];for(var i=0;i<26;i++)parts.push(Math.random());
function lbl(ctx,t,x,y,tx,ty){ctx.strokeStyle='#63758b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();ctx.fillStyle='#002147';ctx.font='600 12px system-ui';ctx.textAlign=tx<x?'right':'left';ctx.fillText(t,tx+(tx<x?-4:4),ty+4);}
function draw(s,rate,tv,ph){
  var ctx=s.ctx,w=s.w,h=s.h;if(!w)return;ctx.clearRect(0,0,w,h);
  var sc=Math.min(w/560,h/520),cx=w*0.45,top=h*0.05;
  var br=(1-Math.cos(ph*2*Math.PI))/2; // 0 exhaled -> 1 inhaled
  var inh=Math.sin(ph*2*Math.PI)>0;
  var ex=br*(0.25+tv/2500*0.75);
  ctx.save();ctx.translate(cx,top);ctx.scale(sc,sc);
  ctx.fillStyle='#fde3d3';ctx.beginPath();ctx.ellipse(0,40,48,44,0,0,7);ctx.fill();
  ctx.strokeStyle='#c98b7a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-30,40);ctx.quadraticCurveTo(-5,38,0,78);ctx.stroke();
  ctx.fillStyle='#e9c3b8';ctx.fillRect(-10,78,20,110);ctx.strokeStyle='#b8867a';ctx.lineWidth=2;
  for(var y=96;y<185;y+=12){ctx.beginPath();ctx.moveTo(-10,y);ctx.lineTo(10,y);ctx.stroke();}
  ctx.fillStyle='#d9a294';ctx.fillRect(-13,78,26,14);
  var lw=95+ex*22,lh=190+ex*30;
  [-1,1].forEach(function(sd){
    ctx.fillStyle='rgba(220,20,60,'+(0.22+br*0.2)+')';ctx.strokeStyle='#a3122f';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(sd*(62+ex*8),300,lw*0.62,lh*0.6,0,0,7);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#7a2a2a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,188);ctx.lineTo(sd*45,228);ctx.stroke();
    ctx.lineWidth=2;
    for(var k=0;k<4;k++){ctx.strokeStyle='#7a2a2a';ctx.beginPath();ctx.moveTo(sd*45,228);ctx.lineTo(sd*(55+k*14),260+k*26);ctx.stroke();
      ctx.fillStyle='#1f74d6';ctx.beginPath();ctx.arc(sd*(55+k*14),260+k*26,4+br*2,0,7);ctx.fill();}
  });
  ctx.strokeStyle='rgba(99,117,139,.5)';ctx.lineWidth=3;
  for(var r=0;r<5;r++){var ry=220+r*34-ex*6*(5-r)/5;ctx.beginPath();ctx.ellipse(0,ry,140+ex*12,22,0,0.15,Math.PI-0.15);ctx.stroke();}
  var dy=405+ex*28,arch=40-ex*28;
  ctx.strokeStyle='#8a5a00';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-160,dy+10);ctx.quadraticCurveTo(0,dy-arch*2,160,dy+10);ctx.stroke();
  parts.forEach(function(p){var t=(p+ph*2)%1,path=inh?t:1-t,px,py;
    if(path<0.3){px=-30+path/0.3*30;py=40+path/0.3*40;}
    else if(path<0.6){px=0;py=80+(path-0.3)/0.3*110;}
    else{var sd=p>0.5?1:-1,q=(path-0.6)/0.4;px=sd*q*80;py=190+q*110;}
    ctx.fillStyle=inh?'#1f74d6':'#8a96a8';ctx.beginPath();ctx.arc(px,py,3.2,0,7);ctx.fill();});
  lbl(ctx,'Nasal passage',-30,40,-120,20);lbl(ctx,'Larynx',-13,85,-120,85);lbl(ctx,'Trachea (cartilage rings)',10,140,90,130);
  lbl(ctx,'Bronchi',-45,228,-170,200);lbl(ctx,'Bronchioles → alveoli',100,300,180,240);lbl(ctx,'Lungs',-120,340,-190,340);lbl(ctx,'Diaphragm',120,dy-2,175,dy+30);
  ctx.restore();
  var S=Math.min(150,w*0.3),ix=w-S-10,iy=h-S-34,R=S/2;
  ctx.fillStyle='#fff';ctx.strokeStyle='#dce4ee';ctx.lineWidth=1;ctx.beginPath();ctx.rect(ix,iy,S,S);ctx.fill();ctx.stroke();
  var acx=ix+R,acy=iy+R*1.05,ar=R*0.5*(0.85+br*0.15);
  ctx.strokeStyle='#dc143c';ctx.lineWidth=6;ctx.beginPath();ctx.arc(acx,acy,ar+7,0.2,Math.PI*1.9);ctx.stroke();
  ctx.fillStyle='#eaf2fd';ctx.strokeStyle='#1f74d6';ctx.lineWidth=2;ctx.beginPath();ctx.arc(acx,acy,ar,0,7);ctx.fill();ctx.stroke();
  var m=reduce?0.5:(ph*3)%1;ctx.font='700 10px system-ui';ctx.textAlign='center';
  ctx.fillStyle='#1f74d6';ctx.fillText('O₂ → blood',acx+m*ar*0.4,acy-4);ctx.fillStyle='#63758b';ctx.fillText('CO₂ ← blood',acx-m*ar*0.4,acy+12);
  ctx.fillStyle='#002147';ctx.font='700 11px system-ui';ctx.fillText('Alveolus + capillary',ix+R,iy+14);
  ctx.textAlign='left';ctx.font='800 13px system-ui';ctx.fillStyle=inh?'#1f74d6':'#63758b';
  ctx.fillText(inh?'Inhaling: diaphragm contracts & flattens, ribs lift':'Exhaling: diaphragm relaxes & domes up',12,h-12);
}
function bind(x,y,xo,yo){function u(){$(xo).textContent=$(x).value+' /min';$(yo).textContent=$(y).value+' mL';}$(x).addEventListener('input',u);$(y).addEventListener('input',u);u();}
bind('x','y','xout','yout');bind('ix','iy','ixout','iyout');
function f(n,d){return n.toFixed(d);}
function update(){
  var rate=+$('x').value,tv=+$('y').value,m=model(rate,tv);
  $('r1').textContent=f(m.mv,1)+' L/min';$('r2').textContent=f(m.av,1)+' L/min';$('r3').textContent=Math.round(m.o2)+' mL/min';$('state').textContent=m.cls;
  $('equation').textContent='Alveolar ventilation = rate × (tidal volume − 150 mL dead space)';
  $('caption').textContent='Nostrils → pharynx → larynx → trachea → bronchi → bronchioles → alveoli';
  var t;
  if(m.av<2.5)t='Shallow breaths mostly refill the <strong>dead space</strong> (nose, trachea, bronchi, ~150 mL) where no gas exchange happens. Only '+f(m.av,1)+' L/min reaches the alveoli, so less O₂ diffuses into the blood.';
  else if(m.av>9)t='During exercise, faster and deeper breathing raises alveolar ventilation to '+f(m.av,1)+' L/min. More O₂ diffuses from the <strong>alveoli</strong> into capillaries, and about '+Math.round(m.co2)+' mL CO₂/min is removed.';
  else t='At rest (about 15–18 breaths/min, ~500 mL each) the <strong>alveoli</strong> — thin-walled sacs with a huge surface area and rich blood supply — let O₂ diffuse into blood, where haemoglobin carries it, while CO₂ diffuses out (≈ '+Math.round(m.co2)+' mL/min).';
  $('insight').innerHTML=t;
}
['x','y'].forEach(function(id){$(id).addEventListener('input',update);});update();
var trials=[];
$('record').addEventListener('click',function(){
  var r=+$('ix').value,tv=+$('iy').value,m=model(r,tv);trials.push([r,tv,m.mv,m.av,m.o2]);
  $('trials').innerHTML=trials.map(function(t,i){return '<tr><td>'+(i+1)+'</td><td>'+t[0]+'</td><td>'+t[1]+'</td><td>'+f(t[2],1)+'</td><td>'+f(t[3],1)+'</td><td>'+Math.round(t[4])+'</td></tr>';}).join('');
  var n=trials.length,msg='Trial '+n+': '+Math.round(m.o2)+' mL O₂/min absorbed.';
  if(n>1){var p=trials[n-2];msg+=m.o2>p[4]+1?' More than the last trial.':m.o2<p[4]-1?' Less than the last trial.':' About the same as the last trial.';
    if(Math.abs(p[2]-m.mv)<0.3&&Math.abs(p[4]-m.o2)>20)msg+=' Same total air but different O₂ — that is the dead space effect!';}
  $('feedback').textContent=msg;});
$('clear').addEventListener('click',function(){trials=[];$('trials').innerHTML='<tr><td colspan="6">No readings yet</td></tr>';$('feedback').textContent='Run a trial to begin.';});
function loop(ts){var dt=last?Math.min(0.1,(ts-last)/1000):0;last=ts;
  var onA=!$('explore').hidden,rate=+(onA?$('x'):$('ix')).value,tv=+(onA?$('y'):$('iy')).value;
  if(!reduce)phase=(phase+dt*rate/60)%1;
  draw(onA?A:B,rate,tv,phase);requestAnimationFrame(loop);}
resize();requestAnimationFrame(loop);
})();
