// All sound is synthesised. Loops follow the simulation, one-shots follow events.
const sfx=(()=>{
 let ac,master,noise,low,lowOut,L={},level=0,muted=false,streakAt=0
 const J=(n=1)=>(Math.random()-.5)*2*n // small variation so repeats never sound stamped
 function volume(p){haptics.on=p.buzz!==false;level=p.quiet?0:(p.volume/100)**1.6;muted=p.quiet||!p.volume;if(lowOut)lowOut.gain.setTargetAtTime(level*1.5,ac.currentTime,.03);if(master)master.gain.setTargetAtTime(level*1.35,ac.currentTime,.03)}
 function wake(p){
 try{
 if(!ac){
 ac=new AudioContext();master=ac.createGain();master.gain.value=0
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-15;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.16
 const soft=ac.createBiquadFilter();soft.type='highshelf';soft.frequency.value=6500;soft.gain.value=-5
 master.connect(soft);soft.connect(comp);comp.connect(ac.destination)
 // Bass has its own path: driven a little so small speakers still give the punch, never squashed by the mix
 low=ac.createGain();const drive=ac.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;cv[i]=Math.tanh(x*2.6)/Math.tanh(2.6)}drive.curve=cv;const body=ac.createBiquadFilter();body.type='lowpass';body.frequency.value=240;lowOut=ac.createGain();lowOut.gain.value=0;low.connect(drive);drive.connect(body);body.connect(lowOut);lowOut.connect(ac.destination)
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 loops()
 }
 if(ac.state==='suspended')ac.resume();volume(p)
 }catch{ac=null}
 }
 function filt(type,f,q=.8){const n=ac.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n}
 function loop(name,type,f,q){
 const s=ac.createBufferSource();s.buffer=noise;s.loop=true;const b=filt(type,f,q),g=ac.createGain();g.gain.value=0
 s.connect(b);b.connect(g);g.connect(master);s.start(0,Math.random());L[name]={s,b,g}
 }
 function drone(name,type,f){const o=ac.createOscillator();o.type=type;o.frequency.value=f;const b=filt('lowpass',400),g=ac.createGain();g.gain.value=0;o.connect(b);b.connect(g);g.connect(master);o.start();L[name]={o,b,g}}
 function loops(){
 loop('yard','lowpass',420);loop('wind','bandpass',500,.6);loop('rush','highpass',2400,.3);loop('jet','bandpass',1700,.5)
 loop('roar','lowpass',500);loop('hiss','bandpass',3200,1.4);loop('fizz','highpass',4200,.4)
 drone('hum','sawtooth',58);drone('strain','triangle',90)
 }
 const to=(p,v,t=.05)=>p.setTargetAtTime(v,ac.currentTime,t)
 // ---- called once per frame with the state of the world
 function follow(m){
 if(!ac)return
 const {speed=0,rho=1,water=0,nitro=0,power=0,charge=-1,wind=0,quiet=0,fuel=1}=m
 const s=Math.min(1,speed/150),hush=1-quiet*.85
 to(L.yard.g.gain,(m.ground??1)*(.035+.012*Math.abs(wind)));to(L.yard.b.frequency,300+90*Math.abs(wind),.3)
 to(L.wind.g.gain,rho*(speed<4?0:.05+.3*s)*hush,.1);to(L.wind.b.frequency,260+1500*s,.1)
 to(L.rush.g.gain,rho*Math.max(0,s-.22)*.2*hush,.12)
 to(L.jet.g.gain,water*.34,.02);to(L.jet.b.frequency,900+1500*water,.04)
 to(L.roar.g.gain,nitro*(.3+.14*power),nitro?.02:.05);to(L.roar.b.frequency,(320+900*nitro+500*power)*(fuel<.18?.75+.25*Math.random():1),.03)
 to(L.fizz.g.gain,nitro*.055,.02)
 to(L.hum.g.gain,nitro*.085,.03);to(L.hum.o.frequency,46+34*nitro+26*power+(fuel<.18?J(9):0),.05);to(L.hum.b.frequency,220+500*nitro,.05)
 const c=Math.max(0,charge)
 to(L.hiss.g.gain,charge<0?0:.012+.05*c*c+(m.leak?.07:0),.03);to(L.hiss.b.frequency,1300+4200*c,.05)
 to(L.strain.g.gain,charge<0?0:.02+.075*c*c,.04);to(L.strain.o.frequency,62+118*c*c+J(3*c),.03);to(L.strain.b.frequency,200+900*c)
 }
 function silence(){if(ac)for(const k in L)if(k!=='yard')to(L[k].g.gain,0,.05)}
 // ---- one-shot voices
 function tone(type,f0,f1,d,v,at=0,curve=.008){
 const n=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type
 o.frequency.setValueAtTime(Math.max(20,f0),n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+d)
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+curve);g.gain.exponentialRampToValueAtTime(.0001,n+d)
 o.connect(g);g.connect(master);o.start(n);o.stop(n+d+.02)
 }
 function burst(type,f0,f1,d,v,at=0,q=.8){
 const n=ac.currentTime+at,s=ac.createBufferSource(),b=filt(type,f0,q),g=ac.createGain();s.buffer=noise
 b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(Math.max(30,f1),n+d)
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.005);g.gain.exponentialRampToValueAtTime(.0001,n+d)
 s.connect(b);b.connect(g);g.connect(master);s.start(n,Math.random()*1.5);s.stop(n+d+.02)
 }
 function bass(f0,f1,d,v,at=0){const n=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+d*.55);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.006);g.gain.setValueAtTime(v,n+.05);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(low);o.start(n);o.stop(n+d+.03)}
 const bell=(f,at,v=.08,d=.45)=>{tone('sine',f,f,d,v,at,.004);tone('sine',f*2.01,f*2,d*.5,v*.35,at,.003);tone('triangle',f*3.98,f*3.98,d*.2,v*.15,at,.002)}
 const scale=[0,2,4,7,9,12,14,16,19,21,24],note=(i,base=523)=>base*2**(scale[Math.min(i,10)]/12)
 const S={
 ratchet(c=0){const f=900+900*c;burst('bandpass',f*2,f,.028,.3,0,3);tone('square',f*.5,f*.32,.03,.03+.03*c);tone('triangle',120+80*c,70,.05,.1)},
 creak(c=0){const f=150+190*c+J(25);tone('sawtooth',f,f*(1.25+J(.1)),.16,.03+.02*c);tone('sawtooth',f*1.51,f*1.3,.12,.018,.03)},
 ready(){bell(1047,0,.07,.3);bell(1568,.05,.06,.35)},
 release(c=1){ // trigger click, spring slap, wood knock
 burst('highpass',3200,1800,.03,.34);tone('square',240,60,.05,.16);tone('sine',170,38,.34,.62*(.5+.5*c),.004,.004)
 tone('triangle',430+J(20),120,.16,.22,.006);burst('lowpass',900,140,.22,.6*(.4+.6*c));burst('bandpass',500,240,.12,.4,.01,2)
 for(let i=0;i<5;i++)tone('triangle',330-i*16,300-i*20,.09,.075*(1-i/6),.09+i*.062)
 },
 cork(c=1){tone('sine',280,1250,.055,.4*(.5+.5*c),0,.002);burst('bandpass',1500,3200,.07,.38,0,1.2);burst('lowpass',2600,300,.36,.45*(.3+.7*c),.012)},
 perfect(){[0,3,5].forEach((n,i)=>bell(note(n,784),i*.055,.06,.4))},
 dry(){burst('bandpass',2600,500,.22,.17);tone('sine',420,160,.13,.05)},
 ignite(k=0){burst('lowpass',2600,380,.3,.55);tone('sawtooth',52,150+40*k,.17,.13);tone('sine',120,52,.24,.42);burst('highpass',3500,5200,.05,.16)},
 boom(n=1){ // two cracks, the body of the wave, then thunder rolling away
 if(n){bass(118,30,1.5,.95);bass(64,25,2.1,.6,.05);bass(92,34,.7,.6,.1)}else bass(80,32,.9,.7)
 for(const [at,v] of [[0,1],[.085,.7]]){burst('highpass',2600,900,.05,.55*v,at);burst('lowpass',2200,90,.42,.95*v,at);tone('sine',105+12*n,24,.75,.85*v,at,.003);tone('triangle',240,38,.3,.3*v,at,.003)}
 for(let i=0;i<7;i++)burst('lowpass',300-i*24,50,.5,.34*(1-i/8),.22+i*.17+Math.random()*.05)
 tone('sine',1568,3136,.7,.03,.05,.05);tone('sine',62,30,1.5,.3,.1,.02)},
 sep(k=1){bass(105,34,.62,.55+.3*k);bass(58,27,1.15,.5*k,.03);burst('lowpass',900,70,.5,.7*k);tone('square',180,50,.07,.2);burst('bandpass',1800,500,.09,.5,0,1.4);tone('sine',130,40,.3,.5,.01);for(let i=0;i<4;i++)tone('triangle',700-i*70,420,.05,.06,.08+i*.06);burst('highpass',2600,5200,.55,.14,.05)},
 fold(k=1){bass(46,150,.5,.5*k);bass(150,30,1.3,.8*k,.34);burst('bandpass',240,5200,.42,.4*k);burst('bandpass',5200,160,1,.34*k,.36);[0,4,7,11].forEach((n,i)=>tone('sine',220*2**(n/12),880*2**(n/12),.7,.045*k,.05+i*.04,.12))},
 tune(n=0){bell(note(Math.min(10,n+2),440),0,.09,.7);bell(note(Math.min(10,n+4),440),.06,.07,.7)},
 miss(){tone('sawtooth',170,70,.35,.12);burst('lowpass',700,120,.3,.4)},
 tear(){bass(90,24,1,.9);burst('highpass',1200,7000,.12,.5);burst('bandpass',3000,200,.8,.5,.05);tone('sawtooth',900,60,.6,.12)},
 sling(){tone('sine',180,720,.6,.12,0,.2);bass(70,120,.5,.5);bell(988,.25,.08,.8)},
 edge(){bass(60,22,3,.9);burst('lowpass',240,60,2.4,.6);tone('sine',55,52,3,.2,.2,.4);tone('sine',1760,1680,2.6,.02,.5,.8)},
 yes(n=0){bell(note(3+n*2,392),0,.12,1.1);bass(80,40,.6,.6)},
 hum(){tone('sine',41,82,6,.22,0,2.5);tone('sine',61.7,123,7,.12,.5,3);burst('lowpass',120,900,8,.12)},
 pump(k=.6){bass(74,40,.3,.55*k);burst('lowpass',420,160,.16,.4*k);burst('bandpass',1500,2600,.36,.16*k,.26,.7)},
 gate(n=0){[0,2,4].forEach((k,i)=>bell(note(Math.min(10,n+k),587),i*.05,.08,.5));burst('bandpass',600,3600,.24,.2)},
 chute(){burst('lowpass',1500,260,.22,.6);tone('sine',90,46,.3,.4);for(let i=0;i<6;i++)burst('bandpass',500,300,.07,.12,.2+i*.09,1)},
 lamp(k=0){tone('square',330+k*330,330+k*330,.07,.05);tone('sine',660+k*660,660+k*660,.12,.05)},
 drone(){tone('triangle',760,1500,.09,.07);tone('triangle',980,1900,.09,.06,.08)},
 gear(n=0){burst('bandpass',1500,700,.04,.2,0,2.5);tone('triangle',150+n*28,90,.07,.12)},
 reveal(){tone('sawtooth',55,110,1.1,.12,0,.5);burst('lowpass',300,2400,1,.3);[0,2,4,5,7,9].forEach((n,i)=>bell(note(n,392),.7+i*.09,.09,.9));tone('sine',90,34,.7,.7,.7,.004)},
 cut(){burst('lowpass',900,110,.24,.24);tone('sawtooth',120,38,.18,.07)},
 empty(){for(let i=0;i<4;i++){burst('bandpass',900-i*130,300,.06,.24*(1-i*.17),i*.085,1.5);tone('square',86-i*9,48,.05,.06,i*.085)}tone('triangle',300,150,.2,.06,.36)},
 click(){burst('bandpass',2100,900,.025,.12,0,3);tone('square',140,90,.03,.03)},
 coin(n=0){const f=note(n%11,988);tone('square',f,f,.05,.035);tone('triangle',f*1.5,f*1.5,.2,.075,.045,.003);tone('sine',f*3,f*3,.12,.02,.045,.003)},
 can(){tone('sine',300,900,.12,.12);burst('highpass',2500,6000,.42,.13,.05);bell(1319,.08,.05)},
 land(v=20){const k=Math.min(1,v/55);tone('sine',120-30*k,32,.26+.2*k,.5+.3*k,0,.003);burst('lowpass',1100,120,.2+.25*k,.45+.3*k);burst('bandpass',2400,800,.09,.17,.01);tone('triangle',500+J(60),170,.09,.12,.012);if(k>.7)burst('lowpass',500,60,.8,.4,.04)},
 bounce(v=8){const k=Math.min(1,v/30);tone('triangle',330+J(40),130,.1,.13+.2*k,0,.003);tone('sine',140,60,.1,.2*k+.05);burst('lowpass',1400,300,.09,.12+.16*k)},
 dart(){tone('sine',210,48,.14,.5,0,.003);burst('lowpass',900,150,.13,.5);for(let i=0;i<9;i++)tone('triangle',190-i*4,180-i*4,.055,.11*(1-i/9),.08+i*.05)},
 record(){[0,2,3,5,7].forEach((n,i)=>bell(note(n,659),i*.075,.075,.55));tone('triangle',165,330,.5,.07);burst('highpass',5000,8000,.6,.045,.2)},
 mark(){bell(784,0,.07);bell(1175,.09,.07,.6)},
 apex(){[7,5,9].forEach((n,i)=>tone('sine',note(n,523),note(n,523),1.1,.028,i*.12,.25))},
 tick(n=0){tone('square',640+n*9,600+n*9,.018,.028);burst('bandpass',3000,2400,.012,.06,0,3)},
 pay(){bell(1319,0,.06,.25);bell(1976,.05,.05,.35)},
 hover(){tone('sine',620,680,.03,.02)},
 ui(){tone('triangle',420,560,.05,.08);burst('bandpass',2400,1500,.018,.08,0,2)},
 back(){tone('triangle',520,340,.06,.07)},
 deny(){tone('square',150,120,.08,.05);tone('square',130,100,.1,.05,.09)},
 aim(k=.5){const f=300+500*k;burst('bandpass',f*4,f*3,.018,.16,0,4);tone('triangle',f,f*.8,.03,.06)},
 buy(){[0,1,2].forEach(i=>{burst('bandpass',2400+i*300,1500,.03,.24,i*.07,3);tone('square',300+i*50,200,.03,.045,i*.07)});tone('sine',190,55,.16,.48,.25,.003);burst('bandpass',1300,600,.1,.4,.25,1.4);[0,4,5].forEach((n,i)=>bell(note(n,698),.33+i*.06,.065,.5))},
 swap(){burst('bandpass',1800,1100,.03,.2,0,3);tone('sine',240,110,.07,.2,.04)},
 whoosh(k=.5){burst('bandpass',420,1500+900*k,.28,.12*k,0,.7)},
 chirp(){const f=2300+Math.random()*1300;for(let i=0;i<2+Math.random()*3;i++)tone('sine',f,f*(1.25+J(.15)),.05,.012,i*.09,.012)},
 flap(){for(let i=0;i<6;i++)burst('bandpass',900,500,.03,.08*(1-i/7),i*.055,1)}
 }
 return {wake,volume,follow,silence,play(n,...a){haptics.feel(n,n==='land'?Math.min(1,.4+(a[0]||0)/60):n==='sep'||n==='fold'||n==='release'?a[0]:1);if(ac&&!muted&&ac.state==='running')try{S[n](...a)}catch(e){console.warn(e)}},ready:()=>!!ac,suspend(){ac?.suspend()},names:Object.keys(S)}
})()
