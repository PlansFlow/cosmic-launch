// The world. Painted on a low-resolution surface whose size follows the camera zoom,
// so every pixel on screen stays the same size. World pixels: x right, y up, 0 = lawn at the launcher.
const ink='#14213c',dark='#42202a',gold='#ffbf34',cream='#fffacb',imgs={}
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function out(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function stamp(c,s,x,y,w,h=w*s.height/s.width){c.drawImage(s,Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function rand(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function ellipse(c,x,y,w,h,col){for(let i=-h;i<=h;i++){let v=Math.round(w*Math.sqrt(1-(i/h)**2));out(c,x-v,y+i,v*2,1,col)}}
function sparkle(c,x,y,r){out(c,x-r,y,2*r+1,1,'white');out(c,x,y-r,1,2*r+1,'white');out(c,x-1,y-1,3,3,cream)}
function lettering(){
 const c=document.querySelector('#logo').getContext('2d')
 const glyph={C:[31,31,24,24,24,31,31],O:[31,31,27,27,27,31,31],S:[31,31,24,31,3,31,31],M:[51,63,63,63,51,51,51],I:[3,3,3,3,3,3,3],L:[24,24,24,24,24,31,31],A:[31,31,27,31,31,27,27],U:[27,27,27,27,27,31,31],N:[51,59,59,63,55,55,51],H:[27,27,27,31,31,27,27]}
 for(let pass=0;pass<3;pass++)['COSMIC','LAUNCH'].forEach((word,row)=>{
 let x=row?7:26
 for(let letter of word){
 let w=letter==='I'?2:'MN'.includes(letter)?6:5
 glyph[letter].forEach((v,j)=>{for(let k=0;k<w;k++)if(v&(1<<(w-k-1))){
 let X=x+6*k+7-j,Y=7+j*5+row*44
 if(pass===0)out(c,X-5,Y-5,16,21,ink)
 if(pass===1)out(c,X,Y+5,6,5,row?'#bc4021':'#558bc4')
 if(pass===2)out(c,X,Y,6,5,row?(j===0?'#fff999':j<4?'#ffe253':'#ffac21'):(j<5?'white':'#cbf7ff'))
 }})
 x+=w*6+5
 }
 })
 sparkle(c,12,21,8);sparkle(c,224,45,6)
}
function makeCloud(seed){
 const r=rand(seed),s=surface(152,64),c=s.getContext('2d')
 const puffs=[]
 for(let i=0;i<36;i++){
 const x=12+r()*126,z=1-Math.abs(x-72)/68
 let h=3+r()*8+z*z*10
 puffs.push([x,49-h*.45-r()*12*z,h])
 }
 puffs.sort((a,b)=>a[1]-b[1])
 for(let [x,y,h] of puffs){
 const w=Math.round(h*1.3)
 ellipse(c,x,y,w,Math.ceil(h),'#99cbf3')
 ellipse(c,x-1,y-2,w-1,Math.ceil(h)-1,'#c2e4ff')
 ellipse(c,x-2,y-h*.32,w-2,Math.ceil(h*.78),'#e1f6ff')
 ellipse(c,x-4,y-h*.46,w-4,Math.ceil(h*.68),'#ffffef')
 }
 for(let j=0;j<36;j++){
 let x=r()*132,y=46+Math.floor(r()*13)
 out(c,x,y,2+r()*19,1+r()*2,['#b3dfff','#dbf3ff','#fffee9'][j%3])
 }
 for(let i=0;i<152;i+=3)c.clearRect(i,55+Math.floor(r()*3),3,9)
 return s
}
function foliage(img,w,h){
 const s=surface(w,h),c=s.getContext('2d')
 c.drawImage(img,0,0,w,h)
 const rgb=c.getImageData(0,0,w,h),d=rgb.data
 const colors=[0x153c38,0x15523d,0x186139,0x258331,0x4a9d24,0x74b924,0x98d62c,0xc5e942,0xf2ff96]
 for(let i=0;i<d.length;i+=4){
 if(d[i+3]<134||d[i+2]>132){d[i+3]=0;continue}
 if(d[i]>d[i+1]*1.1)continue
 const col=colors[Math.min(8,Math.floor((d[i+1]*.78+d[i]*.22)/29))]
 d[i]=col>>16;d[i+1]=(col>>8)&255;d[i+2]=col&255;d[i+3]=255
 }
 c.putImageData(rgb,0,0);return s
}
function turf(){
 const s=surface(768,270),c=s.getContext('2d'),r=rand(63)
 const colors=['#c9ed51','#a3d732','#82c42f','#63af32','#479835','#338339','#256c3c','#145336']
 for(let y=0;y<270;y++){
 let j=Math.min(6,Math.floor(y/22))
 out(c,0,y,768,1,colors[j])
 for(let k=0;k<75;k++)out(c,r()*768,y,1+r()*6,1+r()*2,colors[Math.min(7,Math.max(0,j+(r()>.45?1:-1)))])
 }
 for(let i=0;i<620;i++){
 let x=r()*768,y=r()*252+5,j=Math.min(6,Math.floor(y/22))
 out(c,x-2,y,7,1,colors[j+1]);for(let k=0;k<3;k++){let h=r()*4;out(c,x+k*2,y-h,1,h,colors[Math.max(0,j-1)])}
 if(i%11===0){out(c,x,y-4,3,2,['#fffec2','#ffcf39','#ff7480'][i%3]);out(c,x+1,y-5,1,4,'#fff9ac')}
 }
 return s
}
function setupArt(){setupCosmos()
 lettering();imgs.tree=foliage(imgs.tree,118,120);imgs.bush=foliage(imgs.bush,56,36);imgs.grass=turf()
 TOWN.forEach(([k],j)=>{const s=surface(imgs.roof.width,imgs.roof.height),c=s.getContext('2d');c.drawImage(imgs.roof,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(116,186,214,'+k+')';c.fillRect(0,0,s.width,s.height);imgs['town'+j]=s})
 for(let j=0;j<5;j++)imgs['c'+j]=makeCloud(135+j*91)
}
function repeat(c,img,x,y,w,h){
 for(let i=(Math.round(x)%w+w)%w-w;i<c.canvas.width;i+=w)stamp(c,img,i,y,w,h)
}
const M=20
const TOWN=[[.62,'#6aaebf'],[.46,'#649f9f'],[.30,'#5d9688'],[.16,'#558f7c']]
// ---- sky ----------------------------------------------------------------------
const SKY=[[0,[38,146,232],[104,212,255],[255,250,214]],[90,[34,138,226],[96,204,252],[232,248,250]],[250,[28,124,216],[82,190,246],[200,234,255]],
 [700,[20,98,194],[62,164,234],[176,222,255]],[1500,[12,66,150],[36,128,212],[150,208,250]],[4500,[7,34,92],[20,86,170],[110,178,236]],[8000,[4,12,40],[10,44,104],[60,120,190]],[11500,[2,6,24],[6,26,74],[40,96,176]],[16000,[1,3,12],[3,12,44],[24,72,150]],[25000,[0,1,5],[1,5,22],[14,48,120]],[60000,[0,0,4],[1,2,14],[8,28,84]],[200000,[0,0,2],[0,1,8],[3,12,44]]]
const lerp3=(a,b,t)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*t)
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47)
const skyCache={key:'',s:null,pat:null}
function skyAt(alt){let i=0;while(i<SKY.length-2&&SKY[i+1][0]<alt)i++;const a=SKY[i],b=SKY[i+1],t=clamp((alt-a[0])/(b[0]-a[0]),0,1);return [1,2,3].map(k=>lerp3(a[k],b[k],t))}
function sky(c,W,H,alt){
 const key=Math.round(Math.sqrt(Math.max(0,alt))*3)+':'+H
 if(key!==skyCache.key){
 skyCache.key=key;const s=skyCache.s??=surface(4,1200),x=s.getContext('2d'),im=x.createImageData(4,H),[A,B,C]=skyAt(alt),n=26
 for(let y=0;y<H;y++)for(let k=0;k<4;k++){
 let t=clamp(y/(H*.84),0,1);t=clamp((Math.floor(t*n+BAY[(y&3)*4+k]+.5))/n,0,1)
 const q=t<.6?lerp3(A,B,t/.6):lerp3(B,C,(t-.6)/.4),o=(y*4+k)*4
 im.data[o]=q[0];im.data[o+1]=q[1];im.data[o+2]=q[2];im.data[o+3]=255
 }
 x.putImageData(im,0,0);skyCache.pat=c.createPattern(s,'repeat-x')
 }
 c.fillStyle=skyCache.pat;c.fillRect(0,0,W,H)
}
const along=(alt,keys)=>{if(alt<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(alt<keys[i][0]){const a=keys[i-1],b=keys[i],t=(alt-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t*t*(3-2*t)}return keys.at(-1)[1]}
function strip(c,img,cx,f,y,w,W,H,fill){const h=Math.round(w*img.height/img.width);if(y>H||y+h<0&&!fill)return;repeat(c,img,-cx*f,y,w,h);if(fill)out(c,0,y+h-1,W,H,fill)}
// Clouds come from hashed cells, so falling back down meets the same clouds again.
function clouds(c,W,H,t,wind,o){ // o: gx,gy ground screen position, f parallax, cw,ch cell, rate(alt), draw
 const ox=o.gx*o.f+(o.wander||0)*o.drift,oy=o.base+(o.gy-o.base)*o.f
 const i0=Math.floor((-ox-260)/o.cw),i1=Math.ceil((W-ox+60)/o.cw),j0=Math.floor((oy-H-120)/o.ch),j1=Math.ceil((oy+120)/o.ch)
 for(let j=Math.max(o.min,j0);j<=j1;j++)for(let i=i0;i<=i1;i++){
 const r=hash(i,j,o.seed),alt=unwarp(j*o.ch/M/o.f)
 if(r>o.rate(alt))continue
 const q=hash(i,j,o.seed+7),x=ox+(i+.1+hash(i,j,o.seed+3)*.8)*o.cw,y=oy-(j+hash(i,j,o.seed+5)*.8)*o.ch
 o.draw(Math.round(x),Math.round(y),q,alt)
 }
}
function background(c,W,H,t,wind,gx,gy,alt,life){
 const base=H*(cam.W<cam.H?.65:.748),cy=gy-base,cx=-gx+W*.4,ground=base
 const deep=clamp((alt-3.2e5)/6e5,0,1);if(deep>=1){deepSky(c,W,H,alt,gy-base,cx,t,life.climb||0,life.dim);if(alt<2.4e6){c.globalAlpha=clamp((2.4e6-alt)/.8e6,0,1);limb(c,W,H,alt,cx,t);c.globalAlpha=1}return}
 sky(c,W,H,alt)
 if(deep>0){c.globalAlpha=deep;deepSky(c,W,H,alt,gy-base,cx,t,life.climb||0,life.dim);c.globalAlpha=1}
 // stars wake up as the blue thins out
 const st=clamp((alt-3000)/5500,0,1)
 if(st>0)for(let i=0,n=90+Math.min(130,alt/90);i<n;i++){const x=(hash(i,1,5)*W*1.3-cx*.004+W*4)%W,y=(hash(i,2,5)*H*1.1+alt*.03)%H;c.globalAlpha=st*(.35+.65*hash(i,3,5))*(1-y/H*.8);if(i%9===0&&Math.sin(t*2+i)>-.3)sparkle(c,Math.round(x),Math.round(y),2);else out(c,x,y,1+i%2,1+i%2,'#eaf6ff')}
 if(alt>45000){const k=clamp((alt-45000)/80000,0,1);for(let i=0;i<120;i++){const u=hash(i,1,61),v=(hash(i,2,61)+hash(i,3,61)+hash(i,4,61))/3-.5;c.globalAlpha=k*(.25+.5*hash(i,5,61));out(c,((u*W*1.1-cx*.003)%W+W)%W,H*(.62-u*.62)+v*H*.42,1+i%2,1+i%2,['#b8c8ff','#ffe0f4','#d8b8ff','#ffffff'][i%4])}c.globalAlpha=1}
 c.globalAlpha=clamp((alt-60)/500,0,.55);if(c.globalAlpha>0){const x=Math.round(W*.80-cx*.002),y=Math.round(H*.17+alt*.012);ellipse(c,x,y,13,13,'#cfe6f8');ellipse(c,x-4,y-3,3,3,'#a9cbe8');ellipse(c,x+4,y+4,4,3,'#a9cbe8');ellipse(c,x+3,y-6,2,2,'#a9cbe8')}c.globalAlpha=1
 // far wisps
 clouds(c,W,H,t,wind,{wander:life.wander,gx,gy,base:ground-150,f:.10,drift:.5,cw:190,ch:62,min:0,seed:11,rate:a=>a>5000?0:a>1700?.05:a>260?.24:.5,draw:(x,y,q)=>{c.globalAlpha=.8;stamp(c,imgs['c'+Math.floor(q*5)],x,y,46+q*44);c.globalAlpha=1}})
 // horizons slide up from behind the roofs, then sink as the next one takes over
 if(alt>2600){aurora(c,W,H,alt,t);limb(c,W,H,alt,cx,t)}else if(alt>1180){const y=Math.round(H*along(alt,[[1200,1.03],[1480,.74],[2300,.70],[5000,.84]]));strip(c,imgs.cloudsea,cx,.05,y,716,W,H,'#8fb8e4')}
 if(alt>110&&alt<1800)strip(c,imgs.range,cx,.045,Math.round(H*along(alt,[[120,1.02],[420,.76],[800,.64],[1250,.76],[1600,1.05]])),724,W,H,'#9fb7c6');if(alt>300&&alt<1750){const y=H*along(alt,[[300,1.05],[520,.86],[1250,.88],[1650,1.1]]);strip(c,imgs.cloudbank,cx+200,.09,Math.round(y),560,W,H,'#cfe4f6');strip(c,imgs.cloudbank,cx,.14,Math.round(y+H*.09),760,W,H,'#dcecf9')}
 if(alt<900&&alt>7){strip(c,imgs.skyline,cx,.07,Math.round(H*along(alt,[[7,.80],[24,.68],[45,.62],[250,.58],[480,.72],[820,1.05]])),726,W,H,'#6fb4d3');for(let k=0;k<4;k++){const y=Math.round(H*along(alt,[[7,.86+k*.05],[24,.83+k*.05],[45,.80+k*.055],[250,.76+k*.06],[480,.90+k*.06],[820,1.25]]));if(y<H)strip(c,imgs['town'+k],cx+k*171,.09+k*.03,y,300+k*90,W,H,TOWN[k][1])}}
 if(alt>40&&alt<620)strip(c,imgs.blocks,cx,.16,Math.round(H*along(alt,[[45,1.03],[180,.78],[330,.80],[560,1.08]])),728,W,H,'#141f2c')
 // the cloud layers you fly past
 clouds(c,W,H,t,wind,{wander:life.wander,gx,gy,base:ground-120,f:.36,drift:2.6,cw:210,ch:150,min:0,seed:23,rate:a=>a<120?.4:a<1250?.27:a<1520?.95:a<6000?.05:0,draw:(x,y,q,a)=>{const w=62+q*q*130;stamp(c,a>140&&q>.5?imgs['cumulus'+Math.floor(q*8)%4]:imgs['c'+Math.floor(q*5)],x,y,w)}})
 if(cy*.34-120<H-ground){c.globalAlpha=.72*clamp(1-(alt-22)/22,0,1);repeat(c,imgs.cloudbank,-cx*.14,ground-160+cy*.34,670,88);c.globalAlpha=1;c.globalAlpha=clamp(1-(alt-9)/9,0,1);if(c.globalAlpha>0)out(c,0,ground-73+cy*.34,W,Math.max(0,cy*.21+20),'#cceaff');c.globalAlpha=1}
 if(ground+cy*.55-130<H){repeat(c,imgs.roof,-cx*.34,ground-118+cy*.55,668,64);out(c,0,ground-55+cy*.55,W,H,'#518d78')}
 if(ground+cy*.72-124<H){repeat(c,imgs.hood,-cx*.58-26,ground-124+cy*.72,805,95);out(c,0,ground-30+cy*.72,W,H,'#81b945')}
 if(gy-260>H)return
 yard(c,W,H,t,wind,gx,gy,cx,cy,ground,life)
}
// From here up the horizon bends. The cloud strip is laid along the curve column by column.
function limb(c,W,H,alt,cx,t){
 const y0=H*along(alt,[[2600,.70],[6000,.74],[12000,.79],[25000,.84],[100000,.82],[400000,.76],[900000,.70],[4e6,.62]]),bend=H*along(alt,[[2600,0],[5000,.012],[12000,.07],[25000,.13],[100000,.28],[400000,.5],[900000,.74],[2.4e6,.95]]),glow=clamp((alt-2600)/5000,0,1),im=imgs.cloudsea,step=8,space=clamp((alt-30000)/120000,0,1)
 const sea=[[127,171,221],[84,134,200],[48,96,172],[26,62,134]].map(q=>lerp3(q,[8,24,72],space*.55)).map(q=>'rgb('+q.map(Math.round).join()+')')
 for(let x=0;x<W;x+=step){
 const q=(x-W/2)/(W/2),y=Math.round(y0+q*q*bend+q*q*q*q*bend*.25);if(y-40>H)continue
 if(glow>0){c.fillStyle='rgba(90,180,255,'+(.17*glow)+')';c.fillRect(x,y-22,step,22);c.fillStyle='rgba(130,215,255,'+(.3*glow)+')';c.fillRect(x,y-9,step,9);c.fillStyle='rgba(224,250,255,'+(.85*glow)+')';c.fillRect(x,y-3,step,3)}
 c.drawImage(im,((Math.floor(x+cx*.03)%704)+704)%704,0,step,94,x,y,step,94);let Y=y+93;for(let k=0;k<4;k++){const h=k<3?46+k*26:H;c.fillStyle=sea[k];c.fillRect(x,Y,step,h);Y+=h}
 }
 if(space>.2)for(let i=0;i<70;i++){const x=((hash(i,4,41)*W*1.2-cx*.03)%W+W)%W,q=(x-W/2)/(W/2),y=y0+q*q*bend+100+hash(i,6,41)*H*.3;c.globalAlpha=(space-.2)*(.4+.4*Math.sin(t*1.5+i));out(c,x,y,1+i%2,1,'#ffd88a')}c.globalAlpha=1
}
function aurora(c,W,H,alt,t){
 const k=clamp((alt-8500)/5000,0,1)*(1-clamp((alt-90000)/90000,0,1));if(!k)return
 for(let x=0;x<W;x+=8){const n=Math.sin(x*.011+t*.35)+Math.sin(x*.027-t*.5)*.6;if(n<-.1)continue;const y=H*.62+Math.sin(x*.013+t*.2)*H*.05,h=(26+n*46)*(.7+.3*Math.sin(x*.19+t*1.7));for(let j=0;j<5;j++){c.globalAlpha=k*.36*(1-j/5)*Math.min(1,n+.3);out(c,x,y-h*(j+1)/2.4,6,h/2.4+1,['#4dffb0','#4dffb0','#3fd8d0','#7a7cff','#c05cff'][j])}}c.globalAlpha=1
}
function swayTree(c,img,x,y,w,h,k){ // shear in bands, roots stay planted
 const n=10,sh=img.height/n,dh=h/n
 for(let i=0;i<n;i++){const q=1-i/n,o=Math.round(k*q*q);c.drawImage(img,0,Math.round(i*sh),img.width,Math.ceil(sh),Math.round(x)+o,Math.round(y+i*dh),Math.round(w),Math.ceil(dh))}
}
function yard(c,W,H,t,wind,gx,gy,cx,cy,ground,life){
 gx=life.gx;cx=-gx+W*.4
 const z=ground+cy*.88,blow=wind*1.1
 repeat(c,imgs.fence,-cx*.88,z-76,72,39)
 out(c,0,z-38,W,H,'#9ac732')
 const width=760,X=gx*.88+W*.4*.12
 for(let i=Math.floor(-X/width)-1;i<=Math.floor((W-X)/width)+1;i++){
 const l=X+i*width
 for(const [k,w] of [[-.37,150],[.52,164],[-.47,116]]){const xx=l+k*width;if(xx>-150&&xx<W+100)swayTree(c,imgs.tree,xx-w/2,z-34-w,w,w,blow*1.5+Math.sin(t*1.3+k*9+i)*(1+Math.abs(wind)*.7)+life.blast*3*Math.sign(k))}
 stamp(c,imgs.mower,l-width*.2,z-58,43,26);stamp(c,imgs.bush,l+width*.36,z-72,68,37)
 }
 fenceBirds(c,X,z,t,life)
 repeat(c,imgs.grass,-cx+W*.0,gy-40,768,270);if(gy+229<H)out(c,0,gy+229,W,H,'#1f6038')
 for(let i=Math.floor((-gx-width)/width);i<=Math.floor((W-gx)/width)+1;i++){
 const left=gx+i*width;stamp(c,imgs.lawn,left-.412*width,gy-97,width,94)
 }
 // everything below reads the same wind as the flight model
 tufts(c,W,H,t,wind,gx,gy,life,-16,6,'#5fa52a','#a8db3a')
 windSign(c,gx+(cam.W<cam.H?(life.big?116:98):life.big?-190:-136),gy-10,t,wind,life)
 laundry(c,gx+206,gy-14,t,wind,life)
 for(let m=1;m<200;m++){const x=gx+(2.2+m*25)*M;if(x>W+20)break;if(x>-30)post(c,x,gy+4,m*25,m%4===0)}
 for(let i=Math.floor((-gx-width)/width);i<=Math.floor((W-gx)/width)+1;i++)for(const [k,w] of [[-.437,96],[.49,93],[-.377,70],[.547,70]]){const x=gx+width*k+i*width;if(x<-110||x>W)continue;swayTree(c,imgs.bush,x,gy+56-w*.64,w,w*.64,blow*.8+Math.sin(t*1.7+k*20)*.8);stamp(c,imgs.flowers,x+4+Math.round(Math.sin(t*2+k*8)*wind*.5),gy+44,w,24)}
}
function tufts(c,W,H,t,wind,gx,gy,life,y0,y1,lo,hi){
 const step=9;for(let i=Math.floor(-gx/step)-1;i<(W-gx)/step+1;i++){
 const r=hash(i,3,9),x=gx+i*step+r*6,y=gy+y0+hash(i,5,9)*(y1-y0+22),wx=i*step
 const push=life.blast*clamp(1-Math.abs(wx-20)/260,0,1)*Math.sign(wx-20)*9
 const lean=wind*1.25+Math.sin(t*(2.2+Math.abs(wind)*.5)-wx*.03)*(.6+Math.abs(wind)*.45)+push,h=5+r*5
 for(let b=-1;b<2;b++){const q=lean+b*1.4;c.fillStyle=b?lo:hi;for(let k=0;k<h;k+=2)c.fillRect(Math.round(x+b*2+q*(k/h)**1.6),Math.round(y-k*(1-Math.abs(push)*.05)),1,2)}
 }
}
function post(c,x,y,n,big){const h=big?22:15,w=big?26:21;out(c,x-2,y-h,4,h+2,dark);out(c,x-1,y-h,2,h+1,'#b06a30');out(c,x-w/2-1,y-h-8,w+2,12,dark);out(c,x-w/2,y-h-7,w,10,big?'#ffcf4a':'#e0a052');out(c,x-w/2,y-h-7,w,2,big?'#fff2a8':'#ffd08a');c.font='11px Jersey';c.fillStyle=dark;c.textAlign='center';c.fillText(n+'',Math.round(x),Math.round(y-h+2));c.textAlign='left'}
function windSign(c,x,y,t,wind,life){
 x=Math.round(x);y=Math.round(y)
 out(c,x-2,y-74,4,76,'#3b3142');out(c,x-1,y-74,2,75,'#e2dcae');out(c,x-3,y-77,6,5,ink);out(c,x-2,y-76,4,3,gold)
 const w=wind+life.blast*3,s=Math.sign(w)||1,f=Math.min(1,Math.abs(w)/3.6)
 // a slack sock hangs, a full one stands straight out
 let px0=x+s*2,py0=y-69,ang=(1-f)*1.35
 for(let j=0;j<17;j++){
 const a=ang*(.55+j*.03)+Math.sin(t*(4+f*7)-j*.55)*(.10+.05*j*(1-f*.6))
 px0+=Math.cos(a)*2.1*s;py0+=Math.sin(a)*2.1
 const h=Math.round(6-j*.2),on=Math.floor(j/3.4)%2===0
 out(c,px0-1,py0-h/2-1,4,h+2,ink)
 }
 px0=x+s*2;py0=y-69
 for(let j=0;j<17;j++){
 const a=ang*(.55+j*.03)+Math.sin(t*(4+f*7)-j*.55)*(.10+.05*j*(1-f*.6))
 px0+=Math.cos(a)*2.1*s;py0+=Math.sin(a)*2.1
 const h=Math.round(6-j*.2),on=Math.floor(j/3.4)%2===0
 out(c,px0-1,py0-h/2,3,h,on?'#d6352a':'#ffe3ba');out(c,px0-1,py0-h/2,3,Math.ceil(h/2),on?'#ff6440':'#ffffff')
 }
}
function laundry(c,x,y,t,wind,life){
 x=Math.round(x);y=Math.round(y);const L=112
 for(const k of [0,L]){out(c,x+k-2,y-60,5,62,dark);out(c,x+k-1,y-60,3,61,'#a8703c');out(c,x+k-1,y-60,1,61,'#e0a868');out(c,x+k-8,y-60,17,4,dark);out(c,x+k-7,y-59,15,2,'#c4854a')}
 const w=wind+life.blast*4,sag=q=>Math.round(Math.sin(q/L*Math.PI)*4)
 for(let q=0;q<L;q+=1)out(c,x+q,y-57+sag(q),1,1,'#f4efdc')
 const items=[[8,17,22,'#ff6a55','#c83a34','shirt'],[31,11,27,'#4c86e0','#2b559f','pants'],[48,20,17,'#fffbe8','#cfd6e4','towel'],[73,7,12,'#ffd04a','#d08a20','sock'],[84,18,22,'#5fd0a0','#2f9270','shirt']]
 for(const [o,wd,h,col,sh,kind] of items){
 const top=y-56+sag(o+wd/2)
 for(let j=0;j<h;j++){
 const k=j/h,off=Math.round(w*2.3*k**1.4+Math.sin(t*(3+Math.abs(w))-j*.28+o)*k*(1+Math.abs(w)*.7)),lift=Math.round(Math.min(j*.35,Math.abs(w)*k*k*1.6))
 let a=0,b=wd;if(kind==='shirt'&&j>6){a=4;b=wd-4}if(kind==='sock'&&j>8){b=wd+4}
 out(c,x+o+a+off,top+j-lift,b-a,1,col);out(c,x+o+b-3+off,top+j-lift,3,1,sh)
 if(kind==='pants'&&j>9)out(c,x+o+5+off,top+j-lift,1,1,sh);if(kind==='towel'&&(j===4||j===12))out(c,x+o+off,top+j-lift,wd,1,'#ff8a9a')
 }
 out(c,x+o+2,top-2,1,4,'#8a5428');out(c,x+o+wd-3,top-2,1,4,'#8a5428')
 }
}
function fenceBirds(c,X,z,t,life){
 for(let i=0;i<4;i++){
 const home=[-122,-104,86,262][i],q=life.scare>=0?Math.max(0,life.scare-i*.07):0,d=i<2?-1:1
 if(q>3.2)continue
 let x=X+home+d*q*q*22+d*q*46,y=z-78-q*58-q*q*12
 if(!q)y-=Math.sin(t*.9+i*4)>.93?3*Math.abs(Math.sin(t*14)):0
 x=Math.round(x);y=Math.round(y);const f=q?Math.sin(t*34+i)>0:false,B=['#5a4636','#7a5c44','#4c5a70','#6a4a3a'][i]
 out(c,x-4,y-4,8,5,ink);out(c,x-3,y-4,6,4,B);out(c,x+d*3-1,y-7,4,4,ink);out(c,x+d*3,y-6,2,2,B);out(c,x+d*5,y-5,2,1,'#ffb03a');out(c,x-2,y-1,4,1,'#e8d4b8')
 if(q){out(c,x-6,f?y-8:y,5,2,B);out(c,x+2,f?y-8:y,5,2,B)}
 }
}
// Things that live in the sky at a fixed height, so the climb has landmarks.
function skyLife(c,W,H,t,wind,gx,gy,life){
 const at=(x,y)=>[Math.round(gx+x*M),Math.round(gy-warp(y)*M)]
 const seen=(x,y,m=90)=>x>-m&&x<W+m&&y>-m&&y<H+m
 for(let i=-1;i<8;i++){ // toy balloons
 const [x,y]=at(8+i*34+Math.sin(t*.4+i)*1.2,16+((i*37+60)%46));if(seen(x,y)){stamp(c,imgs.balloon,x,y,16,29);ellipse(c,x+8,y+8,7,8,ink);ellipse(c,x+8,y+8,6,7,['#fc5153','#ffc43a','#4aa8f4','#b06ae0'][(i+4)%4]);out(c,x+4,y+4,2,4,'#ffffffaa')}
 }
 for(let i=0;i<5;i++){ // kites strain on the same wind
 const [x,y]=at(26+i*70+wind*2+Math.sin(t*.9+i)*1.4,39+i%2*5+Math.cos(t*1.3+i)*.8);if(seen(x,y,200)){stamp(c,imgs.kite,x,y,29,46);for(let k=0;k<26;k++)out(c,x+14-k*3*Math.sign(wind||1),y+30+k*7+k*k*.12,1,2,'#ffffff99')}
 }
 for(let i=0;i<5;i++){const [x,y]=at((((40+i*160+(life.wander||0)*.35)%800+800)%800)-60,150+i*31);if(seen(x,y)){stamp(c,imgs.airballoon,x,y+Math.sin(t*.6+i)*3,54)}}
 for(let i=0;i<7;i++){ // flocks
 const dir=i%2?1:-1,[x,y]=at((((t*(3.2+i*.3)*dir+i*97)%420)+420)%420-90,22+i*23)
 if(seen(x,y,80))for(let k=0;k<5;k++){const s=k%2?1:-1,m=Math.ceil(k/2),X=x-dir*m*11,Y=y+s*m*6+m*3,f=Math.sin(t*8+k*.8+i)>0;out(c,X-1,Y,3,2,'#33415c');out(c,X-5,Y+(f?-2:1),4,1,'#33415c');out(c,X+2,Y+(f?-2:1),4,1,'#33415c')}
 }
}

// Higher up the neighbours change. Parallax keeps them on screen long enough to wave.
function highLife(c,W,H,t,gx,gy,alt){
 if(alt<1700||alt>3e7)return
 const f=.22,ox=gx*f,oy=H*.5+(gy-H*.5)*f,cw=620,ch=330,j1=Math.ceil((oy+120)/ch),j0=Math.floor((oy-H-120)/ch)
 for(let j=j0;j<=j1;j++)for(let i=Math.floor((-ox-200)/cw);i<=(W-ox+200)/cw;i++){
 const h=hash(i,j,91);if(h>.42)continue;const at=unwarp(j*ch/M/f),q=hash(i,j,92)
 const x=Math.round(ox+(i+.15+q*.7)*cw+Math.sin(t*.3+q*9)*14),y=Math.round(oy-(j+hash(i,j,93)*.8)*ch);if(at<1700)continue
 if(at<9000){if(h<.24)balloonHi(c,x,y,t,q);continue}
 if(h<.2||at<30000){const k=(t*.42+q*7)%1.8;if(k<1){const l=60*(1-k);c.globalAlpha=1-k;seg(c,x+k*190,y+k*95,x+k*190-l,y+k*95-l*.5,2,'#fff4c0');c.globalAlpha=1}continue}
 if(at>330000&&h>.3){ // a station with its lights on
 px(c,x-34,y-2,69,5,ink);px(c,x-33,y-1,67,3,'#a8b8cc');for(const d of [-1,1])for(let n=0;n<2;n++)for(const e of [-1,1]){const X=x+d*(20+n*11);px(c,X-4,y+(e>0?4:-19),9,16,ink);px(c,X-3,y+(e>0?5:-18),7,14,n?'#d89a3a':'#f0bc58');px(c,X,y+(e>0?5:-18),1,14,'#8a5a20')}
 px(c,x-9,y-7,19,15,ink);px(c,x-8,y-6,17,13,'#e4ecf4');px(c,x-8,y+3,17,4,'#8a9ab2');for(let n=0;n<3;n++)px(c,x-6+n*5,y-3,3,3,Math.sin(t*2+n+q*9)>-.4?'#ffe28a':'#4a5a78');continue}
 if(at>90000&&h>.36){px(c,x-20,y,40,6,ink);px(c,x-19,y+1,38,3,'#9fb4cc');px(c,x-13,y+4,26,3,'#5c7088');ellipse(c,x,y-4,9,8,ink);ellipse(c,x,y-4,8,7,'#8ff0d0');px(c,x-3,y-7,6,6,'#7a8296');px(c,x+2,y-6,3,2,'#ffb03a');px(c,x-1,y-6,1,1,ink);for(let n=0;n<4;n++)px(c,x-15+n*9,y+4,3,2,Math.floor(t*6)%4===n?'#fff':'#ff6ad0');continue} // a pigeon with better technology
 for(const d of [-1,1])for(let n=0;n<3;n++){px(c,x+d*(9+n*8)-4,y-5,8,11,ink);px(c,x+d*(9+n*8)-3,y-4,6,9,n%2?'#2f6ad0':'#4a92f0')}px(c,x-6,y-7,12,15,ink);px(c,x-5,y-6,10,13,'#ffd45c');px(c,x-5,y-6,3,13,'#fff2b0');px(c,x-1,y-13,2,7,'#dfe8f0');if(Math.sin(t*5+q*9)>.6)px(c,x-1,y-15,3,3,'#ff5a4a')
 }
}
function balloonHi(c,x,y,t,q){ellipse(c,x,y,17,19,ink);ellipse(c,x,y,16,18,'#dfe9f2');ellipse(c,x-4,y-5,8,9,'#ffffff');for(let k=0;k<16;k+=2)px(c,x+Math.sin(t+k*.2)*2,y+20+k,1,1,'#fff');px(c,x-5,y+36,11,9,ink);px(c,x-4,y+37,9,7,'#c98f4e');px(c,x-1,y+37,2,7,'#f4e0b0');if(Math.sin(t*4+q*7)>.5)px(c,x+3,y+38,2,2,'#ff4a3a')}
// An ellipse seen nearly edge-on, square to the direction of flight. half: 0 far side, 1 near side.
function hoop(c,x,y,a,r,th,col,half,flat=.26,gap=0,spin=0){
 const n=Math.max(16,Math.ceil(r*1.5)),ux=Math.cos(a),uy=-Math.sin(a);c.fillStyle=col
 for(let i=0;i<=n;i++){const q=(half===1?0:Math.PI)+i/n*(half===undefined?Math.PI*2:Math.PI);if(gap&&Math.sin(q*gap+spin)>.55)continue;const s=Math.cos(q)*r,l=-Math.sin(q)*r*flat;c.fillRect(Math.round(x-uy*s+ux*l-th/2),Math.round(y+ux*s+uy*l-th/2),th,th)}
}
function gatesDraw(c,b,gx,gy,s0,t,half){
 for(const g of b.gates){const age=g.done?(b.t-(g.at??=b.t)):0;if(age>.5)continue
 const x=gx+(g.x+s0.x)*M,y=gy-(g.y+s0.y)*M;if(x<-260||y<-260||x>c.canvas.width+260||y>c.canvas.height+260)continue
 if(g.body){if(!half)worldAhead(c,g,x,y,t,age);continue}
 const r=g.r*M*.62*(1+(g.hit?age*3:0));c.globalAlpha=g.done?(g.hit?1-age*2:.25):1
 hoop(c,x,y,g.a,r+3,9,ink,half);hoop(c,x,y,g.a,r,6,g.hit?'#8dff8a':'#2ed8e8',half);hoop(c,x,y,g.a,r,3,'#f4ffff',half,.26,6,t*7)}c.globalAlpha=1
}
// A world to lean toward: the arc shows how close is close enough.
function worldAhead(c,g,x,y,t,age){const im=imgs['b_'+g.body],w=g.body==='saturn'?150:112,h=Math.round(w*im.height/im.width),R=g.r*M*.5;c.globalAlpha=g.done&&!g.hit?.45:1;if(g.body==='hole')disk(c,x,y,70,t);c.drawImage(im,Math.round(x-w/2),Math.round(y-h/2),w,h);c.globalAlpha=(g.hit?1-age*2:.55)*(g.done&&!g.hit?.3:1);const n=40,rr=R*(1+(g.hit?age*2.4:0));for(let i=0;i<n;i++){const a=i/n*6.283+t*1.6;if(i%5<3)out(c,x+Math.cos(a)*rr-1,y+Math.sin(a)*rr-1,3,3,g.hit?'#8dffb8':'#ffe28a')}c.globalAlpha=1}
// Air condenses into a cone just before the barrier breaks, then trails as a wake.
function vapour(c,x,y,b,t,L){
 const m=b.Mn||0,k=Math.exp(-(((m-.98)/.075)**2))*clamp(1-b.y/13000,.25,1),ux=Math.cos(b.a),uy=-Math.sin(b.a)
 if(k>.04)for(let i=0;i<13;i++){const d=L*(.35-i*.09),r=10+i*(6.5+1.2*Math.sin(t*30+i));c.globalAlpha=k*.5*(1-i/15);hoop(c,x+ux*d,y+uy*d,b.a,r,i%2?4:3,i%3?'#eefaff':'#ffffff',undefined,.3)}
 if(m>1.06){const w=Math.asin(1/m);c.globalAlpha=clamp((m-1.06)*3,0,.5);for(const s of [-1,1])for(let i=0;i<34;i++){const d=i*7,q=b.a+Math.PI+s*w,X=x+ux*L*.62+Math.cos(q)*d,Y=y+uy*L*.62-Math.sin(q)*d;if((i+Math.floor(t*40))%4)px(c,X,Y,3,2,'#dff4ff')}}
 c.globalAlpha=1
}

// The shock itself: a lit disc of air with a hard rim that splits the light, and a ring of bent sky.
function shockwave(c,x,y,a,r,k,th,flat,warm){
 c.save();c.translate(x,y);c.rotate(Math.PI/2-a);c.scale(1,flat);const g=c.createRadialGradient(0,0,r*.35,0,0,r);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.72,'rgba(214,244,255,'+(.12*k)+')');g.addColorStop(.94,warm?'rgba(255,214,250,'+(.5*k)+')':'rgba(196,240,255,'+(.5*k)+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore()
 c.globalAlpha=Math.min(1,k*1.3);const t=Math.max(2,Math.round(th*k));hoop(c,x,y,a,r+t*.9,Math.max(2,t-1),warm?'#ff86e0':'#5ab8ff',undefined,flat);hoop(c,x,y,a,r-t*.9,Math.max(2,t-2),warm?'#ffe08a':'#b48cff',undefined,flat);hoop(c,x,y,a,r,t,'#ffffff',undefined,flat)
 const ux=Math.cos(a),uy=-Math.sin(a);for(let i=0;i<22;i++){const q=i/22*Math.PI*2+.13*(i%3),l=r*(.10+.10*(i%4)),s=Math.cos(q),e=Math.sin(q)*flat,X=-uy*s+ux*e,Y=ux*s+uy*e;c.globalAlpha=k*.7;seg(c,x+X*(r+6),y+Y*(r+6),x+X*(r+6+l),y+Y*(r+6+l),2,'#ffffff')}
 c.globalAlpha=1
}
function bendAir(c,x,y,a,r,k,flat,W,H){
 if(r<30)return;const z=1+.055*k;c.save();c.beginPath();c.save();c.translate(x,y);c.rotate(Math.PI/2-a);c.scale(1,flat);c.arc(0,0,r*1.16,0,7);c.moveTo(r*.8,0);c.arc(0,0,r*.8,0,7,true);c.restore();c.clip('evenodd');c.drawImage(c.canvas,0,0,W,H,x-x*z,y-y*z,W*z,H*z);c.restore()
}

// ---- particles (world pixels, y up) ----------------------------------------------
const bits=[]
function spawn(o){if(bits.length>620)bits.splice(0,40);bits.push(Object.assign({x:0,y:0,u:0,v:0,life:.5,max:0,size:2,grow:0,g:0,drag:0,col:'#fff',kind:'px'},o));const b=bits.at(-1);b.max=b.life}
function stepBits(dt,wind,dx=0,dy=0){
 let n=0
 for(const b of bits){
 if(b.delay>0){b.delay-=dt;if(b.follow){b.x+=dx*b.follow;b.y+=dy*b.follow}bits[n++]=b;continue}
 b.life-=dt;if(b.life<=0)continue
 if(b.follow){b.x+=dx*b.follow;b.y+=dy*b.follow}
 const k=Math.exp(-b.drag*dt);b.u=(b.u-(b.air?wind*M:0))*k+(b.air?wind*M:0);b.v=b.v*k-b.g*dt;b.x+=b.u*dt;b.y+=b.v*dt;b.size=Math.max(.6,b.size+b.grow*dt)
 if(b.kind==='blade')b.x+=Math.sin(b.life*13+b.max*9)*24*dt
 if(b.y<(b.floor??-9)&&b.v<0&&b.g){if(b.kind==='drop'){b.kind='splash';b.life=Math.min(b.life,.14);b.max=.14;b.u=b.v=b.g=0}else{b.y=b.floor??-9;b.v*=-.3;b.u*=.5}}
 bits[n++]=b
 }
 bits.length=n
}
function drawBits(c,gx,gy,front){
 for(const b of bits){if(!!b.front!==front||b.delay>0)continue
 const x=gx+b.x,y=gy-b.y;if(x<-60||y<-60||x>c.canvas.width+60||y>c.canvas.height+60)continue
 const k=b.life/b.max;c.globalAlpha=(b.alpha??1)*Math.min(1,k*(b.fade??3))
 if(b.kind==='text'){const f=Math.round((b.fs||14)*cam.z);c.font=f+'px Jersey';c.textAlign='center';const s=k>.86?1+(k-.86)*4:1;c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);c.lineWidth=3*cam.z;c.lineJoin='round';c.strokeStyle=ink;c.strokeText(b.text,0,0);c.fillStyle=b.col;c.fillText(b.text,0,0);c.restore();c.textAlign='left'}
 else if(b.kind==='shock')hoop(c,x,y,b.a,b.size,b.th,b.col,undefined,b.flat||.3)
 else if(b.kind==='wave'){if(b.bend)bendAir(c,x,y,b.a,b.size,k*b.bend,b.flat,world.w,world.h);shockwave(c,x,y,b.a,b.size,k,b.th,b.flat,b.warm)}
 else if(b.kind==='puff'){const r=Math.max(1,Math.round(b.size/2));ellipse(c,Math.round(x),Math.round(y),r,r,b.col);if(r>2)ellipse(c,Math.round(x-r*.25),Math.round(y-r*.3),Math.max(1,r-2),Math.max(1,r-2),b.hi||b.col)}
 else if(b.kind==='drop'){const s=Math.hypot(b.u,b.v)||1,l=Math.min(8,1+s*.018);out(c,x,y,b.size,b.size,b.col);out(c,x-b.u/s*l,y+b.v/s*l,Math.max(1,b.size-1),Math.max(1,b.size-1),'#dff8ff')}
 else if(b.kind==='splash'){const w=2+(1-k)*6;out(c,x-w,y,2,1,'#cdf4ff');out(c,x+w,y,2,1,'#cdf4ff');out(c,x,y-2*k,1,2,'#cdf4ff')}
 else if(b.kind==='ring'){const r=b.size,n=Math.ceil(r*1.6);c.fillStyle=b.col;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;c.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r*(b.flat||1)),2,2)}}
 else if(b.kind==='blade'){const f=Math.sin(b.life*19)>0;out(c,x,y,f?4:2,f?1:3,b.col)}
 else if(b.kind==='streak'){const s=Math.hypot(b.u,b.v)||1;seg(c,x,y,x-b.u/s*b.len,y+b.v/s*b.len,1,b.col)}
 else out(c,x-b.size/2,y-b.size/2,b.size,b.size,b.ramp?b.ramp[Math.min(b.ramp.length-1,Math.floor((1-k)*b.ramp.length))]:b.col)
 }
 c.globalAlpha=1
}
// ---- air lines, only as strong as the speed that makes them ---------------------
const air=[];for(let i=0;i<34;i++)air.push({x:Math.random(),y:Math.random(),d:.6+Math.random()*1.1})
function airLines(c,W,H,dt,vx,vy,speed,rho){
 const k=clamp((speed-16)/90,0,1)*rho;if(k<=0)return
 const n=Math.ceil(air.length*(.2+.45*k)),l=clamp(speed*.42,6,70)
 for(let i=0;i<n;i++){const a=air[i];a.x-=vx*M*a.d*dt/W;a.y+=vy*M*a.d*dt/H
 if(a.x<-.15||a.x>1.15||a.y<-.15||a.y>1.15){a.x=((a.x+.15)%1.3+1.3)%1.3-.15;a.y=((a.y+.15)%1.3+1.3)%1.3-.15;if(Math.random()<.5)a.x=Math.random();else a.y=Math.random()}
 // keep the middle clear so the rocket stays readable
 const q=Math.hypot(a.x-.5,a.y-.5);c.globalAlpha=clamp((q-.13)*2.6,0,1)*(.16+.5*k)*Math.min(1,a.d);const L=l*a.d
 seg(c,a.x*W,a.y*H,a.x*W-vx/speed*L,a.y*H+vy/speed*L,a.d>1.2?2:1,'#f2fcff')}
 c.globalAlpha=1
}

// ---- frame -------------------------------------------------------------------------
const world=surface(1500,1200),rocketAt={x:0,y:0}
function rocketPx(b,p){const a=p.angle*rad,s=seat(a);return b?{x:(s.x+b.x)*M,y:(s.y+(b.py??b.y))*M}:{x:s.x*M,y:s.y*M}}
function label(c,txt,x,y,col,size=13,align='left'){const f=Math.round(size*cam.z);c.font=f+'px Jersey';c.textAlign=align;c.lineJoin='round';c.lineWidth=Math.max(2,3*cam.z);c.strokeStyle=ink;c.strokeText(txt,x,y);c.fillStyle=col;c.fillText(txt,x,y);c.textAlign='left'}
function render(target,SW,SH,s){ // s: the presentation state built in app.js
 const {p,b,mode,t,dt,wind,vis,life}=s,W=cam.VW,H=cam.VH
 if(world.width<W+4||world.height<H+4){world.width=Math.max(world.width,W+4);world.height=Math.max(world.height,H+4)}
 const c=world.getContext('2d');world.w=W+2;world.h=H+2;c.imageSmoothingEnabled=false
 const [qx,qy]=shakeOf(p,t)
 // whole pixels here, the remainder moves the finished picture: smooth scrolling, still sharp
 const fx=W/2-cam.x+qx,fy=H/2+cam.y+qy,gx=Math.floor(fx),gy=Math.floor(fy),W2=W+2,H2=H+2
 const alt=Math.max(0,unwarp((cam.y-H*.25)/M));life.dim=p.dim;life.climb=b&&!b.down?b.uy:0
 c.save();c.beginPath();c.rect(0,0,W2,H2);c.clip()
 life.gx=gx;background(c,W2,H2,t,wind,gx,gy,alt,life)
 skyLife(c,W2,H2,t,wind,gx,gy,life);highLife(c,W2,H2,t,gx,gy,alt)
 // punching through the deck
 const fog=clamp(1-Math.abs(alt-1400)/130,0,1)*.5;if(fog>0){c.globalAlpha=fog;c.fillStyle='#f2f9ff';c.fillRect(0,0,W2,H2);c.globalAlpha=1}
 const r=rocketPx(b,p),h0=seat(p.angle*rad).y,a0=p.angle*rad
 // heights worth beating, drawn in the world itself
 if(b||mode==='ready')for(const [h,name,best] of s.lines){
 const y=gy-Math.round((h0+warp(h))*M);if(y<(phone?H*.13:14)||y>H-8)continue
 const col=best?gold:'#ffffff';c.globalAlpha=best?.85:.5;for(let i=((gx%12)+12)%12-12;i<W2;i+=12)out(c,i,y,best?7:5,best?2:1,col);c.globalAlpha=1
 label(c,name+'  '+metres(h).replace('.0 m',' m'),b?W-Math.round(phone&&W>H?(safeRight+92)*cam.H/innerHeight:54*cam.z):W2-10,y-3,best?gold:'#fff',12,'right')
 }
 // last flight, for comparison
 if(s.ghost.length&&!s.shop&&alt<140)for(let i=0;i<s.ghost.length;i+=2){const x=gx+s.ghost[i],y=gy-s.ghost[i+1];if(x<0||x>W2||y<0||y>H2||b&&(i/2)%2)continue;c.globalAlpha=b?.34:.3;out(c,x,y,2,2,'#fff')}
 c.globalAlpha=1
 if(p.far>5){const x=gx+(p.far)*M+h0;if(x>-20&&x<W2+20){out(c,x-1,gy-34,3,38,ink);out(c,x,gy-34,1,37,'#fff');for(let i=0;i<9;i++)out(c,x+2,gy-34+i,Math.round(17-Math.abs(i-4)*2+Math.sin(t*6-i*.6)),1,i<2?'#fff0a0':gold)}}
 drawBits(c,gx,gy,false)
 if(gy<H2+260){
 drawKid(c,gx-(p.era>2?142:p.era?126:86),gy,vis.kid)
 ;(p.era>2?drawGate:p.era?drawPad:drawLauncher)(c,gx,gy,a0+vis.recoil,p,vis.rig)
 }
 for(const k of s.coins){
 if(k.hit)continue
 const kx=k.x,ky=k.y,x=gx+(kx+seat(a0).x)*M,y=gy-(ky+h0)*M+Math.sin(t*3+k.x)*2
 if(x<-20||y<-20||x>W2+20||y>H2+20)continue
 if(k.can){const q=Math.round(x),v=Math.round(y);if(!p.dim){c.globalAlpha=.3+.15*Math.sin(t*5);ellipse(c,q,v,14,14,'#6cf4ff');c.globalAlpha=1}out(c,q-6,v-10,12,20,ink);out(c,q-5,v-9,10,18,'#2e7ae0');out(c,q-5,v-9,3,18,'#9cd8ff');out(c,q-5,v-9,10,2,'#e9eff4');out(c,q-5,v+7,10,2,'#aebccc');out(c,q-3,v-3,6,5,'#fff');out(c,q-1,v-5,2,9,'#fff');continue}
 const w=Math.max(4,17*Math.abs(Math.cos(t*2.6+k.x*.65)));stamp(c,imgs.coin,x-w*.5,y-8,w,17)
 if(!p.dim&&Math.cos(t*4+k.x*5)>.72)sparkle(c,Math.round(x)+5,Math.round(y)-6,3)
 }
 // where this charge is about to send it
 if(!b&&s.path&&!s.shop)for(let i=0;i<s.path.length;i+=2){const k=i/s.path.length,x=gx+s.path[i],y=gy-s.path[i+1];c.globalAlpha=clamp(1.15-k,0,1)*(mode==='charge'?1:.75);const z=k<.4?2:1;ellipse(c,Math.round(x),Math.round(y)+1,z,z,'#1c5a92');ellipse(c,Math.round(x),Math.round(y),z,z,mode==='charge'&&s.charge>.9?'#8dff8a':'#fffedd')}
 c.globalAlpha=1
 const s0=seat(a0);if(b&&b.gates.length)gatesDraw(c,b,gx,gy,s0,t,0)
 for(const d of s.debris)drawDebris(c,d,gx,gy,p)
 if(b&&!b.down&&b.Mn>.8)vapour(c,gx+r.x,gy-r.y,b,t,p.era?82:46)
 const v=vis.rocket,sc=v.scale||1,X=gx+r.x,Y=gy-r.y
 if(b&&b.y>=1e5){tunnel(c,W2,H2,X,Y,v.tunnel||0,t,p.era===4)}
 if(b&&b.edge)edgeArt(c,W2,H2,X,Y,b,t)
 else if(b&&b.deep&&mode==='fly'){if(b.c.fold){if(b.cells>0||b.q>0)foldRing(c,X,Y,b.q,b.c.fold.band,'#8ad0ff',t,.8+.2*sc)}else strainArc(c,X,Y,b.strain,b.c.surf.band,t,b.lit,b.numb>0,.8+.2*sc)}
 ;(p.era>2?drawFar:p.era?drawShip:drawRocket)(c,X+v.dx,Y-v.dy,(b?b.a:a0+vis.recoil)+v.tilt,p,v,v.sx*sc,v.sy*sc)
 s.drones.forEach((d,i)=>drawDrone(c,gx+r.x+d.x,gy-r.y-d.y,t,i,d.job>0))
 if(b&&b.gates.length)gatesDraw(c,b,gx,gy,s0,t,1)
 drawBits(c,gx,gy,true)
 if(b&&mode==='fly'&&!p.motion)airLines(c,W2,H2,dt,b.ux,b.uy,Math.hypot(b.ux,b.uy),b.deep?0:.35+.65*Math.exp(-Math.max(0,b.y)/2e4))
 // front blades overlap the launcher's feet
 if(gy<H2+40)tufts(c,W2,H2,t,wind,gx,gy,life,8,20,'#3f8c2c','#86c930')
 for(const m of life.motes){const x=gx+m.x,y=gy-m.y;out(c,x,y,1,1,'#fffbd0');if(m.big)out(c,x+1,y,1,1,'#fffbd0')}
 c.restore()
 const k=SH/H;target.imageSmoothingEnabled=false
 target.drawImage(world,0,0,W2,H2,(fx-gx-1)*k,(fy-gy-1)*k,W2*k,H2*k)
 return k
}
// ---- altimeter: the first metres are roomy, the rest folds up ------------------------
const alti={cap:60},short=n=>dist(n,1)
function altimeter(c,W,H,b,p,dt,U){
 if(phone&&W>H)U*=1.45
 const x=W-(phone&&W>H?Math.max(14,safeRight*cam.H/innerHeight/U-2):14)*U,bottom=H*(W<H?(phone?.70:.60):phone?.62:.80),height=H*(W<H?(phone?.40:.30):phone?.40:.52),top=Math.max(p.high,b.peak),next=marks.find(m=>m[0]>top)||[top*1.3]
 alti.cap=Math.exp(mix(Math.log(alti.cap),Math.log(next[0]*1.04),ease(dt,.5)))
 const big=alti.cap>4e4,pos=n=>Math.round(bottom-height*(big?clamp(Math.log10(1+n/50)/Math.log10(1+alti.cap/50),0,1):Math.pow(clamp(n/alti.cap,0,1),.62))),R=(q,y,w,h,col)=>out(c,q,y,Math.max(1,w),Math.max(1,h),col),u=U
 c.save();c.globalAlpha=.92
 R(x-4*u,bottom-height-2*u,8*u,height+4*u,ink);R(x-2*u,bottom-height,4*u,height,'#2c4670')
 const v=pos(Math.max(0,b.y));R(x-2*u,v,4*u,bottom-v,'#47e0e8');R(x-2*u,v,1.4*u,bottom-v,'#c8ffff')
 c.textAlign='right';c.lineJoin='round';let last=1e9
 for(const m of marks){if(m[0]>alti.cap*1.02)break;const y=pos(m[0]),done=m[0]<=b.peak;R(x-6*u,y,12*u,1.4*u,done?gold:'#b3ebff');if(last-y<13*u)continue;last=y
 c.font=Math.round(12*u)+'px Jersey';c.lineWidth=3*u;c.strokeStyle=ink;c.strokeText(short(m[0]),x-10*u,y+4*u);c.fillStyle=m===next?'#fff':done?gold:'#b9dcf4';c.fillText(short(m[0]),x-10*u,y+4*u)}
 if(p.high){const y=pos(p.high);R(x-8*u,y-1*u,16*u,2.4*u,gold);R(x+5*u,y-4*u,3*u,8*u,gold)}
 for(let i=0;i<6;i++){R(x-(11-i)*u,v-(6-i)*u,1.2*u,(12-2*i)*u,ink)}for(let i=1;i<5;i++)R(x-(10.4-i)*u,v-(4.6-i)*u,1.2*u,(9.2-2*i)*u,'#fff')
 c.restore()
}
