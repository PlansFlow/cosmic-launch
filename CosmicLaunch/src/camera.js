// The camera holds an offset from the rocket, so tracking never lags with frame rate.
// Speed pushes the view ahead, acceleration lets the rocket surge inside the frame.
const cam={x:0,y:0,z:.86,ox:0,oy:0,trauma:0,kick:0,VW:640,VH:400,W:640,H:400,ax:0,ay:0,free:true}
const ease=(dt,tau)=>1-Math.exp(-dt/tau)
function baseH(){return cam.W<cam.H?540:400}
function steerCamera(dt,o){ // o: mode, charge, shop, rocket{x,y,vx,vy,ax,ay} in px, speed m/s, calm, still
 const tall=cam.W<cam.H,B=baseH()
 let z,tx,ty,fx=.393,fy=.715
 if(tall){fx=phone?(o.big?.5:.44):.36;fy=phone?(innerHeight/innerWidth<1.9?.555:.60):.62}else if(phone){fx=.44;fy=.70}
 const yard=o.mode==='ready'||o.mode==='charge'
 if(yard){
 z=o.shop?(tall?(o.big?1.28:.98):(o.big?.92:.60)):(o.big?(tall?1.12:1.02):(tall?.92:.88))-(o.calm?0:.10*o.charge**1.5)
 if(o.shop){fx=tall?(phone?.48:.40):phone?.22:.20;fy=tall?(phone?.312:.335):.80}
 if(o.big>1)z*=o.shop?1.2:1.2
 cam.z+=(z-cam.z)*ease(dt,o.shop?.16:.24)
 setView(B)
 tx=cam.VW*(.5-fx)+(o.shop?0:o.charge*5);ty=cam.VH*(fy-.5)+(o.shop?0:o.charge*4)
 if(cam.free){cam.x=tx;cam.y=ty;cam.free=false}
 cam.x+=(tx-cam.x)*ease(dt,.2);cam.y+=(ty-cam.y)*ease(dt,.2)
 cam.ox=cam.x-o.rocket.x;cam.oy=cam.y-o.rocket.y;cam.ax=cam.ay=0
 }else{
 const r=o.rocket,s=clamp(o.speed/(o.big?190:120),0,1),fly=o.mode==='fly'
 z=o.calm?(o.big?1.3:1.05):fly?(o.big?1.18+.95*s**.7:1+.95*s**.8):(o.big?1.05:.92)
 if(o.big>1)z*=1.12;if(o.deep)z=o.calm?1.4:mix(1.55,2.15,s);if(o.edge)z=1.45
 cam.z+=(z-cam.z)*ease(dt,z>cam.z?.34:fly?.95:.45)
 setView(B)
 cam.ax+=(r.ax-cam.ax)*ease(dt,.07);cam.ay+=(r.ay-cam.ay)*ease(dt,.07)
 const look=o.calm?0:.34,lag=o.calm?0:.024
 const warpUp=Math.max(0,r.vy)>0&&o.deep?.5:1;tx=clamp(r.vx*look*warpUp-cam.ax*lag,-.25*cam.VW,.25*cam.VW);ty=clamp(r.vy*look-cam.ay*lag,-.25*cam.VH,(tall?.13:.165)*cam.VH)
 if(!fly){tx=0;ty=0}
 // For a heartbeat the camera stays with the launcher and the rocket leaves it behind.
 if(fly&&!o.calm){const f=clamp(o.air/.42,0,1),slip=(1-f*f*(3-2*f))*dt;cam.ox-=r.vx*slip;cam.oy-=r.vy*slip}
 if(fly){cam.ox=clamp(cam.ox,-.36*cam.VW,.36*cam.VW);cam.oy=clamp(cam.oy,-.30*cam.VH,.36*cam.VH)}
 const k=o.air<.12?0:ease(dt,o.air<.9?.36:.42);cam.ox+=(tx-cam.ox)*k;cam.oy+=(ty-cam.oy)*k
 cam.x=r.x+cam.ox;cam.y=r.y+cam.oy
 // never look under the lawn
 const low=cam.VH*(tall?(phone?.10:.14):.215);if(cam.y<low){cam.y=low}
 }
 cam.trauma=Math.max(0,cam.trauma-1.9*dt);cam.kick*=Math.exp(-dt/.09)
}
function setView(B){cam.VH=2*Math.round(B*cam.z/2);cam.VW=2*Math.round(cam.VH*cam.W/cam.H/2)}
function shakeOf(p,t){if(p.motion)return [0,0];const k=cam.trauma**2*p.shake*.11*cam.z;return [k*(Math.sin(t*61)+.5*Math.sin(t*113+1)),k*(Math.sin(t*73+2)+.5*Math.sin(t*127))+cam.kick]}
