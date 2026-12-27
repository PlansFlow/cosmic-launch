// The warp ship and the last machine. Hulls come from the asset library; everything that moves is drawn here.
const FARPLUME={3:[['#1a3ad0','#4ab0ff','#b8f0ff','#ffffff'],['#1a5ad0','#4ae0ff','#c8fff8','#ffffff'],['#4a2ad0','#9a7aff','#e0d0ff','#ffffff'],['#8a2ac0','#e07aff','#ffd8ff','#ffffff'],['#c02a7a','#ff8ac0','#ffe8d0','#ffffff']],4:[['#8a4a0a','#ffb02a','#fff0a0','#ffffff'],['#a02a8a','#ff7ae0','#ffe0b0','#ffffff'],['#2a8aa0','#7affea','#fff8d0','#ffffff']]}
const farPlume=p=>p.era===3?FARPLUME[3][p.use[P.w_drive]]:FARPLUME[4][p.use[P.z_pods]]
const fittedCount=p=>parts.filter((q,i)=>q.era===4&&p.use[i]>0).length
const farImg=p=>p.era===3?imgs.ship_w:fittedCount(p)>=8?imgs.ship_z2:fittedCount(p)>=4?imgs.ship_z1:imgs.ship_z0
const farBottom=p=>farImg(p).height/2-4
function pilot(c,x,y,r=8){ellipse(c,x,y,r+2,r+2,ink);ellipse(c,x,y,r+1,r+1,'#ffc83c');ellipse(c,x,y,r-1,r-1,'#12306a');px(c,x-3,y-6,6,3,'#c4ecfa');px(c,x-4,y-4,8,10,'#c4ecfa');px(c,x-4,y,8,4,'#e02c22');px(c,x-2,y+1,4,1,'#fff');px(c,x-3,y-3,2,2,ink);px(c,x+2,y-3,2,2,ink);px(c,x-6,y-4,2,2,'#fff')}
const farSheet={c:null}
function drawFar(c0,x,y,a,p,r,sx=1,sy=1){
 farSheet.c??=surface(340,560);const c=farSheet.c.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,340,560);c.translate(170,190);c.imageSmoothingEnabled=false
 const im=farImg(p),t=r.t,h=im.height,w=im.width,F=farPlume(p),k=Math.max(r.spool,r.preburn*.4),last=p.era===4
 if(k>0){const L=(last?150:120)*k;for(const o of last?[-16,16]:[-20,20])plume(c,o,h/2-10,5,L*.6,F,t,o,false);plume(c,0,h/2-6,last?13:11,L,F,t,1,false)}
 const coil=last?2+p.use[P.z_coil]:1+Math.ceil(p.use[P.w_coil]/2),wind=r.wind||0
 for(let i=0;i<coil;i++){const R=w*.5+8+i*9-wind*(10+i*5),q=h*.06-i*13+Math.sin(t*1.4+i)*2;hoopFlat(c,0,q,R,3,last?['#ffb02a','#ff7ae0','#7affea','#fff'][i%4]:['#4ab0ff','#9a7aff','#e07aff','#fff'][i%4],1,t*(1.2+wind*5)*(i%2?1:-1),wind)}
 if(last)relics(c,p,t,w,h,true)
 c.drawImage(im,-Math.round(w/2),-Math.round(h/2))
 if(!last){for(let i=0;i<5;i++){const on=wind>i/5||k>0;px(c,-2,-22+i*11,4,6,on?'#e8ffff':'#2a8ac0')}pilot(c,0,-h/2+30,8)}
 else{const g=.6+.4*Math.sin(t*3);c.globalAlpha=g;ellipse(c,0,4,5,5,'#ffe8a0');c.globalAlpha=1;pilot(c,0,fittedCount(p)>=8?-22:-10,p.use[P.z_bottle]?9:7)}
 for(let i=0;i<coil;i++){const R=w*.5+8+i*9-wind*(10+i*5),q=h*.06-i*13+Math.sin(t*1.4+i)*2;hoopFlat(c,0,q,R,3,last?['#ffb02a','#ff7ae0','#7affea','#fff'][i%4]:['#4ab0ff','#9a7aff','#e07aff','#fff'][i%4],0,t*(1.2+wind*5)*(i%2?1:-1),wind)}
 if(last)relics(c,p,t,w,h,false)
 if(r.flash>0){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,240,'+Math.min(.85,r.flash)+')';c.fillRect(0,0,340,560);c.restore()}
 c0.save();c0.imageSmoothingEnabled=false;if(r.chute>0)canopy(c0,x,y,Math.min(1,r.chute),t,50,64);c0.translate(x,y);c0.rotate(Math.PI/2-a);c0.scale(sx,sy);c0.drawImage(farSheet.c,-170,-190);c0.restore()
}
function hoopFlat(c,x,y,R,th,col,back,spin,wind){const n=Math.ceil(R*1.3);c.fillStyle=col;for(let i=0;i<=n;i++){const q=(back?Math.PI:0)+i/n*Math.PI;if(Math.sin(q*7+spin*4)>.82-wind*.5)continue;c.fillRect(Math.round(x+Math.cos(q)*R-th/2),Math.round(y+Math.sin(q)*R*.24-th/2),th,th)}}
// The eight pieces travel with the ship, each one something the player has used before.
function relics(c,p,t,w,h,back){
 const ids=['z_spring','z_fins','z_pods','z_core','z_coil','z_hole','z_lens'];ids.forEach((id,i)=>{const l=p.use[P[id]];if(!l)return
 const q=t*.5+i*Math.PI*2/ids.length,s=Math.sin(q);if((s<0)!==back)return;const x=Math.round(Math.cos(q)*(w*.5+34)),y=Math.round(s*24+Math.sin(t*1.1+i)*5-4);if(l>1){c.globalAlpha=.35;ellipse(c,x,y,13,13,'#ffe8a0');c.globalAlpha=1}
 if(id==='z_spring')for(let k=0;k<5;k++){px(c,x-6,y-9+k*4,13,3,ink);px(c,x-5,y-9+k*4,11,1,k%2?'#f08a48':'#c4512a')}
 if(id==='z_fins'){for(let k=0;k<12;k++)px(c,x-6,y-6+k,3+k,1,k%3?'#d8a25e':'#a06c36')}
 if(id==='z_pods'){px(c,x-4,y-9,9,19,ink);px(c,x-3,y-8,7,17,'#e2483a');px(c,x-3,y-8,2,17,'#ffb08a');px(c,x-3,y,7,2,'#ffe9b8')}
 if(id==='z_core'){ellipse(c,x,y,8,8,ink);ellipse(c,x,y,7,7,'#2ee88a');ellipse(c,x-1,y-1,4,4,'#d8ffe0')}
 if(id==='z_coil'){for(let k=0;k<3;k++)hoopFlat(c,x,y-4+k*4,8,2,['#4ab0ff','#9a7aff','#e07aff'][k],0,t,0),hoopFlat(c,x,y-4+k*4,8,2,['#4ab0ff','#9a7aff','#e07aff'][k],1,t,0)}
 if(id==='z_hole'){ellipse(c,x,y,8,8,'#ff9a3a');ellipse(c,x,y,6,6,'#000');for(let k=0;k<7;k++)px(c,x+Math.cos(t*4+k*.9)*10,y+Math.sin(t*4+k*.9)*4,2,2,'#ffe0a0')}
 if(id==='z_lens'){ellipse(c,x,y,8,8,ink);ellipse(c,x,y,7,7,'#e8f4ff');ellipse(c,x+Math.round(Math.sin(t*.7)*2),y,4,4,'#3a7ae0');ellipse(c,x+Math.round(Math.sin(t*.7)*2),y,2,2,'#081020');px(c,x-4,y-4,2,2,'#fff')}
 })
}
// ---- gates ---------------------------------------------------------------------------------
function drawGate(c,x,ground,a,p,g){
 const k=g.load,last=p.era===4,t=g.t,im=last?imgs.gate_z:imgs.gate_w,S=last?1.12:1.28,w=Math.round(im.width*S),h=Math.round(im.height*S),cy=ground-Math.round(last?h*.5:h*.44)
 ellipse(c,x,ground+5,118,8,'#1c3a2466');px(c,x-116,ground-5,232,12,ink);px(c,x-115,ground-4,230,9,last?'#4a3a5a':'#7d8aa0');px(c,x-115,ground-4,230,2,last?'#ffce6a':'#d9e2ea');for(let i=0;i<29;i++)px(c,x-115+i*8,ground+2,4,3,i%2?'#1c2233':last?'#ff9ae8':'#6cf0ff')
 for(let i=0;i<(last?5:3);i++){c.globalAlpha=(.10+.2*k)*(1-i*.15);ellipse(c,x,cy,Math.round(46+i*14+k*22+Math.sin(t*4+i)*3),Math.round(46+i*14+k*22),last?'#ff9ae8':'#7a6aff')}c.globalAlpha=1
 c.drawImage(im,Math.round(x-w/2),ground-h+(g.sink||0),w,h)
 if(last)for(let i=0;i<26;i++){const q=i*.2417+t*(.8+k*13),R=66+(i%3)*5;px(c,x+Math.cos(q)*R-1,cy+Math.sin(q)*R-1,3+Math.round(k*3),3,['#fff','#ffce6a','#ff9ae8'][i%3])}
 else for(let i=0;i<18;i++){const q=i*.349+t*(1+k*6),R=(34*(1-((t*.7+i*.13)%1))+4);px(c,x+Math.cos(q)*R,cy+Math.sin(q)*R,2,2,'#e8e0ff')}
 for(const d of [-1,1])for(let i=0;i<7;i++){const on=k*7>i+.2;px(c,x+d*108-4,ground-16-i*13,9,9,ink);px(c,x+d*108-3,ground-15-i*13,7,7,on?(k>.95?'#8dff8a':last?'#ff9ae8':'#6cf0ff'):'#2a3148');if(on)px(c,x+d*108-3,ground-15-i*13,3,2,'#fff')}
 if(k>.3&&Math.sin(t*37)>.2){let X=x-108,Y=ground-100;for(let i=0;i<9;i++){const u=mix(x-108,x+108,(i+1)/9),v=ground-100+Math.sin(t*70+i*5)*14*k;seg(c,X,Y,u,v,2,i%2?'#fff':last?'#ffce6a':'#8ae8ff');X=u;Y=v}}
}
