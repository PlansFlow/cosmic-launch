// State, input, time and the Phaser lifecycle. Rules live in rules.js, drawing in view.js.
const OLD='cosmic-yard-v1'
let slotNow=clamp(+(localStorage.getItem('cosmic-yard-slot')||0)|0,0,2)
function load(){
 const now=peek(SLOTS[slotNow]);if(now)return now
 if(!slotNow)try{const was=JSON.parse(localStorage.getItem(OLD)||'null');if(was)return migrate(was)}catch{} // the old save stays where it is
 const p=newSave();p.motion=matchMedia('(prefers-reduced-motion:reduce)').matches;return p
}
let p=load()
function save(){if(st.last||story.on==='end')return;try{localStorage.setItem(SLOTS[slotNow],JSON.stringify(p))}catch{}}
const st={mode:'ready',b:null,charge:0,hold:0,over:0,wind:1.4,coins:[],cells:new Map(),ghost:[],trace:[],summary:null,debris:[],drones:[],hush:0,wait:0,speed:1,stop:0,path:null,pathKey:'',cash:0,idle:0,shown:0}
const life={blast:0,scare:-1,motes:[],chirp:3}
const vis={recoil:0,rv:0,sled:0,sv:0,tip:0,tv:0,crank:0,slope:0,sl:0,hopT:0,kid:{},rig:{},rocket:{},squash:0,qv:0,flash:0,rigFlash:0,shakeT:0}
let T=0,acc=0,toast=0,screen='',held='',lean=0,leans={},padWas=[],sure=false,mapSel=0,trail=0
const some=n=>Math.ceil(n*(p.dim?.3:1)),R=(a,b)=>a+Math.random()*(b-a)

// ---- feedback: every event has one place and one weight -----------------------------------
function hit(trauma,stop=0){cam.trauma=Math.min(1,cam.trauma+trauma);if(!p.motion)st.stop=Math.max(st.stop,stop)}
function message(s,d=1.1,cls=''){const n=$('notice');n.textContent=s;n.className=cls;toast=d;if(s){void n.offsetWidth;n.classList.add('pop')}}
const cap=fullTank,flameOf=()=>p.era>2?farPlume(p):p.era?plumeOf(p):FLAME[p.use[P.mix]],powerOf=()=>p.era>2?1.7:p.era?1+.08*shipU(p,'eng'):p.use[P.thrust]/5
const tail=(b,d=44)=>{if(p.era>2)d=farBottom(p)+d-26;else if(p.era)d=stageBottom(paintShip(p),b.si).y1+(vis.off||0)+d-26;d*=vis.rocket.scale||1;const r=rocketPx(b,p);return {x:r.x-Math.cos(b.a)*d,y:r.y-Math.sin(b.a)*d}}
function grassBurst(x,n,pow){for(let i=0;i<some(n);i++)spawn({kind:'blade',x:x+R(-26,26),y:R(0,6),u:R(-1,1)*110*pow,v:R(40,190)*pow,g:210,drag:1.6,life:R(.7,1.5),size:2,col:['#b8e34a','#6cb52f','#3f8c2c','#dff27a'][i%4],front:i%2===0,floor:-12,air:true})}
function dust(x,n,pow,y=2){for(let i=0;i<some(n);i++){const d=i%2?1:-1;spawn({kind:'puff',x:x+R(-10,10),y:y+R(0,8),u:d*R(20,120)*pow,v:R(4,46)*pow,drag:3.4,grow:R(8,20),life:R(.4,.95),size:R(4,10),col:'#c9a572',hi:'#f0dcae',fade:1.6,alpha:.85})}}
const events={
 snap(b){const c=b.charge;vis.sv=b.vs*M*.55;vis.tv=260*c;dust(20,10,.8*c+.2,6);for(let i=0;i<some(8);i++)spawn({x:Math.cos(b.a)*40,y:11+Math.sin(b.a)*40,u:R(-130,130),v:R(20,170),g:420,life:R(.25,.6),size:2,col:['#ffd98a','#c87a34'][i%2]})},
 pop(b){
 if(p.era)return liftOff(b)
 const c=b.charge,q=tail(b,44);sfx.play('cork',c);hit(.34+.4*c,.035);vis.qv=-9*c;cam.kick=9*c;life.blast=1.1*c;life.scare=life.scare<0?0:life.scare
 // the cork itself is a small projectile
 spawn({x:q.x,y:q.y,u:-Math.cos(b.a)*260-60,v:-Math.sin(b.a)*120+190,g:520,life:1.6,size:5,col:'#d99a58',floor:-6,front:true})
 // jet straight back, then a fan thrown sideways off the sled
 for(let i=0;i<some(84);i++){const side=i%3?R(.55,1.5)*(i%2?1:-1):R(-.4,.4),a=b.a+Math.PI+side,s=R(110,480)*(.35+.65*c);spawn({kind:'drop',x:q.x+R(-5,5),y:q.y+R(-4,4),u:Math.cos(a)*s,v:Math.sin(a)*s+R(20,170),g:560,drag:.7,life:R(.45,1.25),size:R(1.4,4.2),col:['#7fdcff','#38a8f0','#dff8ff'][i%3],front:i%4!==0,floor:R(-24,4)})}
 for(let i=0;i<some(16);i++){const a=b.a+Math.PI+R(-1.5,1.5);spawn({kind:'puff',x:q.x,y:q.y,u:Math.cos(a)*R(40,210),v:Math.sin(a)*R(20,150)+30,drag:3.4,grow:R(24,44),life:R(.35,.85),size:R(7,15),col:'#bfe8fa',hi:'#ffffff',fade:1.5,alpha:.85,front:i%2===0})}
 for(let i=0;i<some(18);i++){const d=i%2?1:-1;spawn({kind:'puff',x:14+d*R(0,20),y:R(-4,6),u:d*R(70,330)*(.4+.6*c),v:R(4,60),drag:3.1,grow:R(18,34),life:R(.5,1.15),size:R(7,15),col:i%3?'#d8eefa':'#d9c08c',hi:i%3?'#ffffff':'#f6e6ba',fade:1.4,alpha:.85,front:true})} // wash rolling out over the lawn
 if(!p.motion)spawn({kind:'ring',x:q.x,y:q.y,size:8,grow:380*c+60,life:.22,col:'#ffffff',flat:.5})
 grassBurst(12,34*c+6,.6+.6*c);dust(16,10,.6+.7*c)
 message(b.perfect?'PERFECT SNAP!':c>.8?'':'',.8,'good');if(b.perfect)sfx.play('perfect')
 },
 dry(b){sfx.play('dry');const q=tail(b);for(let i=0;i<some(10);i++)spawn({kind:'puff',x:q.x,y:q.y,u:R(-50,50)+b.ux*8,v:R(-50,30)+b.uy*8,drag:3,grow:16,life:R(.3,.6),size:R(3,7),col:'#d6f1fb',hi:'#fff',alpha:.7})},
 ignite(b){sfx.play('ignite',powerOf());hit(p.era?.45:.24+.035*p.use[P.thrust]);vis.qv=-6;const q=tail(b,46),F=flameOf();for(let i=0;i<some(p.era?34:16);i++){const a=b.a+Math.PI+R(-.8,.8);spawn({x:q.x,y:q.y,u:Math.cos(a)*R(60,280)+b.ux*M*.4,v:Math.sin(a)*R(60,280)+b.uy*M*.4,g:90,drag:2,life:R(.2,.5),size:R(2,5),grow:-4,ramp:[F[3],F[2],F[1],F[0]]})}},
 cut(){sfx.play('cut')},
 empty(b){if(b.saidEmpty)return;b.saidEmpty=true;sfx.play('empty');message('TANK EMPTY',.9,'warn');$('nitro').classList.add('out');const q=tail(b,46);for(let i=0;i<some(9);i++)spawn({kind:'puff',x:q.x,y:q.y,u:R(-30,30),v:R(-60,0),drag:2,grow:18,life:R(.5,1),size:R(4,8),col:'#5c6274',hi:'#8a92a6',alpha:.8})},
 sep(b){
 const r=rocketPx(b,p),q=paintShip(p);burstFree(b,.8);message('BOOSTERS AWAY   +'+kmh(b.kick).toUpperCase(),1)
 b.saidPods=true;for(const d of [-1,1])st.debris.push({kind:'booster',x:r.x+Math.sin(b.a)*d*q.pods[0],y:r.y-Math.cos(b.a)*d*q.pods[0]-6,vx:b.ux-Math.cos(b.a)*14+Math.sin(b.a)*d*6,vy:b.uy-Math.sin(b.a)*14-Math.cos(b.a)*d*6,a:b.a,w:-d*R(1.4,2.4),k:R(26,34),t:0,s:d,chute:0})
 const o=anchor(b);sparks(o.x,o.y,22);deploy(b)
 },
 pods(b){const r=rocketPx(b,p),q=paintShip(p);burstFree(b,.7);message('FIRST PAIR AWAY   +'+kmh(b.kick).toUpperCase(),1);for(const d of [-1,1])st.debris.push({kind:'booster',x:r.x+Math.sin(b.a)*d*q.pods[1],y:r.y-Math.cos(b.a)*d*q.pods[1]-6,vx:b.ux-Math.cos(b.a)*14+Math.sin(b.a)*d*7,vy:b.uy-Math.sin(b.a)*14-Math.cos(b.a)*d*7,a:b.a,w:-d*R(1.4,2.4),k:R(26,34),t:0,s:d,chute:0});deploy(b)},
 stage(b){
 const r=anchor(b);burstFree(b,1);message('STAGE '+(b.si+1)+'   +'+kmh(b.kick).toUpperCase(),1.1,'good');b.saidEmpty=false;$('nitro').classList.remove('out')
 const at=rocketPx(b,p),seg=paintShip(p).segs[b.si-1],m=(seg.y0+seg.y1)/2+(vis.off||0);st.debris.push({kind:'stage',seg,x:at.x-Math.cos(b.a)*m,y:at.y-Math.sin(b.a)*m,vx:b.ux-Math.cos(b.a)*20,vy:b.uy-Math.sin(b.a)*20,a:b.a,w:R(-.9,.9),k:26,t:0,s:0,chute:0})
 sparks(r.x,r.y,26);deploy(b)
 },
 mach(b){boom(b,b.mach)},
 deep(b){sfx.play('gear',6);message(b.c.fold?'WARP COIL READY':'REALITY ENGINE READY',1.6,'good')},
 wind(){sfx.play('lamp',.2)},
 fold(b){const k=b.lit?1:.55;sfx.play('fold',k);hit(.35+.45*k,.03);cam.kick=12*k;vis.flash=.5*k;vis.qv=-12*k;wave(b,.6+.4*k);if(b.lit){wave(b,.6,.09,30);sfx.play('tune',b.chain);if(!p.dim)st.white=.16;message(b.chain>1?'IN TUNE x'+b.chain:'IN TUNE',.8,'good')}else message(b.late&&b.q0late!==b.late?'TOO LATE':'TOO EARLY',.7,'warn');b.q0late=b.late;stardust(b,b.lit?40:16)},
 sling(b){sfx.play('sling');hit(.4);cam.kick=8;wave(b,.7);vis.flash=.4;message('SLINGSHOT   +'+cashy(ringPay(b)),1,'prize');stardust(b,34)},
 'snap!'(b){sfx.play('tear');hit(.95,.06);cam.kick=-14;message('REALITY SNAPPED',1,'warn');wave(b,.8);if(!p.dim)st.white=.2},
 lean(){sfx.play('ignite',.5)},
 edge(b){sfx.silence();sfx.play('edge');hit(.8);message(p.tries?'THE EDGE.  IT REMEMBERS YOU.':'THIS IS THE EDGE',2.4,'boom')},
 blocked(b){sfx.play('edge');hit(.9);message('THE EDGE HOLDS',2,'warn')},
 yes(b){sfx.play('yes',b.edge.n+b.edge.ok);hit(.5,.03);wave(b,.8);stardust(b,26)},
 no(){sfx.play('miss');hit(.4);message('NOT YET',.6,'warn')},
 step(b){message(['','IT MOVED.  NOW WITH THE BEAT','IT IS BREATHING.  FOLD IT, TWICE','ALMOST.  HOLD THE LIGHT'][b.edge.n],1.6,'good')},
 lost(b){sfx.play('miss');sfx.play('tear');message('IT CLOSED AGAIN',2,'warn')},
 gate(b){const r=anchor(b);sfx.play('gate',b.through);hit(.22);vis.flash=.5;message('RING x'+b.through+'   +'+ringPay(b),.8,'good');b.saidEmpty=false;$('nitro').classList.remove('out');for(let i=0;i<some(26);i++){const a=R(0,6.28);spawn({x:r.x,y:r.y,follow:.96,u:Math.cos(a)*R(80,300),v:Math.sin(a)*R(80,300),drag:2,life:R(.3,.7),size:R(2,5),grow:-4,col:['#8dff8a','#2ed8e8','#fff'][i%3],front:true})}},
 chute(b){sfx.play('chute');hit(.3);vis.qv=-7;message('PARACHUTE',.8)},
 apex(b){const r=rocketPx(b,p);if(b.peak>8){sfx.play('apex');spawn({kind:'text',text:metres(b.peak),x:r.x,y:r.y+58,v:9,life:1.7,col:b.peak>p.high&&p.high?gold:'#fff',fs:20,fade:4,front:true})}},
 land(b){
 const r=rocketPx(b,p),v=b.impact,k=clamp(v/45,.15,1.2);if(b.style==='chute')message('SAFELY HOME',1.2,'good');st.mode='land';stage()
 if(b.style==='dart'){sfx.play('dart');message('LAWN DART!',1.2,'good');vis.shakeT=1}
 else{sfx.play('land',v);if(b.style==='soft'){sfx.play('mark');message('FEATHER TOUCH',1.1,'good')}else if(b.style==='crater')message('CRATER!',1.1,'warn')}
 hit(.25+.5*k,.03+.05*k);cam.kick=-8*k;vis.qv=10*k;dust(r.x,12+24*k,.5+.9*k);grassBurst(r.x,16+30*k,.5+.6*k);life.blast=Math.min(.8,k*.6)
 for(let i=0;i<some(8*k);i++)spawn({x:r.x,y:6,u:R(-160,160)*k,v:R(60,240)*k,g:480,life:R(.4,.9),size:R(2,4),col:['#6b4426','#8a5a30','#42202a'][i%3],floor:-10})
 },
 bounce(b){const r=rocketPx(b,p);sfx.play('bounce',b.hit||8);hit(.12*clamp((b.hit||8)/16,.3,1.6));vis.qv=4;dust(r.x,7,.5);grassBurst(r.x,8,.5)}
}
// Followers are moved by the whole frame's travel, so they start where the frame did.
const anchor=b=>st.rp||rocketPx(b,p)
function stardust(b,n){const r=anchor(b);for(let i=0;i<some(n);i++){const a=R(0,6.28),v=R(90,420);spawn({x:r.x,y:r.y,follow:.99,u:Math.cos(a)*v,v:Math.sin(a)*v,drag:1.6,life:R(.4,1.1),size:R(2,5),grow:-3,col:(p.era>3?['#ffce6a','#ff9ae8','#fff']:['#6cf0ff','#b08aff','#fff'])[i%3],front:true})}}
function sparks(x,y,n){for(let i=0;i<some(n);i++){const a=R(0,6.28),s=R(60,330);spawn({x,y,follow:.985,u:Math.cos(a)*s,v:Math.sin(a)*s,g:260,drag:1.6,life:R(.3,.9),size:R(2,4.5),grow:-3,col:['#fff6c0','#ffc23c','#ff7a2c'][i%3],front:true})}for(let i=0;i<some(14);i++)spawn({kind:'puff',x,y,follow:.97,u:R(-130,130),v:R(-90,90),drag:3,grow:34,life:R(.4,.9),size:R(8,16),col:'#c4ccda',hi:'#fff',alpha:.8,fade:1.5})}
function deploy(b){const n=b.c.drones;if(!n||st.drones.length)return;sfx.play('drone');for(let i=0;i<n;i++)st.drones.push({x:0,y:0,u:R(-300,300),v:R(-200,200),job:0,tx:0,ty:0})}
// The wall of air breaks: a cone, a flash, then rings that ride along and burst outward.
// One shock, drawn as a lit disc with a bent-sky rim. Size 1 is a sonic boom, less is a separation.
// Same point as tail(), but where it was when this frame began, for particles that ride along.
const tailBefore=(b,d,f=1)=>{const q=tail(b,d),r=rocketPx(b,p),o=anchor(b);return {x:q.x-(r.x-o.x)*f,y:q.y-(r.y-o.y)*f}}
function wave(b,k,delay=0,back=0){const r=anchor(b);spawn({kind:'wave',x:r.x-Math.cos(b.a)*back,y:r.y-Math.sin(b.a)*back,a:b.a,follow:Math.max(.9,1-8/Math.max(40,Math.hypot(b.ux,b.uy))),size:18,grow:(p.motion?420:980)*(.45+.55*k),life:.42+.34*k,th:4+5*k,flat:.32,delay,bend:p.motion||p.dim?0:k,warm:b.mach>1,front:true})}
function burstFree(b,k){
 sfx.play('sep',k);hit(.5+.25*k,.03);cam.kick=9*k;vis.qv=-8*k;vis.flash=.3;b.saidEmpty=false;$('nitro').classList.remove('out');wave(b,.42+.2*k,0,40);wave(b,.3,.07,56)
 const q=tailBefore(b,30);for(let i=0;i<some(30);i++){const a=b.a+Math.PI+R(-.7,.7),s=R(120,520);spawn({x:q.x,y:q.y,follow:.985,u:Math.cos(a)*s,v:Math.sin(a)*s,drag:1.8,life:R(.25,.6),size:R(3,7),grow:-7,ramp:[...flameOf()].reverse()})}
}
function boom(b,n){
 const r=anchor(b),big=Math.min(1,.8+.1*n);sfx.play('boom',n);hit(big,.07);cam.kick=16;st.hush=.75;st.boomT=b.t;vis.flash=.35;vis.qv=-11;if(!p.dim)st.white=.26
 message(n>1?'MACH '+n+'!':'SONIC BOOM!',1.4,'boom')
 const cols=['#ffffff','#dff6ff','#9ce8ff',n>1?'#ffb0f4':'#6fc8ff',n>2?'#ffd86a':'#3f8ee8']
 wave(b,1);wave(b,.72,.085,34);if(n>1)wave(b,.55,.17,62)
 for(let i=0;i<some(16);i++){const q=i/16*Math.PI*2;spawn({kind:'streak',x:r.x,y:r.y,follow:1,u:Math.cos(q)*R(700,1100),v:Math.sin(q)*R(700,1100),drag:3,len:R(26,60),life:R(.18,.34),col:'#ffffff',front:true})}
 for(let i=0;i<some(80);i++){const q=i/80*Math.PI*2,s=R(260,560),l=Math.sin(q)*.3;spawn({kind:i%2?'puff':'px',x:r.x,y:r.y,follow:.975,u:(Math.sin(b.a)*Math.cos(q)+Math.cos(b.a)*l)*s,v:(-Math.cos(b.a)*Math.cos(q)+Math.sin(b.a)*l)*s,drag:1.5,grow:i%2?26:-2,life:R(.45,1.05),size:i%2?R(6,13):R(2,5),col:i%2?'#d8f0fc':cols[i%5],hi:'#fff',alpha:.85,fade:1.7,front:i%3===0})}
}
function liftOff(b){
 const c=b.charge;sfx.play('ignite',1.2);sfx.play('boom',0);hit(.6+.35*c,.05);cam.kick=12*c;life.blast=2*c;life.scare=life.scare<0?0:life.scare;vis.qv=-6
 for(let i=0;i<some(70);i++){const d=i%2?1:-1;spawn({kind:'puff',x:R(-26,26),y:R(-4,10),u:d*R(60,520)*(.4+.6*c),v:R(4,120),drag:2.3,grow:R(28,60),life:R(.8,2.1),size:R(10,22),col:i%4?'#cfd8e4':'#d9b88c',hi:i%4?'#ffffff':'#f8e6c0',fade:1.4,alpha:.9,front:i%3!==0})}
 for(let i=0;i<some(40);i++)spawn({x:R(-20,20),y:R(0,16),u:R(-1,1)*420,v:R(40,360),g:420,drag:.8,life:R(.4,1.1),size:R(2,5),grow:-3,ramp:['#fff','#ffe04a','#ff8a1c','#d8380f'],front:i%2===0})
 grassBurst(8,46*c,1.5);if(!p.motion)spawn({kind:'ring',x:0,y:8,size:20,grow:760,life:.35,col:'#fff',flat:.3});if(b.perfect){message('PERFECT LIFT-OFF!',.9,'good');sfx.play('perfect')}
}
function changeCraft(e){
 const fresh=e>p.eras;if(!board(p,e))return
 if(fresh)p.angle=e>1?88:86;st.ghost=[];st.trace=[];st.pathKey='';build(p);reset();save();shopView.tab=e?2:1;shopView.sel=parts.findIndex((q,i)=>eraOf(i)===e&&q.tab===shopView.tab);show('shop')
 vis.flash=1.2;vis.qv=-9;const r=rocketPx(null,p);sparks(r.x,r.y,fresh?60:20);cam.kick=8;vis.hopT=fresh?2.4:.8
 if(fresh){sfx.play('reveal');if(e>2)sfx.play('fold',1);message(ERAS[e][2],3.2,'boom');if(!p.dim)st.white=.7;dust(0,40,2.4);for(let i=0;i<some(70);i++)spawn({x:r.x+R(-120,120),y:r.y+R(60,190),u:R(-60,60),v:R(-40,120),g:130,drag:1.2,life:R(1.2,2.6),size:R(2.5,5),col:['#ffe15c','#ff6a55','#5fe0ff','#8dff8a','#fff'][i%5],front:true})}else sfx.play('buy')
}
// ---- flow --------------------------------------------------------------------------------------
function stage(){
 const m=st.mode,air=m==='fly'||m==='land'||m==='result',chg=m==='charge'
 for(const id of ['logo','shop','aimbox','scores','map','home'])$(id).hidden=air||chg&&id!=='logo'
 $('flight').hidden=$('dial').hidden=!air||m==='result';if(m==='charge'||m==='ready')dial.gear=dial.n=dial.v=0;life.big=!!p.era;$('meter').hidden=!chg;$('bottom').hidden=air
 $('nitro').hidden=m!=='fly';$('thumbs').hidden=m!=='fly'||!coarse;$('skip').hidden=true
 $('left').hidden=$('right').hidden=!p.era&&!p.use[P.trim];$('hud').classList.toggle('flying',air);$('goal').hidden=air||chg;haptics.awake(air||chg);nextGoal()
 $('launch').classList.toggle('pressed',chg);$('launch').lastElementChild.textContent=chg?'RELEASE':'LAUNCH'
 $('hint').textContent=chg?(p.flights<4?'LET GO IN THE GREEN':''):coarse?'HOLD TO CHARGE':'HOLD SPACE TO CHARGE'
 $('nhint').textContent=p.era>2?'':p.era&&!p.feats.mach&&p.high<4500?(coarse?'HOLD FOR ENGINE':'HOLD SPACE: ENGINE   ◀ ▶: STEER'):p.flights<4?(coarse?'HOLD FOR NITRO':'HOLD SPACE FOR NITRO'):''
}
function nextGoal(){const m=marks[p.mark],g=$('goal');if(!m){g.firstChild.textContent='OPEN SKY';return}g.firstChild.textContent=(p.high?m[1]+'  ':'REACH ')+dist(m[0],m[0]>=1000).replace('.0 m',' m').toUpperCase();const a=marks[p.mark-1]?.[0]||0;g.querySelector('b').style.width=clamp((m[0]>2e4&&a>0?Math.log(p.high/a)/Math.log(m[0]/a):(p.high-a)/(m[0]-a))*100,3,100)+'%'}
function wallet(){const n=canBuild(p);$('shop').querySelector('i').hidden=!n&&!parts.some((q,i)=>canBuy(p,i));$('shop').childNodes[1].nodeValue=n?(p.eras?'NEW STARSHIP!':'NEW ROCKET!'):ERAS[p.era][1];$('shop').classList.toggle('gold',n)}
function reset(){
 st.b=null;st.mode='ready';st.charge=st.hold=st.over=0;st.wind=nextWind(p.flights);st.cells.clear();st.coins=[];st.debris=[];st.drones=[];st.hush=0;st.white=0;vis.off=0;life.wx=null;st.trainKey='';st.hold0=0;vis.tunnel=0;vis.rocket.scale=1;st.speed=1;st.stop=0;st.wait=0;held='';acc=0;st.pathKey=''
 if(st.trace.length)st.ghost=st.trace;st.trace=[];bits.length=0;life.scare=-1;life.blast=0;cam.free=true;cam.trauma=cam.kick=0
 Object.assign(vis,{recoil:0,rv:0,sled:0,sv:0,tip:0,tv:0,squash:0,qv:0,flash:0,sl:0});$('nitro').className=''
 cellCoins(0,0);for(let j=0;j<4;j++)for(let i=0;i<4;i++)cellCoins(i,j);collect()
 $('degrees').textContent=p.angle+'°';wallet();stage();message('',0)
 if(st.joy){vis.hopT=1.6;st.joy=false}
}
function cellCoins(i,j){const k=i+','+j;if(!st.cells.has(k))st.cells.set(k,coinCell(i,j,p.flights));return st.cells.get(k)}
function collect(){st.coins=[...st.cells.values()].flat();if(st.b)st.coins.push(...st.b.trail)}
function press(src){
 sfx.wake(p)
 if(screen==='result'){again(src);return}
 if(story.on)return
 if(screen||held!=='')return
 if(st.mode==='ready'){held=src;st.mode='charge';st.charge=st.hold=st.over=0;stage();sfx.play('ratchet',0)}
 else if(st.mode==='fly'){held=src;if(!st.b.deep&&!st.b.edge&&!st.b.fuel){sfx.play('click');$('nitro').classList.remove('nudge');void $('nitro').offsetWidth;$('nitro').classList.add('nudge')}} // a fresh press after release, never the launch hold
 else if(st.mode==='land'&&st.b.t-st.b.air>.35)skip()
}
function release(src){
 if(held!==src)return
 held=''
 if(st.mode==='charge')launch()
}
function cancel(src){if(src!==undefined&&held!==src)return;held='';if(st.mode==='charge'){st.mode='ready';st.charge=0;stage()}}
function launch(){
 const c=build(p),charge=Math.max(.12,st.charge),perfect=st.charge>=.955&&st.over<=c.window
 st.b=shoot(p,{charge,perfect,wind:st.wind,phase:T});st.mode='fly';st.charge=0;st.trace=[]
 sfx.play('release',charge);hit(.2+.28*charge,.03+.045*charge);vis.rv=-1.6*charge;vis.sled=st.b.s*M;cam.kick=5*charge;vis.duck=.5;vis.hopT=.55;life.blast=.35*charge
 grassBurst(10,10*charge,.6);dust(10,8*charge,.5);stage();animate(0,0) // the freeze frame must show the new pose
}
function skip(){const b=st.b;if(!b||st.last)return;b.hold=false;let n=0;while(!b.done&&n++<60000){tick(b,STEP);if(!b.onRail&&!b.down)pickup(b,true);b.events.length=0}st.wait=1;endFlight()}
function endFlight(){
 if(st.mode==='result')return
 const b=st.b;if(b.beyond){finish(p,b);save();startEnding(b);return}
 if(st.last)return
 st.summary=finish(p,b);save();wallet();st.mode='result';st.joy=st.summary.rec.high;stage();sfx.silence();show('result')
}
function again(src){if(st.shown<.3)return;if(tweens.length){finishTweens();box.querySelectorAll('.pay').forEach(e=>e.classList.add('in'));return}close();if(src)press(src)}
function aimTo(v){v=clamp(Math.round(v),35,90);if(v===p.angle||st.mode!=='ready'||screen)return;p.angle=v;$('degrees').textContent=v+'°';sfx.play('aim',(v-35)/55);vis.rv+=.25;clearTimeout(aimTo.t);aimTo.t=setTimeout(save,300)}
function close(){
 const was=screen;if(box.open)box.close();screen='';box.className='';$('hud').classList.remove('away');tweens=[];sure=false;save()
 if(was==='result'||st.mode==='result')reset()
 if(st.mode==='ready')$('launch').focus({preventScroll:true})
}
function show(id){
 if(st.mode==='charge')cancel()
 if(st.mode==='fly')held=''
 screen=id;box.className=id==='shop'?'shop e'+p.era:id;st.shown=0;$('hud').classList.toggle('away',id==='shop')
 if(id==='shop'){if(eraOf(shopView.sel)!==p.era)shopView.sel=parts.findIndex((q,i)=>eraOf(i)===p.era&&q.tab===shopView.tab);box.innerHTML=shopHTML(p)}
 else if(id==='scores')box.innerHTML=logHTML(p)
 else if(id==='settings')box.innerHTML=settingsHTML(p,st.mode==='fly',sure)
 else if(id==='radio')box.innerHTML=radioHTML()
 else if(id==='map'){mapSel=region(p.high);drawMap()}
 else if(id==='result')box.innerHTML=resultHTML(p,st.b,st.summary)
 box.classList.remove('steady');box.style.transform='';if(!box.open)box.showModal();if(phone)setTimeout(()=>box.classList.add('steady'),300)
 const f=box.querySelector(id==='map'?'.node.sel':'.gold')||box.querySelector('button');f?.focus({preventScroll:true})
 if(id==='result'){tweens=[];animateResult(p,st.b,st.summary)}else sfx.play('whoosh',.3)
}
function drawMap(keep){const old=keep&&box.querySelector('.scroll')?.scrollTop;box.innerHTML=mapHTML(p,mapSel);const r=region(p.high);if(!mapArt||mapArt.r!==r){mapArt=paintMap(r);mapArt.r=r}box.querySelector('canvas').getContext('2d').drawImage(mapArt,0,0);const s=box.querySelector('.scroll');requestAnimationFrame(()=>{s.scrollTop=keep?old:mapSpot(p.high).y/MH*s.scrollHeight-s.clientHeight*.6})}
function refreshShop(focus){const s=box.querySelector('.cards')?.scrollTop;box.innerHTML=shopHTML(p);box.querySelector('.cards').scrollTop=s;if(focus)(box.querySelector('[data-act="'+focus+'"]')||box.querySelector('.gold')).focus({preventScroll:true})}
function installed(i,level){
 const q=parts[i];st.pathKey='';if(q.tab===0){vis.rigFlash=1;vis.tv=120;vis.rv=-.7}else{vis.flash=1;vis.qv=-7}
 const r=rocketPx(null,p),x=q.tab?r.x:26,y=q.tab?r.y:30
 for(let i=0;i<some(26);i++){const a=R(0,6.28),s=R(40,190);spawn({x:x+Math.cos(a)*14,y:y+Math.sin(a)*22,u:Math.cos(a)*s,v:Math.sin(a)*s+40,g:240,drag:1.5,life:R(.3,.8),size:R(1.5,4),grow:-2,col:['#fff6b8','#ffbf34','#8df4ff','#fff'][i%4],front:true})}
 if(!p.motion)spawn({kind:'ring',x,y,size:10,grow:190,life:.28,col:'#fff6b8',front:true})
 spawn({kind:'text',text:q.stages[level],x:q.tab?x-10:x+66,y:q.tab?y+76:y+24,v:16,life:1.5,col:gold,fs:17,front:true});cam.kick=4;vis.hopT=.9
}
function act(a){
 sfx.wake(p)
 if(a==='back'){sfx.play('back');if(screen==='result')again();else close()}
 else if(a==='shop'){finishTweens();reset();show('shop')}
 else if(a==='menu'){close();if(st.mode!=='ready'){st.b=null;reset()}save();story.menuY=0;showMenu()}
 else if(a==='radio'){radio.i=Math.max(0,Math.min(heard(p)-1,SIGNALS.findIndex((_,i)=>!p.signals[i])));if(radio.i<0)radio.i=0;show('radio')}
 else if(a==='map')show('map')
 else if(a.startsWith('sig')){radio.i=+a[3];sfx.play('ui');box.innerHTML=radioHTML()}
 else if(a.startsWith('tab')){shopView.tab=+a[3];shopView.sel=parts.findIndex((q,i)=>q.tab===shopView.tab&&canBuy(p,i));if(shopView.sel<0)shopView.sel=parts.findIndex((q,i)=>eraOf(i)===p.era&&q.tab===shopView.tab);sfx.play('ui');refreshShop(a)}
 else if(a.startsWith('era')){if(+a[3]!==p.era)changeCraft(+a[3])}
 else if(a.startsWith('buy')){
 const i=+a.slice(3);shopView.sel=i
 if(buy(p,i)){sfx.play('buy');save();wallet();installed(i,p.use[i]);refreshShop(a);box.querySelector('.card.sel')?.classList.add('bought')}
 else{sfx.play('deny');refreshShop(a);const c=box.querySelector('.card.sel');c?.classList.add('no')}
 }
 else if(a.startsWith('fit')){const [i,l]=a.slice(3).split('_').map(Number);if(fit(p,i,l)){shopView.sel=i;sfx.play('swap');save();installed(i,l);refreshShop()}}
 else if(a==='recall'){const k=p.best.high,e=k.era||0;if(e!==p.era)changeCraft(e);parts.forEach((q,i)=>eraOf(i)===e&&fit(p,i,Math.min(p.own[i],k.use[i]??0)));p.angle=k.angle;p.fill=k.fill;if(k.route)p.route=[...k.route];$('degrees').textContent=p.angle+'°';sfx.play('swap');vis.flash=1;st.pathKey='';save();refreshShop(a)}
 else if(a.startsWith('node')){mapSel=+a.slice(4);sfx.play('ui');box.querySelectorAll('.node').forEach((n,i)=>n.classList.toggle('sel',i===mapSel));box.querySelector('aside').innerHTML=mapInfo(p,mapSel);box.querySelector('aside').scrollTop=0}
 else if(a.startsWith('toggle_')){const k=a.slice(7);p[k]=!p[k];sfx.volume(p);save();sfx.play('ui');const e=box.querySelector('[data-act="'+a+'"]'),on=k==='quiet'?!p[k]:p[k];e.textContent=on?'ON':'OFF';e.className=on?'on':'plain';e.setAttribute('aria-pressed',on)}
}
// ---- input -----------------------------------------------------------------------------------------
function navigate(d){const l=[...(screen?box:$('hud')).querySelectorAll('button:enabled,input')].filter(e=>e.offsetWidth);if(l.length){const e=l[(l.indexOf(document.activeElement)+d+l.length)%l.length];e.focus();e.scrollIntoView?.({block:'nearest'})}}
function steerFrom(){lean=(leans.right?1:0)-(leans.left?1:0)}
function hold(el,on,off){el.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{}on(e)});for(const n of ['pointerup','pointercancel'])el.addEventListener(n,e=>off(e,n==='pointercancel'))}
function bind(){
 document.body.classList.toggle('touch',coarse);icons();document.querySelectorAll('[data-img]').forEach(e=>e.src=art[e.dataset.img])
 $('home').innerHTML='<img class="pixel" src="'+thumb(worlds[0])+'" alt="">';if(coarse)phoneSetup()
 const l=$('launch'),game=$('game')
 hold(l,e=>press('p'+e.pointerId),(e,c)=>c?cancel('p'+e.pointerId):release('p'+e.pointerId))
 l.onclick=e=>{if(e.detail===0&&st.mode==='ready'){press('enter');st.auto=true}} // assistive click: charge itself, then let go
 for(const el of [$('nitro'),$('thumb')])hold(el,e=>press('p'+e.pointerId),e=>release('p'+e.pointerId))
 let drag=null
 const aimAt=e=>{const k=innerHeight/cam.VH,x=(cam.VW/2-cam.x)*k,y=(cam.VH/2+cam.y-11)*k;return Math.atan2(y-e.clientY,e.clientX-x)/rad}
 hold(game,e=>{sfx.wake(p);if(story.on){if(story.on==='end'){leans[e.clientX<innerWidth/2?'left':'right']=1;steerFrom()}storyKey(true,true);return}if(st.last&&st.mode==='ready'){press('p'+e.pointerId);return}if(st.mode==='ready'&&!screen)drag={id:e.pointerId,a:aimAt(e),p:p.angle,m:false,x:e.clientX,y:e.clientY};else press('p'+e.pointerId)},e=>{if(story.on==='end'){leans={};steerFrom()}if(drag?.id===e.pointerId)drag=null;else release('p'+e.pointerId)})
 game.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){if(!drag.m&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.m=true;aimTo(drag.p+aimAt(e)-drag.a)}})
 if(phone)steerPad();else for(const [id,k] of [['left','left'],['right','right']])hold($(id),()=>{leans[k]=1;steerFrom()},()=>{leans[k]=0;steerFrom()})
 for(const [id,d] of [['plus',1],['minus',-1]]){let tm;hold($(id),()=>{sfx.wake(p);aimTo(p.angle+d);let n=0;tm=setInterval(()=>{if(++n>3)aimTo(p.angle+d)},75)},()=>clearInterval(tm));$(id).onclick=e=>{if(e.detail===0)aimTo(p.angle+d)}}
 $('home').onclick=()=>act('menu');$('biglogo').getContext('2d').drawImage($('logo'),0,0);$('menu').onclick=e=>{const b=e.target.closest('[data-act]');if(b)menuAct(b.dataset.act)}
 for(const id of ['shop','scores','settings','map'])$(id).onclick=()=>{sfx.wake(p);sfx.play('ui');show(id)}
 $('skip').onclick=()=>skip()
 document.addEventListener('pointerover',e=>{const b=e.target.closest?.('button:enabled');if(b&&!b.contains(e.relatedTarget)&&e.pointerType==='mouse')sfx.play('hover')
 const c=e.target.closest?.('[data-card]');if(c&&e.pointerType==='mouse')pick(+c.dataset.card)})
 box.addEventListener('focusin',e=>{const c=e.target.closest?.('[data-card]');if(c)pick(+c.dataset.card)})
 box.oncancel=e=>{e.preventDefault();if(screen!=='result')close();else again()}
 box.oninput=e=>{const v=+e.target.value;if(e.target.id==='shake'){p.shake=v;cam.trauma=.6}if(e.target.id==='volume'){p.volume=v;p.quiet=false;sfx.volume(p);sfx.play('ui')}if(e.target.id==='tune')radio.f=v
 if(e.target.id.startsWith('route')){const i=+e.target.id[5],o=[0,1,2].filter(k=>k!==i),rest=p.route[o[0]]+p.route[o[1]],left=100-v;p.route[i]=v;const a=clamp(Math.round(left*p.route[o[0]]/rest),10,left-10);p.route[o[0]]=a;p.route[o[1]]=left-a;box.querySelectorAll('.power input').forEach((el,k)=>{if(k!==i)el.value=p.route[k];el.nextElementSibling.textContent=p.route[k]+'%'});box.querySelector('.bars').innerHTML=barsHTML(p,-1);sfx.play('aim',v/70)}
 if(e.target.id==='fill'){p.fill=v;st.pathKey='';e.target.nextElementSibling.textContent=v+'%';box.querySelector('.bars').innerHTML=barsHTML(p,-1);sfx.play('aim',v/70)}save()}
 box.onclick=e=>{const t=e.target.closest('[data-act]');if(t){act(t.dataset.act);return}const c=e.target.closest('[data-card]');if(c)pick(+c.dataset.card);if(screen==='result'&&tweens.length)again()}
 addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 const k=e.code
 if(!screen&&story.on&&story.on!=='menu'){const L=k==='ArrowLeft'||k==='KeyA',X=k==='ArrowRight'||k==='KeyD';e.preventDefault();if(L||X){leans[L?'left':'right']=1;steerFrom();if(story.on==='end'&&fin.phase!=='logo')return}if(!e.repeat)storyKey(true,k==='Space');return}
 if(!screen&&story.on==='menu'){if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();const l=[...$('menu').querySelectorAll('button:enabled')];l[(l.indexOf(document.activeElement)+(k==='ArrowUp'?-1:1)+l.length)%l.length]?.focus()}else if(k==='Escape')showMenu();return}
 if(st.last&&k!=='Space'){if(k.startsWith('Arrow'))e.preventDefault();return}
 if(k==='Escape'){e.preventDefault();if(e.repeat)return;if(screen==='result')again();else screen?close():show('settings');return}
 if(screen){
 if(screen==='result'){if(k==='Space'||k==='Enter'&&document.activeElement?.dataset.act!=='shop'){e.preventDefault();if(!e.repeat)again(k==='Space'?'space':'')}if(k==='KeyU'&&!e.repeat)act('shop')}
 else if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();navigate(k==='ArrowUp'?-1:1)}
 else if((k==='KeyU'&&screen==='shop'||k==='KeyM'&&screen==='map')&&!e.repeat)close()
 else if(screen==='shop'&&/^Digit[123]$/.test(k))act('tab'+(k[5]-1))
 return
 }
 if(k==='Space'){e.preventDefault();if(!e.repeat)press('space')}
 const left=k==='ArrowLeft'||k==='KeyA',right=k==='ArrowRight'||k==='KeyD'
 if(left||right){e.preventDefault();if(st.mode==='ready')aimTo(p.angle+(left?1:-1)*(e.shiftKey?5:1));else if(!e.repeat){leans[left?'left':'right']=1;steerFrom()}}
 if(e.repeat)return
 if(k==='Enter'&&(st.mode==='fly'&&st.b.top||st.mode==='land')){e.preventDefault();skip()}
 if(st.mode==='ready'){if(k==='KeyU')show('shop');if(k==='KeyM')show('map')}
 })
 addEventListener('keyup',e=>{if(e.code==='Space'){e.preventDefault();release('space')}if(e.code==='ArrowLeft'||e.code==='KeyA'){leans.left=0;steerFrom()}if(e.code==='ArrowRight'||e.code==='KeyD'){leans.right=0;steerFrom()}})
 addEventListener('blur',()=>{leans={};lean=0;if(!screen&&!story.on&&!st.last&&(st.mode==='charge'||st.mode==='fly'))show('settings');sfx.silence()})
 addEventListener('contextmenu',e=>e.preventDefault())
 if(phone)sheetSwipe()
}
function pick(i){if(screen!=='shop'||i===shopView.sel)return;shopView.sel=i;box.querySelectorAll('[data-card]').forEach(c=>c.classList.toggle('sel',+c.dataset.card===i));const nx=parts[i].stages[p.own[i]+1];box.querySelector('.bench p').innerHTML='<em>'+(nx&&!gate(p,i)?nx:parts[i].stages[p.use[i]])+'</em> '+note(p,i);box.querySelector('.bars').innerHTML=barsHTML(p,p.use[i]===p.own[i]?i:-1)}
function controller(){
 let g;try{g=[...navigator.getGamepads?.()||[]].find(Boolean)}catch{return}if(!g)return
 const now=g.buttons.map(b=>b.pressed),edge=i=>now[i]&&!padWas[i]
 if(edge(9)||edge(1)){if(screen)screen==='result'?again():close();else show('settings')}
 else if(screen){
 const r=document.activeElement;if(r?.type==='range'&&(edge(14)||edge(15))){r.value=+r.value+(edge(14)?-5:5);r.dispatchEvent(new Event('input',{bubbles:true}))}else{if(edge(12)||edge(14))navigate(-1);if(edge(13)||edge(15))navigate(1)}
 if(edge(0))screen==='result'&&r?.dataset.act!=='shop'?again('pad'):r?.click()
 }else{
 if(st.mode==='ready'){if(edge(14))aimTo(p.angle+1);if(edge(15))aimTo(p.angle-1);if(edge(2))show('shop');if(edge(3))show('map')}
 else{const x=Math.abs(g.axes[0])>.3?g.axes[0]:0;leans.left=now[14]||x<0;leans.right=now[15]||x>0;steerFrom()}
 if(edge(0))press('pad')
 }
 if(!now[0])release('pad');padWas=now
}
// ---- simulation step ----------------------------------------------------------------------------------
function pickup(b,mute){
 if(b.fresh){b.fresh=false;collect()}
 const i=Math.floor(b.x/CX),j=Math.floor(b.py/CY);if(b.ci!==i||b.cj!==j){b.ci=i;b.cj=j;for(let q=i-1;q<=i+2;q++)for(let w=j-1;w<=j+2;w++)cellCoins(q,w);if(st.cells.size>160)for(const k of st.cells.keys()){const [q,w]=k.split(',').map(Number);if(Math.abs(q-i)>5||Math.abs(w-j)>5)st.cells.delete(k)}collect()}
 for(const k of st.coins){
 const ex=k.x-b.x,ey=k.y-b.py,sp=Math.hypot(b.ux,b.uy)||1,al=(ex*b.ux+ey*b.uy)/sp,far=k.hit?99:Math.hypot(Math.max(0,Math.abs(al)-sp*STEP),(ex*b.uy-ey*b.ux)/sp);if(far>(b.c.reach||2.4)+st.drones.length*2.4)continue
 if(!mute&&far>3.4&&st.drones.length){const d=st.drones.reduce((m,q)=>q.job<m.job?q:m);d.job=.32;d.tx=(k.x-b.x)*M;d.ty=(k.y-b.py)*M}
 k.hit=true
 if(k.can&&b.c.era){k.can=false;k.v=12}
 if(k.can){b.fuel=Math.min(cap(b),b.fuel+cap(b)*.2);b.saidEmpty=false;if(!mute){sfx.play('can');$('nitro').classList.remove('out');spawn({kind:'text',text:'+NITRO',x:rocketPx(b,p).x,y:rocketPx(b,p).y+44,v:60,life:.8,col:'#7df6ff',fs:15,front:true})}continue}
 b.streak=b.t-(b.lastCoin??-9)<2.4?b.streak+1:1;b.lastCoin=b.t;b.topStreak=Math.max(b.topStreak,b.streak);b.count++;b.coins+=k.v
 if(mute)continue
 const a=seat(b.a0??=p.angle*rad),x=(k.x+a.x)*M,y=(k.y+a.y)*M
 sfx.play('coin',b.streak-1);cam.trauma=Math.min(1,cam.trauma+.05);for(let n=0;n<some(7);n++)spawn({x,y,u:R(-90,90)+b.ux*5,v:R(-90,90)+b.uy*5,drag:2.6,life:R(.2,.45),size:R(1.5,3.5),grow:-3,col:['#fff9af','#ffbd24','#fff'][n%3],front:true})
 if(far<3.4||b.count%4===0)spawn({kind:'text',text:'+'+cashy(k.v)+(b.streak>4?'  x'+b.streak:''),x,y:y+10,u:b.ux*7,v:70+b.uy*7,drag:1.6,life:.7,col:cream,fs:13+Math.min(6,b.streak*.5),front:true})
 $('wallet').classList.remove('bump');void $('wallet').offsetWidth;$('wallet').classList.add('bump')
 }
}
// One clock. It never depends on the engine: only a breath at the very top, and a breath when the
// sound barrier breaks, are slower than life.
function timeScale(b,dt){
 let want=1
 if(!p.motion&&b.t-(st.boomT??-9)<.1)want=.5
 else if(!p.motion&&!b.c.era&&!b.firing&&!b.onRail&&!b.down&&b.air>.9&&b.y>9&&Math.abs(b.uy)<2.6)want=.5
 st.speed+=(want-st.speed)*ease(dt,.16);return st.speed
}
function flight(dt){
 const b=st.b
 if(st.mode==='fly'||st.mode==='land'){
 const t0=b.t;acc+=dt*timeScale(b,dt)
 while(acc>=STEP&&!b.done){
 acc-=STEP;b.hold=st.mode==='fly'&&held!==''&&!b.onRail;b.steer=lean;tick(b,STEP)
 if(!b.onRail&&!b.down)pickup(b)
 if(b.y>=60&&!b.saver&&!b.checked){b.checked=true;b.saver=b.fuel>=b.c.fuel*.5}
 while(b.events.length)events[b.events.shift()]?.(b)
 while(!b.down&&(b.mk??=p.mark)<marks.length&&b.y>=marks[b.mk][0]){const m=marks[b.mk++];message(m[1]+'  +'+cashy(m[2]),1.5,'prize');sfx.play('mark');b.lastMark=b.t}
 if(!b.down&&b.y>1500){const w=region(b.y);if(w>(b.world??region(p.high>1500&&!b.world?0:0))&&w>4){b.world=w;if(b.y<EDGE)$('place').textContent=worlds[w].name.toUpperCase(),$('place').className='',void $('place').offsetWidth,$('place').className='in'}}
 finds(b);if(st.last&&b.top){lastApex();return}
 if(!b.crossed&&p.high>5&&b.y>p.high){b.crossed=true;sfx.play('record');if(!(b.t-(b.lastMark??-9)<.5))message('NEW RECORD!',1.4,'prize');const r=rocketPx(b,p);for(let i=0;i<some(30);i++){const a=R(0,6.28);spawn({x:r.x,y:r.y,u:Math.cos(a)*R(60,240)+b.ux*12,v:Math.sin(a)*R(60,240)+b.uy*12,g:120,drag:1.4,life:R(.5,1.1),size:R(2,4),col:['#ffe15c','#ff6a55','#5fe0ff','#fff'][i%4],front:true})}}
 if(st.stop>0){acc=0;break}
 }
 if(!b.down&&(trail+=dt*st.speed)>.09){trail=0;const r=rocketPx(b,p);st.trace.push(r.x|0,r.y|0);if(st.trace.length>1600)st.trace.splice(0,2)}
 if(!b.down){for(const v of [100,200])if(!b.c.era&&b.speed>=v&&(b.puffs||0)<v){b.puffs=v;const r=rocketPx(b,p);sfx.play('whoosh',2);hit(.2);for(let i=0;i<2;i++)spawn({kind:'shock',x:r.x,y:r.y,a:b.a,follow:.98,size:12,grow:300-i*90,life:.4,th:4-i,fade:2,col:'#eafaff'})}}
 companions(b,b.t-t0);exhaust(b,dt)
 if(b.done){st.wait+=dt;if(st.wait>.3)endFlight()}
 }
}
// Things that were never meant to be found.
function finds(b){for(const [at,id,say] of [[3.4e11,'teapot','A TEAPOT.  NOBODY WILL BELIEVE YOU'],[1.6e14,'sock','SO THAT IS WHERE IT WENT']])if(!b.top&&b.y>at*.6&&b.y<at*2.2&&!b.found?.[id]){(b.found??={})[id]=1;message(say,1.8,'prize');sfx.play('mark')}}
function companions(b,h){
 for(const d of st.debris){if(!d.live){d.live=true;continue}d.t+=h;const v=Math.hypot(d.vx,d.vy)||1,k=d.k*(1+d.t*2+d.chute*3);d.vx-=d.vx/v*k*h*Math.min(1,v/20);d.vy-=(d.vy/v*k*Math.min(1,v/20)+4)*h;d.x+=d.vx*M*h;d.y+=d.vy*M*h;d.a+=d.w*h;if(d.t>1.1){d.chute=Math.min(1,d.chute+h*2.5);d.w*=.96}
 if(d.t<1.1&&Math.random()<h*50)spawn({kind:'puff',x:d.x,y:d.y,u:d.vx*M*.7,v:d.vy*M*.7,drag:1.5,grow:22,life:.7,size:6,col:'#aeb8c8',hi:'#e8eef6',alpha:.7,fade:1.5})}
 st.debris=st.debris.filter(d=>d.t<7)
 st.drones.forEach((d,i)=>{d.job=Math.max(0,d.job-h);const n=st.drones.length,s=i%2?1:-1,row=1+(i>>1),side=(52+row*20)*s,back=-18-row*26+Math.sin(st.vt*2.2+i*2)*7
 const calm=b.top||Math.abs(b.uy)<14,q=st.vt*1.1+i*Math.PI*2/n,x=d.job?d.tx:calm?Math.cos(q)*92:Math.cos(b.a)*back+Math.sin(b.a)*side,y=d.job?d.ty:calm?Math.sin(q)*54:Math.sin(b.a)*back-Math.cos(b.a)*side,w=d.job?26:7,m=Math.min(h,.04);d.u+=((x-d.x)*w*w-d.u*w*1.5)*m;d.v+=((y-d.y)*w*w-d.v*w*1.5)*m;d.x+=d.u*m;d.y+=d.v*m})
}
function exhaust(b,dt){
 if(b.down||st.stop>0)return
 const fw=Math.max(0,1-46/Math.max(1,Math.hypot(b.ux,b.uy))),vk=1-fw,q=tailBefore(b,48,fw),n=dt*(p.dim?40:130),bx=Math.cos(b.a+Math.PI),by=Math.sin(b.a+Math.PI)
 if(b.c.era&&b.water>0)for(let i=0;i<n*.8;i++){const s=R(80,320),d=i%2?1:-1,q0=tailBefore(b,34,fw);spawn({kind:i%3?'puff':'px',x:q0.x+Math.sin(b.a)*d*26,y:q0.y-Math.cos(b.a)*d*26,follow:fw,u:bx*s+b.ux*M*.35*vk+R(-30,30),v:by*s+b.uy*M*.35*vk+R(-20,20),drag:1.4,grow:i%3?34:-5,life:i%3?R(.7,1.5):R(.2,.4),size:R(6,13),ramp:['#fff','#ffe04a','#ff8a1c'],col:'#c2cad8',hi:'#f4f7fb',alpha:.75,fade:1.4})}
 else if(b.water>0&&!b.onRail)for(let i=0;i<n*1.5;i++){const s=R(90,260),w=R(-.24,.24);spawn({kind:'drop',x:q.x+R(-3,3),y:q.y,u:Math.cos(b.a+Math.PI+w)*s+b.ux*M*.5,v:Math.sin(b.a+Math.PI+w)*s+b.uy*M*.5,g:460,drag:.5,life:R(.35,.9),size:R(1,3.2),col:['#7fdcff','#38a8f0','#e6fbff'][i%3],floor:R(-20,0)})}
 if(b.spool>.1){const F=flameOf();for(let i=0;i<n*b.spool;i++){const w=R(-.2,.2),s=R(60,200);spawn({follow:fw,x:q.x+R(-4,4),y:q.y+R(-4,4),u:(bx+w)*s+b.ux*M*.55*vk,v:(by+w)*s+b.uy*M*.55*vk,drag:2.4,life:R(.14,.34),size:R(2,5),grow:-6,ramp:[F[3],F[2],F[1],F[0]]});if(i%3===0)spawn({kind:'puff',follow:fw,x:q.x+bx*22,y:q.y+by*22,u:bx*40+b.ux*M*.16*vk+R(-14,14),v:by*40+b.uy*M*.16*vk+R(-10,10),drag:1.6,grow:15,life:R(.6,1.3),size:R(4,8),col:'#c6cede',hi:'#f4f7fb',alpha:.55,fade:1.3,air:true})}}
 else if(!b.water&&b.uy>5&&Math.random()<dt*14)spawn({x:q.x,y:q.y,u:b.ux*8+R(-10,10),v:b.uy*8,g:260,life:.5,size:2,col:'#a8e6ff'})
}
function preview0(){ // the first second of flight from the real model, nitro off
 const charge=st.mode==='charge'?Math.max(.12,st.charge):1,key=[p.angle,p.fill,p.use.join(''),Math.round(charge*40),Math.round(T*6),st.wind].join()
 if(key===st.pathKey)return;st.pathKey=key
 const b=shoot(p,{charge,wind:st.wind,phase:T}),out=[],a=seat(b.a);let n=0
 while(b.t<1.5&&!b.down){tick(b,STEP);b.events.length=0;if(!b.onRail&&n++%7===0&&b.air>.08)out.push((a.x+b.x)*M,(a.y+b.py)*M)}
 st.path=out
}
function springTo(x,v,to,w,z,dt){const n=Math.max(1,Math.ceil(dt/.006));for(let i=0;i<n;i++){v+=((to-x)*w*w-2*z*w*v)*dt/n;x+=v*dt/n}return [x,v]}
function animate(dt,sim){
 const b=st.b,c=st.charge,B=build(p),chg=st.mode==='charge',g=gust(st.wind,T),dry=!b||b.water>0
 ;[vis.recoil,vis.rv]=springTo(vis.recoil,vis.rv,chg?-.012*c:0,26,.24,dt)
 ;[vis.tip,vis.tv]=springTo(vis.tip,vis.tv,chg?-(p.use[P.frame]?4:7)*c*c:0,46,.11,dt)
 ;[vis.squash,vis.qv]=springTo(vis.squash,vis.qv,chg?.07*c:0,24,.3,dt);vis.squash=clamp(vis.squash,-.28,.3)
 if(b?.onRail&&b.s<0){vis.sled=b.s*M;vis.sv=b.vs*M}else [vis.sled,vis.sv]=springTo(vis.sled,vis.sv,chg?-B.stroke*c*M:0,chg?60:34,chg?.8:.13,dt)
 vis.sled=clamp(vis.sled,-32,20)
 vis.crank+=(chg?(1-c*.5)*13*dt:0)-(b&&b.t<.5?34*dt*(1-b.t*2):0)
 vis.flash=Math.max(0,vis.flash-3.2*dt);vis.hopT=Math.max(0,vis.hopT-dt);vis.duck=Math.max(0,(vis.duck||0)-dt)
 // slosh: a damped spring chasing the direction the bottle is pushed
 const a=b?b.a:p.angle*rad+vis.recoil,gx=b?.gx??0,gy=b?(b.gy??9.81):9.81,axial=gx*Math.cos(a)+gy*Math.sin(a),lat=gx*Math.sin(a)-gy*Math.cos(a),mag=Math.hypot(axial,lat)
 const want=clamp(-lat/Math.max(1.5,Math.abs(axial)),-1.3,1.3)+(b?0:g*.02);[vis.slope,vis.sl]=springTo(vis.slope,vis.sl,want,15,.16,Math.min(dt,.03));vis.slope=clamp(vis.slope,-1.5,1.5)
 const buzz=chg?c*c:0,shud=buzz*Math.sin(T*88)
 const r=vis.rocket;r.t=st.vt;r.water=b?b.water/B.water:1;r.fuel=b?b.fuel/cap(b):1;vis.glow=b&&!b.down?Math.max(b.spool,(vis.glow||0)*Math.exp(-dt/.05)):0;r.spool=vis.glow<.03?0:vis.glow;r.sputter=b&&b.fuel<cap(b)*.12;r.boost=b&&b.c.pods&&b.water>0?.75+.25*b.charge:0;r.preburn=chg?c:0;{const L=b?Math.log10(Math.max(1,b.y)):0,w=b&&!b.top?(b.c.fold?b.q:b.strain):0;r.wind=chg?c:w||0;r.scale=b&&!b.down?1-.52*smooth((L-3)/6)*(b.edge&&!b.edge.over?.3:1):1;const tn=b&&!b.down?(b.foldT>0?Math.sin(Math.PI*clamp(1-b.foldT/b.foldD,0,1))*(b.lit?1:.6):b.c.surf&&b.deep?clamp((b.lam||0)/2.1,0,1)*.9:b.home?clamp(b.homeR/9,0,.6)*b.home:0):0;vis.tunnel=(vis.tunnel||0)+(tn-(vis.tunnel||0))*ease(dt,.12);r.tunnel=vis.tunnel}r.sep=!!b?.sep&&!!p.era;r.si=b?.si||0;r.half=!!b?.half;if(p.era&&p.era<3){const want=b?stageMid(paintShip(p),b.si):0;vis.off=(vis.off||0)+(want-(vis.off||0))*ease(dt,.5);r.off=vis.off}r.chute=b?.chute||0;r.heat=b?clamp((b.Mn-1.7)/1.6,0,1)*Math.exp(-b.y/16000):0;r.jet=b&&!b.c.era&&!b.onRail&&!b.down&&b.water>0?clamp(jet(b.c,b.water).bar/(B.bar*1.05),.15,1.1):0
 r.slope=vis.slope;r.low=!!b&&!b.onRail&&!b.down&&mag<2.4&&b.water<=0;r.wave=.35+Math.min(2.4,Math.abs(vis.sl)*.22)+buzz*1.4;r.fizz=chg?c:0;r.cork=dry&&(!b||b.onRail);r.shudder=shud*1.2;r.flash=vis.flash
 r.reach=b?Math.max(4,Math.round((rocketPx(b,p).y+5)/Math.max(.25,Math.sin(b.a))-36)):999 // the jet stops at the lawn
 const s=chg||st.mode==='ready'?vis.sled:0;r.dx=(b?0:Math.cos(a)*s)+shud*.9;r.dy=(b?0:Math.sin(a)*s)+(b?0:Math.sin(T*2.1)*.35);r.sx=1+vis.squash;r.sy=1-vis.squash;r.tilt=b?(b.style==='dart'&&b.down?Math.sin(b.rest*46)*.16*b.rest:0):shud*.006
 if(b?.onRail){r.sy+=.05;r.sx-=.05}
 Object.assign(vis.rig,{s:vis.sled,tip:vis.tip+(chg?shud*.8:0),buzz:buzz*1.1,crank:vis.crank,needle:chg?c:b?Math.max(0,1-b.t*5)*.9:.06,pump:chg?.5+.5*Math.sin(st.hold*17):0,load:chg?c:0,hose:!b,whip:b?Math.exp(-b.t*2.4)*1.6:0,hook:b?1:0,t:T,sink:b&&b.t<.25?2:0})
 const hop=vis.hopT>0?Math.abs(Math.sin(vis.hopT*8.5))*11*Math.min(1,vis.hopT*2):0
 Object.assign(vis.kid,{hop:vis.duck>0?0:hop,dip:chg?(.5+.5*Math.sin(st.hold*17))*5:vis.duck>0?6:Math.sin(T*2.4)>.2?1:0,lean:chg?1:vis.duck>0?-3:0,blink:T%3.7<.13||vis.duck>0,flip:false})
 // the yard
 life.blast*=Math.exp(-sim*2.4);if(life.scare>=0)life.scare+=sim
 if(life.motes.length<(p.dim?6:22))life.motes.push({x:cam.x+R(-1,1)*cam.VW/2,y:R(4,150),l:R(3,9),big:Math.random()<.3,o:R(0,6)})
 life.motes=life.motes.filter(m=>{m.x+=(g*9+Math.sin(T+m.o)*5+life.blast*40*Math.sign(m.x))*sim;m.y+=Math.sin(T*1.3+m.o)*7*sim;m.l-=sim;return m.l>0&&Math.abs(m.x-cam.x)<cam.VW*.7})
 if(st.mode==='ready'&&(life.chirp-=dt)<0){life.chirp=R(2.5,7);sfx.play('chirp')}
}
function step(dt){
 controller();runTweens(dt);st.shown=(st.shown||0)+dt
 const paused=screen==='settings'||screen==='map'||screen==='scores'||screen==='radio',b=st.b
 if(toast>0&&!paused&&(toast-=dt)<=0)$('notice').className='',$('notice').textContent=''
 // the wallet rolls toward its real value
 const goal=p.coins+(b&&st.mode!=='result'?b.coins:0);if(st.cash!==goal){st.cash+=(goal-st.cash)*ease(dt,.09);if(Math.abs(goal-st.cash)<.6)st.cash=goal;$('money').textContent=cashy(st.cash)}
 if(paused){sfx.follow({});haptics.rumble(0);return 0}
 if(st.stop>0){st.stop=Math.max(0,st.stop-dt);cameraStep(dt);return 0}
 if(st.mode==='charge'){
 const c=build(p),was=st.charge;st.hold+=dt;const x=Math.min(1,st.hold/c.time);st.charge=1-(1-x)**1.7
 if(x>=1){if(!st.over)sfx.play('ready');st.over+=dt;if(st.over>c.window)st.charge=Math.max(.84,1-(st.over-c.window)*.14)}
 if(x<1&&Math.floor(st.charge*15)>Math.floor(was*15)){if(p.era){if(Math.floor(st.charge*15)%2===0)sfx.play('lamp',st.charge)}else sfx.play('ratchet',st.charge);if(!p.era&&Math.floor(st.charge*15)%4===3)sfx.play('creak',st.charge)}
 if(p.era&&Math.random()<dt*(20+60*st.charge)){const d=Math.random()<.5?1:-1;spawn({kind:'puff',x:R(-16,16),y:R(-4,6),u:d*R(30,170)*st.charge,v:R(4,40),drag:2.2,grow:28,life:R(.6,1.2),size:R(5,11),col:'#d4dce6',hi:'#fff',alpha:.8,fade:1.5,front:Math.random()<.5})}
 if(st.charge>.7)cam.trauma=Math.max(cam.trauma,.24*st.charge)
 {const k=innerHeight/cam.VH,m=$('meter').style;m.left=(cam.VW/2-cam.x+(p.era?6:8))*k+'px';m.top=(cam.VH/2+cam.y+(p.era?13:11))*k+'px'}
 const green=st.charge>=.955&&st.over<=c.window;$('meter').children[1].style.transform='scaleX('+st.charge+')';$('meter').className=green?'green':st.over>c.window?'leak':''
 if(st.auto&&green){st.auto=false;release('enter')}
 }
 const sim=dt*(b&&st.mode!=='result'?st.speed:1),soft=Math.min(dt,sim);st.vt=(st.vt||0)+soft;life.wander=(life.wander||0)+gust(st.wind,T)*dt;T+=b?0:dt
 if(b){flight(dt);if(b.done)st.idle+=dt;T=b.phase+b.t+st.idle}else st.idle=0
 animate(dt,soft);const rp=rocketPx(b,p);stepBits(soft,gust(st.wind,T),b&&st.rp?rp.x-st.rp.x:0,b&&st.rp?rp.y-st.rp.y:0);st.rp=b?rp:null;st.white=Math.max(0,(st.white||0)-dt*3.6)
 if(!b)preview0()
 cameraStep(dt);hud(dt)
 const v=b?Math.min(400,b.v||0):0,air=b&&st.mode==='fly'
 st.hush=Math.max(0,(st.hush||0)-dt);haptics.rumble(air?Math.max(b.firing?.34+.1*Math.min(4,p.era):0,b.water>0&&!b.onRail?.4:0,b.deep||b.edge?Math.min(.8,(b.q||0)*.5+(b.strain||0)*.55):0,b.home?.3*b.home:0):st.mode==='charge'?.12+.45*st.charge**2:0);sfx.follow({speed:air?v:0,rho:b?Math.exp(-Math.max(0,b.y)/7000)*(st.hush>0?.12:b.Mn>1.05?.6:1):1,water:air&&!b.c.era&&b.water>0&&!b.onRail?.4+.6*b.water/b.c.water:0,nitro:air?Math.max(b.spool,b.c.era&&b.water>0?1:0):p.era&&st.mode==='charge'?st.charge*.35:0,power:powerOf(),fuel:b?b.fuel/cap(b):1,charge:st.mode==='charge'?st.charge:air&&(b.deep||b.edge)?(b.edge&&!b.edge.over?(b.edge.n===3?b.strain:b.edge.q||-1):b.c.fold?b.q||-1:b.strain>.05?b.strain:-1):-1,leak:$('meter').className==='leak',wind:gust(st.wind,T),ground:b?clamp(1-b.y/70,0,1):1,quiet:air&&(st.hush>0||b.top!==undefined&&Math.abs(b.uy)<3)?1:0})
 return sim
}
function cameraStep(dt){
 const b=st.b,r=rocketPx(b,p);if(b&&!b.down){r.vx=b.ux*M;r.vy=b.uy*M;r.ax=(b.gx||0)*M;r.ay=((b.gy??9.81)-9.81)*M}else r.vx=r.vy=r.ax=r.ay=0
 steerCamera(dt,{deep:b?.deep,edge:b?.edge,big:p.era,mode:st.mode,charge:st.charge,shop:screen==='shop',rocket:r,speed:b?Math.hypot(b.ux||0,b.uy||0):0,air:b?.air??0,calm:p.motion})
 if(life.wx==null)life.wx=cam.x;else life.wx+=(cam.x-life.cx)*warpRate(Math.max(0,cam.y/M));life.cx=cam.x
}
const text=(id,s)=>{const e=$(id);if(e.textContent!==s)e.textContent=s}
function hud(dt){
 const b=st.b
 if(!b){const w=gust(st.wind,T);text('windval',Math.abs(w).toFixed(1)+' m/s');text('windarrow',w>=0?'WIND ▸':'◂ WIND');return}
 if(st.mode==='result')return
 {const v=b.v||0,s=drawDial(v*3.6,b.Mn||0,b.firing||b.c.era&&b.water>0?1:0,dt);if(s>0)sfx.play('gear',dial.gear)}
 text('height',metres(Math.max(0,b.y)));text('dist',metres(Math.max(0,b.x))+' away')
 $('height').className=(b.y>p.high&&p.high>0?'rec':'')+($('height').textContent.length>8?' long':'')
 const f=b.c.fold&&b.deep?b.cells/b.c.fold.cells:b.c.surf&&(b.deep||b.edge)?b.en:b.fuel/cap(b),n=$('nitro'),bar=$('fuelbar');bar.children[0].style.transform='scaleX('+f+')';st.lagf=Math.max(f,(st.lagf??1)-dt*.8);if(st.lagf<f)st.lagf=f;bar.children[1].style.transform='scaleX('+st.lagf+')'
 n.classList.toggle('arm',b.air>.45||held!=='');n.classList.toggle('burn',!!b.firing);n.classList.toggle('low',f<.2&&f>0);n.classList.toggle('out',!f);{const t=$('thumb');t.classList.toggle('burn',!!b.firing||(p.era>2||b.home>0)&&!!held);t.classList.toggle('dry',!f);t.style.setProperty('--f',f)}
 const tk=b.c.stg&&b.c.stg.length>1?b.si+'/'+b.half+b.sep:'';if(tk!==st.trainKey){st.trainKey=tk;const pods=b.c.stg?b.c.pods/2:0,gone=(b.half?1:0)+(b.sep?1:0)-(b.c.pods===2?0:0);$('train').innerHTML=!b.c.stg||b.c.stg.length<2?'':Array.from({length:pods},(_,i)=>'<i class="pod'+(i<(pods===1?(b.sep?1:0):gone)?' gone':'')+'"></i>').join('')+b.c.stg.map((_,i)=>'<i class="'+(i<b.si?'gone':i===b.si?'now':'')+'"></i>').join('')}
 {const k=b.v||0;if(!b.top&&k>=3e8&&!b.light){b.light=true;message('FASTER THAN LIGHT',2,'boom');sfx.play('boom',2);wave(b,1)}
 const hint=b.top?'':b.edge&&!b.edge.over?['HOLD, LET GO IN THE LIGHT','PRESS AS THE RINGS MEET','HOLD, LET GO IN THE LIGHT','HOLD THE STRAIN IN THE LIGHT'][b.edge.n]:b.deep?(p.high<1e14||b.folds<2&&b.c.fold?(b.c.fold?(b.cells?'HOLD TO WIND, LET GO IN THE LIGHT':'OUT OF ANTIMATTER'):'HOLD FOR SPEED, STAY IN THE LIGHT'):b.c.surf&&p.high<1e23?'HOLD FOR SPEED, STAY IN THE LIGHT':''):null;if(hint!==null)text('nhint',hint)}
 $('skip').hidden=!(b.top&&!b.done&&(b.uy<-2||b.home||b.down))
}
// ---- Phaser ---------------------------------------------------------------------------------------------
class Yard extends Phaser.Scene{
 constructor(){super('yard')}
 preload(){for(const [id,data] of Object.entries(art))this.load.image(id,data)}
 create(){
 for(const k in art)imgs[k]=this.textures.get(k).getSourceImage()
 setupArt();this.sheet=this.textures.createCanvas('world',640,400);this.fit();this.add.image(0,0,'world').setOrigin(0)
 bind();st.cash=p.coins;$('money').textContent=cashy(p.coins);reset();showMenu()
 }
 fit(){
 // paint at screen resolution (capped) so the low-res world scales evenly
 const k=Math.min(devicePixelRatio||1,1920/Math.max(innerWidth,innerHeight),2),W=Math.max(2,Math.round(innerWidth*k)),H=Math.max(2,Math.round(innerHeight*k))
 if(cam.W!==W||cam.H!==H||this.sheet.width!==W){cam.W=W;cam.H=H;this.sheet.setSize(W,H);this.scale.resize(W,H);this.children?.list[0]?.setSizeToFrame();cam.free=true}
 }
 update(time,ms){
 this.fit();const dt=Math.min(ms/1000,.05),dt0=dt;if(story.on){runTweens(dt);radioStep(dt);sfx.follow({});if(!(screen==='settings'||screen==='scores')||story.on==='menu')storyStep(this.sheet.context,dt);this.sheet.refresh();return}
 radioStep(dt);const sim=step(dt),b=st.b,c=this.sheet.context
 const top=b?Math.max(p.high,0):p.high,lines=st.last?[]:marks.filter((m,i)=>i>=p.mark&&i<p.mark+(b?3:1)).map(m=>[m[0],m[1],0]);if(p.high>5&&!st.last)lines.push([p.high,'YOUR BEST',1])
 render(c,cam.W,cam.H,{p,b,mode:st.mode==='result'?'land':st.mode,t:st.vt,rate:st.speed,dt:Math.min(sim,dt0),wind:gust(st.wind,T),vis,life,lines,ghost:st.ghost,coins:st.coins,path:st.path,charge:st.charge,shop:screen==='shop',debris:st.debris,drones:b?.down?[]:st.drones})
 if(st.white>0&&!p.dim){c.fillStyle='rgba(255,255,255,'+(st.white*.8)+')';c.fillRect(0,0,cam.W,cam.H)}
 if(st.last)goldHour(c,1)
 if(b&&st.mode==='fly'&&!st.last)altimeter(c,cam.W,cam.H,b,p,dt,cam.H/baseH()*(cam.W<cam.H?1:.92))
 this.sheet.refresh()
 }
}
const game=new Phaser.Game({type:Phaser.CANVAS,parent:'game',width:640,height:400,pixelArt:true,banner:false,audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false},scene:[Yard]})
/*TEST*/
