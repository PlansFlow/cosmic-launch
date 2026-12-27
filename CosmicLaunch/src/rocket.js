// The bottle and its launcher, built from pixels so every fitted part shows.
// The bottle is painted upright on a small sheet and then turned with nearest sampling,
// which keeps hard pixels at any angle.
const RW=120,RH=270,RX=60,RY=84
const mix=(a,b,t)=>a+(b-a)*t
function px(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x|0,y|0,w|0,h|0)}
function seg(c,x0,y0,x1,y1,w,col){ // thick stepped line
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));c.fillStyle=col
 for(let i=0;i<=n;i++)c.fillRect(Math.round(mix(x0,x1,i/n)-w/2),Math.round(mix(y0,y1,i/n)-w/2),w,w)
}
const BIG={F:['1111','1100','1100','1111','1100','1100','1100'],I:['11','11','11','11','11','11','11'],Z:['11111','00011','00110','01100','11000','11000','11111']}
const FLAME=[['#d8380f','#ff8a1c','#ffe04a','#fffbe0'],['#d8380f','#ffa21f','#fff06a','#ffffff'],['#0f8a6a','#38e08a','#d2ff8a','#ffffff'],['#1746d8','#29a8ff','#9cf0ff','#ffffff'],['#6a1fd0','#c04cff','#ffb0f4','#ffffff']]
const COIL=[['#5a2018','#c4512a','#f08a48'],['#39465e','#8b9cb4','#dfe9f2'],['#1f3358','#4a78b8','#a6d2ff'],['#4a5a78','#c2d2e6','#ffffff'],['#1d4f6e','#39b6d8','#d4fbff'],['#7a4310','#f0a821','#fff3a0']]

function bottleShape(p){
 const t=p.use[P.tank],hw=[13,14,14,15,16,17][t],top=-42-[0,2,3,4,5,6][t],H={}
 for(let y=top;y<=36;y++){
 let w=hw
 if(y<top+6)w=hw-[6,4,2,1,1,0][y-top]
 if(y>8)w=Math.max(4,Math.round(4+(hw-4)*(.5+.5*Math.cos(clamp((y-8)/19,0,1)*Math.PI))))
 if(t<4&&(y===-24||y===-23||y===4||y===5))w-=1 // moulded waist rings
 if(t>=4&&Math.abs(y+26)<3)w-=3-Math.abs(y+26) // the joint between two bottles
 H[y]=w
 }
 return {hw,top,H}
}
let paint={key:''}
function paintBottle(p){
 const key=p.use.join();if(paint.key===key)return paint
 const u=k=>p.use[P[k]],s=bottleShape(p),back=surface(RW,RH),front=surface(RW,RH)
 const b=back.getContext('2d'),f=front.getContext('2d');b.translate(RX,RY);f.translate(RX,RY)
 const {hw,top,H}=s,row=(c,y,x0,x1,col)=>{if(x1>x0)px(c,x0,y,x1-x0,1,col)}
 // fins sit behind the plastic. Each level has its own outline, not just a colour.
 const fl=u('fins'),F=[['#7a4c24','#c98f4e','#eec07c','#a06c36'],['#7a4c24','#d8a25e','#f8d490','#ae7840'],['#54281a','#a4562c','#e09050','#7c3c20'],['#46566e','#a4b4c6','#f2f8fc','#74869c'],['#46566e','#b6c6d6','#ffffff','#7e90a6'],['#0e121c','#29344a','#5cf0f6','#1b2436']][fl]
 const y0=[9,8,6,4,0,-4][fl],y1=[40,41,42,42,49,50][fl],ext=[14,15,17,18,20,23][fl]
 for(const d of [-1,1]){
 const span=y=>{ // outer edge of the fin on this row, measured from its root
 const k=(y-y0)/(y1-y0);let e=fl<2?Math.min(ext,3+k*ext*1.7):fl<4?Math.min(ext,k*ext*1.45):ext*k**1.5
 if(fl===0){if(d>0&&y>31)e-=(y-31)*.8;if(d<0&&y>y0+13&&y<y0+17)e-=3;if(d>0&&y===y0+11)e-=2}
 if(fl===2||fl===3)e-=Math.max(0,y-y1+6)*1.1
 return Math.max(1,Math.round(e))}
 const inner=y=>Math.max(3,(H[Math.min(y,36)]??4)-3)+(fl>=4&&y>36?Math.round((y-36)*1.25):0)
 const put=(y,a,w,col)=>px(b,d>0?a:-a-w,y,w,1,col)
 for(let y=y0-1;y<=y1+1;y++){const yy=clamp(y,y0,y1),r=inner(yy),o=r+span(yy);if(o-r+2>0)put(y,r-1,Math.max(2,o-r+3),ink)}
 for(let y=y0;y<=y1;y++){
 const r=inner(y),w=Math.max(1,span(y)+1);put(y,r,w,F[1])
 if(w>3)put(y,r+w-2,2,d<0?F[2]:F[3])
 if(fl<2){if(y%4===0)put(y,r,w,F[3]);if(y%4===1)put(y,r,w-1,F[2])} // corrugation
 if(fl===2&&(y+d)%7===0)put(y,r+1,w-3,F[3])
 if(fl===3){if(y===y0+12||y===y1-7)put(y,r+3,2,F[0]);if(w>8)put(y,r+5,1,F[2])}
 if(fl===4&&y>y1-15&&w>5)put(y,r+w-6,5,y%2?'#e8372a':'#ff5a40')
 if(fl===5){if(w>3)put(y,r+w-1,1,F[2]);if((y+60)%4===0&&w>5)put(y,r+1,w-4,'#3d4a66')}
 }
 if(u('trim')){const y=y1-9,x=inner(y)+span(y)-3;put(y-1,x-1,7,ink);for(let j=0;j<7;j++){put(y+j,x-1,7,ink);put(y+j,x,5,j===0?'#e0ffe8':'#58e08a')}put(y+7,x-1,7,ink)} // steering tab hinged on the fin
 if(fl===0){const x=d>0?13:-19;px(b,x,14,6,4,'#c4ced8');px(b,x,14,6,1,'#f6f9fb');px(b,x,17,6,1,'#8c9aaa')} // patch of tape
 }
 // see-through plastic: a cool tint, brighter at the left wall, denser at the right
 for(let y=top;y<=30;y++){const w=H[y];row(b,y,-w,w,'rgba(190,234,250,.50)');row(b,y,Math.round(w*.42),w,'rgba(86,156,204,.38)');row(b,y,-w+1,-w+4,'rgba(240,252,255,.5)')}

 // ---- in front of the water ----
 for(let y=top;y<=30;y++){
 const w=H[y],n=H[y-1]??0,m=H[y+1]??w
 row(f,y,-Math.max(w,0)-1,-Math.min(w,Math.max(n,w-5)),ink);row(f,y,Math.min(w,Math.max(n,w-5)),w+1,ink)
 row(f,y,-w,-w+1,ink);row(f,y,w-1,w,ink)
 row(f,y,-w+1,-w+2,'#e8faff');row(f,y,w-3,w-1,'#4c92bf')
 if(m<w)row(f,y,-w+1,-m,'#a8d8ee')
 }
 row(f,top-1,-H[top],H[top],ink);row(f,top,-H[top]+1,H[top]-1,'#d4f2fc')
 // long window reflection and its thin echo
 for(let y=top+5;y<9;y++)if(y%13!==5){row(f,y,-H[y]+4,-H[y]+(y<-24?7:6),'rgba(255,255,255,.95)')}
 for(let y=top+9;y<8;y++)if(y%7)row(f,y,H[y]-6,H[y]-5,'rgba(226,248,255,.6)')
 if(!u('nose'))for(const x of [-7,-1,5]){px(f,x,top+1,3,4,'rgba(120,188,222,.7)');px(f,x,top+1,1,4,'rgba(255,255,255,.8)')} // moulded foot
 // pressure upgrades wrap the plastic
 const pr=u('press')
 if(pr===0){for(const [x,y] of [[4,-30],[-8,6]]){px(f,x,y,5,1,'rgba(255,255,255,.85)');px(f,x+1,y+1,5,1,'rgba(44,96,140,.55)');px(f,x+3,y+2,3,1,'rgba(44,96,140,.35)')}} // dents
 if(pr===3||pr===5)for(let y=top+6;y<10;y++)for(let x=-H[y]+2;x<H[y]-3;x++)if((x+y+90)%7===0||(x-y+90)%7===0)px(f,x,y,1,1,pr===5?'rgba(18,26,42,.8)':'rgba(255,232,150,.9)')
 if(pr>=2)for(const y of pr>=4?[-34,-28,7]:[-31,7]){const w=H[y];row(f,y,-w,w,pr===5?'#3a4866':'#e6eef4');row(f,y+1,-w,w,pr===5?'#232c40':'#aebccb');row(f,y+2,-w,w,pr===5?'#141b2a':'#76879a');px(f,-w+4,y,4,1,pr===5?'#5cecf4':'#fff')}
 // soda label
 const ly=-21,lh=23
 for(let y=ly;y<ly+lh;y++){const w=H[y];row(f,y,-w,w,'#e02c22');row(f,y,-w,-w+2,'#ff8c68');row(f,y,-w+2,-w+6,'#f4493a');row(f,y,w-7,w-3,'#b81c28');row(f,y,w-3,w,'#861428')}
 for(const y of [ly,ly+lh-2]){const w=H[y];row(f,y,-w,w,'#ffeebc');row(f,y+1,-w,w,'#e2b878');row(f,y,w-5,w,'#c8a070')}
 for(let x=-hw+1;x<hw-1;x++){const y=ly+15+Math.round(Math.sin(x*.33+.6)*1.8);px(f,x,y,1,3,x>hw-6?'#d8c0b2':'#fff8e8');px(f,x,y+3,1,1,'#a81a26')}
 let lx=-10;for(const ch of 'FIZZ'){const g=BIG[ch];for(const [o,col] of [[1,'#7c1022'],[0,'#fffdf0']])g.forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='1')px(f,lx+i+o,ly+4+j+o,1,1,col)}));lx+=g[0].length+1}
 // duct tape: fewer bands with every weight-saving level
 const bands=[[5,5],[-28,4],[-37,3]].slice(0,[3,2,1,1,0][u('shell')]).filter(([y])=>pr<2||y===5)
 bands.forEach(([y,h],i)=>{for(let j=0;j<h;j++){const w=H[y+j]??hw;row(f,y+j,-w,w,j===0?'#eef3f6':j===h-1?'#7a8a9c':'#b9c6d2');row(f,y+j,-w+3,-w+7,j===h-1?'#a4b2c0':'#ffffff');row(f,y+j,w-6,w,j===h-1?'#5e6e82':'#8e9dae')}
 const w=H[y];px(f,w-9,y+h,5,2,'#9aa8b8');px(f,w-9,y+h+2,5,1,ink)})
 if(u('shell')>=3)for(const y of [-36,-28,7])for(const x of [-6,-1,4]){px(f,x,y,3,3,ink);px(f,x+1,y+1,2,2,'#5fb6dc')}
 // nose
 const nl=u('nose')
 if(nl===0){ // bare bottle, with a face somebody drew in marker
 const y=top+9;px(f,-5,y,2,3,ink);px(f,4,y,2,3,ink);px(f,-4,y+5,1,1,ink);px(f,-3,y+6,7,1,ink);px(f,4,y+5,1,1,ink)
 }else{
 const h=[0,20,21,23,28,34][nl],N=[0,['#a8256c','#ff62a6','#ffb0d4'],['#76869a','#c2ced8','#ffffff'],['#8a4c20','#dba060','#ffe2a8'],['#8a98b4','#e6ecf4','#ffffff'],['#3a5880','#a2c8ec','#ffffff']][nl]
 for(let j=0;j<=h;j++){
 const k=j/h,w=Math.max(1,Math.round((nl<3?k:Math.sqrt(1-(1-k)**2)*.95+.05)*(hw-1))),y=top-h+j+4
 row(f,y,-w-1,w+1,ink);const A=nl===1&&(j+3)%8<4?['#d89a30','#ffe15c','#fff6b4']:nl===4&&j<11?['#a81a26','#ee3c2e','#ff9478']:N
 row(f,y,-w,w,A[1]);row(f,y,Math.round(w*.4),w,A[0]);row(f,y,-Math.round(w*.7),-Math.round(w*.7)+Math.max(1,Math.round(w*.28)),A[2])
 if(nl===2&&j%7===6)row(f,y,-w,w,'#8494a6')
 if(nl===3&&(j*5)%7===0)row(f,y,-w+3,Math.round(w*.3),'#b67a40')
 if(nl===5&&(j===12||j===13))row(f,y,-w,w,gold)
 }
 row(f,top-h+3,-1,1,ink)
 for(let j=0;j<4;j++)row(f,top+4+j,-H[top+5]-(j<3?1:0),H[top+5]+(j<3?1:0),['#f2f6f9','#b9c6d2','#8292a4',ink][j])
 if(nl===1){const y=top-h+1;ellipse(f,0,y,4,4,ink);ellipse(f,0,y,3,3,'#ffe15c');px(f,-2,y-2,2,2,'#fff')}
 }
 // neck and collar
 for(let y=28;y<=35;y++){row(f,y,-5,5,ink);row(f,y,-4,4,'#c2e9f6');row(f,y,1,4,'#64a4c8');row(f,y,-3,-2,'#ffffff')}
 row(f,31,-7,7,ink);row(f,32,-7,7,ink);row(f,33,-7,7,ink);row(f,31,-6,6,'#f2fbff');row(f,32,-6,6,'#a4cfe4')
 // nitro cans strapped either side of the neck, sight glass facing us
 const fu=u('fuel'),ch=[17,20,23,25,28,31][fu],cw=[7,7,7,8,8,9][fu],cx=[14,14,15,15,16,17][u('tank')],C=[['#8c1c24','#ea3c2e','#ff9c7e'],['#1a5c3c','#2eb46a','#a4ffbe'],['#1a3c8c','#2e7ae0','#9cd8ff'],['#56647c','#aebccc','#ffffff'],['#2a3856','#5a76a8','#c4e2ff'],['#5a2a8c','#9a54e0','#e8c0ff']][fu]
 const tl=u('thrust'),nw=[4,4,5,7,8,9][tl],G=[]
 for(const d of [-1,1]){
 const x=d>0?cx-Math.floor(cw/2)-1:-cx-Math.ceil(cw/2)+1,y=36-ch
 px(f,x-1,y,cw+2,ch+1,ink);px(f,x,y-1,cw,1,ink)
 px(f,x,y,cw,ch,C[1]);px(f,x,y+1,1,ch-2,C[2]);px(f,x+cw-2,y,2,ch,C[0]);px(f,x,y,cw,2,'#eef3f6');px(f,x+cw-2,y,2,2,'#96a4b4');px(f,x,y+ch-2,cw,2,'#8e9cae')
 px(f,x+2,y+4,cw-4,ch-9,ink)
 const nx=x+Math.round((cw-nw)/2),nh=tl>2?5:3;px(f,nx-1,37,nw+2,nh+1,ink);px(f,nx,37,nw,nh,tl===0?'#d04038':tl===1?'#e8ac40':'#aab8c8');px(f,nx,37,1,nh,'#fff');px(f,nx+nw-2,37,2,nh,tl===0?'#8c1c24':tl===1?'#9a6420':'#5c6c82')
 G.push({x:x+2,y:y+4,w:cw-4,h:ch-9,nx:nx+nw/2,ny:37+nh})
 
 }
 const sy=20;for(let j=0;j<4;j++)row(f,sy+j,-cx-Math.ceil(cw/2),cx+Math.ceil(cw/2)-1,[ink,'#dfe7ee','#98a8b8',ink][j]) // strap
 paint={key,back,front,s,glass:G,nw};return paint
}
const sheet={c:null}
// r: {water 0..1, fuel 0..1, spool, jet, slope, low, wave, cork, t, flash, fizz}
function bottleSheet(p,r){
 const q=paintBottle(p),{H,top,hw}=q.s
 sheet.c??=surface(RW,RH);const c=sheet.c.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,RW,RH);c.translate(RX,RY)
 c.drawImage(q.back,-RX,-RY)
 // water: the surface leans with the acceleration the bottle feels
 const lo=30,hi=top+3,amount=r.water>0?r.water*p.fill/100:0
 if(!r.low){
 const level=lo-(lo-hi)*Math.min(.96,amount*1.02+.07)
 for(let x=-hw+2;x<hw-2;x++){
 const edge=Math.round(level-r.slope*(x+.5)+Math.sin(x*.45+r.t*9)*r.wave),in_=y=>(H[y]??0)-1>Math.abs(x+.5)
 let y0=Math.max(hi,edge),y1=lo;while(y1>y0&&!in_(y1))y1--;while(y0<y1&&!in_(y0))y0++
 if(y0>=y1)continue
 px(c,x,y0,1,y1-y0+1,x>hw*.4?'#1668c0':x<-hw*.5?'#4cbcf8':'#2592ea')
 px(c,x,y0,1,2,'#dcfcff');if(y1-y0>4)px(c,x,y0+2,1,2,'#7edcff')
 }
 if(amount>.03)for(let i=0;i<11;i++){ // bubbles rise faster under pressure
 const k=(r.t*(.2+.05*(i%4))*(1+(r.fizz||0)*4)+i*.37)%1,x=Math.round(Math.sin(i*2.4+k*5)*(hw-6)),y=Math.round(lo-3-k*(lo-level-4))
 if(Math.abs(x)<(H[y]??0)-3){const z=i%3?1:2;px(c,x,y,z,z,'#eafdff')}
 }
 }else for(let i=0;i<9;i++){ // no weight, no surface: water floats in beads
 const x=Math.round(Math.sin(r.t*.9+i*2.1)*(hw-7)),y=Math.round(-8+Math.cos(r.t*.7+i*1.7)*24),z=2+i%3
 if(Math.abs(x)+z<(H[y]??0)-2){px(c,x,y,z,z,'#2e9cee');px(c,x,y,z-1,1,'#eafdff')}
 }
 c.drawImage(q.front,-RX,-RY)
 if(r.cork){const j=Math.round(r.shudder||0);px(c,-5+j,35,10,8,ink);px(c,-4+j,35,8,7,'#c98a4a');px(c,-4+j,35,2,7,'#f4c484');px(c,2+j,35,2,7,'#8e5a2c');px(c,-1+j,38,1,2,'#7a4a24');px(c,-1+j,42,3,3,ink);px(c,0+j,42,1,2,'#ffd45c')}
 // sight glasses double as the fuel gauge on the rocket itself
 for(const g of q.glass){const n=Math.round(g.h*r.fuel);if(n){px(c,g.x,g.y+g.h-n,g.w,n,r.fuel<.2&&Math.sin(r.t*22)>0?'#ff5a3c':'#38e4dc');px(c,g.x,g.y+g.h-n,g.w,1,'#f0fffb')}}
 if(r.jet>0){ // water column
 const L=Math.min(r.reach??999,Math.round(26+58*r.jet));for(let i=0;i<L;i++){const w=3+i*.12+Math.sin(i*.8-r.t*60)*.9;px(c,Math.round(-w),36+i,Math.round(w*2),1,i<L*.4?'rgba(206,246,255,.95)':'rgba(120,214,250,'+(.9*(1-i/L)).toFixed(2)+')');if(i%3)px(c,Math.round(-w*.45),36+i,Math.max(1,Math.round(w*.9)),1,i<L*.7?'#fff':'rgba(255,255,255,.5)')}
 }
 if(r.spool>0){
 const F=FLAME[p.use[P.mix]],L=(30+10*p.use[P.thrust])*(.25+.75*r.spool)
 q.glass.forEach((g,d)=>{
 for(let k=0;k<3;k++){const l=L*[1,.72,.4][k]*(.86+.14*Math.sin(r.t*(71+k*23)+d))*(r.sputter?.4+.6*Math.random():1),w0=q.nw/2*[1.45,.95,.5][k]
 for(let i=0;i<l;i++){const t=i/l,w=w0*(1+.45*Math.sin(Math.min(1,t*2.6)*Math.PI))*(1-t*t)+.4,wob=Math.sin(i*.34-r.t*48+k)*t*1.8+(d?-1:1)*t*3;px(c,Math.round(g.nx-w+wob),g.ny+i,Math.max(1,Math.round(w*2)),1,t>.86?F[k]:F[Math.min(3,k+(t<.5?1:0))])}}
 if(p.use[P.thrust]>2)for(let i=0;i<4;i++)px(c,Math.round(g.nx-1),g.ny+5+i*11,3,4,'#fff')})
 }
 if(r.flash>0){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,235,'+Math.min(.85,r.flash)+')';c.fillRect(0,0,RW,RH);c.restore()}
 return sheet.c
}
function drawRocket(c,x,y,a,p,r,sx=1,sy=1){
 const s=bottleSheet(p,r);c.save();c.imageSmoothingEnabled=false;c.translate(x,y);c.rotate(Math.PI/2-a);c.scale(sx,sy);c.drawImage(s,-RX,-RY);c.restore()
}

// ---- launcher -------------------------------------------------------------------
const railSheet=surface(260,60)
// g: {s sled travel in px (<=0 when drawn), tip tip deflection px, buzz, crank, needle 0..1, kick, kidPump, t, flash}
function drawLauncher(c,x,ground,a,p,g){
 const u=k=>p.use[P[k]],L=104+13*u('rail'),steel=u('rail')>=3,py=ground-11+(g.sink||0),fr=u('frame')
 const at=(d,n=0)=>[x+Math.cos(a)*d+Math.sin(a)*n,py-Math.sin(a)*d+Math.cos(a)*n]
 ellipse(c,x+6,ground+3,74,6,'#1c3a2466')
 // foot board and stakes
 const by=ground-5+(g.sink||0);px(c,x-54,by-1,122,9,dark);px(c,x-53,by,120,6,'#b8672c');px(c,x-53,by,120,1,'#f2a452');px(c,x-53,by+5,120,1,'#7c3a1c')
 for(let i=0;i<7;i++)px(c,x-46+i*17,by+2,9,1,'#8e4a20')
 for(const k of [-50,-22,40,62]){px(c,x+k,by+1,3,3,ink);px(c,x+k,by+1,2,1,'#c8d4dc')}
 if(fr>=2)for(const k of [-54,60]){px(c,x+k-1,by-3,10,12,ink);px(c,x+k,by-2,8,10,'#8a9cb0');px(c,x+k,by-2,8,2,'#e2ecf2')}
 // rear strut follows the rail like a jack
 const [mx,my]=at(L*.46),wood=['#4a2418','#a85a28','#e29448'],met=['#26344e','#8496ac','#e4eef4'],W=fr>=2?met:wood
 const bend=g.load*(fr?1:2.6)
 for(const [fx,dw] of [[x+52,0],[x+36,1]]){seg(c,fx,by,(fx+mx)/2+bend+2,(by+my)/2,6-dw,ink);seg(c,(fx+mx)/2+bend+2,(by+my)/2,mx,my,6-dw,ink);seg(c,fx,by,(fx+mx)/2+bend+2,(by+my)/2,4-dw,W[1]);seg(c,(fx+mx)/2+bend+2,(by+my)/2,mx,my,4-dw,W[1]);seg(c,fx-1,by,mx-1,my,1,W[2])}
 if(fr>=1){seg(c,x+4,by-3,x+44,by-18,4,ink);seg(c,x+4,by-3,x+44,by-18,2,W[2])}
 if(fr>=3)for(let i=0;i<3;i++)seg(c,x+12+i*11,by-2,x+20+i*11,by-13,2,'#5c7088')
 // the rail itself is painted flat, bent column by column, then turned
 const r=railSheet.getContext('2d');r.setTransform(1,0,0,1,0,0);r.clearRect(0,0,260,60);r.translate(20,30)
 const lv=u('rail'),R=steel?['#26344e','#7f93aa','#dce8f0']:lv>=1?['#5a2a18','#c87a34','#ffc068']:['#4a2418','#a4582a','#d98a44']
 const bendAt=q=>Math.round((g.tip||0)*(Math.max(0,q)/L)**2)
 for(let q=-9;q<L;q++){
 const o=bendAt(q)
 px(r,q,-10+o,1,20,ink)
 if(steel&&lv>=4){px(r,q,-9+o,1,3,R[2]);px(r,q,-6+o,1,1,R[1]);px(r,q,6+o,1,3,R[1]);const k=((q%12)+12)%12;px(r,q,-5+o+k,1,2,R[1]);px(r,q,6+o-k,1,1,R[2])}
 else if(steel){px(r,q,-9+o,1,18,R[1]);px(r,q,-9+o,1,2,R[2]);px(r,q,-3+o,1,6,'#4c5f78');px(r,q,7+o,1,2,'#4c5f78');if((q+90)%14<2)px(r,q,-1+o,1,2,R[2])}
 else{px(r,q,-9+o,1,18,R[1]);px(r,q,-9+o,1,1,R[2]);px(r,q,8+o,1,1,R[0]);const k=(q*7+90)%23;if(k<15)px(r,q,-5+o,1,1,R[2]);if((q*5+40)%31<17)px(r,q,3+o,1,1,R[0]);if((q*3+11)%37<19)px(r,q,-1+o,1,1,'#8a4822')}
 }
 for(const q of [-6,Math.round(L*.52),L-6]){const o=bendAt(q);px(r,q-1,-12+o,6,24,ink);px(r,q,-11+o,4,22,'#8c9cb0');px(r,q,-11+o,2,22,'#e6eff4');px(r,q+1,-8+o,2,2,ink);px(r,q+1,6+o,2,2,ink)}
 // spring between the foot plate and the sled
 const sled=35+g.s,x0=3,x1=sled-1,n=5,C=COIL[u('spring')],step=(x1-x0)/n
 px(r,-3,-11,5,22,ink);px(r,-2,-10,3,20,'#8c9cb0');px(r,-2,-10,1,20,'#eef4f6')
 for(let i=0;i<n;i++){const cx=x0+step*(i+.5),j=(g.buzz||0)*Math.sin(i*2+g.t*90)
 for(let y=-8;y<=8;y++){const lean=y*Math.min(.32,step*.05);px(r,Math.round(cx+lean+step*.5*(.4)),y+j,2,1,C[0])}
 for(let y=-8;y<=8;y++){const lean=-y*Math.min(.32,step*.05),X=Math.round(cx+lean);px(r,X-1,y+j,4,1,ink);px(r,X,y+j,2,1,y<-3?C[2]:C[1])}
 if(u('spring')>=4)px(r,Math.round(cx)-1,-3,3,6,u('spring')===5?'#fff6c0':'#ff9a3c')}
 px(r,sled-1,-12,7,24,ink);px(r,sled,-11,5,22,'#c87a34');px(r,sled,-11,5,2,'#ffc878');px(r,sled+3,-9,2,18,'#dbe6ee')
 // latch hook
 const hk=g.hook||0;px(r,sled-4,9+hk*5,9,4,ink);px(r,sled-3,10+hk*5,7,2,u('latch')>=2?'#ffd45c':'#b4c2d0')
 c.save();c.imageSmoothingEnabled=false;c.translate(x,py);c.rotate(-a);c.drawImage(railSheet,-20,-30);c.restore()
 // pivot bolt
 ellipse(c,x,py,8,8,ink);ellipse(c,x,py,6,6,'#8293a8');ellipse(c,x-1,py-1,4,4,'#b9c8d6');px(c,x-3,py-4,3,2,'#fff');px(c,x-1,py-1,3,3,ink)
 // winch wheel with a cable to the sled
 const wx=x+34,wy=by-9,[sx,sy]=at(sled,11);seg(c,wx,wy,sx,sy,1,g.load>.05?'#fff0c0':'#d8c49a')
 const wr=u('draw')>=2?9:7;ellipse(c,wx,wy,wr+1,wr+1,ink);ellipse(c,wx,wy,wr,wr,u('draw')>=2?'#7e92a8':'#c4702e');ellipse(c,wx,wy,wr-3,wr-3,'#5a2a18')
 for(let i=0;i<4;i++){const q=g.crank+i*Math.PI/2;seg(c,wx,wy,wx+Math.cos(q)*(wr-1),wy+Math.sin(q)*(wr-1),2,'#ffd08a')}
 {const q=g.crank;px(c,wx+Math.cos(q)*(wr+1)-2,wy+Math.sin(q)*(wr+1)-2,4,4,ink);px(c,wx+Math.cos(q)*(wr+1)-1,wy+Math.sin(q)*(wr+1)-1,2,2,'#ff5540')}
 // pressure dial
 const dx=x-24,dy=by-13;px(c,dx-1,dy+8,3,7,ink);ellipse(c,dx,dy,10,10,ink);ellipse(c,dx,dy,8,8,'#dfe9ec');ellipse(c,dx,dy+1,6,6,'#fffdf0')
 for(let i=0;i<9;i++){const q=Math.PI*(1.2-i*.175);px(c,dx+Math.cos(q)*7,dy-Math.sin(q)*7,2,2,i>7?'#e8372a':i>5?'#48c860':'#3a4a62')}
 {const q=Math.PI*(1.2-1.4*clamp(g.needle+(g.buzz||0)*.02*Math.sin(g.t*70),0,1.06));seg(c,dx,dy,dx+Math.cos(q)*6,dy-Math.sin(q)*6,1,'#e8372a');px(c,dx-1,dy-1,2,2,ink)}
 // foot pump and hose
 const hx=x-54,hy=by,ph=Math.round(g.pump*9);px(c,hx-6,hy-3,13,4,ink);px(c,hx-5,hy-2,11,2,'#6c8098');px(c,hx-3,hy-20,7,18,ink);px(c,hx-2,hy-19,5,16,'#e8482e');px(c,hx-2,hy-19,2,16,'#ff9874');px(c,hx,hy-33+ph,2,14-ph,'#dbe6ee');px(c,hx-6,hy-35+ph,14,4,ink);px(c,hx-5,hy-34+ph,12,2,'#ffc24a')
 const [ex,ey]=g.hose?at(sled+4,2):[x-14+Math.sin(g.t*9)*3*g.whip,by-2-8*g.whip]
 let ox=hx+3,oy=hy-4;for(let i=1;i<=14;i++){const t=i/14,X=mix(hx+3,ex,t),Y=mix(hy-4,ey,t)+Math.sin(t*Math.PI)*(10-4*g.needle)+(g.load>.1?Math.sin(t*9-g.t*16)*g.load:0);const Yc=Math.min(Y,by+3);seg(c,ox,oy,X,Yc,3,ink);ox=X;oy=Yc}
 ox=hx+3;oy=hy-4;for(let i=1;i<=14;i++){const t=i/14,X=mix(hx+3,ex,t),Y=Math.min(by+3,mix(hy-4,ey,t)+Math.sin(t*Math.PI)*(10-4*g.needle)+(g.load>.1?Math.sin(t*9-g.t*16)*g.load:0));seg(c,ox,oy,X,Y,1,'#5cc0ea');ox=X;oy=Y}
}
// The kid works the pump, ducks at the snap and jumps when a record falls.
function drawKid(c,x,ground,g){
 const im=imgs.kid,w=im.width,h=im.height,cut=22;let y=ground-h+3-Math.round(g.hop||0),dip=Math.round(g.dip||0)
 ellipse(c,x+w/2-1,ground+3,Math.max(4,10-(g.hop||0)*.2),2,'#1c3a2466')
 c.save();if(g.flip){c.translate(2*x+w,0);c.scale(-1,1)}
 c.drawImage(im,0,cut,w,h-cut,x,y+cut,w,h-cut);c.drawImage(im,0,0,w,cut,x+Math.round(g.lean||0),y+dip,w,cut)
 if(g.blink){px(c,x+9+Math.round(g.lean||0),y+dip+12,8,1,'#6e3426')}
 c.restore()
}
