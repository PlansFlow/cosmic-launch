// The frame around the game: title, save slots, opening, radio, and what is past the edge.
const story={on:'',t:0,cap:[],i:0,dir:0,done:null}
const SLOTS=['cosmic-yard-v2','cosmic-yard-s2','cosmic-yard-s3']
const peek=k=>{try{const s=JSON.parse(localStorage.getItem(k)||'null');return s?migrate(s):null}catch{return null}}
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
// ---- title menu ------------------------------------------------------------------------
function slotLine(q,i){return q?'<b>SLOT '+(i+1)+'</b><span>'+ERAS[q.era][0]+' &nbsp; '+metres(q.high)+' &nbsp; '+q.flights+' flights'+(q.ended?' &nbsp; ★':'')+'</span>':'<b>SLOT '+(i+1)+'</b><span>empty</span>'}
function menuHTML(view,arg){
 const saves=SLOTS.map(peek),any=saves.some(q=>q&&q.flights),cur=saves[slotNow]
 if(view==='slots')return '<h1>'+(arg==='new'?'WHERE DO WE BEGIN?':'CHOOSE A SAVE')+'</h1>'+saves.map((q,i)=>btn(slotLine(q,i),(arg==='new'?'mnew':'mload')+i,q?'plain slot':'blue slot',arg!=='new'&&!q?'disabled':'')).join('')+btn('BACK','mhome','plain')
 if(view==='sure')return '<h1>START OVER IN SLOT '+(arg+1)+'?</h1><p>'+slotLine(saves[arg],arg)+'</p><p>This save will be gone for good.</p>'+btn('KEEP IT','mhome','gold')+btn('ERASE AND BEGIN','merase'+arg,'plain')
 return '<div class="mlist">'+(any?btn('CONTINUE'+(cur?'<small>'+ERAS[cur.era][0]+' &nbsp; best '+metres(cur.high)+'</small>':''),'mcont','gold'):btn('NEW GAME','mfresh','gold'))+(any?btn('NEW GAME','mslots_new','blue')+btn('LOAD','mslots_load','plain'):'')+btn('ACHIEVEMENTS','mfeats','plain')+btn('SETTINGS','mset','plain')+(any?btn('WATCH THE OPENING','mintro','plain'):'')+'</div>'
}
function showMenu(view='home',arg){story.on='menu';if(view==='home'&&!story.menuY){story.t=0;story.menuY=warp(2.2e19)*M}$('hud').hidden=true;$('menu').hidden=false;$('menu').firstElementChild.nextElementSibling.innerHTML=menuHTML(view,arg);$('menu').querySelector('.gold,button:enabled')?.focus({preventScroll:true})}
function menuAct(a){
 sfx.wake(p);sfx.play('ui');const n=+a.slice(-1)
 if(a==='mhome')showMenu();else if(a==='mfresh'){useSlot(0);wipe();opening()}else if(a==='mslots_new'){const e=SLOTS.findIndex(k=>!peek(k)?.flights);if(e>=0){useSlot(e);wipe();opening()}else showMenu('slots','new')}
 else if(a==='mslots_load')showMenu('slots','load');else if(a.startsWith('mnew'))showMenu('sure',n);else if(a.startsWith('merase')){useSlot(n);wipe();opening()}
 else if(a.startsWith('mload')){useSlot(n);dive()}else if(a==='mcont')dive();else if(a==='mfeats')show('scores');else if(a==='mset')show('settings');else if(a==='mintro')opening()
}
function useSlot(i){slotNow=i;try{localStorage.setItem('cosmic-yard-slot',i)}catch{}p=peek(SLOTS[i])||newSave();st.cash=p.coins;$('money').textContent=cashy(p.coins);st.ghost=[];st.trace=[];build(p)}
function wipe(){const keep={motion:p.motion,quiet:p.quiet,volume:p.volume,shake:p.shake,dim:p.dim};p=Object.assign(newSave(),keep);st.cash=0;$('money').textContent='0';save()}
function leaveMenu(){$('menu').hidden=true;$('hud').hidden=false}
function dive(){$('menu').hidden=true;build(p);reset();story.on='dive';story.t=0;story.from=story.menuY;sfx.play('fold',.6)}
// ---- the opening: one unbroken fall from the largest thing there is to the smallest rocket ---
const OPEN=[[.4,3.2,'The universe is ninety three billion light years across.'],[3.7,6.3,'Nobody has ever seen the edge.'],[6.9,8.7,'This is home.'],[9.0,10.6,'This is a small part of it.'],[11.0,12.7,'This is a backyard.'],[13.0,15.2,'And this is a rocket.'],[15.6,17.6,'Well. It is a bottle.']]
function opening(){$('menu').hidden=true;$('hud').hidden=true;reset();story.on='open';story.t=0;story.cap=OPEN;story.seen={};sfx.play('hum')}
function openingY(t){const k=smooth(t/11.6);return warp(EDGE*.93)*M*Math.pow(1-k,1.15)}
function endOpening(){story.on='';leaveMenu();cam.free=true;reset();sfx.play('mark')}
// ---- scenes share the game's own renderer; only the camera is moved ------------------------
function scene(c,o){ // o: y in ruler px, z zoom, x
 cam.z=o.z;setView(baseH());cam.x=o.x??cam.VW*.107;cam.y=Math.max(o.y,cam.VH*(o.low??.215));life.climb=o.climb||0;const keep=life.climb
 render(c,cam.W,cam.H,{p:o.p||p,b:o.b||null,mode:o.b?'land':'story',t:st.vt,dt:0,rate:1,wind:1.6,vis,life,lines:[],ghost:[],coins:[],path:null,charge:0,shop:true,debris:[],drones:[],climb:keep})
}
function caption(c,s,a,y=.8,size=20,col='#fff'){if(a<=0)return;const k=cam.H/baseH(),lines=s.split('\n');c.save();c.globalAlpha=Math.min(1,a);c.textAlign='center';c.lineJoin='round';let f=size*k;c.font=Math.round(f)+'px Jersey';const w=Math.max(...lines.map(l=>c.measureText(l).width));if(w>cam.W*.9){f*=cam.W*.9/w;c.font=Math.round(f)+'px Jersey'}lines.forEach((l,i)=>{const Y=cam.H*y+i*f*1.12;c.lineWidth=f*.26;c.strokeStyle='#0a1228';c.strokeText(l,cam.W/2,Y);c.fillStyle=col;c.fillText(l,cam.W/2,Y)});c.restore()}
const fadeOf=(t,a,b,f=.45)=>clamp(Math.min((t-a)/f,(b-t)/f),0,1)
function captions(c,list,t,y){for(const [a,b,s] of list)if(t>a&&t<b)caption(c,s,fadeOf(t,a,b),y)}
function bars(c,k){const h=Math.round(cam.H*.09*k);c.fillStyle='#050912';c.fillRect(0,0,cam.W,h);c.fillRect(0,cam.H-h,cam.W,h)}
function wash(c,col,a){if(a>0){c.globalAlpha=Math.min(1,a);c.fillStyle=col;c.fillRect(0,0,cam.W,cam.H);c.globalAlpha=1}}
function logoArt(c,k,y=.22){k=clamp(k,0,1);const im=$('logo'),w=cam.W*Math.min(.5,.38*cam.H/cam.W*1.9),h=w*im.height/im.width,b=1+.35*(1-k)**3;c.save();c.imageSmoothingEnabled=false;c.globalAlpha=clamp(k*2,0,1);c.drawImage(im,Math.round(cam.W/2-w*b/2),Math.round(cam.H*y-h*b/2),Math.round(w*b),Math.round(h*b));c.restore()}
function storyKey(down,space){ // returns true when the story used the key
 if(!story.on||story.on==='menu')return false
 if(story.on==='open'){if(down&&story.t>.5)story.t>15.4?endOpening():(story.t=Math.max(story.t,15.6));return true}
 if(story.on==='dive')return true
 if(story.on==='end')return endKey(down,space)
 return false
}
function storyStep(c,dt){
 story.t+=dt;const t=story.t;st.vt=(st.vt||0)+dt;life.wander=(life.wander||0)+dt*1.6;const b0=st.b
 if(story.on==='menu'){story.menuY+=dt*M*9;animate(dt,dt);vis.kid.hop=0;scene(c,{y:story.menuY,z:1.25,climb:9});wash(c,'#050912',.8-t*1.1)}
 else if(story.on==='dive'){const k=smooth(t/1.7);animate(dt,dt);scene(c,{y:story.from*Math.pow(1-k,1.3),z:mix(1.25,.88,k),climb:-260*Math.sin(Math.PI*Math.min(1,t/1.7))});if(t>=1.7){story.on='';story.menuY=0;leaveMenu();cam.free=true}}
 else if(story.on==='open'){
 animate(dt,dt);const y=openingY(t),v=(openingY(t+.02)-y)/.02/M,z=t<11?1.5:mix(1.5,.5,smooth((t-11)/3)),zz=t>15.6?mix(.5,.88,smooth((t-15.8)/2.2)):z
 const shopK=smooth((t-11.4)/2.4)*(1-smooth((t-15.8)/2.2));scene(c,{y:t>11?mix(cam.VH*.215,cam.VH*.30,shopK):y,z:zz,x:cam.VW*mix(.107,-.02,shopK),climb:clamp(v,-300,0),low:.18})
 bars(c,1-smooth((t-16.6)/1));captions(c,OPEN,t,.86);wash(c,'#02040a',1-t*.9)
 for(const [at,n,a] of [[6.8,'mark'],[11.6,'land',12],[13,'swap'],[15.6,'creak',.3],[17.8,'record']])if(t>at&&!story.seen[at]){story.seen[at]=1;sfx.play(n,a)}
 if(t>17.6)logoArt(c,(t-17.6)/.5,.24);if(t>20.4)endOpening()
 else if(t<4&&t>1)caption(c,coarse?'tap to skip':'any key to skip',.45,.955,phone?13:9)
 }
 else if(story.on==='end')endStep(c,dt)
}
// ---- radio --------------------------------------------------------------------------------------
const SIGNALS=[[1e5,'Thump. Hiss. Thump. Hiss.\\nSlow and even, like somebody pumping a tyre a very long way off.'],[3.84e8,'The same sound. It rests for one breath, then starts again.\\nWhoever it is, they are patient.'],[9.46e15,'One long creak, like wood taking weight.\\nIt began eleven billion years ago and has not finished.'],[1e20,'Old news in every observatory: the universe is speeding up.\\nNobody can find what is pushing.'],[1e24,'The dark between galaxies is not quite empty.\\nTraces of water. Sugar. Carbon dioxide.'],[4.4e26,'Two voices. One of them says: ready?\\nThe other does not know it is being asked.']].map(([a,s])=>[a,s.replace(/\\n/g,'<br>')])
const radio={i:0,f:50,lock:0,goal:50}
const heard=q=>SIGNALS.filter(s=>q.high>=s[0]).length,newSignals=q=>heard(q)-Object.keys(q.signals).length
function radioHTML(){
 const n=heard(p),i=radio.i,got=p.signals[i];radio.goal=18+hash(i,3,p.flights?7:7)*64;radio.lock=0
 return '<header><strong>RADIO</strong><span class="dim">'+Object.keys(p.signals).length+' of '+SIGNALS.length+' understood</span>'+btn('X','back','x','aria-label="Close"')+'</header><div class="chan">'+SIGNALS.map((s,k)=>btn(k<n?(p.signals[k]?'●':'?'):'·','sig'+k,k===i?'on':'plain',k<n?'':'disabled')).join('')+'</div><canvas id="scope" width="260" height="84"></canvas>'+(n?(got?'<p class="heard">'+SIGNALS[i][1]+'</p>':'<label class="row"><span>Tune</span><input type="range" id="tune" min="0" max="100" step=".5" value="'+radio.f+'"></label><p class="tip">Turn the dial until both lines lie on each other.</p>'):'<p class="tip">Only static. Perhaps from higher up.</p>')+'<div class="pair">'+btn('MAP','map','plain')+btn('CLOSE','back','gold')+'</div>'
}
function radioStep(dt){const c=$('scope')?.getContext('2d');if(!c||screen!=='radio')return;const got=p.signals[radio.i],ok=heard(p)>radio.i,t=performance.now()/1000;c.fillStyle='#061420';c.fillRect(0,0,260,84);for(let i=0;i<260;i+=20)out(c,i,0,1,84,'#0e2c3c');for(let i=2;i<84;i+=20)out(c,0,i,260,1,'#0e2c3c')
 const line=(f,col,am,noise)=>{for(let x=0;x<260;x++){const env=.35+.65*Math.max(0,Math.sin(x*.024-t*2.2)),y=42+Math.sin(x*(.05+f*.0034)+t*5)*am*env+(Math.random()-.5)*noise;out(c,x,y,1,2,col)}};if(!ok){line(50,'#2a5a6a',4,40);return}const d=Math.abs(radio.f-radio.goal);line(radio.goal,'#ffd23c',22,got?0:Math.min(14,d*.6));if(!got){line(radio.f,'#58ffd0',22,0);if(d<1.6){radio.lock+=dt;if(radio.lock>.7){p.signals[radio.i]=1;const g=Math.round(pay(SIGNALS[radio.i][0])*1.5);p.coins+=g;if(Object.keys(p.signals).length===SIGNALS.length&&!p.feats.radio){p.feats.radio=1;p.coins+=50000000}save();sfx.play('record');wallet();box.innerHTML=radioHTML()}}else radio.lock=0}}
// ---- past the edge --------------------------------------------------------------------------------
// Uses only things the player already knows: the same yard, the same key, the same first bottle.
const fin={phase:'',t:0,x:0,v:0,bub:[],real:null,read:0,hold:0}
function startEnding(b){
 fin.real=p;fin.bot=Object.assign(newSave(),{motion:p.motion,quiet:p.quiet,volume:p.volume,shake:p.shake,dim:p.dim,flights:0,angle:72});fin.phase='white';fin.t=0;fin.x=fin.v=0;fin.read=0;fin.bub=[];fin.notes=memories(p);fin.seen={}
 story.on='end';story.t=0;leans={};lean=0;held='';if(box.open)box.close();screen='';$('hud').hidden=true;sfx.silence();sfx.play('boom',3)
 for(let i=0;i<54;i++)fin.bub.push({x:hash(i,1,7)*1.5-.25,y:hash(i,2,7)*1.9-.75,r:.022+hash(i,3,7)**2.4*.19,k:i%6,s:i})
}
function memories(q){const l=[...q.logs].reverse(),a=['Flight 1.\nIt went over the roof, and you thought that was high.'];for(const f of l.slice(0,3))a.push('Flight '+f.n+'.  '+metres(f.y)+'.');a.push(q.hard+' hard landings.');a.push(q.soft+' soft ones.');return a}
const once=(k,f)=>{if(!fin.seen[k]){fin.seen[k]=1;f()}}
function go(ph){fin.phase=ph;fin.t=0;fin.seen={}}
function water(c,t,light){const W=cam.W,H=cam.H,n=28;for(let i=0;i<n;i++){const k=i/n,q=lerp3([18+light*90,96+light*110,150+light*90],[2+light*20,14+light*50,44+light*70],k);c.fillStyle='rgb('+q.map(v=>Math.round(v)).join()+')';c.fillRect(0,Math.floor(H*k),W,Math.ceil(H/n)+1)}
 const u=cam.H/baseH();for(let i=0;i<9;i++){const x=(hash(i,1,41)*1.3-.15)*W+Math.sin(t*.3+i)*30*u;c.globalAlpha=.05+.10*light;c.fillStyle='#c8f4ff';c.beginPath();c.moveTo(x,-10);c.lineTo(x+60*u,-10);c.lineTo(x-90*u+Math.sin(t*.2+i)*20*u,H);c.lineTo(x-190*u,H);c.fill()}c.globalAlpha=1}
function bubble(c,x,y,r,k,t,near){ // a sky, from outside
 const im=space.spirals[k%6];c.save();c.imageSmoothingEnabled=false;const g=c.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'rgba(20,24,70,.92)');g.addColorStop(.75,'rgba(10,12,44,.9)');g.addColorStop(.93,'rgba(120,210,255,.75)');g.addColorStop(1,'rgba(230,252,255,.95)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.clip()
 c.globalAlpha=.95;c.translate(x,y);c.rotate(t*.05+k);c.drawImage(im,-r*.62,-r*.62,r*1.24,r*1.24);c.rotate(-t*.05-k);const u=cam.H/baseH();for(let i=0;i<14;i++){const a=hash(i,k,3)*6.28,q=hash(i,k,4)*r*.86;c.globalAlpha=.4+.6*hash(i,k,5);c.fillStyle='#fff';c.fillRect(Math.round(Math.cos(a)*q),Math.round(Math.sin(a)*q),Math.max(1,u),Math.max(1,u))}c.restore()
 c.globalAlpha=.9;c.fillStyle='#fff';c.fillRect(Math.round(x-r*.55),Math.round(y-r*.62),Math.max(2,r*.16),Math.max(2,r*.08));c.fillRect(Math.round(x-r*.68),Math.round(y-r*.42),Math.max(2,r*.07),Math.max(2,r*.12));c.globalAlpha=1
}
function tinyShip(c,x,y,s,tilt){const im=imgs.ship_z2;c.save();c.imageSmoothingEnabled=false;c.translate(x,y);c.rotate(tilt);c.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);c.restore()}
function goldHour(c,k){if(k<=0)return;c.save();c.globalCompositeOperation='multiply';c.globalAlpha=k*.55;c.fillStyle='#ffc890';c.fillRect(0,0,cam.W,cam.H);c.restore()}
function endStep(c,dt){
 fin.t+=dt;const t=fin.t,W=cam.W,H=cam.H,u=H/baseH(),ph=fin.phase
 if(ph==='white'){wash(c,'#ffffff',1);if(t>1.1)caption(c,'...',fadeOf(t,1.2,3.4),.52,30,'#7a8aa8');if(t>3.6)go('drift')}
 else if(ph==='drift'){
 const D=30,light=smooth((t-20)/9);water(c,t,light);fin.v+=(lean*.42-fin.v)*Math.min(1,dt*2);fin.x=clamp(fin.x+fin.v*dt,-.42,.42)
 if(t>17){const k=smooth((t-17)/5)*(1-smooth((t-28)/2));c.save();c.globalAlpha=.32*k;c.translate(W/2,H*(.2+.03*Math.sin(t*.5))+(t-17)*H*.035);c.scale(-1,1);c.font=Math.round(H*.62)+'px Jersey';c.textAlign='center';c.fillStyle='#ff5a48';c.fillRect(-W*.8,-H*.42,W*1.6,H*.62);c.fillStyle='#fff4e0';c.fillText('FIZZ',0,H*.12);c.restore()}
 const sx=W*(.5+fin.x),sy=H*(.62+.012*Math.sin(t*1.4))-smooth((t-27)/3)*H*.4
 let close=null;for(const q of fin.bub){q.y+=dt*(.050+.03*(q.s%3))*(1+light);if(q.y>1.3&&t<22){q.y-=1.9;q.x=hash(q.s,Math.floor(t),9)*1.3-.15}const x=(q.x+Math.sin(t*.5+q.s)*.012-fin.x*.25)*W,y=q.y*H,r=q.r*H;if(y<-r*2||y>H+r*2)continue;const d=Math.hypot(x-sx,y-sy);if(d<r+36*u){q.x+=(x>=sx?1:-1)*dt*.16;close=q}bubble(c,x,y,r,q.k,t,d<r*2)}
 for(let i=0;i<30;i++){const y=((hash(i,2,19)-t*(.10+.12*hash(i,3,19)))%1+1)%1;ringDot(c,hash(i,1,19)*W,y*H,(1+hash(i,4,19)*3)*u,'rgba(210,246,255,.7)')}
 tinyShip(c,sx,sy,.42*u,fin.v*.5)
 if(close&&t>8&&fin.read<fin.notes.length&&!(fin.noteT>0)){fin.note=fin.notes[fin.read++];fin.noteT=3;sfx.play('mark')}
 if(!fin.noteT&&t>9+fin.read*3.3&&fin.read<fin.notes.length&&t<25){fin.note=fin.notes[fin.read++];fin.noteT=3}
 if(fin.noteT>0){fin.noteT=Math.max(0,fin.noteT-dt);caption(c,fin.note,fadeOf(3-fin.noteT,0,3),.2,15,'#d8f4ff')}
 captions(c,[[.8,3.4,'It is not dark out here.'],[3.8,6.4,'It is full of them.'],[6.8,9.4,'Every one has stars in it.'],[22,24.6,'There is something written on the sky.'],[25,27.8,'Backwards. You are on the inside.']],t,.88);if(t<6&&t>1.6)caption(c,coarse?'hold a side to lean':'◀  lean  ▶',.5,.95,phone?13:10)
 for(const at of [2,5.2,8.4,11.6,14.8,18,20,22,24,26,28])if(t>at)once('p'+at,()=>sfx.play('pump',.3+light*.7))
 wash(c,'#ffffff',1-t*.8);wash(c,'#f4fdff',smooth((t-28.4)/1.6));if(t>D)go('out')}
 else if(ph==='out'){ // back out through the plastic
 const k=smooth(t/6.4),q=fin.bot;const keep=p;p=q;build(p);st.b=null;st.mode='ready';st.charge=0;animate(dt,dt);vis.kid.dip=(.5+.5*Math.sin(t*5.2))*5;vis.rig.pump=.5+.5*Math.sin(t*5.2);const r=rocketPx(null,p);const z=mix(.09,.86,k);cam.z=z;setView(baseH());scene(c,{p:q,z,x:mix(r.x,cam.VW*.107,k),y:mix(r.y-14,cam.VH*.215,k),low:-9});p=keep;goldHour(c,1)
 wash(c,'#f4fdff',1-t*.7);bars(c,1);captions(c,[[2.2,4.2,'Oh.'],[6.6,9.6,'The kid at the pump has no idea.'],[9.9,12.6,'Neither did you.'],[13.0,16.4,fin.real.flights+' launches.  '+fin.real.flights+' skies.'],[16.9,20.6,'Everyone in there will notice it one day:\nthe universe is speeding up.'],[21,24.2,'Now you know who is pushing.']],t,.86)
 for(let i=0;i<20;i++)if(t>.4+i*1.21)once('p'+i,()=>sfx.play('pump',.6));if(t>24.6)handBack()}
 else if(ph==='zoom'){ // the way down, again
 const k=smooth(t/3.2);scene(c,{p,b:fin.keepB,z:mix(.86,.07,k),x:mix(fin.cx,fin.rx,Math.min(1,k*1.6)),y:mix(fin.cy,fin.ry,Math.min(1,k*1.6)),low:-9});goldHour(c,1);wash(c,'#0a2a58',smooth((t-2.2)/1.1));captions(c,[[.5,3.2,'And somewhere in there,']],t,.86);if(t>3.5){bits.length=0;p=fin.real;build(p);go('fall')}}
 else if(ph==='fall'){const keep=p;const T=9.5,k=smooth(t/T),y=warp(EDGE*.95)*M*Math.pow(1-k,1.12),v=(warp(EDGE*.95)*Math.pow(1-smooth((t+.02)/T),1.12)-y/M)/.02;p=fin.bot;build(p);st.b=null;st.mode='ready';animate(dt,dt);vis.kid.lean=t>T?-2:0;scene(c,{p:fin.bot,z:mix(1.4,.86,smooth((t-T+1.5)/2)),y:Math.max(y,0),climb:clamp(v,-320,0),low:.215});p=keep;bars(c,1);wash(c,'#0a2a58',1-t*1.4)
 captions(c,[[1.0,3.6,'under a sky that is speeding up,'],[4.2,6.6,'on a small blue world,'],[7.2,9.6,'in an ordinary backyard,'],[10.6,14.2,'somebody is about to find out\nhow high it goes.']],t,.86);if(t>11.6)once('b',()=>{sfx.play('boom',1);cam.trauma=.25});if(t>14.8)go('logo')}
 else if(ph==='logo'){const keep=p;p=fin.bot;build(p);animate(dt,dt);vis.kid.hop=0;scene(c,{p:fin.bot,z:.86,y:0});p=keep;goldHour(c,1-smooth(t/6)*.6);bars(c,1);once('l',()=>sfx.play('reveal'));logoArt(c,t/.7,.27);const q=fin.real,n=q.flights;caption(c,n+' launches.  '+metres(EDGE)+'.  One backyard.',smooth((t-1.4)/.8),.50,16,'#ffe9a8');caption(c,q.soft+' landed softly.  '+q.hard+' did not.  Everyone inside was fine.  Probably.',smooth((t-3.2)/.8),.57,11,'#d8ecff');caption(c,'Thank you for playing.',smooth((t-5)/.8),.66,15);if(t>6.4){caption(c,coarse?'tap':'press any key',.5+.3*Math.sin(t*4),.86,12)}}
}
// The player gets the key back. It is flight number one, and nothing is explained.
function handBack(){fin.phase='yours';fin.t=0;p=fin.bot;build(p);story.on='';st.last=true;$('hud').hidden=false;$('hud').classList.add('bare');reset();cam.z=.86;$('hint').textContent=coarse?'HOLD':'HOLD SPACE'}
function lastApex(){const b=st.b,r=rocketPx(b,p);st.last=false;story.on='end';$('hud').hidden=true;$('hud').classList.remove('bare');held='';fin.cx=cam.x;fin.cy=cam.y;fin.rx=r.x;fin.ry=r.y;fin.keepB=b;st.b=null;sfx.silence();st.stop=0;go('zoom')}
function endKey(down,space){if(!down)return true;if(fin.phase==='logo'&&fin.t>6.4)finishEnding();else if(fin.real?.ended&&fin.phase!=='logo')go('logo');return true}
function finishEnding(){const first=!fin.real.ended;p=fin.real;p.ended++;build(p);story.on='';save();$('hud').hidden=false;st.last=false;cam.free=true;reset();$('hud').classList.remove('bare');if(first)message('OPEN SKY UNLOCKED IN SETTINGS',3,'prize')}
