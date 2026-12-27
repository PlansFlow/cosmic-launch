// What a phone needs beyond layout: thumbs, sheets and the Taptic Engine.
const coarse=matchMedia('(pointer:coarse)').matches,phone=coarse&&Math.min(screenW(),screenH())<600
function screenW(){return window.innerWidth||400}
function screenH(){return window.innerHeight||400}
let safeRight=0
// Swift listens on `haptic`. In a browser there is no bridge and every call is a no-op.
const haptics=(()=>{
 const port=window.webkit?.messageHandlers?.haptic,last={};let level=-1,at=0,lit=0
 const send=m=>{try{port.postMessage(m)}catch{}}
 // sound name -> [kind, strength, shortest gap in ms]
 const MAP={ratchet:['tick',.5,30],lamp:['tick',.6,40],aim:['tick',.4,30],ready:['rigid',.8],release:['heavy',1],cork:['rigid',1],perfect:['success'],ignite:['medium',.9,90],cut:['soft',.5,90],empty:['warning'],coin:['light',.55,55],can:['medium',.7],
 land:['heavy',1],bounce:['medium',.6,80],dart:['rigid',1],record:['success'],mark:['medium',.7],gate:['rigid',.8],sling:['heavy',.9],sep:['heavy',1],chute:['medium',.8],boom:['boom',1],fold:['boom',.8],tear:['error'],miss:['error'],yes:['success'],edge:['boom',1],pump:['soft',.8],buy:['success'],swap:['medium',.6],deny:['error'],ui:['light',.5],back:['light',.4],pay:['medium',.7],gear:['tick',.7],reveal:['boom',1]}
 return {can:!!port,awake(v){v=+!!v;if(port&&v!==lit){lit=v;send({k:'awake',v})}},on:true,feel(name,force){if(!port||!this.on)return;const m=MAP[name];if(!m)return;const n=performance.now();if(m[2]&&n-(last[name]||0)<m[2])return;last[name]=n;send({k:m[0],v:Math.min(1,(m[1]??1)*(force??1))})},
 rumble(v){if(!port)return;v=this.on?Math.round(clamp(v,0,1)*20)/20:0;const n=performance.now();if(v===level||v&&level>0&&n-at<60)return;level=v;at=n;send({k:'rumble',v})}}
})()
function phoneSetup(){
 if(!phone)return
 document.body.classList.add('phone')
 const dock=document.createElement('div');dock.id='dock';$('bottom').append(dock)
 for(const [id,name] of [['shop'],['map','MAP'],['scores','RECORDS']]){const b=$(id);if(name){const s=document.createElement('span');s.textContent=name;b.append(s)}dock.append(b)}
 $('top').insertBefore($('goal'),$('settings'))
 const probe=()=>{safeRight=parseFloat(getComputedStyle($('hud')).right)||0};probe();addEventListener('resize',()=>setTimeout(probe,60))
 for(const e of ['gesturestart','dblclick'])document.addEventListener(e,q=>q.preventDefault(),{passive:false})
}
// One steering pad: slide the thumb across it and the lean follows, no need to lift.
function steerPad(){
 let id=null;const L=$('left'),R=$('right')
 const set=x=>{const r=x===null?null:x>(L.getBoundingClientRect().right+R.getBoundingClientRect().left)/2,l=r===null?0:+!r,g=+!!r;if(l===(leans.left||0)&&g===(leans.right||0))return;leans.left=l;leans.right=g;L.classList.toggle('held',!!l);R.classList.toggle('held',!!g);if(x!==null)haptics.feel('ui');steerFrom()}
 const off=e=>{if(e.pointerId===id){id=null;set(null)}}
 for(const el of [L,R]){el.addEventListener('pointerdown',e=>{e.preventDefault();sfx.wake(p);id=e.pointerId;try{el.setPointerCapture(id)}catch{}set(e.clientX)});el.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e.clientX)});for(const n of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,off)}
 addEventListener('blur',()=>{id=null;set(null)})
}
// Pull a sheet down by its top to put it away, like everywhere else on the phone.
function sheetSwipe(){
 let y0=null,x0=0,d=0;const side=()=>innerWidth>innerHeight
 box.addEventListener('touchstart',e=>{const r=box.getBoundingClientRect(),t=e.touches[0];y0=null;if(e.touches.length>1||e.target.closest('button,input,.cards,.scroll,aside'))return;if(side()?t.clientX-r.left<70:t.clientY-r.top<78){y0=t.clientY;x0=t.clientX;d=0}},{passive:true})
 box.addEventListener('touchmove',e=>{if(y0===null)return;const t=e.touches[0];d=Math.max(0,side()?t.clientX-x0:t.clientY-y0);if(d>4){e.preventDefault();box.classList.add('steady');box.style.transition='none';box.style.transform=side()?'translateX('+d+'px)':'translateY('+d+'px)'}},{passive:false})
 const end=()=>{if(y0===null)return;y0=null;box.style.transition='transform .2s';if(d>90){box.style.transform=side()?'translateX(100%)':'translateY(100%)';sfx.play('back');setTimeout(()=>{box.style.transition=box.style.transform='';if(box.open){if(screen==='result'){finishTweens();close()}else close()}},170)}else box.style.transform=''}
 box.addEventListener('touchend',end);box.addEventListener('touchcancel',end)
}
