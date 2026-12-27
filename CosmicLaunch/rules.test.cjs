const test=require('node:test'),assert=require('node:assert/strict')
const R=require('./src/rules'),{newSave,migrate,shoot,tick,buy,fit,finish,build,specs,parts,marks,P,coinCell,windAt,jet,STEP}=R
const kit=(l={},o={})=>{const p=Object.assign(newSave(),o);for(const k in l)p.own[P[k]]=p.use[P[k]]=l[k];return p}
const all=(l,o)=>kit(Object.fromEntries(parts.map(q=>[q.id,Math.min(l,q.cost.length)])),o)
const climb=b=>b.air>.15&&!b.water&&Math.sin(b.a)>.5
function fly(p,{charge=1,wind=1.4,nitro=()=>false,steer=()=>0,perfect=false,h=STEP}={}){
 const b=shoot(p,{charge,wind,perfect});let n=0
 while(!b.done){b.hold=!b.onRail&&!b.down&&nitro(b);b.steer=steer(b);tick(b,h);b.events.length=0;assert.ok(++n<200000&&Number.isFinite(b.x+b.y+b.a+b.vx+b.vy)&&b.water>=0&&b.fuel>=0)}
 return b
}
test('First flight pays for an upgrade, purchases stop at max and at locked technology',()=>{
 const p=newSave();assert.equal(buy(p,P.spring),false)
 const s=finish(p,fly(p,{nitro:climb}));assert.ok(s.gain>=30);assert.ok(buy(p,P.spring));assert.equal(p.logs.length,1)
 p.coins=1e5;p.high=2000;for(let i=0;i<4;i++)assert.ok(buy(p,P.spring));assert.equal(buy(p,P.spring),false)
 const q=newSave();q.coins=1e5;assert.equal(buy(q,P.trim),false);assert.equal(q.coins,1e5);q.high=60;assert.ok(buy(q,P.trim))
})
test('Charge changes the climb and a perfect release is worth having',()=>{
 const p=newSave(),h=[.2,.5,.8,1].map(charge=>fly(p,{charge}).peak);for(let i=1;i<4;i++)assert.ok(h[i]>h[i-1]*1.1,h.join())
 assert.ok(fly(p,{perfect:true}).peak>h[3]*1.04)
})
test('Every power part improves the flight it is meant for',()=>{
 for(const [k,v] of [['spring',1.08],['draw',1.02],['latch',1.01],['press',1.08],['tank',1.03],['nose',1.03],['shell',1.03]])assert.ok(fly(kit({[k]:1})).peak>fly(kit()).peak*v,k)
 for(const [k,v] of [['fuel',1.15],['mix',1.05],['spark',1.01],['thrust',1.01]])assert.ok(fly(kit({[k]:1}),{nitro:climb}).peak>fly(kit(),{nitro:climb}).peak*v,k)
 const h=[0,1,2,3,4,5].map(l=>fly(all(l),{nitro:climb}).peak);for(let i=1;i<6;i++)assert.ok(h[i]>h[i-1]*1.4,h.join())
})
test('Trade-offs are real: weight, balance and a bending frame',()=>{
 const a=specs(kit()),f=specs(kit({fuel:4}));assert.ok(f.mass>a.mass&&f.stable<a.stable&&f.burn>a.burn)
 assert.ok(specs(kit({fuel:4,fins:4})).stable>f.stable);assert.ok(specs(kit({shell:3})).mass<a.mass)
 assert.ok(specs(kit({spring:5})).flex>0);assert.equal(specs(kit({spring:5,frame:3})).flex,0)
 assert.ok(specs(kit({thrust:3})).burn<a.burn)
})
test('Water fill has a best value between dry and drowned',()=>{
 const h=[15,35,70].map(fill=>fly(kit({},{fill})).peak);assert.ok(h[1]>h[0]&&h[1]>h[2],h.join())
})
test('Nitro burns only while held, in as many pulses as wanted, until the tank is dry',()=>{
 const p=kit({fuel:2}),used=on=>{const b=fly(p,{nitro:on});return 1-b.fuel/b.c.fuel}
 const tap=used(b=>b.air>1&&b.air<1.06),mid=used(b=>b.air>1&&b.air<1.4),long=used(b=>b.air>1)
 assert.ok(tap>0&&tap<.08,tap);assert.ok(mid>tap*3&&mid<.6,mid);assert.equal(long,1)
 const two=fly(p,{nitro:b=>b.air>1&&b.air<1.2||b.air>1.6&&b.air<1.8});assert.equal(two.burns,2);assert.ok(two.fuel>0)
 const b=shoot(p,{charge:1});while(b.air<1)tick(b);b.hold=true;for(let i=0;i<20;i++)tick(b);b.hold=false;const left=b.fuel;for(let i=0;i<60;i++)tick(b);assert.equal(b.fuel,left)
})
test('Timing strategy: mashing never beats a clean burn early on, feathering wins on a big build',()=>{
 const up=b=>climb(b)&&b.air>.6,h=(p,n)=>fly(p,{nitro:n,wind:0}).peak,a=kit(),z=all(5,{angle:78})
 assert.ok(h(a,b=>up(b)&&Math.floor(b.air/.05)%2===0)<h(a,up));assert.ok(h(a,b=>up(b)&&b.vy<6)<h(a,up))
 assert.ok(h(z,b=>up(b)&&b.vy<98)>h(z,up)*1.08)
})
test('Nitro pushes along the body: pointing down costs height',()=>{
 const p=kit({fuel:2});assert.ok(fly(p,{nitro:b=>b.top&&Math.sin(b.a)<0}).peak<fly(p,{nitro:climb}).peak*.8)
})
test('Steering tabs lean the rocket, without them the keys do nothing',()=>{
 const right=b=>b.air>.4&&b.air<1.2?1:0,x=(l,s)=>fly(kit({trim:l}),{steer:s}).x
 assert.equal(x(0,right),x(0,()=>0));assert.ok(x(2,right)>x(2,()=>0)+4)
})
test('Same conditions give the same flight, and wind matters',()=>{
 const p=all(1);assert.equal(fly(p).peak,fly(p).peak);assert.ok(Math.abs(fly(p,{wind:3}).x-fly(p,{wind:-3}).x)>5);assert.ok(windAt(2,300,0)>windAt(2,0,0))
})
test('Halving the time step barely moves the result',()=>{
 for(const l of [0,3]){const a=fly(all(l),{nitro:climb}).peak,b=fly(all(l),{nitro:climb,h:STEP/2}).peak;assert.ok(Math.abs(a/b-1)<.03,a+' '+b)}
})
for(const l of [0,2,5])test('Flights end over the whole range of angles and winds, level '+l,()=>{for(let angle=35;angle<=90;angle+=5)for(const wind of [-3,2.6])fly(all(l,{angle}),{wind,nitro:climb})})
test('Water jet weakens as the air expands',()=>{const c=build(newSave());assert.ok(jet(c,c.water).bar>jet(c,c.water*.3).bar)})
test('Milestones, trophies and records are paid once',()=>{
 const p=all(1),b=fly(p,{nitro:climb,perfect:true}),a=finish(p,b),c=finish(p,b);assert.ok(a.passed.length>=3&&a.got.length>=1);assert.equal(c.passed.length,0);assert.equal(c.got.length,0);assert.ok(a.gain>c.gain);assert.equal(p.high,b.peak);assert.ok(a.rec.high&&!c.rec.high)
 assert.equal(a.gain,a.rows.reduce((s,r)=>s+r[1],0))
})
test('Old saves keep their coins, records and every level they bought',()=>{
 const p=migrate({level:[3,2,1,3],coins:44,angle:70,flights:12,high:71.5,fast:44,logs:[{n:12,y:71.5,s:44,angle:70,level:[3,2,1,3],gain:40}],motion:true,quiet:false,shake:30,dim:false})
 assert.deepEqual([p.coins,p.flights,p.high,p.fast,p.angle,p.motion,p.shake],[44,12,71.5,44,70,true,30]);assert.deepEqual(['spring','tank','fins','thrust','fuel'].map(k=>p.own[P[k]]),[3,2,1,3,2])
 assert.equal(p.mark,marks.filter(m=>m[0]<=71.5).length);assert.equal(p.logs[0].y,71.5)
})
test('Damaged saves load as something playable',()=>{
 for(const junk of [null,3,{},{v:2,own:'x',coins:-5,angle:999,fill:NaN,logs:7,feats:null},{level:'no'}]){const p=migrate(junk);assert.ok(p.coins>=0&&p.angle<=90&&p.own.length===parts.length&&Array.isArray(p.logs));fly(p)}
 const p=all(2);assert.deepEqual(migrate(JSON.parse(JSON.stringify(p))),p)
})
test('Parts can be swapped back to any owned level',()=>{const p=kit({nose:3});assert.ok(fit(p,P.nose,1));assert.equal(p.own[P.nose],3);assert.equal(fit(p,P.nose,4),false);assert.ok(fly(p).peak<fly(kit({nose:3})).peak)})
test('Coins stay above the lawn and repeat for the same flight',()=>{
 for(let i=-6;i<14;i++)for(let j=0;j<40;j++){const a=coinCell(i,j,3);assert.deepEqual(a,coinCell(i,j,3));for(const c of a)assert.ok(c.y>1)}
})

const ship=(l,o,e=1)=>{const p=newSave();p.eras=p.era=e;p.own=parts.map((q,i)=>R.eraOf(i)===e?Math.min(l,q.cost.length):R.eraOf(i)<e?q.cost.length:0);p.use=[...p.own];return Object.assign(p,{angle:88},o)}
// A steady hand: holds the engine, lets go in the light, and does what the edge asks.
function hand(b){const c=b.c;if(b.top)return false
 if(b.edge&&!b.edge.over){const e=b.edge;if(e.rest>0||e.up)return false;if(e.n===0||e.n===2)return !e.q||e.q<(e.lo+1.03)/2;if(e.n===1)return e.t/1.15>=1&&e.t/1.15<1.03;return b.strain<1-c.surf.band*.4}
 if(!b.deep)return true
 if(c.fold)return !b.wait&&(b.q?b.q<1-c.fold.band*.4:!(b.foldT>.24))
 return !b.wait&&b.strain<1-c.surf.band*.4}
function sail(p,{on=hand,wind=1,h=STEP,watch}={}){const b=shoot(p,{charge:1,perfect:true,wind});let n=0;b.log=[];while(!b.done){b.hold=!b.onRail&&!b.down&&on(b);const was={y:b.y,v:b.v,t:b.t,firing:b.firing,splits:b.splits,spool:b.spool};tick(b,h);watch?.(b,was);b.log.push(...b.events);b.events.length=0;assert.ok(++n<60000&&Number.isFinite(b.y+b.x+b.a+b.v+b.py),'finite')}return b}
const top=(e,l)=>sail(ship(l,{},e)).peak
test('Height is won under power, and shutting down slows the ship at once',()=>{
 for(const [e,l] of [[1,3],[1,5],[2,1],[2,3],[2,5]]){let cut=null,after=[];const b=sail(ship(l,{},e),{watch:(b,was)=>{if(was.firing&&!b.firing&&!b.fuel&&!cut)cut={y:b.y,v:b.v,t:b.t};else if(cut&&!b.top&&b.t-cut.t<.5)after.push(b.v)}})
 assert.ok(cut.y>b.peak*.55,'era '+e+' level '+l+': '+(cut.y/b.peak*100|0)+'% of the height came with the engine on')
 for(let i=1;i<after.length;i++)assert.ok(after[i]<=after[i-1]*1.0001,'no speed is gained after shutdown');assert.ok(b.peakT-cut.t<9)}
})
test('Speed and height never jump, engine on or off',()=>{
 for(const [e,l] of [[1,5],[2,5],[3,4],[4,2]])sail(ship(l,{},e),{watch:(b,was)=>{if(was.y>2000&&!b.home&&!b.edge&&!b.log.includes('edge'))assert.ok(b.y/was.y<1.09&&b.y/was.y>.9,'era '+e+' step '+b.y/was.y)}})
})
test('Old milestones become effortless',()=>{
 const t=(e,l,y)=>{let s=99;sail(ship(l,{},e),{watch:b=>{if(b.y>=y&&s===99)s=b.t}});return s}
 assert.ok(t(2,0,1e5)>t(2,5,1e5)*1.8);assert.ok(t(2,5,1e5)<11);assert.ok(t(3,0,1e5)<7.5);assert.ok(t(4,0,1e5)<4.5);assert.ok(t(4,2,5e3)<2.2)
})
test('Five machines, each starting where the last one ends',()=>{
 const h=[1,2,3].map(e=>[0,1,2,3,4,5].map(l=>top(e,l)));for(const q of h)for(let i=1;i<6;i++)assert.ok(q[i]>q[i-1]*1.2,q.join())
 assert.ok(h[0][5]>5e4&&h[0][5]<1e6);assert.ok(h[1][0]>8e4&&h[1][5]>3.84e8);assert.ok(h[2][0]>1e8&&h[2][5]>1e20)
})
test('A held engine burns straight through every separation, and each one adds speed',()=>{
 for(const e of [1,2]){let drops=0;const b=sail(ship(5,{},e),{watch:(b,was)=>{if(b.splits>was.splits&&!b.onRail){drops++;assert.ok(b.v>was.v+b.c.kickV*.7);if(was.firing)assert.ok(b.firing&&b.spool>.9)}}});assert.equal(drops,b.c.stg.length-1+b.c.pods/2);assert.equal(b.style,'chute');assert.ok(b.impact<20)}
})
test('Warp rewards timing: in the light beats early, early beats nothing, and cells run out',()=>{
 const p=ship(3,{},3),early=b=>b.deep?!b.wait&&(b.q?b.q<.5:!(b.foldT>.24)):hand(b),none=b=>!b.deep&&hand(b)
 const a=sail(p),c=sail(p,{on:early}),d=sail(p,{on:none});assert.ok(a.peak>c.peak*100&&c.peak>d.peak*5);assert.equal(a.folds,a.c.fold.cells);assert.equal(a.cells,0);assert.ok(a.topChain>=4)
})
test('The last engine: holding on breaks reality, breathing wins',()=>{
 const p=ship(1,{},4),a=sail(p),c=sail(p,{on:b=>!b.top&&(b.edge?hand(b):!b.wait)});assert.ok(c.snaps>3);assert.ok(a.surfT>c.surfT);assert.ok(a.edge&&(!c.edge||c.edge.arrive<a.edge.arrive))
})
test('The edge opens only to a finished ship, and only to someone who does all four things',()=>{
 const p=ship(1,{route:[27,46,27]},4);assert.ok(sail(p).beyond)
 const q=ship(1,{},4);q.use[P.z_lens]=0;const b=sail(q);assert.ok(!b.beyond);if(b.y>=0&&b.blocked)assert.ok(!b.edge)
 const idle=sail(p,{on:b=>b.edge?false:hand(b)});assert.ok(idle.edge&&!idle.beyond);const s=finish(p,idle);assert.equal(p.tries,1);assert.match(s.tip,/edge|Edge/)
 const kinder=build(p);assert.ok(kinder.surf.mercy<build(Object.assign(ship(1,{route:[27,46,27]},4))).surf.mercy)
})
test('Machines unlock in order and older saves keep everything',()=>{
 const p=newSave();assert.equal(R.board(p,1),false)
 for(let e=0;e<4;e++){p.own=parts.map((q,i)=>R.eraOf(i)<=e?q.cost.length:0);p.use=[...p.own];assert.ok(R.canBuild(p));assert.ok(R.board(p,e+1))}assert.equal(R.canBuild(p),false)
 const old=JSON.parse(JSON.stringify(ship(5,{high:5.2e5,coins:123456,mark:28},2)));for(const k of ['route','signals','ended','tries','soft','hard','free'])delete old[k];old.own.length=old.use.length=39;const m=migrate(old)
 assert.deepEqual([m.era,m.eras,m.coins,m.high],[2,2,123456,5.2e5]);assert.ok(R.canBuild(m));assert.equal(m.own.length,parts.length);assert.equal(m.mark,marks.filter(q=>q[0]<=5.2e5).length);sail(m)
})
test('Milestones climb, and everything pays more the further it is',()=>{for(let i=1;i<marks.length;i++)assert.ok(marks[i][0]>marks[i-1][0],marks[i][1]);let q=0;for(let y=1;y<5e26;y*=3){assert.ok(R.pay(y)>q);q=R.pay(y)}})
test('The picture ruler round-trips over the whole universe',()=>{for(let y=1;y<5e26;y*=7)assert.ok(Math.abs(R.unwarp(R.warp(y))/y-1)<1e-6)})
for(const e of [1,2,3,4])test('Every flight comes home, machine '+e,()=>{for(const angle of [35,60,90])for(const wind of [-3,2.6])for(const l of [0,2]){const b=sail(ship(l,{angle},e),{wind});assert.ok(b.beyond||b.down,'landed')}})
