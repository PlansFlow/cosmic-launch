// Everything that is HTML: icons, workshop, results, records, settings, world map.
const $=id=>document.getElementById(id),box=$('box')
// Every number in the game goes through these, from a garden fence to the far side of everything.
const SUFFIX=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'],big=(n,d=1)=>{let i=0;while(n>=999.5&&i<SUFFIX.length-1){n/=1000;i++}return (n>=100||!i&&n>=10?Math.round(n):+n.toFixed(d))+SUFFIX[i]}
const LY=9.46e15,AU=1.496e11
function dist(n,short){n=Math.max(0,n);if(n<1000)return short?Math.round(n)+'':n>=100?Math.round(n)+' m':n.toFixed(1)+' m';if(n<1e6)return (n>=1e5?Math.round(n/1e3):+(n/1e3).toFixed(n>=1e4||short?1:2))+(short?'k':' km');if(n<1e9)return short?big(n/1e3)+' km':Math.round(n/1e3).toLocaleString('en')+' km';if(n<AU*.4)return big(n/1e3)+' km';if(n<LY*.1)return big(n/AU)+(short?' au':' AU');return big(n/LY)+(short?' ly':' light years')}
const metres=n=>dist(n)
const kmh=v=>v>3e7?big(v/2.998e8)+' x light':v*3.6>=1e7?big(v*3.6)+' km/h':Math.round(v*3.6).toLocaleString('en')+' km/h'
const cashy=n=>n>=1e5?big(n):Math.round(n)+''
const cash=n=>'<span class="cash"><img src="'+art.coin+'" alt="">'+(typeof n==='number'?cashy(n):n)+'</span>'
const btn=(label,act,cls='blue',extra='')=>'<button class="'+cls+'" data-act="'+act+'" '+extra+'>'+label+'</button>'
function glyph(id,rows,colors){
 const s=surface(16,16),c=s.getContext('2d')
 rows.split('/').forEach((row,y)=>[...row].forEach((k,x)=>{if(k!=='.')out(c,x,y,1,1,colors[+k]||'white')}))
 const img=new Image();img.src=s.toDataURL();img.className='pixel';img.alt='';$(id).replaceChildren(img)
}
function icons(){
 glyph('scores','.....000000...../..000111111000../.01101111110110./.01.01111110.10./.01.01111110.10./.01101111110110./..011111111110../...0011111100.../.....011110...../......0110....../.......10......./......0110....../....00000000..../....22222222....',['#ff9f19','#ffe36a','#ce6619'])
 glyph('settings','......1111....../......1111....../..11.111111.11../.11111111111111./.11111111111111./..1111....1111../11111......11111/11111......11111/11111......11111/11111......11111/..1111....1111../.11111111111111./.11111111111111./..11.111111.11../......1111....../......1111......',[])
 glyph('tools','..........111.../.........111..../........1111..1./........1111111./........1111111./.......1111111../......1111111.../.....11111....../....11111......./...11111......../..11111........./.11111........../.11.11........../.1111.........../..11............',[])
 $('map').innerHTML='<img class="pixel" src="'+art.blueprint+'" alt="">'
 const arrow='........../........../......11../.....111../....111.../...111..../..111...../.111....../.111....../..111...../...111..../....111.../.....111../......11..',R=arrow.split('/').map(x=>'...'+x).join('/'),L=arrow.split('/').map(x=>'...'+[...x].reverse().join('')).join('/')
 glyph('minus',R,['#fffadf']);glyph('plus',L,['#fffadf']);glyph('left',R,['#fffadf']);glyph('right',L,['#fffadf'])
}
// ---- small real-time tweens for counters --------------------------------------------
let tweens=[]
function count(el,a,b,ms,delay,fmt,tick){if(!el)return;el.textContent=fmt(a);tweens.push({t:-delay,ms,run(k){const e=1-(1-k)**3;el.textContent=fmt(b>1e6&&k<1?Math.pow(b,e):a+(b-a)*e)},tick,n:0})}
function later(ms,run){tweens.push({t:-ms,ms:1,run:k=>k>=1&&run()})}
function runTweens(dt){for(const w of [...tweens]){const was=w.t;w.t+=dt*1000;if(w.t<0)continue;const k=clamp(w.t/w.ms,0,1);w.run(k);if(w.tick&&k<1){const n=Math.floor(k*14);if(n>w.n){w.n=n;w.tick(n)}}if(k>=1)tweens.splice(tweens.indexOf(w),1)}}
function finishTweens(){for(let i=0;i<4&&tweens.length;i++){const all=tweens;tweens=[];for(const w of all)w.run(1)}}

// ---- workshop -------------------------------------------------------------------------
const shopView={tab:1,sel:5,part:-1}
const BARS=[['Launch snap',s=>s.snap,v=>v.toFixed(1)+' m/s',s=>s.snap/34,1],['Water jet',s=>s.jet,v=>'+'+v.toFixed(0)+' m/s',s=>s.jet/54,1],
 ['Nitro push',s=>s.push,v=>v.toFixed(0)+' m/s²',s=>s.push/66,1],['Nitro burn',s=>s.burn,v=>v.toFixed(2)+' s',s=>s.burn/5.4,1],
 ['Air drag',s=>s.drag,v=>v.toFixed(0)+' cm²',s=>s.drag/58,-1],['Lift-off weight',s=>s.mass,v=>v.toFixed(2)+' kg',s=>s.mass/2.8,-1],
 ['Stability',s=>s.stable*100,v=>v.toFixed(0)+'%',s=>clamp(s.stable/.24,0,1),1],['Latch window',s=>s.window,v=>v.toFixed(2)+' s',s=>s.window/.4,1]]
const BARS2=[['Catapult',s=>s.snap,v=>v.toFixed(0)+' m/s',s=>s.snap/62,1],['Boosters',s=>s.boost,v=>'+'+v.toFixed(0)+' m/s',s=>s.boost/1000,1],
 ['Engine push',s=>s.push,v=>v.toFixed(0)+' m/s²',s=>s.push/130,1],['Main burn',s=>s.burn,v=>v.toFixed(1)+' s',s=>s.burn/9,1],
 ['Air drag',s=>s.drag,v=>v.toFixed(0)+' cm²',s=>s.drag/220,-1],['Lift-off weight',s=>s.mass,v=>v.toFixed(0)+' kg',s=>s.mass/62,-1],
 ['Upper stage',s=>s.top,v=>v?'+'+v.toFixed(0)+' m/s':'none',s=>s.top/900,1],['Stability',s=>s.stable*100,v=>v.toFixed(0)+'%',s=>clamp(s.stable/.35,0,1),1]]
const BARS3=[['Rail launch',s=>s.snap,v=>v.toFixed(0)+' m/s',s=>s.snap/130,1],['Pods',s=>s.boost,v=>'+'+v.toFixed(0)+' m/s',s=>s.boost/1000,1],
 ['Engine push',s=>s.push,v=>v.toFixed(0)+' m/s²',s=>s.push/130,1],['Total burn',s=>s.burn,v=>v.toFixed(0)+' s',s=>s.burn/42,1],
 ['Air drag',s=>s.drag,v=>v.toFixed(0)+' cm²',s=>s.drag/190,-1],['Lift-off weight',s=>s.mass,v=>v.toFixed(0)+' kg',s=>s.mass/190,-1],
 ['Upper stages',s=>s.top,v=>'+'+v.toFixed(0)+' m/s',s=>s.top/3600,1],['Separation kicks',s=>s.kick,v=>'+'+v.toFixed(0)+' m/s',s=>s.kick/760,1]]
const pc=v=>Math.round(v*100)+'%'
const BARS4=[['Portal push',s=>s.snap,v=>v.toFixed(0)+' m/s',s=>s.snap/420,1],['Fusion push',s=>s.push,v=>v.toFixed(0)+' m/s²',s=>s.push/300,1],['Fusion burn',s=>s.burn,v=>v.toFixed(1)+' s',s=>s.burn/7,1],['Weight',s=>s.mass,v=>v.toFixed(0)+' kg',s=>s.mass/95,-1],
 ['Fold depth',s=>s.gain,v=>'x'+Math.round(Math.exp(v))+' distance',s=>s.gain/3,1],['Folds',s=>s.cells,v=>v+'',s=>s.cells/9,1],['Light band',s=>s.band,pc,s=>s.band/.26,1],['Pull of space',s=>s.well*1e3,v=>v.toFixed(0),s=>s.well/.055,-1]]
const BARS5=[['Ring launch',s=>s.snap,v=>v.toFixed(0)+' m/s',s=>s.snap/800,1],['Drive push',s=>s.push,v=>v.toFixed(0)+' m/s²',s=>s.push/400,1],['Speed of reality',s=>s.rate,v=>v.toFixed(2),s=>s.rate/2,1],['Strain light',s=>s.sband,pc,s=>s.sband/.42,1],['Energy use',s=>s.drain*100,v=>v.toFixed(1)+'/s',s=>s.drain/.09,-1],['Cost of a slip',s=>s.mercy,pc,s=>s.mercy/1.2,-1]]
const ERAS=[['BOTTLE','WORKSHOP'],['ROCKET','HANGAR','A REAL ENGINE'],['STARSHIP','SHIPYARD','IT COMES APART'],['WARP SHIP','WARP LAB','FASTER THAN LIGHT'],['THE LAST','LAST WORKSHOP','THIS SHOULD NOT WORK']]
const TABS=[['LAUNCHER','BOTTLE','NITRO'],['LAUNCH PAD','HULL','ENGINES'],['LAUNCH RAIL','HULL','REACTOR'],['PORTAL','SHIP','WARP CORE'],['RELICS','HEARTS','PILOT']]
function preview(p,i){if(i<0||p.use[i]>=parts[i].cost.length)return null;const q={...p,use:[...p.use]};q.use[i]++;return specs(q)}
function barsHTML(p,i){
 const a=specs(p),b=preview(p,i)
 return [BARS,BARS2,BARS3,BARS4,BARS5][p.era].map(([name,get,fmt,norm,dir])=>{
 const x=norm(a),y=b?norm(b):x,d=b?get(b)-get(a):0,same=!b||fmt(get(a))===fmt(get(b)),good=d*dir>0
 return '<div class="bar"><label>'+name+'</label><output class="'+(same?'':good?'up':'down')+'">'+fmt(get(a))+(same?'':' ▸ '+fmt(get(b)))+'</output><div class="track"><b style="width:'+Math.min(x,y)*100+'%"></b>'+(same?'':'<i class="'+(good?'up':'down')+'" style="left:'+Math.min(x,y)*100+'%;width:'+Math.max(1.5,Math.abs(y-x)*100)+'%"></i>')+'</div></div>'}).join('')
}
function note(p,i){
 const q=parts[i],k=specs(p),l=p.own[i]
 if(q.id==='frame'&&k.flex<=0&&l<q.cost.length)return 'The frame copes for now. Brace it before the next big spring.'
 if(q.id==='spring'&&specs({...p,use:p.use.map((v,j)=>j===i?v+1:v)}).flex>k.flex)return 'This spring will bend the frame. Bracing wins it back.'
 return q.tip
}
function shopHTML(p){
 const [have,all]=progress(p,p.eras),tabs=TABS[p.era].map((n,t)=>'<button role="tab" aria-selected="'+(t===shopView.tab)+'" class="tab" data-act="tab'+t+'">'+n+(parts.some((q,i)=>q.tab===t&&canBuy(p,i))?'<i></i>':'')+'</button>').join('')
 const cards=parts.map((q,i)=>{
 if(eraOf(i)!==p.era||q.tab!==shopView.tab)return ''
 const l=p.own[i],u=p.use[i],max=q.cost.length,g=gate(p,i),c=price(p,i)
 const pips=q.cost.map((_,k)=>'<button class="pip '+(k<u?'on':k<l?'own':'')+'" '+(k<l?'data-act="fit'+i+'_'+(k+1===u?k:k+1)+'" aria-label="Fit '+q.name+' level '+(k+1===u?k:k+1)+'"':'disabled aria-hidden="true"')+'></button>').join('')
 return '<div class="card'+(i===shopView.sel?' sel':'')+(g&&!l?' dark':'')+'" data-card="'+i+'"><div class="ic"><img src="'+art[q.icon]+'" alt=""></div><div class="tx"><strong>'+q.name+'</strong><span class="stage">'+q.stages[u]+'</span><div class="pips">'+pips+'</div></div>'+
 (l>=max?'<span class="max">MAX</span>':g?'<span class="lock">REACH<br>'+metres(worlds[g].at)+'</span>':btn(cash(c),'buy'+i,p.coins>=c?'buy':'buy poor','aria-label="Buy '+q.stages[l+1]+' for '+c+' coins"'))+'</div>'
 }).join('')
 const s=shopView.sel,nx=parts[s].stages[p.own[s]+1]
 return '<header><strong>'+ERAS[p.era][1]+'</strong><span id="shopcash">'+cash(p.coins)+'</span>'+btn('X','back','x','aria-label="Close"')+'</header>'+(canBuild(p)?btn('<span>THE '+ERAS[p.eras][0]+' IS FINISHED</span><b>BUILD THE '+ERAS[p.eras+1][0]+'</b>','era'+(p.eras+1),'hatch'):'')+(p.eras?'<div class="swap">'+ERAS.slice(0,p.eras+1).map(([n],e)=>btn(n,'era'+e,e===p.era?'on':'plain','aria-pressed="'+(e===p.era)+'"')).join('')+'</div>':'')+(p.eras<LAST&&!canBuild(p)?'<div class="soon"><span>'+(['GARAGE PROJECT','SECRET PROJECT','FORBIDDEN PROJECT','UNTHINKABLE PROJECT'][p.eras])+'</span><div class="track"><b style="width:'+have/all*100+'%"></b></div><em>'+have+' / '+all+'</em></div>':'')+'<nav role="tablist">'+tabs+'</nav><div class="cards">'+
 (p.era===4?'<div class="power"><p>POWER ROUTING <small>one supply, three masters</small></p>'+[['ENGINE','faster'],['COIL','wider light'],['SHELL','kinder slips']].map(([n,d],i)=>'<label><span>'+n+' <small>'+d+'</small></span><input type="range" id="route'+i+'" min="10" max="70" value="'+p.route[i]+'"><output>'+p.route[i]+'%</output></label>').join('')+'</div>':'')+
 (!p.era&&shopView.tab===1?'<label class="fill"><span>Water fill <small>free to tune</small></span><input type="range" id="fill" min="15" max="70" value="'+p.fill+'"><output>'+p.fill+'%</output></label>':'')+cards+'</div>'+
 '<div class="bench"><p><em>'+(nx&&!gate(p,s)?nx:parts[s].stages[p.use[s]])+'</em> '+note(p,s)+'</p><div class="bars">'+barsHTML(p,p.use[s]===p.own[s]?s:-1)+'</div></div>'+
 '<div class="pair">'+(p.best.high?btn('RECORD BUILD','recall','plain','title="Fit the parts, angle and fill of your altitude record"'):'')+btn('LAUNCH PAD','back','gold')+'</div>'
}

// ---- results ------------------------------------------------------------------------------
function resultHTML(p,b,r){
 const big=r.opened?'NEW WORLD REACHED':r.rec.high&&r.before.high?'NEW RECORD!':r.passed.length?r.passed.at(-1)[1]:b.style==='dart'&&r.got.some(f=>f[0]==='dart')?'LAWN DART!':b.style==='soft'?'FEATHER TOUCH':b.style==='crater'?'THAT LEFT A MARK':'FLIGHT '+p.flights
 const tile=(id,name,old,rec,v)=>'<div class="tile'+(rec&&old?' rec':'')+'"><label>'+name+'</label><b id="'+id+'"></b><small>'+(rec&&old?'BEST! was '+v(old):old?'best '+v(Math.max(old,0)):'first flight')+'</small></div>'
 // a big day can earn a dozen lines: fold the trophies so the buttons stay on screen
 const shown=r.rows.length>8?(()=>{const t=r.rows.filter(q=>q[0].startsWith('Trophy')),o=r.rows.filter(q=>!q[0].startsWith('Trophy'));return t.length>1?[...o,[t.length+' new trophies',t.reduce((s,q)=>s+q[1],0)]]:o.concat(t)})():r.rows;r.shown=shown
 const prev=marks[p.mark-1]?.[0]||0,n=r.next
 return '<header><strong>'+big+'</strong></header>'+
 '<div class="peak'+(r.rec.high&&r.before.high?' rec':'')+'"><b id="rpeak"></b><small>'+(r.before.high?(r.rec.high?'+'+metres(b.peak-r.before.high)+' over your best':'best '+metres(r.before.high)):'maximum altitude')+'</small></div>'+
 '<div class="tiles">'+tile('rfar','DISTANCE',r.before.far,r.rec.far,metres)+tile('rfast','TOP SPEED',r.before.fast,r.rec.fast,v=>kmh(v))+'<div class="tile"><label>AIR TIME</label><b id="rair"></b><small>'+(b.mach?'Mach '+b.mach+' broken':b.c.fold?b.folds+' folds':b.c.surf?b.slings+' slingshots':b.burns+(b.burns===1?' burn':' burns'))+'</small></div><div class="tile"><label>PICKUPS</label><b id="rcoin"></b><small>'+(b.topStreak>2?'streak '+b.topStreak:'coins')+'</small></div></div>'+
 '<div class="rows">'+shown.map(([a,v],i)=>'<div class="pay'+(i>3?' extra':'')+'" data-i="'+i+'"><span>'+a+'</span><em>+'+cashy(v)+'</em></div>').join('')+'</div>'+
 '<div class="total"><span>TOTAL</span>'+cash('<b id="rgain"></b>')+'</div>'+
 (n?'<div class="goal"><div class="track"><b id="rgoal" style="width:0"></b></div><small><span>'+(b.peak>=prev?metres(Math.max(0,n[0]-b.peak))+' short of ':'Your best is '+metres(n[0]-p.high)+' short of ')+n[1]+'</span><em>'+metres(n[0])+' &nbsp;+'+cashy(n[2])+'</em></small></div>':'')+
 '<p class="tip">'+r.tip+'</p>'+
 '<div class="pair">'+btn(ERAS[p.era][1]+(parts.some((q,i)=>canBuy(p,i))?'<i></i>':''),'shop')+btn('AGAIN','back','gold')+'</div>'
}
function animateResult(p,b,r){
 const fast=p.motion?.4:1,at=ms=>ms*fast
 count($('rpeak'),0,b.peak,at(620),0,metres,n=>sfx.play('tick',n))
 count($('rfar'),0,Math.max(0,b.x),at(380),at(160),metres);count($('rfast'),0,b.speed,at(380),at(230),kmh);count($('rair'),0,b.air,at(380),at(300),v=>v.toFixed(1)+' s');count($('rcoin'),0,b.count,at(380),at(370),v=>Math.round(v)+'')
 let sum=0;const gap=Math.min(150,700/Math.max(1,r.shown.length))
 box.querySelectorAll('.pay').forEach((el,i)=>{const from=sum,v=r.shown[i][1];sum+=v;const to=sum;later(at(560+i*gap),()=>{el.classList.add('in');sfx.play('coin',i)});count2($('rgain'),from,to,at(gap),at(560+i*gap))})
 $('rgain').textContent='0'
 if(r.next){const prev=marks[p.mark-1]?.[0]||0,k=prev>2e4?clamp(Math.log(p.high/prev)/Math.log(r.next[0]/prev),0,1):clamp((p.high-prev)/(r.next[0]-prev),0,1);later(at(620),()=>{const g=$('rgoal');if(g)g.style.width=k*100+'%'})}
 later(at(600+r.shown.length*gap),()=>{sfx.play('pay');box.querySelector('.total')?.classList.add('pop')})
 if(r.rec.high&&r.before.high||r.opened)later(at(640),()=>{sfx.play('record');box.querySelector('.peak')?.classList.add('pop')})
}
function count2(el,a,b,ms,delay){tweens.push({t:-delay,ms,run(k){el.textContent=cashy(a+(b-a)*k)}})}

// ---- speedometer: a car dial that changes gear when the needle runs out of road ------------
const dial={gear:0,n:0,v:0,shake:0},GEARS=[120,300,600,1200,2500,5000,10000,20000,50000,100000];while(GEARS.length<100)GEARS.push(GEARS.at(-3)*10) // no top gear
function drawDial(kph,m,power,dt){
 const c=$('dial').firstElementChild.getContext('2d'),top=GEARS[dial.gear];let shift=0
 if(kph>top*.96&&dial.gear<GEARS.length-1){while(kph>GEARS[dial.gear]*.96&&dial.gear<GEARS.length-1)dial.gear++;shift=1}else if(dial.gear&&kph<GEARS[dial.gear-1]*.72){dial.gear--;shift=-1}
 const cap=GEARS[dial.gear],want=clamp(kph/cap,0,1.02);[dial.n,dial.v]=springTo(dial.n,dial.v,want,26,.42,dt);if(shift>0)dial.shake=1;dial.shake=Math.max(0,dial.shake-3*dt)
 const A=q=>Math.PI*(1.22-1.44*q),at=(q,r)=>[56+Math.cos(A(q))*r,58-Math.sin(A(q))*r]
 c.clearRect(0,0,112,112);ellipse(c,56,58,53,53,ink);ellipse(c,56,57,51,51,'#8fa3bc');ellipse(c,56,58,49,49,'#3c4f6e');ellipse(c,56,58,47,47,'#0f1a33')
 for(let i=0;i<=80;i++){const q=i/80,[x,y]=at(q,43),lit=q<=dial.n;px(c,x-1,y-1,4,4,q>.86?(lit?'#ff5a3c':'#5c2430'):lit?(power>0?'#ffc23c':'#46dcf0'):'#22365c')}
 for(let i=0;i<=10;i++){const [x,y]=at(i/10,37),[u,v]=at(i/10,i%5?34:31);seg(c,x,y,u,v,i%5?1:2,'#dcecff')}
 if(cap>1224*.6&&cap>=1200){const s=clamp(1224/cap,0,1);const [x,y]=at(s,43),[u,v]=at(s,30);seg(c,x,y,u,v,3,'#ff7ae0')}
 const j=(dial.n>.86?Math.sin(performance.now()*.09)*.008:0),[x,y]=at(dial.n+j,39),[u,v]=at(dial.n+j,-9);seg(c,u,v,x,y,4,ink);seg(c,u,v,x,y,2,'#ff4a36');ellipse(c,56,58,6,6,ink);ellipse(c,56,58,4,4,'#dfe8f0')
 const el=$('dial');el.classList.toggle('hot',power>0);el.classList.toggle('sonic',m>=1);el.style.setProperty('--j',dial.shake?((Math.random()-.5)*dial.shake*.24).toFixed(2)+'em':'0em')
 const c0=kph/1.0793e9;$('kmh').textContent=c0>=.1?big(c0):kph>=1e6?big(kph,2):Math.round(kph).toLocaleString('en');$('kmh').nextElementSibling.textContent=c0>=.1?'x LIGHT':'KM/H';$('machno').textContent=c0>=1?'FASTER THAN LIGHT':m>=.8&&m<100?'MACH '+m.toFixed(1):''
 return shift
}

// ---- records and settings --------------------------------------------------------------------
function logHTML(p){
 return '<header><strong>RECORDS</strong>'+btn('X','back','x','aria-label="Close"')+'</header><div class="tiles three"><div class="tile"><label>ALTITUDE</label><b>'+metres(p.high)+'</b></div><div class="tile"><label>TOP SPEED</label><b>'+kmh(p.fast)+'</b></div><div class="tile"><label>DISTANCE</label><b>'+metres(p.far)+'</b></div></div>'+
 '<h3>TROPHIES '+Object.keys(p.feats).length+' / '+feats.length+'</h3><div class="feats">'+feats.map(f=>'<div class="feat'+(p.feats[f[0]]?'':' off')+'"><img src="'+art[p.feats[f[0]]?'medal_g':'medal_s']+'" alt=""><div><b>'+f[1]+'</b><small>'+f[2]+'</small></div></div>').join('')+'</div>'+
 '<h3>LAST FLIGHTS</h3>'+(p.logs.length?'<div class="log">'+p.logs.map(l=>'<div class="row"><span>#'+l.n+'</span><b>'+metres(l.y)+'</b><span>'+kmh(l.s)+'</span><span>'+l.angle+'°</span><em>+'+cashy(l.gain)+'</em></div>').join('')+'</div>':'<p class="tip">No flights yet. The coins above the yard are a good first target.</p>')
}
function settingsHTML(p,air,sure){
 const tog=(n,k,on)=>'<div class="row"><span>'+n+'</span>'+btn(on?'ON':'OFF','toggle_'+k,on?'on':'plain','aria-pressed="'+on+'"')+'</div>'
 return '<header><strong>'+(air?'PAUSED':'SETTINGS')+'</strong>'+btn('X','back','x','aria-label="Close"')+'</header>'+tog('Sound','quiet',!p.quiet)+
 '<label class="row"><span>Volume</span><input type="range" id="volume" value="'+p.volume+'"></label><label class="row"><span>Screen shake</span><input type="range" id="shake" value="'+p.shake+'"></label>'+
 (haptics.can?tog('Vibration','buzz',p.buzz):'')+tog('Reduce motion','motion',p.motion)+tog('Fewer particles','dim',p.dim)+(p.ended?tog('Open sky: endless power','free',!!p.free):'')+
 (coarse?'<div class="keys"><b>Hold</b> the big button to charge, let go in the green.<br><b>Drag</b> across the yard to aim.<br>In the air, <b>hold anywhere</b> for thrust.</div>':'<div class="keys"><kbd>SPACE</kbd> hold to charge, then hold for nitro or the main engine<br><kbd>◀</kbd> <kbd>▶</kbd> aim, or steer with tabs fitted<br><kbd>ENTER</kbd> skip to the result &nbsp; <kbd>U</kbd> workshop &nbsp; <kbd>M</kbd> map<br>Mouse and touch: drag to aim, hold anywhere for nitro</div>')+
 '<div class="pair">'+btn('MAIN MENU','menu','plain')+btn('RESUME','back','gold')+'</div>'
}

// ---- world map ---------------------------------------------------------------------------------
const MW=320,STEPY=104,MH=STEPY*16+70
const node=i=>({x:Math.round(MW/2+Math.sin(i*1.18+.5)*88),y:MH-74-i*STEPY})
let mapArt=null
function paintMap(reach){
 const s=surface(MW,MH),c=s.getContext('2d'),stops=[[0,[126,200,90]],[.035,[126,214,250]],[.16,[66,160,236]],[.29,[30,96,190]],[.36,[14,44,110]],[.44,[10,18,52]],[.58,[14,12,40]],[.72,[34,14,62]],[.84,[20,10,38]],[.93,[70,16,40]],[1,[6,4,14]]]
 for(let y=0;y<MH;y++){const v=1-y/MH;for(let x=0;x<MW;x+=2){const q=clamp(v+(BAY[(y&3)*4+((x>>1)&3)])*.012,0,1);let i=0;while(i<stops.length-2&&stops[i+1][0]<q)i++;const a=stops[i],b=stops[i+1],m=lerp3(a[1],b[1],clamp((q-a[0])/(b[0]-a[0]),0,1));out(c,x,y,2,1,'rgb('+m.map(k=>Math.round(k/6)*6).join()+')')}}
 const Y=i=>node(i).y
 for(let i=0;i<340;i++){const y=hash(i,1,77)*Y(4.4),x=hash(i,2,77)*MW;c.globalAlpha=.3+.7*hash(i,3,77);if(i%23===0)sparkle(c,x|0,y|0,2);else out(c,x,y,1+i%2,1+i%2,['#fff','#bfe0ff','#ffe6bf'][i%3])}c.globalAlpha=1
 // the reachable sky
 for(let i=0;i<8;i++)stamp(c,imgs['c'+i%5],hash(i,4,7)*(MW+40)-60,Y(3.6)+hash(i,5,7)*300,70+hash(i,6,7)*60)
 stamp(c,imgs.range,-120,Y(3)-18,560);out(c,0,Y(3)+80,MW,8,'#9fb7c6');for(let i=0;i<9;i++)stamp(c,imgs['c'+i%5],i*44-50,Y(3)+58+i%2*9,96)
 c.globalAlpha=.95;stamp(c,imgs.skyline,-150,Y(2)-8,640);c.globalAlpha=1;for(let i=0;i<9;i++)stamp(c,imgs['c'+(i+2)%5],i*44-60,Y(2)+72+i%2*8,92)
 repeat(c,imgs.roof,0,Y(1)+4,560,54);out(c,0,Y(1)+57,MW,40,'#4a8a74')
 repeat(c,imgs.hood,-40,Y(0)-58,640,76);out(c,0,Y(0)+10,MW,120,'#6cb43c');repeat(c,imgs.grass,0,Y(0)+14,768,270);stamp(c,imgs.bush,-14,Y(0)+22,70);stamp(c,imgs.tree,MW-74,Y(0)-66,86,86)
 stamp(c,imgs.cloudsea,-60,Y(4)+20,520);for(let i=0;i<10;i++)stamp(c,imgs['cumulus'+i%4],i*40-60,Y(4)+66+i%3*7,90)
 stamp(c,imgs.airballoon,40,Y(1.62),24)
 // rim of the earth
 for(let x=0;x<MW;x++){const y=Y(6.2)+((x-MW/2)/MW)**2*70;out(c,x,y-3,1,2,'#2a5cc0');out(c,x,y-1,1,2,'#7fd4ff');out(c,x,y+1,1,1,'#fff')}
 // what lies beyond is only hinted at
 for(let i=0;i<150;i++){const a=i*.21,r=i*.36;out(c,MW*.72+Math.cos(a)*r,Y(11.4)+Math.sin(a)*r*.5,2,1,i<30?'#fff2c8':'#a88cff')}
 for(let i=0;i<34;i++){const x=hash(i,8,3)*MW,y=Y(13.6)+hash(i,9,3)*150,j=(i*7+3)%34;c.globalAlpha=.34;seg(c,x,y,hash(j,8,3)*MW,Y(13.6)+hash(j,9,3)*150,1,'#8a5ce0');c.globalAlpha=1;out(c,x-1,y-1,3,3,'#e6c8ff')}
 // fog over the undiscovered
 const fog=node(Math.min(15,reach+2)).y+36;for(let y=0;y<fog;y+=8){c.globalAlpha=Math.round(clamp((fog-y)/190,0,.8)*10)/10;out(c,0,y,MW,8,'#0b0f24')}c.globalAlpha=1
 // the route
 for(let i=0;i<15;i++){const a=node(i),b=node(i+1);for(let k=.2;k<.86;k+=.075){const x=mix(a.x,b.x,k*k*(3-2*k)),y=mix(a.y,b.y,k),on=i<reach;out(c,x-2,y-2,5,5,'#0d1730');out(c,x-1,y-1,3,3,on?gold:i===reach?'#e8f4ff':'#46527a')}}
 return s
}
function mapSpot(high){const i=region(high);if(i>=15)return node(15);const a=worlds[i].at,b=worlds[i+1].at,k=i?Math.log(high/a)/Math.log(b/a):high/b,n=node(i),m=node(i+1);const q=clamp(k,.2,.58);return {x:mix(n.x,m.x,q*q*(3-2*q)),y:mix(n.y,m.y,q)}}
function mapHTML(p,sel){
 const reach=p.ended?15:region(p.high)
 const nodes=worlds.map((w,i)=>{const n=node(i),d=i-reach,m=medal(p,i)
 return '<button class="node'+(d<=0?' got':d===1?' next':' far')+(i===sel?' sel':'')+'" data-act="node'+i+'" style="left:'+n.x/MW*100+'%;top:'+n.y/MH*100+'%" aria-label="'+(d<=1?w.name:'Undiscovered world '+(i+1))+'">'+
 (d<=1?'<img src="'+thumb(w)+'" alt="">':'<span>?</span>')+(d===1?'<span class="pad"></span>':'')+(m?'<img class="md" src="'+art[['','medal_b','medal_s','medal_g'][m]]+'" alt="">':'')+'<b>'+(d<=1?w.name:d===2?'? ? ?':'')+'</b></button>'}).join('')
 const s=mapSpot(p.high)
 return '<header><strong>WORLD MAP</strong><span class="dim">'+(reach+(p.ended?2:1))+' of 16 discovered</span>'+btn('RADIO'+(newSignals(p)?'<i></i>':''),'radio','blue radio')+btn('X','back','x','aria-label="Close"')+'</header><div class="mapbody"><div class="scroll" tabindex="0" aria-label="Map route"><div class="route"><canvas width="'+MW+'" height="'+MH+'"></canvas>'+nodes+'<div class="you" style="left:'+s.x/MW*100+'%;top:'+s.y/MH*100+'%"><img src="'+art.icon+'" alt="Your altitude record"></div></div></div><aside>'+mapInfo(p,sel)+'</aside></div>'
}
let yardPic
function thumb(w){if(w.pic==='yard'||w.pic==='roofs'||w.pic==='yard2'){yardPic??={};if(!yardPic[w.pic]){const s=surface(84,56),c=s.getContext('2d');const g=w.pic==='yard';out(c,0,0,84,56,'#5cc0fa');stamp(c,imgs.c1,30,4,60);stamp(c,imgs.c3,-20,14,50);if(g){stamp(c,imgs.hood,-20,14,420);repeat(c,imgs.fence,0,28,30,15);c.drawImage(imgs.grass,0,30,84,40,0,40,84,18);stamp(c,imgs.tree,54,8,36,36)}else{c.drawImage(imgs.roof,560,0,260,127,0,12,96,46)}yardPic[w.pic]=s.toDataURL()}return yardPic[w.pic]}return art['w_'+w.pic]}
function mapInfo(p,i){
 const w=worlds[i],reach=p.ended?15:region(p.high),d=i-reach,m=medal(p,i)
 if(d>1)return '<div class="mystery">?</div><h2>'+(d===2?'? ? ?':'UNDISCOVERED')+'</h2><p>'+(d===2?'Something is up there at '+metres(w.at)+'.':'Nobody in the neighborhood has a name for this place yet.')+'</p>'
 let h='<img class="view'+(d===1?' faded':'')+'" src="'+thumb(w)+'" alt=""><h2><small>'+String(i+1).padStart(2,'0')+'</small> '+w.name+'</h2><p>'+w.text+'</p>'
 if(d===1)h+='<div class="need"><small>TO UNLOCK</small><b>Reach '+metres(w.at)+'</b><div class="track"><b style="width:'+clamp((w.at>1e4?Math.log10(Math.max(1,p.high))/Math.log10(w.at):p.high/w.at)*100,1,100)+'%"></b></div><small>Your best: '+metres(p.high)+'</small></div>'
 else h+='<div class="need"><small>YOUR BEST HERE</small><b>'+metres(Math.min(p.high,worlds[i+1]?.at??p.high))+'</b></div>'
 if(i<15){h+='<div class="medals">'+goals(i).map((g,k)=>'<div class="'+(m>k?'':'off')+'"><img src="'+art[['medal_b','medal_s','medal_g'][k]]+'" alt=""><small>'+metres(g)+'</small></div>').join('')+'</div>'
 const ms=marks.filter(q=>region(q[0]-.01)===i);h+='<h3>MILESTONES</h3>'+ms.map(q=>{const got=p.mark>marks.indexOf(q);return '<div class="row'+(got?' got':'')+'"><span>'+(got||d<=0?q[1]:'? ? ?')+'</span><span>'+metres(q[0])+'</span><em>'+(got?'DONE':'+'+cashy(q[2]))+'</em></div>'}).join('')
 const tech=parts.flatMap((q,j)=>q.stages.map((n,l)=>l&&needs(j,l)===i&&i?[q,n,l]:0).filter(Boolean)).slice(0,6)
 if(tech.length)h+='<h3>TECHNOLOGY</h3><div class="tech">'+tech.map(([q,n])=>'<div class="'+(d<=0?'':'off')+'"><img src="'+art[q.icon]+'" alt=""><small>'+(d<=0?n:'?')+'</small></div>').join('')+'</div>'}
 if(w.ship)h+='<h3>SIGNALS FROM AHEAD</h3><div class="ships"><img src="'+art[w.ship]+'" alt="Unknown spacecraft">'+(w.site?'<img src="'+art[w.site]+'" alt="Unknown launch site">':'')+'</div>'
 return h
}
