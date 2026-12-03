(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function(){'use strict';
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var ACT=['Asleep / resting','Sitting, studying','Walking','Jogging','Running fast'];
function $(id){return document.getElementById(id)}
function v(id){return +$(id).value}
function set(id,t){var e=$(id);if(e)e.textContent=t}
/* Model: 1 g glucose oxidised releases ~16 kJ (~4.4 W·h/g... i.e. 16 kJ/h per g/h = 4.44 W) and uses ~0.75 L O2, gives ~0.75 L CO2 */
function model(food,act,o2){
  var need=80+(act-1)*85;                 // W; ~80 W basal maintenance
  var foodW=food*4.44;                    // W available from glucose eaten (g/h)
  var storeW=120;                         // stored glycogen/fat can cover resting needs for a while, not hard exercise
  var supply=foodW+storeW;
  var o2cap=480*(o2/21);                  // max aerobic power the lungs+blood can support
  var aer=Math.min(need,supply,o2cap);
  var deficit=need-aer;
  var lactic=deficit>1&&o2cap<Math.min(need,supply);
  var gluc=aer/4.44;                      // g/h oxidised
  var o2L=gluc*0.75,co2L=gluc*0.75;
  var demandRatio=Math.min(need,supply)/Math.max(o2cap,1);
  var breaths=Math.round(12+(need-80)/340*28+(21-o2)*1.1);
  var heart=Math.round(65+(need-80)/340*95+(21-o2)*1.6);
  var urea=(0.02*need/80).toFixed(2);
  var state;
  if(food===0&&deficit<1)state='Using stored food';
  else if(lactic)state='O₂ debt – lactic acid';
  else if(deficit>1)state='Energy shortfall';
  else if(foodW<need)state='Food + stores used';
  else state='Needs met';
  return{need:need,foodW:foodW,aer:aer,deficit:deficit,lactic:lactic,o2L:o2L,co2L:co2L,breaths:breaths,heart:heart,urea:urea,state:state,o2cap:o2cap,demandRatio:demandRatio};
}
function fmt(x,d){return Number(x.toFixed(d||0)).toLocaleString()}
function resize(c){var r=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2),w=Math.max(280,r.width),h=Math.max(280,r.height);
  if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  var g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return{g:g,w:w,h:h}}
function txt(g,t,x,y,col,sz,al){g.fillStyle=col||'#002147';g.font='700 '+(sz||12)+'px system-ui';g.textAlign=al||'left';g.fillText(t,x,y);g.textAlign='left'}
function rr(g,x,y,w,h,r,fill,stroke){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}}
function arrow(g,x,y,X,Y,col,wd){g.save();g.strokeStyle=col;g.fillStyle=col;g.lineWidth=wd||3;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();var a=Math.atan2(Y-y,X-x),s=9;g.beginPath();g.moveTo(X,Y);g.lineTo(X-s*Math.cos(a-.45),Y-s*Math.sin(a-.45));g.lineTo(X-s*Math.cos(a+.45),Y-s*Math.sin(a+.45));g.closePath();g.fill();g.restore()}
function particles(g,pts,t,col,n,r){for(var i=0;i<n;i++){var f=((t*0.25+i/n)%1),k=Math.floor(f*(pts.length-1)),l=f*(pts.length-1)-k,a=pts[k],b=pts[Math.min(k+1,pts.length-1)];g.fillStyle=col;g.beginPath();g.arc(a[0]+(b[0]-a[0])*l,a[1]+(b[1]-a[1])*l,r||4,0,7);g.fill()}}

function draw(c,m,food,act,o2,t,title){
  var o=resize(c),g=o.g,w=o.w,h=o.h;g.clearRect(0,0,w,h);
  var gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#eef3f9');g.fillStyle=gr;g.fillRect(0,0,w,h);
  txt(g,title,18,31,'#002147',Math.max(14,Math.min(19,w*.034)));
  txt(g,'Nutrition → Respiration → Transport → Excretion',18,51,'#63758b',12);
  var s=Math.min(w/640,(h-70)/420),ox=w/2-320*s,oy=70+((h-70)-420*s)/2;
  g.save();g.translate(ox,oy);g.scale(s,s);
  // body outline
  g.fillStyle='#fde9dc';g.strokeStyle='#c89b7b';g.lineWidth=3;
  g.beginPath();g.arc(320,48,36,0,7);g.fill();g.stroke();
  rr(g,250,90,140,210,40,'#fde9dc','#c89b7b');
  // lungs
  var br=RM?0:Math.sin(t*(m.breaths/60)*2*Math.PI)*5;
  g.fillStyle='#f4a7b9';[[285,150],[355,150]].forEach(function(p){g.beginPath();g.ellipse(p[0],p[1],24+br*0.6,40+br,0,0,7);g.fill()});
  txt(g,'Lungs',320,108,'#9b2c4a',13,'center');
  // heart
  var hb=RM?1:1+0.12*Math.max(0,Math.sin(t*(m.heart/60)*2*Math.PI));
  g.save();g.translate(320,190);g.scale(hb,hb);g.fillStyle='#dc143c';g.beginPath();g.moveTo(0,14);g.bezierCurveTo(-26,-4,-14,-26,0,-12);g.bezierCurveTo(14,-26,26,-4,0,14);g.fill();g.restore();
  txt(g,'Heart',320,222,'#dc143c',12,'center');
  // gut & kidneys
  g.strokeStyle='#b7791f';g.lineWidth=7;g.beginPath();g.moveTo(300,240);g.bezierCurveTo(270,260,370,265,340,285);g.stroke();
  txt(g,'Gut',268,258,'#8a5a14',12,'center');
  g.fillStyle='#8b4b3b';[[278,272],[362,272]].forEach(function(p){g.beginPath();g.ellipse(p[0],p[1],9,15,0,0,7);g.fill()});
  txt(g,'Kidneys',395,276,'#8b4b3b',12);
  // blood loop
  var loop=[[320,200],[420,200],[460,320],[320,380],[180,320],[220,200],[320,200]];
  g.strokeStyle='#f2b3be';g.lineWidth=6;g.beginPath();loop.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke();
  // cell
  rr(g,420,300,150,92,18,'#e6f2ea','#13875b');txt(g,'Body cell',495,320,'#13875b',13,'center');
  rr(g,450,330,90,46,20,'#c9e8d3',null);txt(g,'Mitochondria',495,350,'#0d5c3e',11,'center');
  txt(g,fmt(m.aer)+' W',495,368,'#0d5c3e',12,'center');
  if(!RM){particles(g,loop,t*(0.6+act*0.25),'#dc143c',Math.max(3,Math.round(m.o2L/8)),4);particles(g,loop.slice().reverse(),t*(0.6+act*0.25)+.5,'#7a8899',Math.max(3,Math.round(m.co2L/8)),3.5)}
  // inputs/outputs
  arrow(g,90,60,270,130,'#1f74d6',3+o2/7);txt(g,'O₂ in ('+o2+'%)',20,52,'#1f74d6',13);
  arrow(g,370,130,560,60,'#63758b',3);txt(g,'CO₂ + H₂O out',490,52,'#63758b',13);
  arrow(g,90,240,262,250,'#b7791f',2+food/25);txt(g,'Food: '+food+' g/h',20,232,'#8a5a14',13);
  arrow(g,320,300,320,410,'#8b4b3b',2);txt(g,'Urea → urine',330,410,'#8b4b3b',12);
  // energy bar
  var bx=20,by=320,bw=140;txt(g,'Energy met',bx,by-8,'#002147',12);rr(g,bx,by,bw,14,7,'#e2e8f0',null);
  var frac=Math.min(1,m.aer/m.need);rr(g,bx,by,Math.max(8,bw*frac),14,7,frac>.98?'#13875b':m.lactic?'#dc143c':'#e6a514',null);
  txt(g,Math.round(frac*100)+'% of '+fmt(m.need)+' W',bx,by+32,'#63758b',12);
  if(m.lactic)txt(g,'Lactic acid → cramps',bx,by+50,'#dc143c',12);
  g.restore();
}

var tabs=document.querySelectorAll('[role=tab]');
function show(p){tabs.forEach(function(b){var on=b.dataset.page===p;b.setAttribute('aria-selected',on);$(b.dataset.page).hidden=!on});frame(performance.now())}
tabs.forEach(function(b,i){b.addEventListener('click',function(){show(b.dataset.page)});b.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];n.focus();show(n.dataset.page)}})});

function insight(m,food,act,o2){
  if(m.lactic)return 'Oxygen at '+o2+'% cannot support '+fmt(m.need)+' W of activity. Muscle cells switch to <strong>anaerobic respiration</strong>: glucose → lactic acid + a little energy. Breathing ('+m.breaths+'/min) and heart rate rise to repay the oxygen debt.';
  if(m.deficit>1)return 'Food intake is too low for this activity, so energy falls short. Without <strong>nutrition</strong> there is no glucose to respire – the body starts breaking down stored fat and proteins, which cannot last.';
  if(food===0)return 'No food is eaten, yet the body still needs ~80 W just to stay alive (maintenance). It draws on <strong>stored food</strong> – showing that nutrition must continue.';
  if(act===1)return 'Even while <strong>resting or asleep</strong>, cells respire: glucose + O₂ → CO₂ + H₂O + energy. Breathing, heartbeat and kidney filtering never stop – these are <strong>life processes</strong> that maintain the body.';
  return 'Activity raises energy demand to '+fmt(m.need)+' W. Cells oxidise more glucose, so <strong>transport</strong> (heart, blood) speeds up to deliver O₂ and remove CO₂, and <strong>excretion</strong> removes extra wastes like CO₂ and urea.';
}
function update(){
  var food=v('x'),act=v('y'),o2=v('z'),m=model(food,act,o2);
  set('xout',food+' g/h');set('yout',act+' · '+ACT[act-1]);set('zout',o2+' %');
  set('r1',fmt(m.need)+' W');set('r2',fmt(m.aer)+' W');set('r3',fmt(m.o2L,1)+' / '+fmt(m.co2L,1)+' L/h');set('r4',m.breaths+' /min');set('r5',m.heart+' bpm');set('state',m.state);
  $('equation').innerHTML='Glucose + O₂ → CO₂ + H₂O + Energy<br><span style="font-weight:600;font-size:.85em">'+fmt(m.aer/4.44,1)+' g/h glucose respired · urea ≈ '+m.urea+' g/h</span>';
  set('caption',m.state+' · '+fmt(m.aer)+' of '+fmt(m.need)+' W');
  $('insight').innerHTML=insight(m,food,act,o2);
}
function iupdate(){var a=v('ix'),o=v('iy');set('ixout',a+' · '+ACT[a-1]);set('iyout',o+' %')}
['x','y','z'].forEach(function(id){$(id).addEventListener('input',function(){update();if(RM)frame(0)})});
['ix','iy'].forEach(function(id){$(id).addEventListener('input',function(){iupdate();if(RM)frame(0)})});
var trials=[];
$('record').addEventListener('click',function(){var a=v('ix'),o=v('iy'),m=model(60,a,o);
  trials.push([trials.length+1,ACT[a-1],o,fmt(m.need),m.breaths,fmt(m.co2L,1),m.lactic?'Yes':'No']);
  $('trials').innerHTML=trials.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('');
  var fb='Trial '+trials.length+' recorded.';
  if(trials.length>1){var p=trials[trials.length-2],q=trials[trials.length-1];fb+=q[4]>p[4]?' Breathing rose – more O₂ needed for more respiration.':q[4]<p[4]?' Breathing fell – less energy demand.':' Breathing unchanged.'}
  if(m.lactic)fb+=' Low O₂: anaerobic respiration began.';set('feedback',fb)});
$('clear').addEventListener('click',function(){trials=[];$('trials').innerHTML='<tr><td colspan="7">No readings yet</td></tr>';set('feedback','Run a trial to begin.')});
function frame(ts){var t=RM?0:ts/1000;
  if(!$('explore').hidden)draw($('model'),model(v('x'),v('y'),v('z')),v('x'),v('y'),v('z'),t,'Life processes in the body');
  else draw($('investigation'),model(60,v('ix'),v('iy')),60,v('ix'),v('iy'),t,'Investigation: activity & oxygen');}
function loop(ts){frame(ts);requestAnimationFrame(loop)}
window.addEventListener('resize',function(){frame(performance.now())});
update();iupdate();
if(RM)frame(0);else requestAnimationFrame(loop);
})();
