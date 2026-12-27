// The second machine. Everything here is drawn pixel by pixel, no source sheets.
// Local frame: nose up, y down, 0,0 is the middle of the ship.
const SW_=240,SH_=640,SX=120,SY=200
const HULL=[['#5b3a34','#a9684e','#d99a6c','#f3c79a'],['#3d4a5e','#8295ab','#b9c8d6','#eef5f9'],['#4a586e','#a3b4c6','#d6e2ec','#ffffff'],['#5c1f2a','#c8303a','#f4604e','#ffc0a0'],['#1c2a4c','#3a5ca0','#6f9be0','#d0e6ff'],['#0d1220','#232d44','#3f4e70','#6cf0f4']]
const PLUME=[['#d8380f','#ff8a1c','#ffe04a','#fffbe0'],['#d0480f','#ffa52a','#fff07a','#ffffff'],['#1f5ed8','#48b4ff','#b8f2ff','#ffffff'],['#1746d8','#29a8ff','#9cf0ff','#ffffff'],['#5a2ad0','#9a6cff','#dcc8ff','#ffffff'],['#0a8a9a','#30e8e0','#c4fff4','#ffffff']]
const PLUME3=[['#0a7a4a','#2ee88a','#c0ffb0','#ffffff'],['#0a8a3a','#5cf060','#e4ffa0','#ffffff'],['#0a8a8a','#2ef0d0','#c8fff0','#ffffff'],['#1746d8','#3ab4ff','#b8f4ff','#ffffff'],['#6a1fd0','#c46cff','#ffd0ff','#ffffff'],['#c03a8a','#ffa0d8','#fff0c8','#ffffff']]
const plumeOf=p=>(p.era===2?PLUME3:PLUME)[shipU(p,'prop')]
// Both ships share part names. The reactor ship has no tower, its rail does that job.
const shipU=(p,k)=>p.use[P[(p.era===2?'n_':'k_')+k]??P.n_cat]
let ship={key:''}
const hullW=y=>y<-46?Math.max(2,Math.round(16*Math.sqrt(clamp((y+74)/28,0,1))*1)):y<-10?16:y<46?18:Math.round(18-(y-46)*.35)
function paintShip(p){
 const key=p.era+p.use.join();if(ship.key===key)return ship
 if(p.era===2)return ship=paintReactor(p,key)
 const mk=()=>{const s=surface(SW_,SH_),c=s.getContext('2d');c.translate(SX,SY);return [s,c]}
 const [lower,a]=mk(),[upper,b]=mk(),[motor,mo]=mk(),u=k=>shipU(p,k),H=HULL[u('skin')],row=(c,y,x0,x1,col)=>{if(x1>x0)px(c,x0,y,x1-x0,1,col)}
 const shade=(c,y,w,A=H)=>{row(c,y,-w-1,w+1,ink);row(c,y,-w,w,A[1]);row(c,y,-w+1,-w+Math.round(w*.62),A[2]);row(c,y,-w+2,-w+4,A[3]);row(c,y,Math.round(w*.55),w,A[0])}
 // fins
 const wl=u('wing'),ext=[13,17,19,22,24][wl],f0=[30,24,22,18,14][wl],f1=[62,66,68,72,74][wl]
 for(const d of [-1,1])for(let y=f0;y<=f1;y++){
 const k=(y-f0)/(f1-f0),r=hullW(Math.min(y,60))-2,cut=y>62?Math.round((y-62)*1.5):0,w=Math.max(1,Math.round(ext*(wl?k**1.3:Math.min(1,k*1.8))))-cut
 if(w<1)continue;const put=(q,l,col)=>px(a,d>0?r+cut+q:-r-cut-q-l,y,l,1,col)
 put(-1,w+3,ink);if(y>f0&&y<f1){put(0,w+1,wl>2?'#e23a30':'#94a4b6');put(w-1,2,d<0?'#ffd0b0':'#5a2030');if(y%6===0)put(1,Math.max(1,w-3),wl>2?'#a81c28':'#6a7a90');if(wl>1&&y>f1-12)put(Math.max(0,w-6),6,'#ffd45c')}
 }
 // lower stage: tank, engine bay and bell
 for(let y=-8;y<=60;y++)shade(a,y,hullW(y))
 for(const y of [-6,14,38,54]){row(a,y,-hullW(y),hullW(y),H[0]);row(a,y+1,-hullW(y)+1,hullW(y)-4,H[3])}
 for(const y of [-2,20,44])for(let x=-12;x<16;x+=6)px(a,x,y,2,2,H[0]) // rivets
 if(u('skin')===0){px(a,-10,24,11,9,'#6a4038');px(a,-9,25,9,7,'#e2b088');px(a,-9,25,1,1,ink);px(a,-1,25,1,1,ink);px(a,-9,31,1,1,ink);px(a,-1,31,1,1,ink)} // a patch from a biscuit tin
 for(let i=0;i<9;i++){const x=-18+i*4;px(a,x,47,2,5,i%2?'#ffd23c':'#1c2233');px(a,x+2,47,2,5,i%2?'#1c2233':'#ffd23c')}row(a,46,-18,18,ink);row(a,52,-18,18,ink)
 // tank sight glass is the fuel gauge
 px(a,7,-4,7,18,ink)
 const el=u('eng'),nz=[9,10,12,13,15,17][el]
 for(let y=60;y<=70;y++){const w=Math.round(6+(nz-6)*Math.sqrt((y-60)/10));row(a,y,-w-1,w+1,ink);row(a,y,-w,w,el>3?'#6a5a8a':'#66748a');row(a,y,-w+1,-w+4,'#dbe6ee');if(y%3===0)row(a,y,-w,w,'#38455c')}
 // upper stage: porthole with the old bottle in the pilot seat
 if(u('stage')){for(let y=-18;y<=-9;y++)shade(mo,y,15,HULL[1]);for(let y=-9;y<0;y++){const w=5+Math.round((y+9)*.7);row(mo,y,-w-1,w+1,ink);row(mo,y,-w,w,'#7a8aa0');row(mo,y,-w+1,-w+3,'#fff')}
 if(u('stage')>2)for(let y=-18;y<-11;y++){const w=4+Math.round((y+18)*.7);row(b,y,-w-1,w+1,ink);row(b,y,-w,w,'#9aa8bc');row(b,y,-w+1,-w+2,'#fff')}}
 for(let y=-74;y<=-(u('stage')?18:9);y++)shade(b,y,hullW(y))
 row(b,-18,-17,17,ink);row(b,-19,-16,14,H[3])
 for(let y=-72;y<-56;y++){const w=hullW(y);row(b,y,-w,w,'#e23a30');row(b,y,-w+1,-w+Math.round(w*.6),'#ff6a54');row(b,y,Math.round(w*.5),w,'#9a1c28')}
 row(b,-56,-hullW(-56),hullW(-56),'#ffe9b8')
 ellipse(b,0,-38,11,11,ink);ellipse(b,0,-38,10,10,'#ffc83c');ellipse(b,-1,-39,9,9,'#ffe9a0');ellipse(b,0,-38,8,8,'#17305c');ellipse(b,0,-37,7,6,'#2a5a9c')
 px(b,-3,-45,6,4,'#c4ecfa');px(b,-4,-42,8,11,'#c4ecfa');px(b,-4,-39,8,5,'#e02c22');px(b,-2,-38,4,1,'#fff');px(b,-3,-43,1,1,ink);px(b,2,-43,1,1,ink);px(b,-4,-42,1,10,'#fff')
 for(let i=0;i<5;i++)px(b,-7+i,-39-i,2,1,'rgba(255,255,255,.75)')
 px(b,-13,-26,5,3,'#8dff9a');px(b,9,-26,4,3,'#ff6a54')
 // shock cone and spike
 const cl=u('cone'),h=[6,12,17,24,31,36][cl]
 for(let j=0;j<h;j++){const w=Math.max(0,Math.round((j/h)**.8*(cl?5:8)));row(b,-73-h+j,-w-1,w+2,ink);row(b,-73-h+j,-w,w+1,cl>3?'#f4f6ff':cl?'#b4c2d2':'#d8a24a');row(b,-73-h+j,-w,-w+1,'#fff')}
 const nl=[{c:lower,y0:-8,y1:70,w:q_nz(u('eng'))}];if(u('stage'))nl.push({c:motor,y0:-18,y1:0,w:9})
 ship={key,segs:nl,cap:{c:upper,y0:-78,y1:-12,w:7},top:-73-h,...makePod(u('boost'),0)};ship.pods=[20+ship.bw];return ship
}
const q_nz=e=>[9,10,12,13,15,17][e]*.8
function makePod(bl,late){
 const s=surface(26,110),c=s.getContext('2d'),bh=[52,58,64,70,76,82][bl]+(late?4:0),bw=[5,5,6,6,7,8][bl],B=(late?[['#1a2236','#48546e','#a8b8d0'],['#1c2a30','#3c6a6a','#9ae8d8'],['#2a1c3c','#6a4c9a','#d0b8ff'],['#3c2a10','#c08a2a','#ffe8a0'],['#101c3c','#3a5cc0','#b0d0ff'],['#54606e','#e8f0f6','#ffffff']]:[['#7a2430','#e2483a','#ffb08a'],['#7a4a10','#f0a030','#ffe49a'],['#46566e','#b6c6d6','#fff'],['#1c3c7a','#3a86e0','#b0e0ff'],['#5a5a6a','#e8ecf2','#fff'],['#241a44','#7a4ce0','#dcc4ff']])[bl],row=(y,x0,x1,col)=>px(c,x0,y,x1-x0,1,col);c.translate(13,20)
 for(let y=-14;y<bh;y++){const w=y<0?Math.round(bw*Math.sqrt((y+14)/14)):bw;row(y,-w-1,w+1,ink);if(w){row(y,-w,w,B[1]);row(y,-w+1,-w+3,B[2]);row(y,w-2,w,B[0])}}
 for(const y of [2,Math.round(bh*.5),bh-8]){row(y,-bw,bw,ink);row(y+1,-bw,bw,late?'#58ffb0':'#ffe9b8');row(y+2,-bw,bw,ink)}
 for(let y=bh;y<bh+6;y++){const w=Math.round(3+(y-bh)*.6);row(y,-w-1,w+1,ink);row(y,-w,w,'#7a899e');row(y,-w,-w+1,'#fff')}
 return {booster:s,bh,bw}
}
// The reactor ship: a white crew capsule on a dark train of sections, each with its own engine.
const DARK=[['#141826','#2c3448','#4e5a74','#9aa8c4'],['#10151f','#26303c','#4a6270','#a0d0d8'],['#161226','#322c4c','#5c5488','#c0b4f4'],['#22180e','#4c3a22','#8a6c3a','#ffe0a0'],['#0c1a2a','#1e4464','#3a80a8','#b0f0ff'],['#48505e','#aab6c6','#e2eaf2','#ffffff']]
function paintReactor(p,key){
 const mk=()=>{const s=surface(SW_,SH_),c=s.getContext('2d');c.translate(SX,SY);return [s,c]},u=k=>shipU(p,k),H=DARK[u('skin')],G=PLUME3[u('prop')],n=3+u('stage'),hs=[50,30,24,20,17,15].slice(0,n),tot=hs.reduce((a,b)=>a+b,0)+44
 const row=(c,y,x0,x1,col)=>{if(x1>x0)px(c,x0,y,x1-x0,1,col)},shade=(c,y,w,A)=>{row(c,y,-w-1,w+1,ink);row(c,y,-w,w,A[1]);row(c,y,-w+1,-w+Math.round(w*.55),A[2]);row(c,y,-w+2,-w+4,A[3]);row(c,y,Math.round(w*.5),w,A[0])}
 const top=-Math.round(tot/2),segs=[];let y=top+44
 for(let i=n-1;i>=0;i--){ // built from the capsule down
 const [s,c]=mk(),h=hs[i],w=i?16:18,y0=y,y1=y+h,bell=i?6:10,nz=Math.max(5,[9,10,12,13,14,16][u('eng')]*.74**i)
 for(let q=y1-3;q<y1+bell;q++){const k=(q-y1+3)/(bell+3),r=4+(nz-4)*Math.sqrt(k);for(const o of i?[0]:[-10,0,10]){const z=i?r:r*.62;px(c,Math.round(o-z-1),q,Math.round(z*2+2),1,ink);px(c,Math.round(o-z),q,Math.round(z*2),1,'#5a6880');px(c,Math.round(o-z),q,2,1,'#e6eef4');if(k>.75)px(c,Math.round(o-z),q,Math.round(z*2),1,G[1])}}
 if(!i){const wl=u('wing'),e=[15,18,20,23,26][wl];for(const d of [-1,1])for(let q=y0+4;q<=y1+8;q++){const k=(q-y0-4)/(h+4),l=Math.round(e*k**1.4)-(q>y1?Math.round((q-y1)*1.6):0);if(l<1)continue;const put=(a,b,col)=>px(c,d>0?17+a:-17-a-b,q,b,1,col);put(-1,l+3,ink);put(0,l+1,H[2]);put(l-1,2,G[1]);if(q%5===0)put(1,Math.max(1,l-3),H[0])}}
 for(let q=y0;q<y1;q++)shade(c,q,q<y0+3&&i<n?w-1:w,H)
 // glowing seam where this section will let go
 row(c,y0,-w,w,ink);row(c,y0+1,-w+1,w-1,G[1]);row(c,y0+2,-w+1,w-1,G[2]);row(c,y0+3,-w,w,ink)
 for(let k=0;k<Math.floor(w*2/8);k++){px(c,-w+2+k*8,y1-6,4,3,'#ffc23c');px(c,-w+6+k*8,y1-6,3,3,'#141826')}
 if(h>19){const m=Math.round((y0+y1)/2)-2;px(c,-5,m-4,11,9,ink);px(c,-4,m-3,9,7,G[0]);px(c,-3,m-2,7,5,G[1]);px(c,-2,m-1,3,2,'#fff')}
 for(const x of [-12,9])for(let q=y0+6;q<y1-8;q+=5)px(c,x,q,2,2,H[0])
 segs[i]={c:s,y0,y1:y1+bell,w:nz*.85,mid:(y0+y1)/2};y=y1
 }
 const [cs,b]=mk(),W=[['#8a98b0','#dfe8f0','#f6fafc','#ffffff']][0],f=q=>q<top+26?Math.max(2,Math.round(16*Math.sqrt((q-top)/26))):16
 for(let q=top+38;q<top+48;q++){const r=3+(q-top-38)*.5;row(b,q,-r-1,r+1,ink);row(b,q,-r,r,'#7a8aa0')}
 for(let q=top;q<top+42;q++)shade(b,q,f(q),W)
 const cl=u('cone'),ct=[['#6a3a2a','#a8603c'],['#7a3020','#d8583a'],['#2a3446','#5a6a86'],['#8a98b0','#eaf4ff'],['#5a1f8a','#c060ff'],['#0a6a8a','#40e8ff']][cl]
 for(let q=top;q<top+13+cl;q++){const r=f(q);row(b,q,-r,r,ct[1]);row(b,q,Math.round(r*.4),r,ct[0]);row(b,q,-r+1,-r+3,'#fff');if((q-top)%4===3&&cl<3)row(b,q,-r,r,ct[0])}
 for(let k=0;k<8+cl*3;k++)row(b,top-1-k,-1,k>7+cl*2?0:1,k%2?'#fff':ct[1])
 const m=top+27;ellipse(b,0,m,12,10,ink);ellipse(b,0,m,11,9,'#ffc83c');ellipse(b,0,m,9,8,'#0f2450');ellipse(b,0,m+1,8,6,'#2456a0')
 px(b,-3,m-7,6,3,'#c4ecfa');px(b,-4,m-5,8,11,'#c4ecfa');px(b,-4,m-1,8,5,'#e02c22');px(b,-2,m,4,1,'#fff');px(b,-3,m-4,2,2,ink);px(b,2,m-4,2,2,ink);for(let k=0;k<6;k++)px(b,-8+k,m-1-k,2,1,'rgba(255,255,255,.8)')
 row(b,top+39,-16,16,G[1]);row(b,top+40,-16,16,G[2]);row(b,top+41,-17,17,ink)
 const pod=makePod(u('boost'),1);return {key,segs,cap:{c:cs,y0:top,y1:top+48,w:6},top:top-8-cl*3,...pod,pods:[19+pod.bw,21+pod.bw*3+2],bottom:segs[0].y1}
}
const stageBottom=(q,si)=>si<q.segs.length?q.segs[si]:q.cap
const stageMid=(q,si)=>-Math.round((q.cap.y0+stageBottom(q,si).y1)/2)
function plume(c,x,y,w0,L,F,t,seed,stutter){
 for(let k=0;k<4;k++){const l=L*[1,.78,.55,.3][k]*(.88+.12*Math.sin(t*(67+k*19)+seed))*(stutter?.4+.6*Math.random():1),w1=w0*[1.35,1,.68,.36][k]
 for(let i=0;i<l;i++){const q=i/l,w=w1*(1+.5*Math.sin(Math.min(1,q*2.4)*Math.PI))*(1-q**1.8)+.5,o=Math.sin(i*.24-t*52+k+seed)*q*2.4;px(c,Math.round(x-w+o),y+i,Math.max(1,Math.round(w*2)),1,F[k])}}
 for(let i=0;i<5;i++){const yy=y+8+i*Math.max(9,w0*1.5);if(yy<y+L*.6)px(c,Math.round(x-w0*.3),Math.round(yy),Math.max(2,Math.round(w0*.6)),3,'#ffffff')} // shock diamonds
}
const shipSheet={c:null}
// r adds: boost 0..1, sep, half, si, off, preburn 0..1, chute 0..1, heat 0..1
function drawShip(c0,x,y,a,p,r,sx=1,sy=1){
 const q=paintShip(p);shipSheet.c??=surface(SW_,SH_);const c=shipSheet.c.getContext('2d'),big=p.era===2;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,SW_,SH_);c.translate(SX,SY+Math.round(r.off||0))
 const F=plumeOf(p),e=shipU(p,'eng'),k=Math.max(r.spool,r.preburn*.32),base=stageBottom(q,r.si)
 if(k>0){const L=((big?74:64)+(big?16:18)*e)*k*(.72**r.si*.75+.25);if(big&&!r.si)for(const o of [-10,10])plume(c,o,base.y1-2,base.w*.55,L*.7,F,r.t,o,r.sputter);plume(c,0,base.y1-1,base.w,L,F,r.t,r.si,r.sputter)}
 if(!r.sep)q.pods.forEach((bx,i)=>{if(i&&r.half)return;const y0=q.segs[0].y1-(i?8:4);for(const d of [-1,1]){if(r.boost>0)plume(c,d*bx,y0+2,q.bw*.8,(54+14*shipU(p,'boost'))*r.boost,big?PLUME3[Math.min(5,shipU(p,'grain')+1)]:PLUME[0],r.t,d*3+i);px(c,d>0?16:-bx,y0-52,bx-16,3,ink);px(c,d>0?16:-bx,y0-22,bx-16,3,ink);c.drawImage(q.booster,Math.round(d*bx)-13,y0-6-q.bh-20)}})
 c.drawImage(q.cap.c,-SX,-SY);for(let i=q.segs.length-1;i>=r.si;i--)c.drawImage(q.segs[i].c,-SX,-SY)
 if(!big&&!r.si){const n=Math.round(14*r.fuel);px(c,9,12-n,3,n,r.fuel<.2&&Math.sin(r.t*22)>0?'#ff5a3c':'#38e4dc')}
 if(big&&r.si<q.segs.length){const g=q.segs[r.si],pulse=r.spool>0?.55+.45*Math.sin(r.t*30):.25+.2*Math.sin(r.t*3);c.globalAlpha=pulse;px(c,-15,g.y0+1,30,2,'#ffffff');c.globalAlpha=1}
 if(r.heat>0)for(let i=0;i<30;i++){const w=3+i*.9;c.fillStyle='rgba(255,'+(210-i*6)+',120,'+(r.heat*(1-i/30)*.8).toFixed(2)+')';c.fillRect(Math.round(-w),q.top-4+i+Math.round(Math.sin(r.t*40+i)),Math.round(w*2),1)}
 if(r.flash>0){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,235,'+Math.min(.85,r.flash)+')';c.fillRect(0,0,SW_,SH_);c.restore()}
 c0.save();c0.imageSmoothingEnabled=false
 if(r.chute>0)canopy(c0,x,y,Math.min(1,r.chute<.2?.3:r.chute),r.t,44,60)
 c0.translate(x,y);c0.rotate(Math.PI/2-a);c0.scale(sx,sy);c0.drawImage(shipSheet.c,-SX,-SY);c0.restore()
}
function canopy(c,x,y,k,t,w,h){
 const W=Math.round(w*k),y0=Math.round(y-h-w*.7*k),sw=Math.round(Math.sin(t*1.7)*5)
 for(const d of [-1,-.4,.4,1])seg(c,x+d*4,y-h*.55,x+sw+d*W,y0+W*.55,1,'#f4ead0')
 for(let j=0;j<W*.75;j++){const q=j/(W*.75),hw=Math.round(W*Math.sqrt(1-(1-q)**2));px(c,x+sw-hw-1,y0-W*.2+j,hw*2+2,1,ink);for(let n=0;n<6;n++){const l=-hw+hw*2*n/6;px(c,x+sw+l,y0-W*.2+j,hw/3+1,1,n%2?'#fff4dc':q<.35?'#ff7a5c':'#e23a30')}}
}
// ---- things that leave the ship ---------------------------------------------------
function drawDebris(c,d,gx,gy,p){
 const q=paintShip(p),x=gx+d.x,y=gy-d.y;if(x<-200||y<-260||x>c.canvas.width+200||y>c.canvas.height+260)return
 if(d.chute>0)canopy(c,x,y,d.chute,d.t+d.s,d.kind==='stage'?34:20,d.kind==='stage'?44:34)
 c.save();c.translate(Math.round(x),Math.round(y));c.rotate(Math.PI/2-d.a);d.seg?c.drawImage(d.seg.c,-SX,-SY-(d.seg.y0+d.seg.y1)/2):c.drawImage(q.booster,-13,-q.bh/2-20);c.restore()
}
function drawDrone(c,x,y,t,i,busy){
 x=Math.round(x);y=Math.round(y);const C=['#5cf0f6','#ffd23c','#ff7ac0','#8dff8a'][i%4]
 px(c,x-7,y-2,15,6,ink);px(c,x-6,y-1,13,4,'#dfe8f0');px(c,x-6,y+1,13,2,'#7f90a8');px(c,x-3,y-5,7,4,ink);px(c,x-2,y-4,5,3,C);px(c,x-2,y-4,2,1,'#fff')
 px(c,x-9,y-4,5,1,Math.sin(t*50+i)>0?'#fff':C);px(c,x+5,y-4,5,1,Math.sin(t*50+i)>0?C:'#fff')
 const f=3+Math.round(Math.abs(Math.sin(t*37+i))*4);px(c,x-4,y+4,2,f,C);px(c,x+3,y+4,2,f,C);if(busy)px(c,x-1,y+4,3,2,'#fff')
}
// ---- launch pad ----------------------------------------------------------------------
const towerSheet=surface(340,90)
function drawPad(c,x,ground,a,p,g){
 const big=p.era===2,u=k=>shipU(p,k),L=big?Math.round(HALF*40)+18:150+14*u('tower'),py=ground-14+(g.sink||0),at=(d,n=0)=>[x+Math.cos(a)*d+Math.sin(a)*n,py-Math.sin(a)*d+Math.cos(a)*n],k=g.load
 ellipse(c,x+4,ground+4,104,8,'#1c3a2466')
 // concrete slab with hazard edge
 px(c,x-86,ground-6,184,12,ink);px(c,x-85,ground-5,182,10,'#8b97a6');px(c,x-85,ground-5,182,2,'#d9e2ea');for(let i=0;i<23;i++){px(c,x-85+i*8,ground+1,4,3,'#ffd23c');px(c,x-81+i*8,ground+1,4,3,'#1c2233')}
 // flame bucket
 for(let i=0;i<16;i++)px(c,x-22+i,ground-6-i*.7,44-i*2,2,i%2?'#3a475c':'#59697f')
 // hydraulic struts
 const [mx,my]=at(L*.55);for(const o of [58,74]){seg(c,x+o,ground-6,mx,my,8,ink);seg(c,x+o,ground-6,mx,my,6,'#6a7b92');seg(c,x+o,ground-6,(x+o+mx)/2,(ground-6+my)/2,4,'#f0a030');seg(c,x+o-1,ground-6,mx-1,my,1,'#dfe9f0')}
 const r=towerSheet.getContext('2d');r.setTransform(1,0,0,1,0,0);r.clearRect(0,0,340,90);r.translate(24,45)
 const tip=q=>Math.round((g.tip||0)*.6*(Math.max(0,q)/L)**2),lv=u('tower'),T=big?['#0c1a2a','#2c3c58','#8ab0d8']:lv>=3?['#1c2a4c','#4a6cb0','#bcd8ff']:['#7a2a20','#d8543a','#ffb48a']
 for(let q=-10;q<L;q++){const o=tip(q);for(const s of [-1,1]){const y=s*15;px(r,q,y-3+o,1,7,ink);px(r,q,y-2+o,1,5,T[1]);px(r,q,y-2+o,1,1,T[2])}const m=((q+240)%30);px(r,q,-12+o+Math.round(m*.8),1,3,T[1]);px(r,q,11+o-Math.round(m*.8),1,2,T[0])}
 for(let q=0;q<L;q+=30){px(r,q,-17+tip(q),4,34,ink);px(r,q+1,-16+tip(q),2,32,T[2])}
 // the lights climb the tower with the charge
 for(let i=0;i<7;i++){const q=10+i*(L-22)/6,on=k*7>i+.2;for(const s of [-1,1]){px(r,q-1,s*20-2+tip(q),6,6,ink);px(r,q,s*20-1+tip(q),4,4,on?(k>.95?'#8dff8a':big?'#58ffd0':'#ffd23c'):'#46324a');if(on)px(r,q,s*20-1+tip(q),2,2,'#fff')}}
 if(big)for(let i=0;i<6;i++){const q=20+i*30,o=tip(q),hot=k*6>i;px(r,q-4,-26+o,9,53,ink);px(r,q-3,-25+o,7,51,'#8a5a2c');for(let j=0;j<12;j++)px(r,q-3,-25+o+j*4,7,2,hot?'#ffe0a0':'#d8903c');if(hot){px(r,q-3,-25+o,7,3,'#58ffd0');px(r,q-3,23+o,7,3,'#58ffd0')}}
 // steam piston and cradle
 const sled=30+g.s;px(r,-8,-8,10,16,ink);px(r,-7,-7,8,14,'#8c9cb0');px(r,2,-4,Math.max(2,sled-2),8,ink);px(r,2,-3,Math.max(2,sled-2),6,'#cfdce6');px(r,2,-3,Math.max(2,sled-2),2,'#fff');px(r,sled-2,-17,7,34,ink);px(r,sled-1,-16,5,32,'#f0a030');px(r,sled-1,-16,2,32,'#ffe49a')
 c.save();c.imageSmoothingEnabled=false;c.translate(x,py);c.rotate(-a);c.drawImage(towerSheet,-24,-45);c.restore()
 ellipse(c,x,py,9,9,ink);ellipse(c,x,py,7,7,'#8293a8');px(c,x-3,py-4,4,3,'#fff')
 // boiler with a dial
 const bx=x-60,by=ground-7;px(c,bx-13,by-36,28,37,ink);px(c,bx-12,by-35,26,35,big?'#2c3c58':'#c8503a');px(c,bx-12,by-35,7,35,big?'#6a86b0':'#ff8a68');px(c,bx+9,by-35,5,35,big?'#141c30':'#7a2a30');if(big){px(c,bx-6,by-32,14,8,ink);px(c,bx-5,by-31,12,6,k>0?'#8dffc0':'#1f8a5a')};for(const y of [-28,-10])px(c,bx-12,by+y,26,2,'#ffd45c')
 ellipse(c,bx+1,by-18,7,7,ink);ellipse(c,bx+1,by-18,5,5,'#fffdf0');{const q=Math.PI*(1.2-1.4*clamp(g.needle,0,1.06));seg(c,bx+1,by-18,bx+1+Math.cos(q)*5,by-18-Math.sin(q)*5,1,'#e8372a')}
 seg(c,bx+14,by-8,x-6,py,5,ink);seg(c,bx+14,by-8,x-6,py,3,'#9fb0c2')
 // console with the big red button
 const kx=x-96;px(c,kx-1,ground-19,15,20,ink);px(c,kx,ground-18,13,18,'#4a5c78');px(c,kx,ground-18,13,3,'#a8bcd0');px(c,kx+3,ground-22+(k>0?2:0),7,4,ink);px(c,kx+4,ground-21+(k>0?2:0),5,3,k>0?'#ff9a7a':'#ff3a2c')
}
