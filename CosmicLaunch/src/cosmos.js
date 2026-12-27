// Everything past the clouds. Nothing here is a level: each thing sits at a height on the folded ruler
// and drifts by as the ship climbs, so the way home passes the same worlds in reverse.
const lg=y=>Math.log10(Math.max(1,y))
const vnoise=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j,s),hash(i+1,j,s),a),mix(hash(i,j+1,s),hash(i+1,j+1,s),a),b)}
const fbm=(x,y,s)=>vnoise(x,y,s)*.55+vnoise(x*2.1,y*2.1,s+1)*.28+vnoise(x*4.3,y*4.3,s+2)*.17
// ---- painted once ------------------------------------------------------------------
function paintEarth(){
 const n=220,s=surface(n,n),c=s.getContext('2d'),im=c.createImageData(n,n),R=n/2-8
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const dx=(x-n/2)/R,dy=(y-n/2)/R,d=Math.hypot(dx,dy),o=(y*n+x)*4,b=BAY[(y&3)*4+(x&3)]*.12;if(d>1.07)continue
 let q
 if(d>1){const k=1-(d-1)/.07;if(k+b*3<.45)continue;q=[120,200,255]}
 else{const z=Math.sqrt(1-d*d),u=dx/(z*.6+.7)*2.4+3,v=dy/(z*.6+.7)*2.4+2,land=fbm(u*1.3,v*1.3,7)+b*.4,cl=fbm(u*2.1+9,v*3.2,21)+b*.7
 q=land>.56?(land>.66?[206,176,110]:Math.abs(dy)>.82?[236,246,250]:[74,156,82]):land>.53?[62,150,206]:[24,84,176];if(cl>.60)q=cl>.66?[255,255,255]:[196,222,240]
 const l=clamp(.62-dx*.42-dy*.38+b,.14,1.05);q=q.map(v=>v*Math.round(l*7)/7)}
 im.data[o]=q[0];im.data[o+1]=q[1];im.data[o+2]=q[2];im.data[o+3]=255}
 c.putImageData(im,0,0);return s
}
function paintSpiral(seed,A,B,tilt,n=64){
 const s=surface(n,n),c=s.getContext('2d'),r=rand(seed*77+5);c.translate(n/2,n/2);c.rotate(seed*.9)
 for(let i=0;i<n*22;i++){const k=Math.sqrt(r()),arm=(i%2)*Math.PI,a=arm+k*5.2+(r()-.5)*(.5+k*.7),R=k*n*.46,x=Math.cos(a)*R,y=Math.sin(a)*R*tilt;c.globalAlpha=(1-k*.72)*(.35+.65*r());c.fillStyle=k<.2?'#fffbe6':r()>.75?'#ffffff':k<.5?A:B;c.fillRect(x|0,y|0,r()>.86?2:1,1)}
 for(let i=5;i>0;i--){c.globalAlpha=.3;c.fillStyle='#fff6d8';c.beginPath();c.ellipse(0,0,i*n/42,i*n/42*tilt,0,0,7);c.fill()}
 return s
}
function paintNebula(seed,cols){
 const W=300,H=220,s=surface(W,H),c=s.getContext('2d'),im=c.createImageData(W,H)
 for(let y=0;y<H;y+=1)for(let x=0;x<W;x+=1){const X=x>>1,Y=y>>1,e=1-Math.hypot((x/W-.5)*2,(y/H-.5)*2),v=fbm(X*.034+seed,Y*.044,seed)*1.5+e*.85-1.05+BAY[(Y&3)*4+(X&3)]*.16;if(v<.06)continue;const i=Math.min(3,Math.floor(v*5)),q=cols[i],o=(y*W+x)*4;im.data[o]=q[0];im.data[o+1]=q[1];im.data[o+2]=q[2];im.data[o+3]=[70,110,150,190][i]}
 c.putImageData(im,0,0);return s
}
const space={}
function setupCosmos(){
 space.earth=paintEarth()
 space.spirals=[[1,'#9ad0ff','#6a7cff',.45],[2,'#ffb8e6','#b06aff',.62],[3,'#ffe0a0','#ff8a5a',.3],[4,'#b0fff0','#3aa8c8',.8],[5,'#ffffff','#8aa0e0',.5],[6,'#ffc0a0','#d05a9a',.38]].map(q=>paintSpiral(...q))
 space.big=paintSpiral(9,'#ffd8f4','#7aa0ff',.5,230)
 space.neb=[[3,[[60,20,110],[130,40,160],[220,80,170],[255,190,190]]],[8,[[14,50,110],[20,110,160],[60,200,200],[210,255,240]]],[13,[[90,24,40],[170,60,50],[240,140,70],[255,226,150]]],[19,[[30,26,110],[70,60,200],[140,130,255],[230,220,255]]]].map(q=>paintNebula(...q))
}
// [height, sprite, size in px, side, name]
const SIGHTS=[[3.84e8,'moon',250,.70],[7.6e10,'mars',170,.26],[2.2e11,'rock',46,.74],[2.6e11,'rock',30,.2],[3.1e11,'rock',62,.62],[3.4e11,'teapot',34,.55],[6.3e11,'jupiter',330,.80],[1.3e12,'saturn',330,.22],[2.8e12,'ice2',130,.72],[4.5e12,'neptune',150,.28],[3e13,'comet',90,.7],
 [2e14,'comet',60,.2],[1.6e14,'sock',30,.62],[4e16,'star',150,.72],[4.2e17,'ember',210,.2],[3e18,'sun',250,.8],[2e19,'pulsar',150,.3],[7e19,'hole',300,.72],[8e23,'bloom',160,.25],[5e25,'veil',190,.7]]
const VOID=[[5.5,[0,1,8],[3,12,44]],[8,[2,2,12],[6,10,34]],[11,[6,4,18],[24,14,44]],[13,[5,6,26],[14,24,64]],[15.5,[4,4,20],[16,10,48]],[17.5,[14,6,34],[54,18,74]],[19.5,[8,6,32],[34,16,84]],[21,[4,4,18],[14,12,46]],[23,[3,2,12],[8,6,26]],[24.5,[14,4,30],[34,10,56]],[25.8,[6,2,14],[12,4,24]],[26.6,[1,4,10],[2,16,28]]]
function voidAt(L){let i=0;while(i<VOID.length-2&&VOID[i+1][0]<L)i++;const a=VOID[i],b=VOID[i+1],t=clamp((L-a[0])/(b[0]-a[0]),0,1);return [lerp3(a[1],b[1],t),lerp3(a[2],b[2],t)]}
const voidCache={key:''}
function drawVoid(c,W,H,L){
 const key=Math.round(L*12)+':'+H;if(key!==voidCache.key){voidCache.key=key;const s=voidCache.s??=surface(4,1400),x=s.getContext('2d'),im=x.createImageData(4,H),[A,B]=voidAt(L);for(let y=0;y<H;y++)for(let k=0;k<4;k++){const t=clamp(Math.floor(y/H*18+BAY[(y&3)*4+k]+.5)/18,0,1),q=lerp3(A,B,t),o=(y*4+k)*4;im.data[o]=q[0];im.data[o+1]=q[1];im.data[o+2]=q[2];im.data[o+3]=255}x.putImageData(im,0,0);voidCache.p=c.createPattern(s,'repeat-x')}
 c.fillStyle=voidCache.p;c.fillRect(0,0,W,H)
}
// v is the climb rate on the picture's ruler, in metres a second. Stars become lines before they become a tunnel.
function deepSky(c,W,H,alt,Y,cx,t,v,dim){
 const L=lg(alt);drawVoid(c,W,H,L)
 const wrapY=(y,m)=>((y%m)+m)%m,dark=clamp((L-25.6)/.9,0,1)
 // nebulae
 const nb=clamp((L-15)/1.2,0,1)*clamp((21.4-L)/1,0,1);if(nb>0)for(let j=-1;j<5;j++){const f=.11,ch=250,k=Math.floor(Y*f/ch)+j,y=Math.round(H*.6-(k*ch-Y*f)),x=Math.round(hash(k,3,51)*(W+120)-200-cx*.05);if(y>H+20||y<-240)continue;c.globalAlpha=nb*.85;c.drawImage(space.neb[Math.floor(hash(k,4,51)*4)],x,y,420,300)}
 c.globalAlpha=1
 // stars, near ones stretched by speed
 const n=dim?60:150
 for(let i=0;i<n;i++){const l=i%3,f=[.035,.10,.26][l],y=wrapY(hash(i,1,31)*H*1.2+Y*f,H*1.2)-H*.1,x=wrapY(hash(i,2,31)*W-cx*f*.5,W),len=Math.min(H*.5,1+Math.abs(v)*M*f*.028),tw=.55+.45*Math.sin(t*(1+l)+i);c.globalAlpha=(1-dark)*(L>22?.55:1)*(l===2?1:.75)*tw;c.fillStyle=['#ffffff','#bcd4ff','#ffe2c0','#e0c8ff'][i%4];c.fillRect(Math.round(x),Math.round(y),l===2?2:1,Math.max(l===2?2:1,Math.round(len)));if(i%29===0&&len<4)sparkle(c,Math.round(x),Math.round(y),3)}
 c.globalAlpha=1
 // galaxies, then threads between them
 const gl=clamp((L-20.6)/1,0,1)*(1-dark);if(gl>0){for(const [f,cw,ch,s0,s1,al] of [[.07,170,150,12,30,.7],[.2,330,300,34,96,1]]){const j0=Math.floor((Y*f-H*.5)/ch)-1,j1=Math.ceil((Y*f+H*.7)/ch)+1;for(let j=j0;j<=j1;j++)for(let i=Math.floor((cx*f*.4)/cw)-1;i<=(cx*f*.4+W)/cw;i++){const h=hash(i,j,61);if(h>.55)continue;const s=mix(s0,s1,hash(i,j,62)),x=(i+hash(i,j,63)*.7)*cw-cx*f*.4,y=H*.6-((j+hash(i,j,64)*.7)*ch-Y*f),img=space.spirals[Math.floor(hash(i,j,65)*6)];c.globalAlpha=gl*al*(L>24.6?.6:1);c.drawImage(img,Math.round(x),Math.round(y),Math.round(s),Math.round(s*(1+Math.min(1.6,Math.abs(v)*.004))))}}c.globalAlpha=1}
 const wb=clamp((L-23.4)/1,0,1)*(1-dark);if(wb>0){const f=.13,cw=190,ch=170,at=(i,j)=>[(i+hash(i,j,71)*.8)*cw-cx*f*.4,H*.6-((j+hash(i,j,72)*.8)*ch-Y*f)];const j0=Math.floor((Y*f-H*.5)/ch)-1,j1=Math.ceil((Y*f+H*.7)/ch)+1;for(let j=j0;j<=j1;j++)for(let i=-1+Math.floor(cx*f*.4/cw);i<=(cx*f*.4+W)/cw+1;i++){const [x,y]=at(i,j);for(const [di,dj] of [[1,0],[0,1],[1,1]]){if(hash(i*3+di,j*3+dj,73)>.62)continue;const [u,w]=at(i+di,j+dj),k=9;for(let q=0;q<=k;q++){const s=q/k,bend=Math.sin(s*Math.PI)*(hash(i,j+di,74)-.5)*50;c.globalAlpha=wb*(.25+.35*hash(i+q,j,75));out(c,mix(x,u,s)+bend,mix(y,w,s)+bend*.5,mix(3,9,Math.abs(s-.5)*2),2,s<.15||s>.85?'#ffc8f4':'#a070ff')}}c.globalAlpha=wb;ellipse(c,Math.round(x),Math.round(y),4,4,'#e8a8ff');ellipse(c,Math.round(x),Math.round(y),2,2,'#fff')}c.globalAlpha=1}
 // home, getting smaller
 const er=Math.round(H*.46*Math.pow(4e6/alt,.42));if(alt>1.4e6&&er>=1&&L<11){c.globalAlpha=clamp((alt-1.4e6)/.8e6,0,1);const x=Math.round(W*.5-er),y=Math.round(H*(.62+.16*clamp((L-6.6)/3,0,1)));if(er>5)c.drawImage(space.earth,x,y,er*2,er*2);else{ellipse(c,Math.round(W*.5),y,er,er,'#4aa0f0');if(er>2)out(c,W*.5-1,y-1,2,1,'#fff')}c.globalAlpha=1}
 // the whole spiral, left behind
 const sp=clamp((L-19.9)/.6,0,1)*clamp((22.6-L)/1.2,0,1);if(sp>0){const s=Math.round(H*1.25*Math.pow(10,-(L-20)*.33));c.globalAlpha=sp;c.drawImage(space.big,Math.round(W*.5-s*.62),Math.round(H*.66-s*.1),Math.round(s*1.25),Math.round(s*.8));c.globalAlpha=1}
 for(const [h,id,size,side] of SIGHTS){
 const f=.42,y=Math.round(H*.42-(warp(h)*M-Y)*f);if(y<-size||y>H+size)continue;const x=Math.round(W*side-cx*.12)
 if(id==='teapot')teapot(c,x,y,t);else if(id==='sock')lostSock(c,x,y,t);else{const im=imgs['b_'+id],w=size,hh=Math.round(size*im.height/im.width);if(id==='hole')disk(c,x,y,size*.62,t);c.drawImage(im,Math.round(x-w/2),Math.round(y-hh/2),w,hh)}
 }
 if(L>2&&dark>0){ // out here the dark has a texture
 for(let i=0;i<26;i++){const y=wrapY(hash(i,8,81)*H+Y*.05-t*(8+10*hash(i,9,81)),H+40)-20,x=hash(i,7,81)*W+Math.sin(t*.8+i)*7,r=2+hash(i,6,81)*7;c.globalAlpha=dark*.34;ringDot(c,x,H-y,r,'#8ff0ff');c.globalAlpha=dark*.6;out(c,x-r*.4,H-y-r*.5,2,1,'#fff')}c.globalAlpha=1}
}
function ringDot(c,x,y,r,col){c.fillStyle=col;const n=Math.ceil(r*5);for(let i=0;i<n;i++){const a=i/n*6.283;c.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r),1,1)}}
function disk(c,x,y,r,t){for(let i=0;i<90;i++){const a=i*.41+t*(1.4-i*.006),R=r*(.9+i%9*.12);c.globalAlpha=.75;out(c,x+Math.cos(a)*R,y+Math.sin(a)*R*.3,4,2,['#ffd88a','#ff9a4a','#fff4d0'][i%3])}c.globalAlpha=1}
function teapot(c,x,y,t){const b=Math.round(Math.sin(t*.8)*4);y+=b;ellipse(c,x,y,13,10,ink);ellipse(c,x,y,12,9,'#e8f0f8');ellipse(c,x-3,y-3,5,3,'#fff');px(c,x-5,y-13,11,4,ink);px(c,x-4,y-12,9,3,'#b8c8dc');px(c,x-1,y-16,3,3,'#ff7a8a');px(c,x+12,y-4,7,4,ink);px(c,x+17,y-8,4,6,ink);px(c,x+13,y-3,6,2,'#e8f0f8');px(c,x+18,y-7,2,4,'#e8f0f8');px(c,x-19,y-6,7,3,ink);px(c,x-20,y-4,3,8,ink);px(c,x-18,y+3,7,3,ink);for(let i=0;i<3;i++)px(c,x-7+i*6,y+1,3,3,['#5a8ae0','#e05a7a','#5ab88a'][i])}
function lostSock(c,x,y,t){c.save();c.translate(x,y);c.rotate(Math.round(t*4)/8);px(c,-5,-12,10,20,ink);px(c,-5,2,17,9,ink);px(c,-4,-11,8,18,'#ffd04a');px(c,-4,3,15,7,'#ffd04a');px(c,-4,-8,8,2,'#d08a20');px(c,-4,-4,8,2,'#d08a20');px(c,8,4,3,5,'#d08a20');c.restore()}
// Folded space: light bends into walls and the sky runs down them.
function tunnel(c,W,H,x,y,k,t,warm){
 if(k<=.02)return;const cols=warm?['#ff8ae8','#ffd88a','#ffffff','#8a5aff']:['#6cf0ff','#a88aff','#ffffff','#3a7aff']
 for(let i=0;i<46;i++){const q=hash(i,1,95),d=((hash(i,2,95)+t*(1.4+q*2.2))%1),s=i%2?1:-1,sp=(.12+.9*q)*W*.62,cv=1-Math.pow(Math.abs(d*2-1),2)*.55,X=x+s*sp*cv,l=(50+190*q)*k;c.globalAlpha=k*(.25+.5*q);c.fillStyle=cols[i%4];c.fillRect(Math.round(X),Math.round(d*(H+l)-l),q>.6?3:2,Math.round(l))}
 for(let i=0;i<5;i++){const d=((t*1.5+i/5)%1),r=60+d*d*W*.55;c.globalAlpha=k*.42*(1-d);hoop(c,x,y-H*.42+d*H*1.05,1.5708,r,3,cols[i%4],undefined,.2)}
 c.globalAlpha=1
}
// ---- the instruments of the last two ships live around the ship itself -------------------
function arc(c,x,y,r,a0,a1,th,col){const n=Math.max(2,Math.ceil(Math.abs(a1-a0)*r/2.2));c.fillStyle=col;for(let i=0;i<=n;i++){const a=mix(a0,a1,i/n);c.fillRect(Math.round(x+Math.cos(a)*r-th/2),Math.round(y+Math.sin(a)*r-th/2),th,th)}}
const FULL=6.2832
function foldRing(c,x,y,q,band,hot,t,scale=1){ // a ring closes in; let go when it lies on the light
 const R=(68)*scale,o=q<=1?mix(150*scale,R,Math.min(1,q)):R-(q-1)*110*scale,w=band*82*scale
 c.globalAlpha=.32;arc(c,x,y,R+w/2,0,FULL,Math.max(4,Math.round(w)),'#58ffb0');c.globalAlpha=1;arc(c,x,y,R,0,FULL,2,'#d8ffe8');arc(c,x,y,R+w,0,FULL,1,'#58ffb0')
 if(q>0){const lit=q>=1-band&&q<=1.05,col=lit?'#ffffff':q>1.05?'#ff6a5a':'#ffd23c';arc(c,x,y,Math.max(8,o),0,FULL,lit?6:4,ink);arc(c,x,y,Math.max(8,o),0,FULL,lit?4:3,col);if(lit)for(let i=0;i<8;i++){const a=i*.785+t*3;out(c,x+Math.cos(a)*(R+18)-2,y+Math.sin(a)*(R+18)-2,4,4,'#8dffb8')}}
 else{c.globalAlpha=.4+.3*Math.sin(t*5);for(let i=0;i<16;i++){const a=i/16*FULL+t*.4;out(c,x+Math.cos(a)*146*scale,y+Math.sin(a)*146*scale,3,3,hot)}c.globalAlpha=1}
}
function strainArc(c,x,y,s,band,t,lit,snap,scale=1){ // speed is how far round you dare to hold it
 const R=84*scale,a0=2.2,a1=a0+5.03,at=q=>mix(a0,a1,Math.min(1,q));arc(c,x,y,R,a0,a1,8,'#0c1430');arc(c,x,y,R,at(1-band),a1,8,'#1f7a58');arc(c,x,y,R,at(1-band),a1,2,'#8dffc0');arc(c,x,y,R,a1-.03,a1+.05,12,'#ff4a4a')
 const e=at(s);if(s>.01)arc(c,x,y,R,a0,e,5,lit?'#ffffff':snap?'#ff6a5a':'#c08aff');out(c,x+Math.cos(e)*R-4,y+Math.sin(e)*R-4,9,9,ink);out(c,x+Math.cos(e)*R-3,y+Math.sin(e)*R-3,7,7,lit?'#8dffc0':'#ffe0ff')
}
function edgeArt(c,W,H,x,y,b,t){ // not a wall. A skin, and it is wet.
 const e=b.edge,p=clamp(e.push||0,0,1.2),top=H*.2-p*H*.13,wob=q=>Math.sin(q*.018+t*1.3)*7+Math.sin(q*.041-t*2.1)*4
 for(let i=0;i<W;i+=3){const d=(i-x)/(W*(.16+.05*p)),Y=top+26+wob(i)-(H*.17*p+18*e.flash)*Math.exp(-d*d);out(c,i,-4,3,Y,'#020a14');c.globalAlpha=.9;out(c,i,Y-14,3,5,'#0d4a66');out(c,i,Y-9,3,5,'#1f8fae');out(c,i,Y-4,3,4,'#7fe8ff');out(c,i,Y,3,2,'#ffffff');c.globalAlpha=.35;out(c,i,Y+2,3,10,'#58c8e8');c.globalAlpha=.16;out(c,i,Y+12,3,26,'#58c8e8');c.globalAlpha=1;if((i*7+Math.floor(t*30))%97<6)out(c,i,Y-20,5,2,'#e8ffff')}
 if(e.over||e.rest>0){return}
 const q=e.q||0
 if(e.n===0||e.n===2)foldRing(c,x,y,q,1-e.lo,'#ffd23c',t)
 else if(e.n===1){const k=e.t/BEAT;arc(c,x,y,68,0,FULL,4,'#58ffb0');arc(c,x,y,Math.max(6,mix(190,68,k)),0,FULL,5,Math.abs(k-1)<.13?'#ffffff':'#ffd23c');for(let i=0;i<3;i++){out(c,x-20+i*15,y+92,10,10,ink);out(c,x-18+i*15,y+94,6,6,i<e.ok?'#8dffb8':'#2c3c58')}}
 else{strainArc(c,x,y,b.strain,b.c.surf.band,t,b.lit,false);arc(c,x,y,104,2.2,2.2+5.03*q,4,'#ffd23c')}
}
