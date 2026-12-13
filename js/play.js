/* ===== ركن التعلّم باللعب ===== */
(function(){
var $=function(s,r){return (r||document).querySelector(s)};
function T(a,e){return document.documentElement.lang==='en'?e:a}
function shown(id){var s=document.getElementById(id);return !!(s&&s.classList.contains('show'))}
var FONT="'Readex Pro','El Messiri',system-ui,sans-serif";
/* أصوات خفيفة */
var AC=null;
function beep(f,d,type,vol){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(vol||0.07,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
function good(){beep(660,.12);setTimeout(function(){beep(990,.16)},90)}
function bad(){beep(190,.25,'square',.04)}
function cheer(){[523,659,784,1046].forEach(function(f,i){setTimeout(function(){beep(f,.2)},i*110)})}
/* النجوم */
var MEM=0;
function getStars(){try{return +(localStorage.getItem('mfStars')||0)}catch(e){return MEM}}
function addStars(n){var v=getStars()+n;try{localStorage.setItem('mfStars',v)}catch(e){MEM=v}showStars()}
function showStars(){var s=document.querySelectorAll('.starTotal b');for(var i=0;i<s.length;i++)s[i].textContent=getStars()}
function starRow(n){var s='';for(var i=0;i<3;i++)s+=i<n?'⭐':'☆';return '<div class="gstars">'+s+'</div>'}
/* بطاقة فوق اللعبة */
function overlay(box,html,btns){var o=box.querySelector('.gover');if(!o){o=document.createElement('div');o.className='gover';box.appendChild(o)}
 o.innerHTML='<div class="gcard">'+html+'<div class="gbtns"></div></div>';var b=o.querySelector('.gbtns');
 btns.forEach(function(x){var e=document.createElement('button');e.type='button';e.className='btn';e.textContent=x[0];e.onclick=function(){o.hidden=true;x[1]()};b.appendChild(e)});o.hidden=false}
function fit(cv,ratio){var w=Math.min(cv.parentNode.clientWidth||360,480),h=Math.round(Math.min(w*ratio,(window.innerHeight||700)*0.7));var d=Math.min(window.devicePixelRatio||1,2);cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px';var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return {w:w,h:h,c:c}}
function wrapText(c,txt,maxW){var ws=txt.split(' '),lines=[],cur='';ws.forEach(function(w){var t=cur?cur+' '+w:w;if(c.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t});if(cur)lines.push(cur);return lines}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function img(src){var i=new Image();i.src=src;return i}
var RAB=img('g/rabbit.png'),OWL=img('g/owl.png');
var STARS=[];for(var i=0;i<46;i++)STARS.push([Math.random(),Math.random(),Math.random()*1.6+.4,Math.random()*6]);

var COL={red:['#E8262B','أحمر','Red'],yellow:['#FFD21F','أصفر','Yellow'],blue:['#1E5BD8','أزرق','Blue'],orange:['#FF8A1E','برتقالي','Orange'],green:['#2FA84F','أخضر','Green'],purple:['#8B3FC6','بنفسجي','Purple']};
function cname(k){return T(COL[k][1],COL[k][2])}

/* ================= 1) جري الألوان ================= */
(function(){
var OPP={red:'green',green:'red',blue:'orange',orange:'blue',yellow:'purple',purple:'yellow'};
var LV=[
{ar:'اجمع الألوان الأساسية',en:'Collect the primary colors',ok:['red','yellow','blue'],fa:'الألوان الأساسية: الأحمر والأصفر والأزرق.',fe:'The primary colors are red, yellow and blue.'},
{ar:'اجمع الألوان الثانوية',en:'Collect the secondary colors',ok:['orange','green','purple'],fa:'الألوان الثانوية: البرتقالي (أحمر + أصفر)، والأخضر (أصفر + أزرق)، والبنفسجي (أحمر + أزرق).',fe:'Secondary colors: orange (red + yellow), green (yellow + blue) and purple (red + blue).'},
{ar:'اجمع الألوان الدافئة',en:'Collect the warm colors',ok:['red','yellow','orange'],fa:'الأحمر والأصفر والبرتقالي ألوان دافئة، تذكّرنا بالشمس.',fe:'Red, yellow and orange are warm colors, like the sun.'},
{ar:'اجمع الألوان الباردة',en:'Collect the cool colors',ok:['blue','green','purple'],fa:'الأزرق والأخضر والبنفسجي ألوان باردة، تذكّرنا بالماء والثلج.',fe:'Blue, green and purple are cool colors, like water and snow.'},
{ar:'اجمع اللون المقابل',en:'Collect the opposite color',opp:1,fa:'الألوان المتقابلة في الدائرة اللونية: الأحمر والأخضر، والأزرق والبرتقالي، والأصفر والبنفسجي.',fe:'Opposite colors on the color wheel: red and green, blue and orange, yellow and purple.'}];
var sec='g-run',cv=$('#runCv');if(!cv)return;var box=cv.parentNode,W=0,H=0,c,HY;
var lv=0,st='menu',lane=1,lx=1,jy=0,jv=0,hearts=3,got=0,need=8,items=[],fx=[],spawnT=0,obT=0,last=0,off=0,target='red',trail=[],shake=0;
function resize(){var g=fit(cv,1.5);W=g.w;H=g.h;c=g.c;HY=H*0.3}
function speed(){return 0.17+lv*0.02+0.05*Math.min(1,got/need)}
function okColor(k){return LV[lv].opp?k===OPP[target]:LV[lv].ok.indexOf(k)>=0}
function newTarget(){var ks=Object.keys(COL),k;do{k=ks[Math.random()*6|0]}while(k===target);target=k}
function start(i){box.scrollIntoView({block:'end',behavior:'smooth'});lv=i;hearts=3;got=0;need=LV[lv].opp?9:8;items=[];fx=[];trail=[];lane=1;lx=1;jy=0;jv=0;spawnT=.8;obT=4.5;if(LV[lv].opp)newTarget();st='play';last=0}
function spawn(){var want=Math.random()<.6,ks=Object.keys(COL).filter(function(x){return okColor(x)===want}),k=ks[Math.random()*ks.length|0],ln=Math.random()*3|0;
 if(items.some(function(it){return it.t<.18&&it.lane===ln}))ln=(ln+1+(Math.random()*2|0))%3;items.push({t:0,lane:ln,k:k,type:'drop'})}
function spawnOb(){var ln=Math.random()*3|0;if(items.some(function(it){return it.t<.22&&it.lane===ln}))return;items.push({t:0,lane:ln,type:'stump'})}
function proj(t,l){var p=t*t,y=HY+(H-HY)*p,half=W*0.07+(W*0.48-W*0.07)*p;return {x:W/2+(l-1)*half*0.66,y:y,s:p,half:half}}
function pop(x,y,txt,col){fx.push({x:x,y:y,t:txt,c:col,a:1})}
function hurt(msg){hearts--;bad();shake=.3;pop(W/2,H*0.55,msg,'#FF5546');if(hearts<=0)lose()}
function win(){st='over';var s=Math.max(1,hearts);addStars(s);cheer();var L=LV[lv],last5=lv>=LV.length-1;
 overlay(box,'<h3>'+T('أحسنت! 🎉','Well done! 🎉')+'</h3>'+starRow(s)+'<p class="gfact">'+T(L.fa,L.fe)+'</p>'+(last5?'<p>'+T('أكملت كل مراحل جري الألوان!','You finished all Color Run levels!')+'</p>':''),
  last5?[[T('العب من جديد','Play again'),function(){start(0)}]]:[[T('المرحلة التالية','Next level'),function(){start(lv+1)}]])}
function lose(){st='over';var L=LV[lv];overlay(box,'<h3>'+T('حاول مرة أخرى 💪','Try again 💪')+'</h3><p class="gfact">'+T('تذكّر: ','Remember: ')+T(L.fa,L.fe)+'</p>',[[T('حاول مرة أخرى','Try again'),function(){start(lv)}]])}
function upd(dt){var v=speed();off=(off+dt*v)%1;spawnT-=dt;obT-=dt;shake=Math.max(0,shake-dt);
 if(spawnT<=0){spawn();spawnT=1.55-lv*.08-0.25*Math.min(1,got/need)}
 if(obT<=0){spawnOb();obT=4.6-lv*.3}
 lx+=(lane-lx)*Math.min(1,dt*14);
 if(jy>0||jv>0){jv-=1500*dt;jy+=jv*dt;if(jy<=0){jy=0;jv=0}}
 for(var i=0;i<items.length;i++){var it=items[i];it.t+=v*dt;var pr=proj(it.t,it.lane);
  if(!it.hit&&it.lane===lane&&pr.y>H-70&&pr.y<H-8){it.hit=1;
   if(it.type==='stump'){if(jy<30)hurt(T('اقفز فوق الجذع!','Jump over the log!'))}
   else{it.gone=1;if(okColor(it.k)){got++;trail.push(it.k);good();pop(pr.x,pr.y-60,'+ '+cname(it.k),COL[it.k][0]);if(LV[lv].opp&&got%3===0&&got<need)newTarget();if(got>=need){win();return}}
    else hurt('✗ '+cname(it.k))}}}
 items=items.filter(function(it){return it.t<1.08&&!it.gone});
 fx.forEach(function(f){f.a-=dt*.9;f.y-=50*dt});fx=fx.filter(function(f){return f.a>0})}
function drop(x,y,r,col){c.save();c.translate(x,y-r);c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(0,r*1.05,r*.9,r*.25,0,0,7);c.fill();
 c.beginPath();c.moveTo(0,-r*1.7);c.quadraticCurveTo(r*1.1,-r*.4,r,0);c.arc(0,0,r,0,Math.PI);c.quadraticCurveTo(-r*1.1,-r*.4,0,-r*1.7);
 var g=c.createRadialGradient(-r*.35,-r*.45,r*.1,0,0,r*1.4);g.addColorStop(0,'#fff');g.addColorStop(.25,col);g.addColorStop(1,col);c.fillStyle=g;c.fill();c.lineWidth=Math.max(1,r*.12);c.strokeStyle='rgba(255,255,255,.9)';c.stroke();c.restore()}
function stump(x,y,s){var w=10+60*s,h=6+30*s;c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(0,0,w*.6,w*.16,0,0,7);c.fill();
 var g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#5A3417');g.addColorStop(.5,'#8A5328');g.addColorStop(1,'#5A3417');c.fillStyle=g;c.fillRect(-w/2,-h,w,h);
 c.fillStyle='#D9A563';c.beginPath();c.ellipse(0,-h,w/2,w*.16,0,0,7);c.fill();c.strokeStyle='#9C6631';c.lineWidth=1;c.beginPath();c.ellipse(0,-h,w*.3,w*.09,0,0,7);c.stroke();c.beginPath();c.ellipse(0,-h,w*.12,w*.04,0,0,7);c.stroke();c.restore()}
function tree(x,y,s,dark){var r=8+46*s;c.save();c.translate(x,y);c.fillStyle='#5A3417';c.fillRect(-r*.12,-r*.9,r*.24,r*.9);
 [[0,-r*1.5,r],[-r*.55,-r*1.05,r*.7],[r*.55,-r*1.05,r*.7]].forEach(function(b){var g=c.createRadialGradient(b[0]-b[2]*.3,b[1]-b[2]*.3,b[2]*.1,b[0],b[1],b[2]);g.addColorStop(0,dark?'#3FA65A':'#5CC46C');g.addColorStop(1,dark?'#1D6B35':'#2A8A43');c.fillStyle=g;c.beginPath();c.arc(b[0],b[1],b[2],0,7);c.fill()});c.restore()}
function draw(ts){if(!W)return;c.save();if(shake>0)c.translate((Math.random()-.5)*8,0);
 var g=c.createLinearGradient(0,0,0,HY);g.addColorStop(0,'#0B1033');g.addColorStop(1,'#3B2F7A');c.fillStyle=g;c.fillRect(-10,0,W+20,HY+2);
 STARS.forEach(function(s){if(s[1]>.92)return;c.globalAlpha=.5+.5*Math.sin(ts/600+s[3]);c.fillStyle='#FFF6D5';c.fillRect(s[0]*W,s[1]*HY*.95,s[2],s[2])});c.globalAlpha=1;
 c.fillStyle='#F6E7B0';c.beginPath();c.arc(W*.84,HY*.6,13,0,7);c.fill();c.fillStyle='#33296F';c.beginPath();c.arc(W*.84+6,HY*.6-4,11,0,7);c.fill();
 c.fillStyle='#1E5B3A';c.beginPath();c.moveTo(-10,HY+2);for(var x=-10;x<=W+10;x+=W/6)c.quadraticCurveTo(x+W/12,HY-22,x+W/6,HY+2);c.fill();
 var gg=c.createLinearGradient(0,HY,0,H);gg.addColorStop(0,'#2E7D46');gg.addColorStop(1,'#62C06A');c.fillStyle=gg;c.fillRect(-10,HY,W+20,H-HY);
 var a=proj(0,1),b=proj(1,1);c.fillStyle='#EED9A6';c.beginPath();c.moveTo(W/2-a.half,HY);c.lineTo(W/2+a.half,HY);c.lineTo(W/2+b.half,H);c.lineTo(W/2-b.half,H);c.fill();
 c.strokeStyle='#C9A86A';c.lineWidth=3;c.beginPath();c.moveTo(W/2-a.half,HY);c.lineTo(W/2-b.half,H);c.moveTo(W/2+a.half,HY);c.lineTo(W/2+b.half,H);c.stroke();
 for(var k=0;k<12;k++){var t1=(k/12+off)%1,t2=t1+.035;if(t2>1)continue;[.5,1.5].forEach(function(d){var p1=proj(t1,d),p2=proj(t2,d);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1+4*p1.s;c.beginPath();c.moveTo(p1.x,p1.y);c.lineTo(p2.x,p2.y);c.stroke()})}
 var tr=[];for(k=0;k<7;k++){var tt=(k/7+off)%1;tr.push([tt,-1.9-(k%2)*.5,k%2]);tr.push([(tt+.07)%1,3.9+(k%2)*.5,(k+1)%2])}
 tr.sort(function(p,q){return p[0]-q[0]}).forEach(function(q){var p=proj(q[0],q[1]);tree(p.x,p.y,p.s,q[2])});
 items.slice().sort(function(p,q){return p.t-q.t}).forEach(function(it){var p=proj(it.t,it.lane);if(it.type==='stump')stump(p.x,p.y,p.s);else drop(p.x,p.y,3+20*p.s,COL[it.k][0])});
 var rx=W/2+(lx-1)*b.half*0.64,rh=H*0.19,rw=RAB.naturalWidth?rh*RAB.naturalWidth/RAB.naturalHeight:rh*.5;
 c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(rx,H-10,rw*.45*(1-jy/300),8,0,0,7);c.fill();
 if(RAB.complete&&RAB.naturalWidth)c.drawImage(RAB,rx-rw/2,H-8-rh-jy+Math.sin(ts/90)*(jy?0:2),rw,rh);
 fx.forEach(function(f){c.globalAlpha=Math.max(0,f.a);c.font='700 20px '+FONT;c.textAlign='center';c.direction='rtl';c.lineWidth=4;c.strokeStyle='#0B1033';c.strokeText(f.t,f.x,f.y);c.fillStyle=f.c;c.fillText(f.t,f.x,f.y)});c.globalAlpha=1;
 /* الشريط العلوي */
 c.fillStyle='rgba(11,16,51,.72)';c.fillRect(-10,0,W+20,74);
 var L=LV[lv],txt=T(L.ar,L.en);c.font='700 17px '+FONT;c.textAlign='center';c.direction='rtl';c.fillStyle='#F6DC98';
 if(L.opp){c.fillText(txt,W/2-14,24);c.fillStyle=COL[target][0];c.beginPath();c.arc(W/2+c.measureText(txt).width/2+6,19,10,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke()}else c.fillText(txt,W/2,24);
 c.font='600 12px '+FONT;c.fillStyle='#cfd3ff';c.fillText(T('المرحلة '+(lv+1)+' من 5','Level '+(lv+1)+' of 5'),W/2,42);
 var bw=W*0.56,bx=W/2-bw/2,seg=bw/need;rr(c,bx,52,bw,12,6);c.fillStyle='rgba(255,255,255,.15)';c.fill();
 trail.forEach(function(k,i){c.fillStyle=COL[k][0];rr(c,bx+bw-(i+1)*seg+1,53,seg-2,10,5);c.fill()});
 c.font='18px '+FONT;c.textAlign='left';c.direction='ltr';var hs='';for(var i=0;i<3;i++)hs+=i<hearts?'❤️':'🤍';c.fillText(hs,8,30);
 c.textAlign='right';c.font='700 15px '+FONT;c.fillStyle='#fff';c.fillText('⭐ '+getStars(),W-10,30);
 c.restore()}
function loop(ts){requestAnimationFrame(loop);if(!shown(sec)){last=0;return}if(!W||Math.abs(cv.parentNode.clientWidth-W)>2&&cv.parentNode.clientWidth<480)resize();var dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;if(st==='play')upd(dt);draw(ts)}
function act(d){if(st!=='play')return;if(d==='left')lane=Math.max(0,lane-1);else if(d==='right')lane=Math.min(2,lane+1);else if(d==='up'||d==='tap'){if(jy===0)jv=560}}
var sx,sy;cv.addEventListener('pointerdown',function(e){sx=e.clientX;sy=e.clientY;e.preventDefault()});
cv.addEventListener('pointerup',function(e){var dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)<18&&Math.abs(dy)<18)act('tap');else if(Math.abs(dx)>Math.abs(dy))act(dx>0?'right':'left');else if(dy<0)act('up')});
document.addEventListener('keydown',function(e){if(!shown(sec))return;var m={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',' ':'up'}[e.key];if(m){act(m);e.preventDefault()}});
overlay(box,'<img class="ghero" src="g/rabbit.png" alt=""><h3>'+T('جري الألوان','Color Run')+'</h3><p>'+T('اسحب يمينًا أو يسارًا لتغيّر الطريق، واسحب لأعلى لتقفز فوق جذع الشجرة.','Swipe left or right to change lanes, swipe up to jump over logs.')+'</p><p>'+T('اقرأ المهمة في الأعلى، واجمع الألوان المطلوبة فقط!','Read the mission at the top and collect only the right colors!')+'</p>',[[T('ابدأ','Start'),function(){start(0)}]]);
requestAnimationFrame(loop);
})();

/* ================= 2) دمج العجايب ================= */
(function(){
var root=document.getElementById('g-merge');if(!root)return;var board=$('#mBoard'),book=$('#mBook'),box=$('.gbox',root),N=12,grid=[],seen={},arts=0,GOAL=3;
var DROP='M30 5C30 5 12 27 12 38a18 18 0 0 0 36 0C48 27 30 5 30 5z';
function dropSvg(c){return '<path d="'+DROP+'" fill="'+c+'" stroke="#fff" stroke-width="2.5"/><ellipse cx="23" cy="33" rx="4" ry="7" fill="#fff" opacity=".55"/>'}
var MI={
 dot:{ar:'نقطة',en:'Dot',svg:'<circle cx="30" cy="30" r="17" fill="#fff" opacity=".12"/><circle cx="30" cy="30" r="8" fill="#F6DC98"/>'},
 line:{ar:'خط',en:'Line',svg:'<path d="M8 38 Q18 14 28 30 T50 22" fill="none" stroke="#7FB2FF" stroke-width="5" stroke-linecap="round"/>'},
 shape:{ar:'شكل',en:'Shape',svg:'<path d="M14 44 L24 24 L34 44Z" fill="none" stroke="#FFD21F" stroke-width="3.5" stroke-linejoin="round"/><circle cx="42" cy="22" r="8" fill="none" stroke="#FF7A6E" stroke-width="3.5"/><rect x="36" y="34" width="14" height="12" fill="none" stroke="#7FB2FF" stroke-width="3.5"/>'},
 red:{ar:'أحمر',en:'Red',svg:dropSvg('#E8262B')},yellow:{ar:'أصفر',en:'Yellow',svg:dropSvg('#FFD21F')},blue:{ar:'أزرق',en:'Blue',svg:dropSvg('#1E5BD8')},
 orange:{ar:'برتقالي',en:'Orange',svg:dropSvg('#FF8A1E')},green:{ar:'أخضر',en:'Green',svg:dropSvg('#2FA84F')},purple:{ar:'بنفسجي',en:'Purple',svg:dropSvg('#8B3FC6')},
 tex:{ar:'ملمس',en:'Texture',svg:'<circle cx="30" cy="30" r="19" fill="#C8955A" stroke="#fff" stroke-width="2"/><path d="M16 22h28M14 30h32M16 38h28M22 16v28M30 12v36M38 16v28" stroke="#7A4A23" stroke-width="2" opacity=".75"/>'},
 draw:{ar:'رسمة ملوّنة',en:'Colored drawing',svg:'<rect x="9" y="11" width="42" height="38" rx="3" fill="#fff"/><circle cx="41" cy="21" r="5" fill="#FFD21F"/><path d="M15 43 L27 29 L39 43Z" fill="#E8262B"/><rect x="31" y="34" width="12" height="9" fill="#1E5BD8"/><path d="M9 45h42" stroke="#2FA84F" stroke-width="4"/>'},
 art:{ar:'لوحة فنية',en:'Artwork',svg:'<defs><linearGradient id="gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6DC98"/><stop offset="1" stop-color="#B9852F"/></linearGradient></defs><rect x="5" y="7" width="50" height="46" rx="4" fill="url(#gf)"/><rect x="11" y="13" width="38" height="34" fill="#1E3A8A"/><path d="M13 30c6-8 12 4 18-3s12 2 16-4" fill="none" stroke="#7FB2FF" stroke-width="3"/><path d="M13 38c6-6 12 3 18-2s12 2 16-3" fill="none" stroke="#9FD0FF" stroke-width="2.5"/><circle cx="40" cy="20" r="4" fill="#FFD21F"/><circle cx="22" cy="19" r="2" fill="#FFF3B0"/><path d="M18 47 L21 28 L24 47Z" fill="#0B3D1E"/>'}};
var ORDER=['dot','line','shape','red','yellow','blue','orange','green','purple','tex','draw','art'];
var CLR=['red','yellow','blue','orange','green','purple'];
var RULES={'dot+dot':'line','line+line':'shape','red+yellow':'orange','blue+yellow':'green','blue+red':'purple','draw+tex':'art'};
function mergeOf(a,b){var k=[a,b].sort().join('+');if(RULES[k])return RULES[k];if((a==='shape'&&CLR.indexOf(b)>=0)||(b==='shape'&&CLR.indexOf(a)>=0))return 'draw';return null}
var FACT={
 dot:['النقطة أصغر عناصر البناء، ومنها تبدأ كل الأشياء!','The dot is the smallest building element. Everything starts with it!'],
 line:['نقطة + نقطة = خط. الخط يتكوّن من نقاط، وله أشكال كثيرة: مستقيم ومنحنٍ ومتعرّج.','Dot + dot = line. A line is made of dots: straight, curved or zigzag.'],
 shape:['خط + خط = شكل. الشكل هو المظهر الخارجي للشيء، ومنه الهندسي مثل المربع، والعضوي مثل الوردة.','Line + line = shape. Shapes can be geometric like a square, or organic like a flower.'],
 orange:['أحمر + أصفر = برتقالي، وهو لون ثانوي.','Red + yellow = orange, a secondary color.'],
 green:['أصفر + أزرق = أخضر، وهو لون ثانوي.','Yellow + blue = green, a secondary color.'],
 purple:['أحمر + أزرق = بنفسجي، وهو لون ثانوي.','Red + blue = purple, a secondary color.'],
 tex:['الملمس هو الخصائص السطحية للمواد: حقيقي نلمسه، وبصري نراه بالخطوط.','Texture is how a surface feels: real texture we touch, visual texture we see in lines.'],
 draw:['شكل + لون = رسمة ملوّنة. اللون يضيف الجمال والحياة للأعمال الفنية.','Shape + color = a colored drawing. Color adds beauty and life to art.'],
 art:['رسمة ملوّنة + ملمس = لوحة فنية! أرسلناها إلى معرضك.','Colored drawing + texture = an artwork! It went to your gallery.']};
var RECIPE={line:'نقطة + نقطة',shape:'خط + خط',orange:'أحمر + أصفر',green:'أصفر + أزرق',purple:'أحمر + أزرق',draw:'شكل + أي لون',art:'رسمة ملوّنة + ملمس'};
var RECIPE_EN={line:'dot + dot',shape:'line + line',orange:'red + yellow',green:'yellow + blue',purple:'red + blue',draw:'shape + any color',art:'drawing + texture'};
function icon(k){return '<svg viewBox="0 0 60 60" aria-hidden="true">'+MI[k].svg+'</svg>'}
function nm(k){return T(MI[k].ar,MI[k].en)}
var BASE=['dot','red','yellow','blue','tex'],ING={line:['dot','dot'],shape:['line','line'],orange:['red','yellow'],green:['yellow','blue'],purple:['red','blue'],draw:['shape','*'],art:['draw','tex']};
var MISS=[['line','shape','orange','draw','art'],['green','draw','art'],['purple','draw','art']],mi=0;
function mission(){return MISS[Math.min(arts,2)][Math.min(mi,MISS[Math.min(arts,2)].length-1)]}
function anyColor(pool){var pref=['orange','green','purple','red','yellow','blue'];for(var i=0;i<pref.length;i++)if(pool[pref[i]])return pref[i];return null}
function need(k,pool){if(k==='*'){k=anyColor(pool);if(!k)return {base:'red'}}if(pool[k]){pool[k]--;return null}if(BASE.indexOf(k)>=0)return {base:k};
 var g=ING[k];for(var i=0;i<g.length;i++){var r=need(g[i],pool);if(r)return r}return {craft:k}}
function poolOf(){var p={};grid.forEach(function(k){if(k)p[k]=(p[k]||0)+1});return p}
function step(){var t=mission(),p=poolOf();if(t!=='art'&&p[t]){return {done:1}}var g=ING[t],q={};for(var x in p)q[x]=p[x];var r=null;for(var i=0;i<g.length&&!r;i++)r=need(g[i],q);return r||{craft:t}}
function ingOf(k,pool){return ING[k].map(function(x){return x==='*'?(anyColor(pool)||'red'):x})}
var ACC={line:['خطًّا','a line'],shape:['شكلًا','a shape'],orange:['لونًا برتقاليًّا','orange'],green:['لونًا أخضر','green'],purple:['لونًا بنفسجيًّا','purple'],draw:['رسمة ملوّنة','a colored drawing'],art:['لوحة فنية','an artwork']};function acc(k){return ACC[k]?T(ACC[k][0],ACC[k][1]):nm(k)}
function rcp(k){return T(RECIPE[k],RECIPE_EN[k])}
function paintGoal(){var gd=0;while(step().done&&gd++<5){mi++;if(MISS[Math.min(arts,2)].length<=mi)mi=0}var t=mission(),st=step(),el=$('#mGoal');if(!el)return;var g=ING[t],p=poolOf();
 var ic=function(k){return k==='*'?'<span class="any">'+T('لون','color')+'</span>':icon(k)};
 var hint;if(st.base)hint=T('اضغط «صندوق الفنان» 🎁 لتحصل على: ','Tap the Artist Box 🎁 to get: ')+nm(st.base);
 else if(st.craft===t)hint=T('اسحب واحدًا من المضيئين فوق الآخر ✨','Drag one glowing piece onto the other ✨');
 else hint=T('أولًا اصنع ','First make ')+acc(st.craft)+': '+rcp(st.craft)+T('. اسحب المضيء فوق المضيء ✨','. Drag glowing onto glowing ✨');
 el.innerHTML='<div class="mgt">'+T('المهمة: اصنع ','Mission: make ')+acc(t)+'</div><div class="mrc">'+ic(g[0])+'<b>+</b>'+ic(g[1])+'<b>=</b>'+icon(t)+'</div><div class="mhint">'+hint+'</div>';
 var hi=[];if(st.craft){var need2=ingOf(st.craft,p).slice();for(var i=0;i<N;i++){var j=need2.indexOf(grid[i]);if(j>=0){hi.push(i);need2.splice(j,1)}}}
 cells.forEach(function(d,i){d.classList.toggle('need',hi.indexOf(i)>=0)});$('#mGen').classList.toggle('pulse',!!st.base)}
function checkGoal(made){var t=mission();if(made===t){mi++;if(MISS[Math.min(arts,2)].length<=mi)mi=0;setTimeout(function(){toast(T('أنجزت المهمة! ✅','Mission done! ✅'))},50)}paintGoal()}
var cells=[];for(var i=0;i<N;i++){var d=document.createElement('div');d.className='mc';d.dataset.i=i;board.appendChild(d);cells.push(d)}
function paint(i,anim){var d=cells[i],k=grid[i];d.innerHTML=k?'<div class="mi'+(anim?' pop':'')+'">'+icon(k)+'<span>'+nm(k)+'</span></div>':''}
function paintAll(){for(var i=0;i<N;i++)paint(i)}
function paintBook(){book.innerHTML=ORDER.map(function(k){return '<button type="button" class="bk'+(seen[k]?' on':'')+'" data-k="'+k+'">'+(seen[k]?icon(k):'<b>؟</b>')+'</button>'}).join('');$('#mArt').textContent=T(arts+' من '+GOAL,arts+' of '+GOAL)}
var toastT;function toast(t){var e=$('.mtoast',root);e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){e.classList.remove('on')},2600)}
function discover(k){if(seen[k])return false;seen[k]=1;paintBook();return true}
function factCard(k,after){if(!FACT[k]){after&&after();return}overlay(box,'<div class="gicon">'+icon(k)+'</div><h3>'+T('اكتشاف جديد: ','New discovery: ')+nm(k)+'</h3><p class="gfact">'+T(FACT[k][0],FACT[k][1])+'</p>',[[T('رائع!','Great!'),function(){after&&after()}]])}
function empties(){var e=[];for(var i=0;i<N;i++)if(!grid[i])e.push(i);return e}
function give(){var e=empties();if(!e.length){toast(T('اللوحة ممتلئة! ادمج شيئين لتفرغ مكانًا.','The board is full! Merge to make space.'));bad();return}
 var st=step();if(!st.base){toast(T('عندك كل ما تحتاج! ادمج القطع المضيئة ✨','You have what you need! Merge the glowing pieces ✨'));paintGoal();return}
 var k=st.base,i=e[Math.random()*e.length|0];grid[i]=k;paint(i,1);beep(520,.08);paintGoal();if(discover(k))factCard(k)}
function win(){addStars(3);cheer();overlay(box,'<h3>'+T('اكتمل معرضك! 🏆','Your gallery is complete! 🏆')+'</h3>'+starRow(3)+'<p class="gfact">'+T('صنعت 3 لوحات فنية من النقطة والخط والشكل واللون والملمس. هذه عناصر العمل الفني!','You made 3 artworks from dot, line, shape, color and texture: the elements of art!')+'</p>',[[T('العب من جديد','Play again'),reset]])}
function merge(i,j){var r=mergeOf(grid[i],grid[j]);
 if(!r){var a=cells[i].firstChild,b=cells[j].firstChild;[a,b].forEach(function(x){if(x){x.classList.remove('no');void x.offsetWidth;x.classList.add('no')}});bad();
  toast(grid[i]===grid[j]&&CLR.indexOf(grid[i])>=0?T('لونان متشابهان لا يصنعان لونًا جديدًا. جرّب لونين مختلفين.','Two same colors make no new color. Try two different ones.'):T('هذان لا يندمجان. جرّب شيئًا آخر!','These don’t merge. Try something else!'));return}
 grid[i]=null;grid[j]=r;paint(i);paint(j,1);good();var isNew=discover(r);
 function then(){if(r==='art'){setTimeout(function(){grid[j]=null;paint(j);arts++;mi=0;paintBook();paintGoal();toast(T('أُضيفت لوحة إلى معرضك! 🖼️','An artwork went to your gallery! 🖼️'));if(arts>=GOAL)win()},700)}else checkGoal(r)}
 if(isNew)factCard(r,then);else{toast(T(MI[r].ar,MI[r].en)+' ✨');then()}}
var drag=null;
board.addEventListener('pointerdown',function(e){var m=e.target.closest('.mi');if(!m)return;drag={i:+m.parentNode.dataset.i,x0:e.clientX,y0:e.clientY,el:m,moved:false};try{m.setPointerCapture(e.pointerId)}catch(x){}m.classList.add('drag');e.preventDefault()});
board.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;if(Math.abs(dx)+Math.abs(dy)>6)drag.moved=true;drag.el.style.transform='translate('+dx+'px,'+dy+'px) scale(1.15)'});
function endDrag(e,cancel){if(!drag)return;var d=drag;drag=null;d.el.style.transform='';d.el.classList.remove('drag');if(cancel)return;
 var k=grid[d.i];if(!d.moved){toast(nm(k)+(RECIPE[k]?' = '+T(RECIPE[k],RECIPE_EN[k]):'')+(FACT[k]?' — '+T(FACT[k][0],FACT[k][1]).split('. ').pop():''));return}
 d.el.style.visibility='hidden';var t=document.elementFromPoint(e.clientX,e.clientY);d.el.style.visibility='';var cell=t&&t.closest&&t.closest('.mc');if(!cell||!board.contains(cell))return;var j=+cell.dataset.i;if(j===d.i)return;
 if(!grid[j]){grid[j]=grid[d.i];grid[d.i]=null;paint(d.i);paint(j);paintGoal()}else merge(d.i,j)}
board.addEventListener('pointerup',function(e){endDrag(e)});board.addEventListener('pointercancel',function(e){endDrag(e,1)});
book.addEventListener('click',function(e){var b=e.target.closest('.bk');if(!b)return;var k=b.dataset.k;if(!seen[k]){toast(T('لم تكتشفه بعد. استمر في الدمج!','Not found yet. Keep merging!'));return}toast(nm(k)+(RECIPE[k]?' = '+T(RECIPE[k],RECIPE_EN[k]):''))});
$('#mGen').addEventListener('click',give);
$('#mNew').addEventListener('click',reset);
function reset(){grid=[];for(var i=0;i<N;i++)grid.push(null);seen={};arts=0;mi=0;[[0,'dot'],[3,'dot'],[9,'red'],[10,'yellow']].forEach(function(p){grid[p[0]]=p[1];seen[p[1]]=1});paintAll();paintBook();paintGoal()}
reset();
overlay(box,'<div class="gicon">'+icon('art')+'</div><h3>'+T('دمج العجايب','Magic Merge')+'</h3><p>'+T('هدفك: أن تصنع 3 لوحات فنية من عناصر الفن.','Your goal: make 3 artworks from the elements of art.')+'</p><p>'+T('اقرأ «المهمة» في الأعلى، ثم اسحب القطعة المضيئة فوق القطعة المضيئة الأخرى. نقطة + نقطة = خط!','Read the Mission at the top, then drag a glowing piece onto the other. Dot + dot = line!')+'</p><p class="gfact">'+T(FACT.dot[0],FACT.dot[1])+'</p>',[[T('ابدأ','Start'),function(){}]]);
})();

/* ================= 3) طيران البومة ================= */
(function(){
var QS=[
['رسم بيكاسو لوحة «المرأة الباكية» بأسلوب واقعي.','Picasso painted “The Weeping Woman” in a realistic style.',0,'رسمها بأسلوب تكعيبي بأشكال هندسية.','He painted it in a Cubist style, with geometric shapes.'],
['تستخدم المدرسة التكعيبية أشكالًا هندسية.','Cubism uses geometric shapes.',1,'',''],
['بابلو بيكاسو فنان إسباني.','Pablo Picasso was a Spanish artist.',1,'',''],
['الخطوط في التكعيبية ناعمة فقط.','Lines in Cubism are only soft.',0,'فيها خطوط حادة ومتداخلة.','Cubism has sharp, overlapping lines.'],
['في التكعيبية نرسم الشيء من أكثر من جهة.','In Cubism we draw a thing from more than one side.',1,'',''],
['الخط يتكوّن من نقاط.','A line is made of dots.',1,'',''],
['اللون ليس له أهمية.','Color is not important.',0,'اللون يضيف الجمال والحياة للأعمال الفنية.','Color adds beauty and life to art.'],
['الشكل يتكوّن من خطوط.','A shape is made of lines.',1,'',''],
['نستخدم حاستي البصر واللمس في الملمس الحقيقي.','We use sight and touch for real texture.',1,'',''],
['حجم الأشياء في الرسم لا يتغيّر.','Size never changes in a drawing.',0,'تصغر الأشكال كلما ابتعدت، وتكبر كلما اقتربت.','Shapes look smaller far away and bigger up close.'],
['رسم سلفادور دالي لوحة «إصرار الذاكرة».','Salvador Dalí painted “The Persistence of Memory”.',1,'',''],
['في لوحة «إصرار الذاكرة» ساعات ذائبة.','“The Persistence of Memory” shows melting clocks.',1,'',''],
['دالي من روّاد المدرسة التكعيبية.','Dalí was a leader of Cubism.',0,'دالي من روّاد المدرسة السريالية.','Dalí was a leader of Surrealism.'],
['الفن السريالي يرسم ما نحلم به.','Surrealist art paints what we dream.',1,'',''],
['الأحمر والأصفر والبرتقالي ألوان باردة.','Red, yellow and orange are cool colors.',0,'هي ألوان دافئة.','They are warm colors.'],
['لوحة «ليلة النجوم» تعبّر عن الواقع فقط.','“The Starry Night” shows only reality.',0,'تعبّر عن مشاعر فان جوخ.','It shows Van Gogh’s feelings.'],
['السماء في «ليلة النجوم» هادئة بلا حركة.','The sky in “The Starry Night” is still.',0,'سماؤها دوّامية نابضة بالحركة.','Its sky swirls with movement.'],
['استخدم فان جوخ ألوانًا زاهية سميكة.','Van Gogh used bright, thick colors.',1,'',''],
['فنسنت فان جوخ فنان هولندي.','Vincent van Gogh was a Dutch artist.',1,'',''],
['الأخضر والبنفسجي والبرتقالي ألوان ثانوية.','Green, purple and orange are secondary colors.',1,'','']];
var sec='g-fly',cv=$('#flyCv');if(!cv)return;var box=cv.parentNode,W=0,H=0,c,st='menu',last=0;
var oy,vy,gates=[],sparks=[],round=[],right=0,done=0,bonus=0,fb=null,scroll=0,BAN=104,FLOOR=34,GW=78,SPD=72,flapT=0;
function resize(){var g=fit(cv,1.45);W=g.w;H=g.h;c=g.c}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function start(){box.scrollIntoView({block:'end',behavior:'smooth'});round=shuffle(QS).slice(0,10);gates=[];sparks=[];right=0;done=0;bonus=0;fb=null;oy=H*.55;vy=0;var gap=Math.max(W*1.05,360);
 round.forEach(function(q,i){var x=W+60+i*gap;gates.push({x:x,q:q,top:Math.random()<.5,done:0});if(i<9)sparks.push({x:x+gap/2,y:BAN+40+Math.random()*(H-BAN-FLOOR-80),got:0})});st='play';last=0}
function mid(){return (BAN+H-FLOOR)/2}
function upd(dt){scroll+=SPD*dt;flapT=Math.max(0,flapT-dt);vy+=640*dt;oy+=vy*dt;if(oy<BAN+24){oy=BAN+24;vy=0}if(oy>H-FLOOR-24){oy=H-FLOOR-24;vy=0}
 var ox=W*.26;gates.forEach(function(g){g.x-=SPD*dt;if(!g.done&&g.x<ox){g.done=1;done++;var inTop=oy<mid(),saidTrue=inTop?g.top:!g.top,ok=saidTrue===!!g.q[2];
  if(ok){right++;good()}else bad();
  var corr=g.q[2]?'':T(g.q[3],g.q[4]);fb={ok:ok,t:2.8,msg:ok?T('أحسنت! ','Correct! ')+(g.q[2]?T('العبارة صحيحة.','The sentence is true.'):T('العبارة خطأ: ','False: ')+corr):(g.q[2]?T('العبارة صحيحة!','It was true!'):T('العبارة خطأ. الصحيح: ','It was false. ')+corr)};
  if(done>=round.length)setTimeout(end,900)}});
 sparks.forEach(function(s){s.x-=SPD*dt;if(!s.got&&Math.abs(s.x-ox)<26&&Math.abs(s.y-oy)<30){s.got=1;bonus++;beep(1200,.08)}});
 if(fb){fb.t-=dt;if(fb.t<=0)fb=null}}
function end(){if(st!=='play')return;st='over';var s=right>=9?3:right>=7?2:right>=5?1:0;if(s)addStars(s);s?cheer():bad();
 overlay(box,'<h3>'+(s?T('رحلة رائعة! 🦉','Great flight! 🦉'):T('حاول مرة أخرى 💪','Try again 💪'))+'</h3>'+starRow(s)+'<p>'+T('أجبت إجابة صحيحة عن ','You got ')+right+T(' من 10',' of 10 right')+'</p><p>✨ '+T('جمعت ','Sparkles: ')+bonus+T(' لمعة','')+'</p>',[[T('العب مرة أخرى','Play again'),start]])}
function door(x,y,w,h,isTrue){var col=isTrue?'#2FA84F':'#E8473B';c.save();rr(c,x,y,w,h,14);var g=c.createLinearGradient(x,y,x+w,y);g.addColorStop(0,col);g.addColorStop(1,isTrue?'#1F7A38':'#B8322A');c.fillStyle=g;c.globalAlpha=.9;c.fill();c.globalAlpha=1;c.lineWidth=4;c.strokeStyle='#E9C46A';c.stroke();
 c.fillStyle='#fff';c.textAlign='center';c.direction='rtl';c.font='800 30px '+FONT;c.fillText(isTrue?'✓':'✗',x+w/2,y+h/2-4);c.font='700 17px '+FONT;c.fillText(isTrue?T('صح','True'):T('خطأ','False'),x+w/2,y+h/2+22);c.restore()}
function draw(ts){if(!W)return;var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0B1033');g.addColorStop(1,'#2B2266');c.fillStyle=g;c.fillRect(0,0,W,H);
 STARS.forEach(function(s){c.globalAlpha=.4+.4*Math.sin(ts/700+s[3]);c.fillStyle='#FFF6D5';c.fillRect(s[0]*W,BAN+s[1]*(H-BAN-FLOOR)*.5,s[2],s[2])});c.globalAlpha=1;
 /* أقواس المتحف */
 var aw=150,o=(scroll*.35)%aw;for(var x=-o;x<W+aw;x+=aw){c.strokeStyle='rgba(233,196,106,.22)';c.lineWidth=3;c.beginPath();c.moveTo(x+20,H-FLOOR);c.lineTo(x+20,H*.5);c.arc(x+aw/2,H*.5,aw/2-20,Math.PI,0);c.lineTo(x+aw-20,H-FLOOR);c.stroke();
  c.fillStyle='rgba(233,196,106,.18)';c.fillRect(x+aw/2-22,H*.56,44,34);c.fillStyle=['#2336D8','#E8262B','#2FA84F','#FFC52E'][Math.abs(Math.round((x+scroll*.35)/aw))%4];c.globalAlpha=.35;c.fillRect(x+aw/2-17,H*.56+5,34,24);c.globalAlpha=1}
 c.fillStyle='#5B3A1F';c.fillRect(0,H-FLOOR,W,FLOOR);c.strokeStyle='#7A5230';c.lineWidth=2;var po=scroll%40;for(x=-po;x<W;x+=40){c.beginPath();c.moveTo(x,H-FLOOR);c.lineTo(x,H);c.stroke()}
 var m=mid();gates.forEach(function(gt){if(gt.x<-GW||gt.x>W+GW)return;var x=gt.x-GW/2;c.globalAlpha=gt.done?.35:1;door(x,BAN+6,GW,m-BAN-12,gt.top);door(x,m+6,GW,H-FLOOR-m-12,!gt.top);c.globalAlpha=1;c.fillStyle='#E9C46A';rr(c,x-6,m-5,GW+12,10,5);c.fill()});
 sparks.forEach(function(s){if(s.got)return;c.save();c.translate(s.x,s.y);c.rotate(ts/500);c.fillStyle='#FFE27A';c.beginPath();for(var i=0;i<10;i++){var r=i%2?6:14,a=i*Math.PI/5;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.restore()});
 var ox=W*.26,oh=68,ow=OWL.naturalWidth?oh*OWL.naturalWidth/OWL.naturalHeight:oh;c.save();c.translate(ox,oy);c.rotate(Math.max(-.35,Math.min(.4,vy/700)));
 var sc=flapT>0?1.08:1;c.scale(sc,1/sc);if(OWL.complete&&OWL.naturalWidth)c.drawImage(OWL,-ow/2,-oh/2,ow,oh);c.restore();
 /* شريط السؤال */
 c.fillStyle='rgba(11,16,51,.88)';c.fillRect(0,0,W,BAN);c.fillStyle='#E9C46A';c.fillRect(0,BAN-2,W,2);
 var nx=null;for(var i=0;i<gates.length;i++)if(!gates[i].done){nx=gates[i];break}
 c.textAlign='center';c.direction='rtl';
 if(st==='play'&&nx){c.font='600 12px '+FONT;c.fillStyle='#cfd3ff';c.fillText(T('صح أم خطأ؟ طِر من الباب الصحيح • السؤال '+(done+1)+' من 10','True or false? Fly through the right door • '+(done+1)+' of 10'),W/2,18);
  c.font='700 16px '+FONT;c.fillStyle='#fff';var ls=wrapText(c,T(nx.q[0],nx.q[1]),W-28);ls.slice(0,3).forEach(function(l,k){c.fillText(l,W/2,44+k*22)})}
 c.textAlign='left';c.direction='ltr';c.font='700 14px '+FONT;c.fillStyle='#F6DC98';c.fillText('✓ '+right+'   ✨ '+bonus,8,BAN-10);
 if(fb){c.globalAlpha=Math.min(1,fb.t*2);c.font='700 14px '+FONT;var fl=wrapText(c,fb.msg,W-40),fh=16+fl.length*20;rr(c,12,BAN+8,W-24,fh,12);c.fillStyle=fb.ok?'rgba(31,122,56,.95)':'rgba(184,50,42,.95)';c.fill();c.fillStyle='#fff';c.textAlign='center';c.direction='rtl';fl.forEach(function(l,k){c.fillText(l,W/2,BAN+28+k*20)});c.globalAlpha=1}}
function loop(ts){requestAnimationFrame(loop);if(!shown(sec)){last=0;return}if(!W||Math.abs(cv.parentNode.clientWidth-W)>2&&cv.parentNode.clientWidth<480)resize();var dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;if(st==='play')upd(dt);draw(ts)}
function flap(){if(st!=='play')return;vy=-250;flapT=.15;beep(440,.05,'triangle',.03)}
cv.addEventListener('pointerdown',function(e){e.preventDefault();flap()});
document.addEventListener('keydown',function(e){if(!shown(sec))return;if(e.key===' '||e.key==='ArrowUp'){flap();e.preventDefault()}});
overlay(box,'<img class="ghero" src="g/owl.png" alt=""><h3>'+T('طيران البومة في متحف الأحلام','Owl Flight in the Dream Museum')+'</h3><p>'+T('اقرأ العبارة في الأعلى. اضغط على الشاشة لتطير البومة، وادخل من باب «صح» أو باب «خطأ».','Read the sentence at the top. Tap to fly, and go through the “True” or “False” door.')+'</p><p>'+T('اجمع اللمعات في الطريق! ✨','Collect sparkles on the way! ✨')+'</p>',[[T('ابدأ','Start'),start]]);
requestAnimationFrame(loop);
})();

window.MFG={T:T,shown:shown,beep:beep,good:good,bad:bad,cheer:cheer,addStars:addStars,getStars:getStars,starRow:starRow,overlay:overlay,fit:fit,wrapText:wrapText,rr:rr,COL:COL,cname:cname,RAB:RAB,OWL:OWL,STARS:STARS,FONT:FONT};
/* مجموع النجوم في صفحة الركن */
var cp=document.getElementById('c-play');if(cp){var w=cp.querySelector('.intro');if(w){var d=document.createElement('p');d.className='starTotal';d.innerHTML=T('⭐ نجومك: ','⭐ Your stars: ')+'<b>0</b>';w.parentNode.insertBefore(d,w.nextSibling)}}
['g-run','g-merge','g-fly','g-maze','g-treasure','g-bubble','g-bucket','g-memory','g-dots','g-sort'].forEach(function(id){var s=document.getElementById(id);if(s){var p=s.querySelector('.intro');if(p){var d=document.createElement('p');d.className='starTotal';d.innerHTML=T('⭐ نجومك: ','⭐ Your stars: ')+'<b>0</b>';p.parentNode.insertBefore(d,p.nextSibling)}}});
showStars();
})();

/* ===== ألعاب الألوان والعناصر (٤–١٠) ===== */
(function(){
var M=window.MFG;if(!M)return;var T=M.T,COL=M.COL,FONT=M.FONT,rr=M.rr;
var $=function(s,r){return (r||document).querySelector(s)};
var CK=['red','yellow','blue','orange','green','purple'];
var OPP={red:'green',green:'red',blue:'orange',orange:'blue',yellow:'purple',purple:'yellow'};
var WARM=['red','yellow','orange'],COOL=['blue','green','purple'],PRI=['red','yellow','blue'],SEC=['orange','green','purple'];
var MIX={orange:['red','yellow'],green:['yellow','blue'],purple:['red','blue']};
function rnd(a){return a[Math.random()*a.length|0]}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function cn(k){return M.cname(k)}
/* رسم قطرة لون على اللوحة */
function drop(c,x,y,r,col){c.save();c.translate(x,y);c.beginPath();c.moveTo(0,-r*1.6);c.quadraticCurveTo(r*1.1,-r*.4,r,0);c.arc(0,0,r,0,Math.PI);c.quadraticCurveTo(-r*1.1,-r*.4,0,-r*1.6);
 var g=c.createRadialGradient(-r*.35,-r*.45,r*.1,0,0,r*1.4);g.addColorStop(0,'#fff');g.addColorStop(.28,col);g.addColorStop(1,col);c.fillStyle=g;c.fill();c.lineWidth=Math.max(1.2,r*.12);c.strokeStyle='rgba(255,255,255,.9)';c.stroke();c.restore()}
/* أيقونات SVG */
var DROPP='M30 6C30 6 13 27 13 38a17 17 0 0 0 34 0C47 27 30 6 30 6z';
function dsvg(k,s){return '<svg viewBox="0 0 60 60"'+(s?' style="width:'+s+'"':'')+'><path d="'+DROPP+'" fill="'+COL[k][0]+'" stroke="#fff" stroke-width="2.5"/><ellipse cx="23" cy="33" rx="4" ry="7" fill="#fff" opacity=".5"/></svg>'}
var IC={
 dot:'<circle cx="30" cy="30" r="9" fill="#F6DC98"/>',
 straight:'<path d="M8 30H52" stroke="#7FB2FF" stroke-width="5" stroke-linecap="round"/>',
 curve:'<path d="M8 40Q30 4 52 40" fill="none" stroke="#7FB2FF" stroke-width="5" stroke-linecap="round"/>',
 zig:'<path d="M6 40L16 20L26 40L36 20L46 40L54 24" fill="none" stroke="#FF7A6E" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>',
 spiral:'<path d="M30 30a3 3 0 1 1 6 0a6 6 0 1 1-12 0a9 9 0 1 1 18 0a12 12 0 1 1-24 0a15 15 0 1 1 30 0" fill="none" stroke="#B48CFF" stroke-width="4" stroke-linecap="round"/>',
 square:'<rect x="13" y="13" width="34" height="34" rx="2" fill="#1E5BD8"/>',
 triangle:'<path d="M30 9L53 49H7Z" fill="#FFD21F"/>',
 circle:'<circle cx="30" cy="30" r="21" fill="#E8262B"/>',
 rect:'<rect x="6" y="18" width="48" height="25" rx="2" fill="#FF8A1E"/>',
 flower:'<g fill="#FF7AB8"><circle cx="30" cy="16" r="9"/><circle cx="43" cy="26" r="9"/><circle cx="38" cy="42" r="9"/><circle cx="22" cy="42" r="9"/><circle cx="17" cy="26" r="9"/></g><circle cx="30" cy="30" r="7" fill="#FFD21F"/>',
 leaf:'<path d="M9 51C9 22 28 9 51 9C51 34 38 51 9 51Z" fill="#2FA84F"/><path d="M12 48L45 15" stroke="#1D6B35" stroke-width="2.5"/>',
 tree:'<rect x="26" y="34" width="8" height="20" fill="#7A4A23"/><circle cx="30" cy="22" r="15" fill="#2FA84F"/><circle cx="19" cy="31" r="10" fill="#2A8A43"/><circle cx="41" cy="31" r="10" fill="#2A8A43"/>',
 butterfly:'<ellipse cx="18" cy="22" rx="13" ry="11" fill="#8B3FC6"/><ellipse cx="42" cy="22" rx="13" ry="11" fill="#8B3FC6"/><ellipse cx="20" cy="41" rx="10" ry="9" fill="#FF8A1E"/><ellipse cx="40" cy="41" rx="10" ry="9" fill="#FF8A1E"/><rect x="28" y="12" width="4" height="38" rx="2" fill="#17173A"/>',
 cloud:'<g fill="#DDE8FF"><circle cx="20" cy="34" r="11"/><circle cx="32" cy="26" r="14"/><circle cx="44" cy="35" r="10"/><rect x="18" y="34" width="28" height="11"/></g>'};
function svg(k,s){return '<svg viewBox="0 0 60 60"'+(s?' style="width:'+s+';height:'+s+'"':'')+'>'+IC[k]+'</svg>'}
var GEO=['square','triangle','circle','rect'],ORG=['flower','leaf','tree','butterfly','cloud'];
var ALN={red:'الأحمر',yellow:'الأصفر',blue:'الأزرق',orange:'البرتقالي',green:'الأخضر',purple:'البنفسجي'};
var LNAME={straight:['المستقيم','straight'],curve:['المنحني','curved'],zig:['المتعرّج','zigzag'],spiral:['الحلزوني','spiral']};
function canvasGame(sec,cvSel,ratio){var cv=$(cvSel),g={cv:cv,box:cv.parentNode,W:0,H:0,c:null,last:0};
 g.resize=function(){var f=M.fit(cv,ratio);g.W=f.w;g.H=f.h;g.c=f.c;if(g.onResize)g.onResize()};
 g.run=function(){function loop(ts){requestAnimationFrame(loop);if(!M.shown(sec)){g.last=0;return}var pw=cv.parentNode.clientWidth;if(!g.W||Math.abs(pw-g.W)>2&&pw<480)g.resize();var dt=g.last?Math.min(.05,(ts-g.last)/1000):0;g.last=ts;if(g.upd)g.upd(dt,ts);if(g.draw)g.draw(ts)}requestAnimationFrame(loop)};
 return g}
function bg(c,W,H,ts,a,b){var gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,a||'#0B1033');gr.addColorStop(1,b||'#2B2266');c.fillStyle=gr;c.fillRect(0,0,W,H);
 M.STARS.forEach(function(s){c.globalAlpha=.35+.35*Math.sin(ts/700+s[3]);c.fillStyle='#FFF6D5';c.fillRect(s[0]*W,s[1]*H,s[2],s[2])});c.globalAlpha=1}
function hud(c,W,txt,sub,right){c.fillStyle='rgba(11,16,51,.82)';c.fillRect(0,0,W,58);c.fillStyle='#E9C46A';c.fillRect(0,56,W,2);
 c.textAlign='center';c.direction='rtl';c.font='700 16px '+FONT;c.fillStyle='#F6DC98';var ls=M.wrapText(c,txt,W-90);c.fillText(ls[0],W/2,sub?24:34);if(sub){c.font='600 12px '+FONT;c.fillStyle='#cfd3ff';c.fillText(sub,W/2,44)}
 if(right){c.direction='ltr';c.textAlign='left';c.font='16px '+FONT;c.fillStyle='#fff';c.fillText(right,8,34)}}
function hearts(n){var s='';for(var i=0;i<3;i++)s+=i<n?'❤️':'🤍';return s}
var FX=[];function pop(x,y,t,col){FX.push({x:x,y:y,t:t,c:col,a:1})}
function drawFx(c,dt){FX.forEach(function(f){f.a-=dt*.9;f.y-=45*dt;c.globalAlpha=Math.max(0,f.a);c.font='700 18px '+FONT;c.textAlign='center';c.direction='rtl';c.lineWidth=4;c.strokeStyle='#0B1033';c.strokeText(f.t,f.x,f.y);c.fillStyle=f.c;c.fillText(f.t,f.x,f.y)});c.globalAlpha=1;FX=FX.filter(function(f){return f.a>0})}
function toast(box,t){var e=box.querySelector('.mtoast');if(!e){e=document.createElement('div');e.className='mtoast';box.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2400)}
function swipe(el,cb){var sx,sy,on=false;el.addEventListener('pointerdown',function(e){sx=e.clientX;sy=e.clientY;on=true;e.preventDefault()});
 el.addEventListener('pointerup',function(e){if(!on)return;on=false;var dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)<16&&Math.abs(dy)<16){cb('tap',e);return}cb(Math.abs(dx)>Math.abs(dy)?(dx>0?'E':'W'):(dy>0?'S':'N'))})}
var MIS=[
 {a:'اجمع الألوان الدافئة',e:'Collect the warm colors',ok:WARM,fa:'الأحمر والأصفر والبرتقالي ألوان دافئة.',fe:'Red, yellow and orange are warm colors.'},
 {a:'اجمع الألوان الباردة',e:'Collect the cool colors',ok:COOL,fa:'الأزرق والأخضر والبنفسجي ألوان باردة.',fe:'Blue, green and purple are cool colors.'},
 {a:'اجمع الألوان الأساسية',e:'Collect the primary colors',ok:PRI,fa:'الألوان الأساسية: الأحمر والأصفر والأزرق.',fe:'Primary colors: red, yellow, blue.'},
 {a:'اجمع الألوان الثانوية',e:'Collect the secondary colors',ok:SEC,fa:'الألوان الثانوية: البرتقالي والأخضر والبنفسجي.',fe:'Secondary colors: orange, green, purple.'},
 {a:'اجمع اللونين اللذين يصنعان البرتقالي',e:'Collect the two colors that make orange',ok:MIX.orange,fa:'أحمر + أصفر = برتقالي.',fe:'Red + yellow = orange.'},
 {a:'اجمع اللونين اللذين يصنعان الأخضر',e:'Collect the two colors that make green',ok:MIX.green,fa:'أصفر + أزرق = أخضر.',fe:'Yellow + blue = green.'},
 {a:'اجمع اللونين اللذين يصنعان البنفسجي',e:'Collect the two colors that make purple',ok:MIX.purple,fa:'أحمر + أزرق = بنفسجي.',fe:'Red + blue = purple.'},
 {a:'اجمع اللون المقابل للأحمر',e:'Collect the opposite of red',ok:['green'],fa:'الأحمر يقابله الأخضر في الدائرة اللونية.',fe:'Red is opposite green.'},
 {a:'اجمع اللون المقابل للأزرق',e:'Collect the opposite of blue',ok:['orange'],fa:'الأزرق يقابله البرتقالي في الدائرة اللونية.',fe:'Blue is opposite orange.'},
 {a:'اجمع اللون المقابل للأصفر',e:'Collect the opposite of yellow',ok:['purple'],fa:'الأصفر يقابله البنفسجي في الدائرة اللونية.',fe:'Yellow is opposite purple.'}];

/* ================= ٤) متاهة الألوان ================= */
(function(){var sec='g-maze';if(!$('#mazeCv'))return;var g=canvasGame(sec,'#mazeCv',1.3),box=g.box;
var SIZES=[[5,6],[6,7],[6,8],[7,9],[7,10]],DX=[0,1,0,-1],DY=[-1,0,1,0];
var C,R,wl,pl,goal,items,need,got,hp,round=0,mis,st='menu',path=[],px,py,cs,ox,oy,lastMis=-1;
function gen(c,r){wl=[];var seen=[];for(var y=0;y<r;y++){wl.push([]);seen.push([]);for(var x=0;x<c;x++){wl[y].push([1,1,1,1]);seen[y].push(0)}}
 var stk=[[c-1,0]];seen[0][c-1]=1;while(stk.length){var cur=stk[stk.length-1],opts=[];for(var d=0;d<4;d++){var nx=cur[0]+DX[d],ny=cur[1]+DY[d];if(nx>=0&&ny>=0&&nx<c&&ny<r&&!seen[ny][nx])opts.push(d)}
  if(!opts.length){stk.pop();continue}var d2=rnd(opts),nx2=cur[0]+DX[d2],ny2=cur[1]+DY[d2];wl[cur[1]][cur[0]][d2]=0;wl[ny2][nx2][(d2+2)%4]=0;seen[ny2][nx2]=1;stk.push([nx2,ny2])}
 /* فتح بضعة جدران إضافية لتعدد الطرق */
 for(var k=0;k<Math.floor(c*r/8);k++){var x3=Math.random()*c|0,y3=Math.random()*r|0,d3=Math.random()*4|0,nx3=x3+DX[d3],ny3=y3+DY[d3];if(nx3>=0&&ny3>=0&&nx3<c&&ny3<r){wl[y3][x3][d3]=0;wl[ny3][nx3][(d3+2)%4]=0}}}
function layout(){if(!C)return;cs=Math.floor(Math.min((g.W-20)/C,(g.H-78)/R));ox=(g.W-cs*C)/2;oy=66+(g.H-74-cs*R)/2}
g.onResize=layout;
function start(i){round=i;var sz=SIZES[round];C=sz[0];R=sz[1];gen(C,R);layout();var mi;do{mi=Math.random()*MIS.length|0}while(mi===lastMis);lastMis=mi;mis=MIS[mi];
 pl={x:C-1,y:0};px=pl.x;py=pl.y;goal={x:0,y:R-1};path=[];got=0;hp=3;need=mis.ok.length;items=[];
 var free=[];for(var y=0;y<R;y++)for(var x=0;x<C;x++)if(!(x===pl.x&&y===pl.y)&&!(x===goal.x&&y===goal.y)&&!(x>=C-2&&y<=1))free.push([x,y]);free=shuffle(free);
 var bad=CK.filter(function(k){return mis.ok.indexOf(k)<0});
 /* الألوان الخطأ في نهايات مسدودة فقط، فلا تسد الطريق أبدًا */
 var dead=free.filter(function(f){return open(f[0],f[1])===1}),rest=free.filter(function(f){return open(f[0],f[1])!==1});
 var nb=Math.min(3,dead.length);for(var b=0;b<nb;b++)items.push({x:dead[b][0],y:dead[b][1],k:rnd(bad)});
 var spots=rest.concat(dead.slice(nb));mis.ok.forEach(function(k,j){items.push({x:spots[j][0],y:spots[j][1],k:k})});st='play';box.scrollIntoView({block:'end',behavior:'smooth'})}
function open(x,y){var n=0;for(var d=0;d<4;d++)if(!wl[y][x][d])n++;return n}
function itemAt(x,y){for(var i=0;i<items.length;i++)if(items[i].x===x&&items[i].y===y)return i;return -1}
function move(d){if(st!=='play'||path.length)return;var x=pl.x,y=pl.y,steps=[],guard=0;
 while(guard++<60){if(wl[y][x][d])break;x+=DX[d];y+=DY[d];steps.push([x,y]);if(itemAt(x,y)>-1||(x===goal.x&&y===goal.y))break;var o=open(x,y);if(o!==2)break;
  if(wl[y][x][d]){var back=(d+2)%4,nd=-1;for(var e=0;e<4;e++)if(e!==back&&!wl[y][x][e])nd=e;if(nd<0)break;d=nd}}
 if(!steps.length){M.beep(160,.06,'square',.03);return}path=steps}
function arrive(){var i=itemAt(pl.x,pl.y);if(i>-1){var it=items[i];items.splice(i,1);
  if(mis.ok.indexOf(it.k)>-1&&got<need){got++;M.good();pop(ox+pl.x*cs+cs/2,oy+pl.y*cs,'+ '+cn(it.k),COL[it.k][0]);if(got>=need)toast(box,T('فُتحت الهدية! اذهب إليها في الزاوية السفلية 🎁','The gift is open! Go to it in the bottom corner 🎁'))}
  else{hp--;M.bad();pop(ox+pl.x*cs+cs/2,oy+pl.y*cs,'✗ '+cn(it.k),'#FF7A6E');if(hp<=0){st='over';M.overlay(box,'<h3>'+T('حاول مرة أخرى 💪','Try again 💪')+'</h3><p class="gfact">'+T(mis.fa,mis.fe)+'</p>',[[T('متاهة جديدة','New maze'),function(){start(round)}]])}}}
 if(pl.x===goal.x&&pl.y===goal.y&&st==='play'){if(got<need){toast(box,T('الهدية مقفلة! اجمع اللون المطلوب أولًا.','The treasure is locked! Finish the mission first.'));return}
  st='over';var s=hp;M.addStars(s);M.cheer();var last=round>=SIZES.length-1;
  M.overlay(box,'<h3>'+T('وصلت إلى الهدية! 🎉','You reached the gift! 🎉')+'</h3>'+M.starRow(s)+'<p class="gfact">'+T(mis.fa,mis.fe)+'</p>'+(last?'<p>'+T('أكملت كل المتاهات!','You finished all mazes!')+'</p>':''),[[last?T('العب من جديد','Play again'):T('المتاهة التالية','Next maze'),function(){start(last?0:round+1)}]])}}
g.upd=function(dt){if(path.length){var t=path[0],sp=10*dt,dx=t[0]-px,dy=t[1]-py,dd=Math.hypot(dx,dy);if(dd<=sp){px=t[0];py=t[1];pl.x=t[0];pl.y=t[1];path.shift();if(itemAt(pl.x,pl.y)>-1||(pl.x===goal.x&&pl.y===goal.y)||!path.length){path=[];arrive()}}else{px+=dx/dd*sp;py+=dy/dd*sp}}};
function giftBox(c,x,y,s,open,ts){var t=(ts||0)/1000,b=open?Math.sin(t*5)*s*.05:0,w=s*.56,h=s*.42,gx=x-w/2,gy=y-h/2+s*.08+b;c.save();c.globalAlpha=1;
 if(open){var r=s*(.62+.08*Math.sin(t*4)),gl=c.createRadialGradient(x,y,1,x,y,r);gl.addColorStop(0,'rgba(255,220,120,.85)');gl.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=gl;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 c.fillStyle=open?'#E8473B':'#6E6A99';c.fillRect(gx,gy,w,h);c.fillStyle=open?'#FF6B5E':'#8A86B5';c.fillRect(gx-s*.04,gy-s*.13,w+s*.08,s*.14);
 c.fillStyle=open?'#FFD21F':'#B9B5D9';c.fillRect(x-s*.05,gy-s*.13,s*.1,h+s*.13);
 c.beginPath();c.ellipse(x-s*.09,gy-s*.17,s*.09,s*.06,-.5,0,7);c.ellipse(x+s*.09,gy-s*.17,s*.09,s*.06,.5,0,7);c.fill();
 if(!open){var lx=x+w*.38,ly=gy+h*.62,lr=s*.11;c.strokeStyle='#F6DC98';c.lineWidth=Math.max(2,s*.035);c.beginPath();c.arc(lx,ly-lr*.7,lr*.55,Math.PI,0);c.stroke();c.fillStyle='#E9C46A';c.fillRect(lx-lr*.8,ly-lr*.7,lr*1.6,lr*1.3)}
 else{c.fillStyle='#FFF3B0';for(var k=0;k<4;k++){var a=t*2+k*1.57,sx=x+Math.cos(a)*s*.42,sy=y+Math.sin(a)*s*.42;c.beginPath();c.arc(sx,sy,s*.035,0,7);c.fill()}}
 c.restore()}
function arrowTo(c,x,y,s,ts){var b=Math.sin((ts||0)/180)*s*.12,ty=y-s*.62+b;c.save();c.fillStyle='#FFD21F';c.strokeStyle='#0B1033';c.lineWidth=2;c.beginPath();c.moveTo(x,ty+s*.22);c.lineTo(x-s*.2,ty);c.lineTo(x-s*.08,ty);c.lineTo(x-s*.08,ty-s*.2);c.lineTo(x+s*.08,ty-s*.2);c.lineTo(x+s*.08,ty);c.lineTo(x+s*.2,ty);c.closePath();c.fill();c.stroke();c.restore()}
g.draw=function(ts){var c=g.c,W=g.W,H=g.H;bg(c,W,H,ts,'#120E3A','#2A1F66');if(!C)return;
 c.fillStyle='rgba(255,255,255,.05)';rr(c,ox-4,oy-4,cs*C+8,cs*R+8,10);c.fill();
 c.strokeStyle='#E9C46A';c.lineCap='round';c.lineWidth=Math.max(3,cs*.11);c.beginPath();
 for(var y=0;y<R;y++)for(var x=0;x<C;x++){var X=ox+x*cs,Y=oy+y*cs,w=wl[y][x];if(w[0]){c.moveTo(X,Y);c.lineTo(X+cs,Y)}if(w[3]){c.moveTo(X,Y);c.lineTo(X,Y+cs)}if(y===R-1&&w[2]){c.moveTo(X,Y+cs);c.lineTo(X+cs,Y+cs)}if(x===C-1&&w[1]){c.moveTo(X+cs,Y);c.lineTo(X+cs,Y+cs)}}c.stroke();
 items.forEach(function(it){drop(c,ox+it.x*cs+cs/2,oy+it.y*cs+cs*.6,cs*.22,COL[it.k][0])});
 giftBox(c,ox+goal.x*cs+cs/2,oy+goal.y*cs+cs/2,cs,got>=need,ts);
 var R0=M.RAB,rh=cs*.95,rw=R0.naturalWidth?rh*R0.naturalWidth/R0.naturalHeight:rh*.5;if(R0.naturalWidth)c.drawImage(R0,ox+px*cs+cs/2-rw/2,oy+py*cs+cs-rh-1,rw,rh);
 if(got>=need&&st==='play')arrowTo(c,ox+goal.x*cs+cs/2,oy+goal.y*cs+cs/2,cs,ts);var dn=got>=need;hud(c,W,dn?T('أحسنت! اذهب إلى الهدية 🎁','Well done! Go to the gift 🎁'):T(mis.a,mis.e),dn?T('الهدية تلمع في الزاوية • اتبع السهم','The gift is shining below • follow the golden arrow'):T('المتاهة '+(round+1)+' من 5 • جمعت '+got+' من '+need+' • ثم الهدية 🎁','Maze '+(round+1)+' of 5 • '+got+' of '+need+' • then go to the gift'),hearts(hp));drawFx(c,1/60)};
swipe(g.cv,function(d){var m={N:0,E:1,S:2,W:3}[d];if(m!==undefined)move(m)});
if(/mftest/.test(location.search))window.__mz=function(){return {wl:wl,pl:pl,goal:goal,items:items,ok:mis.ok,got:got,need:need,st:st,busy:path.length>0,round:round}};
$('#mazePad').addEventListener('click',function(e){var b=e.target.closest('[data-d]');if(b)move(+b.dataset.d)});
document.addEventListener('keydown',function(e){if(!M.shown(sec))return;var m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(m!==undefined){move(m);e.preventDefault()}});
M.overlay(box,'<img class="ghero" src="g/rabbit.png" alt=""><h3>'+T('متاهة الألوان','Color Maze')+'</h3><p>'+T('اسحب بإصبعك أو استعمل الأسهم ليمشي الأرنب. اقرأ المهمة، واجمع الألوان الصحيحة فقط، ثم اذهب إلى الهدية 🎁 في الزاوية السفلية.','Swipe or use the arrows to move. Collect only the right colors, then reach the gift 🎁 in the bottom corner.')+'</p><p>'+T('كل مرة متاهة جديدة ومهمة جديدة!','A new maze and a new mission every time!')+'</p>',[[T('ابدأ','Start'),function(){start(0)}]]);
g.run()})();

/* ================= ٥) البحث عن الكنز ================= */
(function(){var sec='g-treasure';if(!$('#mapCv'))return;var g=canvasGame(sec,'#mapCv',1.25),box=g.box;
var PTS=[[.82,.9],[.5,.82],[.2,.72],[.42,.58],[.78,.5],[.6,.34],[.25,.28],[.45,.12]];
var at=0,tok=0,moving=false,mist=0,st='menu',chs=[],panel=null;
function q(qa,qe,opts,ok,fa,fe,pick){return {qa:qa,qe:qe,opts:opts,ok:ok,fa:fa,fe:fe,pick:pick||1}}
var GEN={
 mix:function(){var t=rnd(SEC),o=shuffle(PRI.concat([rnd(SEC.filter(function(x){return x!==t}))]));return q('اختر اللونين اللذين يصنعان اللون '+ALN[t],'Pick the two colors that make '+COL[t][2],o.map(function(k){return {h:dsvg(k),l:cn(k)}}),o.map(function(k,i){return MIX[t].indexOf(k)>-1?i:-1}).filter(function(i){return i>-1}),COL[MIX[t][0]][1]+' + '+COL[MIX[t][1]][1]+' = '+COL[t][1]+'.',COL[MIX[t][0]][2]+' + '+COL[MIX[t][1]][2]+' = '+COL[t][2]+'.',2)},
 opp:function(){var k=rnd(CK),o=shuffle([OPP[k]].concat(shuffle(CK.filter(function(x){return x!==k&&x!==OPP[k]})).slice(0,2)));return q('ما اللون المقابل لل'+ALN[k].slice(2)+' في الدائرة اللونية؟','Which color is opposite '+COL[k][2]+'?',o.map(function(x){return {h:dsvg(x),l:cn(x)}}),[o.indexOf(OPP[k])],ALN[k]+' يقابله '+ALN[OPP[k]]+'.',COL[k][2]+' is opposite '+COL[OPP[k]][2]+'.')},
 warm:function(){var w=Math.random()<.5,a=w?WARM:COOL,b=w?COOL:WARM,o=shuffle([rnd(a)].concat(shuffle(b).slice(0,2)));return q(w?'اختر اللون الدافئ':'اختر اللون البارد',w?'Pick the warm color':'Pick the cool color',o.map(function(x){return {h:dsvg(x),l:cn(x)}}),[o.findIndex(function(x){return a.indexOf(x)>-1})],w?'الأحمر والأصفر والبرتقالي ألوان دافئة.':'الأزرق والأخضر والبنفسجي ألوان باردة.',w?'Red, yellow, orange are warm.':'Blue, green, purple are cool.')},
 pri:function(){var o=shuffle([rnd(PRI)].concat(shuffle(SEC).slice(0,2)));return q('اختر اللون الأساسي','Pick the primary color',o.map(function(x){return {h:dsvg(x),l:cn(x)}}),[o.findIndex(function(x){return PRI.indexOf(x)>-1})],'الألوان الأساسية: الأحمر والأصفر والأزرق.','Primary colors: red, yellow, blue.')},
 line:function(){var ks=shuffle(Object.keys(LNAME)).slice(0,3),t=rnd(ks);return q('أيّ خط هو الخط '+LNAME[t][0]+'؟','Which line is '+LNAME[t][1]+'?',ks.map(function(k){return {h:svg(k)}}),[ks.indexOf(t)],'للخط أشكال كثيرة: مستقيم ومنحنٍ ومتعرّج وحلزوني.','Lines can be straight, curved, zigzag or spiral.')},
 shape:function(){var o=Math.random()<.5,a=o?ORG:GEO,b=o?GEO:ORG,ks=shuffle([rnd(a)].concat(shuffle(b).slice(0,2)));return q(o?'اختر الشكل العضوي':'اختر الشكل الهندسي',o?'Pick the organic shape':'Pick the geometric shape',ks.map(function(k){return {h:svg(k)}}),[ks.findIndex(function(k){return a.indexOf(k)>-1})],'الأشكال نوعان: هندسية مثل المربع والمثلث، وعضوية مثل الوردة والشجرة.','Shapes are geometric (square, triangle) or organic (flower, tree).')},
 size:function(){var sz=shuffle([.45,.7,1]);return q('أيّ شجرة أبعد عنّا؟','Which tree is farthest away?',sz.map(function(s){return {h:'<svg viewBox="0 0 60 60" style="width:'+Math.round(s*100)+'%">'+IC.tree+'</svg>'}}),[sz.indexOf(.45)],'تصغر الأشكال كلما ابتعدت، وتكبر كلما اقتربت.','Shapes look smaller far away and bigger up close.')},
 dot:function(){var ks=shuffle(['dot','curve','square']);return q('ما أصغر عناصر البناء؟','Which is the smallest building element?',ks.map(function(k){return {h:svg(k),l:{dot:T('نقطة','Dot'),curve:T('خط','Line'),square:T('شكل','Shape')}[k]}}),[ks.indexOf('dot')],'النقطة أصغر عناصر البناء، ومنها تبدأ كل الأشياء!','The dot is the smallest element; everything starts with it!')}};
function start(){at=0;tok=0;mist=0;moving=false;chs=shuffle(Object.keys(GEN)).slice(0,7).map(function(k){return GEN[k]()});st='play';box.scrollIntoView({block:'end',behavior:'smooth'});setTimeout(advance,500)}
function pos(t){var i=Math.min(PTS.length-2,Math.floor(t)),f=t-i,a=PTS[i],b=PTS[i+1];return [(a[0]+(b[0]-a[0])*f)*g.W,64+(a[1]+(b[1]-a[1])*f)*(g.H-70)]}
function advance(){if(st!=='play'||moving||panel)return;if(at>=7){finish();return}moving=true;M.beep(500,.06)}
g.upd=function(dt){if(moving){tok=Math.min(at+1,tok+dt*1.1);if(tok>=at+1){moving=false;at++;if(at<=7&&at>0&&at<8){if(at===7){finish()}else ask(chs[at-1])}}}};
function ask(ch){panel=document.createElement('div');panel.className='tch';var picked=[];
 panel.innerHTML='<div class="tq">'+T('المحطة ','Stop ')+at+'<b>'+T(ch.qa,ch.qe)+'</b></div><div class="topts">'+ch.opts.map(function(o,i){return '<button type="button" class="topt" data-i="'+i+'">'+o.h+(o.l?'<span>'+o.l+'</span>':'')+'</button>'}).join('')+'</div>';box.appendChild(panel);
 panel.addEventListener('click',function(e){var b=e.target.closest('.topt');if(!b||b.disabled)return;var i=+b.dataset.i;
  if(ch.ok.indexOf(i)>-1){b.classList.add('ok');b.disabled=true;picked.push(i);M.beep(800,.08);if(picked.length>=ch.pick){M.good();setTimeout(function(){panel.remove();panel=null;M.overlay(box,'<h3>'+T('أحسنت! 💎','Great! 💎')+'</h3><p class="gfact">'+T(ch.fa,ch.fe)+'</p>',[[T('تابع الرحلة','Keep going'),function(){setTimeout(advance,200)}]])},450)}}
  else{mist++;M.bad();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');toast(box,T('ليست هذه، حاول مرة أخرى!','Not this one, try again!'))}})}
function finish(){if(st!=='play')return;st='over';var s=mist<=1?3:mist<=3?2:1;M.addStars(s);M.cheer();
 M.overlay(box,'<div style="font-size:60px">🧰✨</div><h3>'+T('وجدت الكنز! 🎉','You found the treasure! 🎉')+'</h3>'+M.starRow(s)+'<p class="gfact">'+T('عرفت الألوان والخطوط والأشكال في رحلة واحدة!','You explored colors, lines and shapes in one trip!')+'</p>',[[T('رحلة جديدة','New trip'),start]])}
g.draw=function(ts){var c=g.c,W=g.W,H=g.H;var gr=c.createRadialGradient(W/2,H/2,W*.2,W/2,H/2,W*.95);gr.addColorStop(0,'#F7E7BE');gr.addColorStop(1,'#C99A55');c.fillStyle=gr;c.fillRect(0,0,W,H);
 c.font='26px '+FONT;c.textAlign='center';c.direction='ltr';[['🌴',.1,.45],['🌴',.9,.7],['⛰️',.85,.2],['🌊',.12,.92],['🌵',.6,.62],['🐚',.3,.5],['🌴',.75,.08]].forEach(function(d){c.fillText(d[0],d[1]*W,64+d[2]*(H-70))});
 c.setLineDash([7,8]);c.strokeStyle='#7A4A23';c.lineWidth=4;c.beginPath();PTS.forEach(function(p,i){var x=p[0]*W,y=64+p[1]*(H-70);if(i)c.lineTo(x,y);else c.moveTo(x,y)});c.stroke();c.setLineDash([]);
 PTS.forEach(function(p,i){var x=p[0]*W,y=64+p[1]*(H-70);if(i===PTS.length-1){c.font='38px '+FONT;c.fillText(at>=7?'🧰':'❌',x,y+12);return}if(i===0){c.font='24px '+FONT;c.fillText('🚩',x,y+8);return}
  c.beginPath();c.arc(x,y,16,0,7);c.fillStyle=i<=at-1||(i<at)?'#2FA84F':'#FFF8E6';c.fill();c.lineWidth=3;c.strokeStyle='#7A4A23';c.stroke();c.fillStyle=i<at?'#fff':'#7A4A23';c.font='700 14px '+FONT;c.fillText(i<at?'💎':String(i),x,y+5)});
 var p=pos(tok),R0=M.RAB,rh=54,rw=R0.naturalWidth?rh*R0.naturalWidth/R0.naturalHeight:27;if(R0.naturalWidth)c.drawImage(R0,p[0]-rw/2,p[1]-rh+6+(moving?Math.sin(ts/60)*2:0),rw,rh);
 hud(c,W,T('ابحث عن الكنز','Find the treasure'),T('المحطة '+Math.min(at,6)+' من 6 • أخطاء: '+mist,'Stop '+Math.min(at,6)+' of 6 • mistakes: '+mist))};
M.overlay(box,'<div style="font-size:56px">🗺️</div><h3>'+T('البحث عن الكنز','Treasure Hunt')+'</h3><p>'+T('امشِ مع الأرنب على الخريطة. في كل محطة تحدٍّ صغير عن الألوان والعناصر. أجب لتجمع الجواهر وتصل إلى الكنز!','Walk the map with the rabbit. Solve a small color or element challenge at each stop to reach the treasure!')+'</p>',[[T('ابدأ الرحلة','Start'),start]]);
g.run()})();

/* ================= ٦) فقاعات الألوان ================= */
(function(){var sec='g-bubble';if(!$('#bubCv'))return;var g=canvasGame(sec,'#bubCv',1.45),box=g.box;
var BM=MIS.slice(0,4).map(function(m){return {a:m.a.replace('اجمع','فرقع فقاعات'),e:m.e.replace('Collect','Pop'),ok:m.ok,fa:m.fa,fe:m.fe}});
var bs=[],t=0,TOT=45,score=0,mi=0,ord=[],spT=0,st='menu',parts=[];
function start(){bs=[];parts=[];t=0;score=0;ord=shuffle(BM).slice(0,3);mi=0;spT=0;st='play';box.scrollIntoView({block:'end',behavior:'smooth'})}
g.upd=function(dt){if(st!=='play')return;t+=dt;var nm=Math.min(2,Math.floor(t/15));if(nm!==mi){mi=nm;M.beep(700,.1);pop(g.W/2,g.H/2,T('مهمة جديدة!','New mission!'),'#F6DC98')}
 if(t>=TOT){end();return}spT-=dt;if(spT<=0){spT=.5;var m=ord[mi],ok=Math.random()<.5,pool=CK.filter(function(k){return (m.ok.indexOf(k)>-1)===ok});var r=24+Math.random()*12;bs.push({x:r+Math.random()*(g.W-2*r),y:g.H+r,r:r,k:rnd(pool),v:55+Math.random()*45+t*1.2,w:Math.random()*6})}
 bs.forEach(function(b){b.y-=b.v*dt;b.x+=Math.sin(t*2+b.w)*.4});bs=bs.filter(function(b){return b.y>60-b.r&&!b.gone});
 parts.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt*1.6});parts=parts.filter(function(p){return p.a>0})};
function end(){st='over';var s=score>=16?3:score>=10?2:score>=5?1:0;if(s)M.addStars(s);s?M.cheer():M.bad();
 M.overlay(box,'<h3>'+(s?T('رائع! 🫧','Awesome! 🫧'):T('حاول مرة أخرى 💪','Try again 💪'))+'</h3>'+M.starRow(s)+'<p>'+T('نقاطك: ','Score: ')+score+'</p><p class="gfact">'+ord.map(function(m){return T(m.fa,m.fe)}).join('<br>')+'</p>',[[T('العب مرة أخرى','Play again'),start]])}
g.cv.addEventListener('pointerdown',function(e){e.preventDefault();if(st!=='play')return;var r=g.cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 for(var i=bs.length-1;i>=0;i--){var b=bs[i];if(Math.hypot(b.x-x,b.y-y)<b.r+8){b.gone=1;var ok=ord[mi].ok.indexOf(b.k)>-1;
  for(var k=0;k<10;k++){var a=k/10*6.28;parts.push({x:b.x,y:b.y,vx:Math.cos(a)*90,vy:Math.sin(a)*90,a:1,c:COL[b.k][0]})}
  if(ok){score++;M.beep(900+Math.random()*200,.07);pop(b.x,b.y-10,'+1',COL[b.k][0])}else{score=Math.max(0,score-1);M.bad();pop(b.x,b.y-10,'✗ '+cn(b.k),'#FF7A6E')}return}}});
g.draw=function(ts){var c=g.c,W=g.W,H=g.H;bg(c,W,H,ts,'#0B2A4A','#1B5E7A');
 bs.forEach(function(b){var gr=c.createRadialGradient(b.x-b.r*.35,b.y-b.r*.35,b.r*.1,b.x,b.y,b.r);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(.35,COL[b.k][0]+'cc');gr.addColorStop(1,COL[b.k][0]+'55');c.fillStyle=gr;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.stroke();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.ellipse(b.x-b.r*.38,b.y-b.r*.42,b.r*.18,b.r*.1,-.6,0,7);c.fill()});
 parts.forEach(function(p){c.globalAlpha=Math.max(0,p.a);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,3,0,7);c.fill()});c.globalAlpha=1;
 var m=ord[mi]||BM[0];hud(c,W,T(m.a,m.e),T('النقاط: '+score+' • الوقت: '+Math.max(0,Math.ceil(TOT-t)),'Score: '+score+' • Time: '+Math.max(0,Math.ceil(TOT-t))));
 c.fillStyle='rgba(255,255,255,.15)';c.fillRect(0,58,W,5);c.fillStyle='#F6DC98';c.fillRect(0,58,W*Math.max(0,1-t/TOT),5);drawFx(c,1/60)};
M.overlay(box,'<div style="font-size:56px">🫧</div><h3>'+T('فقاعات الألوان','Color Bubbles')+'</h3><p>'+T('اقرأ المهمة، واضغط على الفقاعات الصحيحة فقط لتفرقعها. المهمة تتغير كل ١٥ ثانية!','Read the mission and pop only the right bubbles. The mission changes every 15 seconds!')+'</p>',[[T('ابدأ','Start'),start]]);
g.run()})();

/* ================= ٧) دلو الألوان ================= */
(function(){var sec='g-bucket';if(!$('#bucCv'))return;var g=canvasGame(sec,'#bucCv',1.45),box=g.box;
var bx=.5,target,content=[],mud=0,hp=3,made=0,GOAL=6,ds=[],spT=0,st='menu',flash=0,tq=[];
function newT(){if(!tq.length)tq=shuffle(SEC);target=tq.pop();content=[]}
function start(){hp=3;made=0;ds=[];tq=[];newT();st='play';mud=0;box.scrollIntoView({block:'end',behavior:'smooth'})}
g.upd=function(dt){if(st!=='play')return;spT-=dt;flash=Math.max(0,flash-dt);if(mud>0){mud-=dt;if(mud<=0)content=[]}
 if(spT<=0){spT=.75-made*.04;var need=MIX[target].filter(function(k){return content.indexOf(k)<0}),k=Math.random()<.55&&need.length?rnd(need):rnd(CK);ds.push({x:20+Math.random()*(g.W-40),y:60,k:k,v:110+made*14+Math.random()*30})}
 var bw=g.W*.28,X=bx*g.W,Y=g.H-30;
 ds.forEach(function(d){d.y+=d.v*dt;if(!d.gone&&d.y>Y-48&&d.y<Y-20&&Math.abs(d.x-X)<bw/2){d.gone=1;catchD(d.k,d.x,d.y)}});ds=ds.filter(function(d){return d.y<g.H+20&&!d.gone})};
function catchD(k,x,y){if(mud>0)return;var need=MIX[target];
 if(need.indexOf(k)>-1&&content.indexOf(k)<0){content.push(k);M.beep(700,.08);pop(x,y-30,'+ '+cn(k),COL[k][0]);
  if(content.length===2){made++;flash=.9;M.good();pop(g.W/2,g.H*.45,COL[need[0]][1]+' + '+COL[need[1]][1]+' = '+COL[target][1],COL[target][0]);
   if(made>=GOAL){setTimeout(win,700)}else setTimeout(newT,900)}}
 else{content=['mud'];mud=1;hp--;M.bad();pop(x,y-30,T('اختلط اللون!','Muddy!'),'#C08A5B');if(hp<=0){st='over';M.overlay(box,'<h3>'+T('حاول مرة أخرى 💪','Try again 💪')+'</h3><p class="gfact">'+T('أحمر + أصفر = برتقالي<br>أصفر + أزرق = أخضر<br>أحمر + أزرق = بنفسجي','Red + yellow = orange<br>Yellow + blue = green<br>Red + blue = purple')+'</p>',[[T('حاول مرة أخرى','Try again'),start]])}}}
function win(){st='over';var s=hp;M.addStars(s);M.cheer();M.overlay(box,'<h3>'+T('أنت فنانة ألوان! 🎨','You are a color artist! 🎨')+'</h3>'+M.starRow(s)+'<p class="gfact">'+T('أحمر + أصفر = برتقالي<br>أصفر + أزرق = أخضر<br>أحمر + أزرق = بنفسجي','Red + yellow = orange<br>Yellow + blue = green<br>Red + blue = purple')+'</p>',[[T('العب مرة أخرى','Play again'),start]])}
function moveTo(e){var r=g.cv.getBoundingClientRect();bx=Math.max(.14,Math.min(.86,(e.clientX-r.left)/r.width))}
g.cv.addEventListener('pointerdown',function(e){e.preventDefault();moveTo(e);try{g.cv.setPointerCapture(e.pointerId)}catch(x){}});g.cv.addEventListener('pointermove',function(e){if(e.buttons||e.pointerType==='touch')moveTo(e)});
document.addEventListener('keydown',function(e){if(!M.shown(sec))return;if(e.key==='ArrowLeft')bx=Math.max(.14,bx-.08);if(e.key==='ArrowRight')bx=Math.min(.86,bx+.08)});
g.draw=function(ts){var c=g.c,W=g.W,H=g.H;bg(c,W,H,ts,'#1A1250','#3A2A7A');
 ds.forEach(function(d){drop(c,d.x,d.y,12,COL[d.k][0])});
 var bw=W*.28,X=bx*W,Y=H-30,top=Y-50;c.save();
 c.beginPath();c.moveTo(X-bw/2,top);c.lineTo(X+bw/2,top);c.lineTo(X+bw*.38,Y);c.lineTo(X-bw*.38,Y);c.closePath();var mg=c.createLinearGradient(X-bw/2,0,X+bw/2,0);mg.addColorStop(0,'#8E9AB5');mg.addColorStop(.5,'#E6ECF7');mg.addColorStop(1,'#8E9AB5');c.fillStyle=mg;c.fill();c.lineWidth=2;c.strokeStyle='#5A6480';c.stroke();
 var lvl=content.length?(content[0]==='mud'?.8:content.length===2?.85:.45):0;if(lvl){var col=content[0]==='mud'?'#7A5A3A':content.length===2?COL[target][0]:COL[content[0]][0];var ly=Y-(Y-top-6)*lvl;c.beginPath();var f=(ly-top)/(Y-top),half=bw/2-(bw/2-bw*.38)*f;c.moveTo(X-half+3,ly);c.lineTo(X+half-3,ly);c.lineTo(X+bw*.38-3,Y-3);c.lineTo(X-bw*.38+3,Y-3);c.closePath();c.fillStyle=col;c.fill();
  if(content.length===1&&content[0]!=='mud'){c.font='600 11px '+FONT;c.fillStyle='#fff';c.textAlign='center';c.direction='rtl';c.fillText(cn(content[0])+' + ؟',X,Y-8)}}
 c.beginPath();c.ellipse(X,top,bw/2,6,0,0,7);c.strokeStyle='#5A6480';c.lineWidth=3;c.stroke();c.restore();
 if(flash>0){c.globalAlpha=flash;c.fillStyle=COL[target][0];c.beginPath();c.arc(X,top-10,30+(1-flash)*60,0,7);c.fill();c.globalAlpha=1}
 hud(c,W,T('اصنع اللون '+ALN[target||'orange'],'Make '+COL[target||'orange'][2]),T('صنعت '+made+' من '+GOAL,'Made '+made+' of '+GOAL),hearts(hp));
 c.fillStyle=COL[target||'orange'][0];c.beginPath();c.arc(W-22,30,12,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();drawFx(c,1/60)};
M.overlay(box,'<div style="font-size:56px">🪣</div><h3>'+T('دلو الألوان','Color Bucket')+'</h3><p>'+T('حرّك الدلو بإصبعك والتقط اللونين اللذين يصنعان اللون المطلوب. إذا التقطت لونًا خطأ يختلط اللون!','Move the bucket and catch the two colors that make the target color. A wrong color makes it muddy!')+'</p>',[[T('ابدأ','Start'),start]]);
g.run()})();

/* ================= ٨) بطاقات الذاكرة ================= */
(function(){var root=document.getElementById('g-memory');if(!root)return;var grid=$('#memGrid'),box=$('.gbox',root),info=$('#memInfo');
function two(a,b){return '<div class="mpair">'+dsvg(a,'42%')+'<b>+</b>'+dsvg(b,'42%')+'</div>'}
var BANK=[
 ['orange',two('red','yellow'),dsvg('orange','60%')+'<span>'+T('برتقالي','Orange')+'</span>','أحمر + أصفر = برتقالي.','Red + yellow = orange.'],
 ['green',two('yellow','blue'),dsvg('green','60%')+'<span>'+T('أخضر','Green')+'</span>','أصفر + أزرق = أخضر.','Yellow + blue = green.'],
 ['purple',two('red','blue'),dsvg('purple','60%')+'<span>'+T('بنفسجي','Purple')+'</span>','أحمر + أزرق = بنفسجي.','Red + blue = purple.'],
 ['dot',svg('dot','60%'),'<span class="big">'+T('نقطة','Dot')+'</span>','النقطة أصغر عناصر البناء.','The dot is the smallest element.'],
 ['zig',svg('zig','70%'),'<span class="big">'+T('خط متعرّج','Zigzag line')+'</span>','الخط المتعرّج من أشكال الخط.','Zigzag is a kind of line.'],
 ['spiral',svg('spiral','70%'),'<span class="big">'+T('خط حلزوني','Spiral line')+'</span>','الخط الحلزوني يلتف حول نفسه.','A spiral line curls around itself.'],
 ['curve',svg('curve','70%'),'<span class="big">'+T('خط منحنٍ','Curved line')+'</span>','الخط المنحني من أشكال الخط.','A curved line is a kind of line.'],
 ['geo',svg('triangle','60%'),'<span class="big">'+T('شكل هندسي','Geometric shape')+'</span>','المثلث شكل هندسي.','A triangle is a geometric shape.'],
 ['org',svg('flower','60%'),'<span class="big">'+T('شكل عضوي','Organic shape')+'</span>','الوردة شكل عضوي.','A flower is an organic shape.'],
 ['opp','<div class="mpair">'+dsvg('red','42%')+'<b>↔</b>'+dsvg('green','42%')+'</div>','<span class="big">'+T('لونان متقابلان','Opposite colors')+'</span>','الأحمر يقابل الأخضر في الدائرة اللونية.','Red is opposite green.'],
 ['warm','<div class="mpair">'+dsvg('red','30%')+dsvg('yellow','30%')+dsvg('orange','30%')+'</div>','<span class="big">'+T('ألوان دافئة','Warm colors')+'</span>','الأحمر والأصفر والبرتقالي ألوان دافئة.','Red, yellow, orange are warm.'],
 ['cool','<div class="mpair">'+dsvg('blue','30%')+dsvg('green','30%')+dsvg('purple','30%')+'</div>','<span class="big">'+T('ألوان باردة','Cool colors')+'</span>','الأزرق والأخضر والبنفسجي ألوان باردة.','Blue, green, purple are cool.']];
var open=[],lock=false,moves=0,found=0,deck=[];
function start(){var ps=shuffle(BANK).slice(0,6);deck=[];ps.forEach(function(p){deck.push({id:p[0],h:p[1],f:[p[3],p[4]]});deck.push({id:p[0],h:p[2],f:[p[3],p[4]]})});deck=shuffle(deck);open=[];moves=0;found=0;lock=false;
 grid.innerHTML=deck.map(function(d,i){return '<button type="button" class="mcard" data-i="'+i+'"><span class="mback">✦</span><span class="mfront">'+d.h+'</span></button>'}).join('');upd()}
function upd(){info.textContent=T('المحاولات: '+moves+' • الأزواج: '+found+' من 6','Moves: '+moves+' • Pairs: '+found+' of 6')}
grid.addEventListener('click',function(e){var b=e.target.closest('.mcard');if(!b||lock||b.classList.contains('up'))return;b.classList.add('up');M.beep(600,.05);open.push(b);
 if(open.length===2){moves++;lock=true;var a=deck[+open[0].dataset.i],c=deck[+open[1].dataset.i];
  if(a.id===c.id){found++;M.good();open.forEach(function(x){x.classList.add('done')});toast(box,T(a.f[0],a.f[1]));open=[];lock=false;upd();if(found===6)setTimeout(win,700)}
  else{setTimeout(function(){open.forEach(function(x){x.classList.remove('up')});open=[];lock=false},850);upd()}}});
function win(){var s=moves<=9?3:moves<=13?2:1;M.addStars(s);M.cheer();M.overlay(box,'<h3>'+T('ذاكرة فنانة! 🧠','Artist memory! 🧠')+'</h3>'+M.starRow(s)+'<p>'+T('أنهيت في '+moves+' محاولة.','Finished in '+moves+' moves.')+'</p>',[[T('العب مرة أخرى','Play again'),start]])}
$('#memNew').addEventListener('click',start);start();
M.overlay(box,'<div style="font-size:56px">🃏</div><h3>'+T('بطاقات الذاكرة','Memory Cards')+'</h3><p>'+T('اقلب بطاقتين في كل مرة، وابحث عن البطاقتين اللتين تكمّل إحداهما الأخرى، مثل: أحمر + أصفر مع البرتقالي.','Flip two cards at a time and find matching pairs, like red + yellow with orange.')+'</p>',[[T('ابدأ','Start'),function(){}]]);
})();

/* ================= ٩) صِل النقاط ================= */
(function(){var sec='g-dots';if(!$('#dotCv'))return;var g=canvasGame(sec,'#dotCv',1.25),box=g.box;
var star=[];for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=i%2?.18:.4;star.push([.5+Math.cos(a)*r,.52+Math.sin(a)*r])}
var SH=[
 {a:'البيت',e:'House',p:[[.22,.85],[.22,.45],[.5,.18],[.78,.45],[.78,.85]]},
 {a:'النجمة',e:'Star',p:star},
 {a:'السمكة',e:'Fish',p:[[.12,.5],[.3,.32],[.55,.3],[.72,.42],[.9,.28],[.86,.5],[.9,.72],[.72,.58],[.55,.7],[.3,.68]]},
 {a:'القلب',e:'Heart',p:[[.5,.85],[.2,.55],[.16,.38],[.26,.24],[.4,.22],[.5,.34],[.6,.22],[.74,.24],[.84,.38],[.8,.55]]},
 {a:'الطائرة الورقية',e:'Kite',p:[[.5,.12],[.78,.42],[.5,.88],[.22,.42]]},
 {a:'الشجرة',e:'Tree',p:[[.5,.12],[.75,.45],[.6,.45],[.82,.7],[.56,.7],[.56,.88],[.44,.88],[.44,.7],[.18,.7],[.4,.45],[.25,.45]]}];
var FILL=[['دافئ','warm',WARM],['بارد','cool',COOL],['أساسي','primary',PRI],['ثانوي','secondary',SEC]];
var order=[],si=0,nxt=1,done=false,fillC=null,fm,st='menu',score=0,pal=null,wrong=0;
function cur(){return SH[order[si]]}
function P(p){var s=Math.min(g.W,g.H-80)*.92;return [(g.W-s)/2+p[0]*s,70+(g.H-76-s)/2+p[1]*s]}
function start(){order=shuffle([0,1,2,3,4,5]).slice(0,5);si=0;score=0;begin();st='play'}
function begin(){nxt=0;done=false;fillC=null;wrong=0;fm=rnd(FILL);if(pal){pal.remove();pal=null}}
function hit(x,y){if(st!=='play'||done)return;var pts=cur().p,idx=nxt%pts.length,q=P(pts[idx]);if(Math.hypot(q[0]-x,q[1]-y)<28){nxt++;M.beep(400+nxt*40,.06);if(nxt>pts.length){done=true;M.good();showPal()}}}
function showPal(){pal=document.createElement('div');pal.className='tch';pal.innerHTML='<div class="tq">'+T('النقاط صنعت خطوطًا، والخطوط صنعت شكلًا! 🎉','Dots made lines, and lines made a shape! 🎉')+'<b>'+T('لوّن '+cur().a+' بلون '+fm[0],'Color the '+cur().e.toLowerCase()+' with a '+fm[1]+' color')+'</b></div><div class="topts six">'+CK.map(function(k){return '<button type="button" class="topt" data-k="'+k+'">'+dsvg(k)+'<span>'+cn(k)+'</span></button>'}).join('')+'</div>';box.appendChild(pal);
 pal.addEventListener('click',function(e){var b=e.target.closest('.topt');if(!b)return;var k=b.dataset.k;if(fm[2].indexOf(k)>-1){fillC=COL[k][0];if(!wrong)score++;M.good();pal.remove();pal=null;setTimeout(nextShape,1100)}else{wrong++;M.bad();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');toast(box,T('هذا ليس لونًا '+fm[0]+'.','That is not a '+fm[1]+' color.'))}})}
function nextShape(){si++;if(si>=order.length){st='over';var s=score>=5?3:score>=3?2:1;M.addStars(s);M.cheer();M.overlay(box,'<h3>'+T('رسّام ماهر! ✏️','Skilled artist! ✏️')+'</h3>'+M.starRow(s)+'<p class="gfact">'+T('النقطة تصنع الخط، والخط يصنع الشكل، واللون يضيف الجمال والحياة.','Dots make lines, lines make shapes, and color adds beauty and life.')+'</p>',[[T('العب مرة أخرى','Play again'),start]]);return}begin()}
function ev(e){var r=g.cv.getBoundingClientRect();hit(e.clientX-r.left,e.clientY-r.top)}
g.cv.addEventListener('pointerdown',function(e){e.preventDefault();ev(e)});g.cv.addEventListener('pointermove',function(e){if(e.buttons||e.pointerType==='touch'&&e.pressure>0)ev(e)});
g.draw=function(ts){var c=g.c,W=g.W,H=g.H;bg(c,W,H,ts,'#14103F','#2E2470');if(st==='menu'||!order.length)return;var sh=cur(),pts=sh.p.map(P),n=Math.min(nxt,pts.length+1);
 if(done&&fillC){c.beginPath();pts.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.closePath();c.fillStyle=fillC;c.fill()}
 c.strokeStyle='#F6DC98';c.lineWidth=4;c.lineJoin='round';c.lineCap='round';c.beginPath();for(var i=0;i<n&&i<=pts.length;i++){var p=pts[i%pts.length];i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke();
 pts.forEach(function(p,i){var isN=!done&&(nxt%pts.length)===i;c.beginPath();c.arc(p[0],p[1],isN?13+Math.sin(ts/150)*2:9,0,7);c.fillStyle=i<nxt?'#F6DC98':'#fff';if(isN)c.fillStyle='#FF7A6E';c.fill();
  c.fillStyle='#17173A';c.font='700 11px '+FONT;c.textAlign='center';c.direction='ltr';c.fillText(String(i+1),p[0],p[1]+4)});
 hud(c,W,done?T('رائع! اكتشفت: '+sh.a,'Great! It’s a '+sh.e.toLowerCase()):T('صِل النقاط بالترتيب لتكتشف الشكل','Connect the dots in order'),T('الشكل '+(si+1)+' من 5','Shape '+(si+1)+' of 5'))};
M.overlay(box,'<div class="gicon"><svg viewBox="0 0 60 60" style="width:84px;height:84px"><path d="M10 50L30 10L50 50Z" fill="none" stroke="#2B2266" stroke-width="3" stroke-dasharray="4 4"/><circle cx="10" cy="50" r="5" fill="#E8262B"/><circle cx="30" cy="10" r="5" fill="#E8262B"/><circle cx="50" cy="50" r="5" fill="#E8262B"/></svg></div><h3>'+T('صِل النقاط','Connect the Dots')+'</h3><p>'+T('اضغط على النقاط بالترتيب ١، ٢، ٣… أو اسحب إصبعك عليها، فتتحول النقاط إلى خطوط والخطوط إلى شكل. ثم لوّنه!','Tap the dots in order or drag over them. Dots become lines, lines become a shape. Then color it!')+'</p>',[[T('ابدأ','Start'),start]]);
g.run()})();

/* ================= ١٠) الفرز السريع ================= */
(function(){var root=document.getElementById('g-sort');if(!root)return;var box=$('.gbox',root),stage=$('#sortStage'),card=$('#sortCard'),binR=$('#binR'),binL=$('#binL'),info=$('#sortInfo');
var ROUNDS=[
 {r:['دافئ','Warm'],l:['بارد','Cool'],items:function(){return shuffle(CK.concat(CK)).slice(0,8).map(function(k){return {h:dsvg(k,'70%'),side:WARM.indexOf(k)>-1?'r':'l'}})},fa:'الدافئة: الأحمر والأصفر والبرتقالي. الباردة: الأزرق والأخضر والبنفسجي.',fe:'Warm: red, yellow, orange. Cool: blue, green, purple.'},
 {r:['أساسي','Primary'],l:['ثانوي','Secondary'],items:function(){return shuffle(CK.concat(CK)).slice(0,8).map(function(k){return {h:dsvg(k,'70%'),side:PRI.indexOf(k)>-1?'r':'l'}})},fa:'الأساسية: الأحمر والأصفر والأزرق. الثانوية: البرتقالي والأخضر والبنفسجي.',fe:'Primary: red, yellow, blue. Secondary: orange, green, purple.'},
 {r:['شكل هندسي','Geometric'],l:['شكل عضوي','Organic'],items:function(){return shuffle(GEO.concat(ORG).concat(['triangle','flower'])).slice(0,8).map(function(k){return {h:svg(k,'70%'),side:GEO.indexOf(k)>-1?'r':'l'}})},fa:'الهندسية مثل المربع والمثلث والدائرة، والعضوية مثل الوردة والورقة والشجرة.',fe:'Geometric: square, triangle, circle. Organic: flower, leaf, tree.'}];
var ri=0,list=[],ii=0,score=0,miss=0,st='menu',dx=0,sx=0,drag=false;
function start(){ri=0;score=0;miss=0;round()}
function round(){var R=ROUNDS[ri];binR.innerHTML='<span>→</span>'+T(R.r[0],R.r[1]);binL.innerHTML=T(R.l[0],R.l[1])+'<span>←</span>';list=R.items();ii=0;st='play';show()}
function show(){if(ii>=list.length){M.cheer();if(ri<ROUNDS.length-1){var R=ROUNDS[ri];M.overlay(box,'<h3>'+T('أحسنت! 👏','Well done! 👏')+'</h3><p class="gfact">'+T(R.fa,R.fe)+'</p>',[[T('الجولة التالية','Next round'),function(){ri++;round()}]])}else end();return}
 card.innerHTML=list[ii].h;card.style.transform='';card.className='scardg in';info.textContent=T('الجولة '+(ri+1)+' من 3 • صح: '+score+' • خطأ: '+miss,'Round '+(ri+1)+' of 3 • Right: '+score+' • Wrong: '+miss)}
function choose(side){if(st!=='play'||ii>=list.length)return;var it=list[ii],ok=it.side===side;card.className='scardg out-'+side;
 if(ok){score++;M.good()}else{miss++;M.bad();var R=ROUNDS[ri];toast(box,T('هذا يذهب إلى «'+(it.side==='r'?R.r[0]:R.l[0])+'»','That goes to “'+(it.side==='r'?R.r[1]:R.l[1])+'”'))}
 (side==='r'?binR:binL).classList.add(ok?'ok':'no');setTimeout(function(){binR.classList.remove('ok','no');binL.classList.remove('ok','no')},400);ii++;setTimeout(show,320)}
function end(){st='over';var s=miss<=1?3:miss<=4?2:1;M.addStars(s);M.overlay(box,'<h3>'+T('فرز سريع! ⚡','Speedy sorting! ⚡')+'</h3>'+M.starRow(s)+'<p>'+T('صح: '+score+' • خطأ: '+miss,'Right: '+score+' • Wrong: '+miss)+'</p>',[[T('العب مرة أخرى','Play again'),start]])}
card.addEventListener('pointerdown',function(e){if(st!=='play')return;drag=true;sx=e.clientX;dx=0;try{card.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
card.addEventListener('pointermove',function(e){if(!drag)return;dx=e.clientX-sx;card.style.transform='translateX('+dx+'px) rotate('+dx/12+'deg)'});
function up(){if(!drag)return;drag=false;if(dx>60)choose('r');else if(dx<-60)choose('l');else card.style.transform=''}
card.addEventListener('pointerup',up);card.addEventListener('pointercancel',function(){drag=false;card.style.transform=''});
binR.addEventListener('click',function(){choose('r')});binL.addEventListener('click',function(){choose('l')});
document.addEventListener('keydown',function(e){if(!M.shown('g-sort'))return;if(e.key==='ArrowRight')choose('r');if(e.key==='ArrowLeft')choose('l')});
M.overlay(box,'<div style="font-size:56px">🧺</div><h3>'+T('الفرز السريع','Quick Sort')+'</h3><p>'+T('اسحب البطاقة يمينًا أو يسارًا إلى السلة المناسبة، أو اضغط على السلة.','Swipe the card right or left into the right basket, or tap a basket.')+'</p>',[[T('ابدأ','Start'),start]]);
})();
})();

