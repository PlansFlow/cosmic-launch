// Simulation, parts and progression. No DOM and no Phaser in here, so node can test it.
// metres, seconds, kilograms, newtons. Angles run counterclockwise from the horizontal.
const rad=Math.PI/180, clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), STEP=1/120
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))

// ---- parts -----------------------------------------------------------------
// level names double as the visual stages. cost[i] buys level i+1.
const parts=[
 {id:'spring',tab:0,icon:'i_spring',name:'Launch spring',stages:['Mattress coil','Garage spring','Truck spring','Chrome coil','Twin coil','Gold twin coil'],
  tip:'More energy into the rocket.',cost:[21,45,70,120,235]},
 {id:'draw',tab:0,icon:'i_clamp',name:'Deep draw',stages:['Hand pull','Long pull','Winch','Geared winch','Double winch'],
  tip:'Longer compression stores more. Takes longer to charge.',cost:[45,95,160,270]},
 {id:'latch',tab:0,icon:'i_gear',name:'Release latch',stages:['Bent nail','Gate hook','Steel sear','Ball latch','Watchmaker latch'],
  tip:'Loses less energy, and widens the perfect release.',cost:[31,70,115,205]},
 {id:'rail',tab:0,icon:'i_rail',name:'Launch rail',stages:['Fence plank','Waxed plank','Long rail','Steel rail','Guide tower'],
  tip:'Guides it longer, so wind cannot tip it at the exit.',cost:[27,65,110,190]},
 {id:'frame',tab:0,icon:'i_shield',name:'Frame bracing',stages:['Loose boards','Cross brace','Steel feet','Truss frame'],
  tip:'Strong springs bend a weak frame and waste energy.',cost:[60,160,300]},

 {id:'press',tab:1,icon:'i_gauge',name:'Pressure rating',stages:['Tired PET','Fresh PET','Taped PET','Fibre wrap','Double wall','Carbon wrap'],
  tip:'Harder water jet. Thicker walls add weight.',cost:[24,50,90,140,270]},
 {id:'tank',tab:1,icon:'i_bottle',name:'Bottle size',stages:['1.5 litre','2 litre','2.5 litre','3 litre','Joined bottles','Party keg'],
  tip:'Longer water jet, heavier and wider body.',cost:[36,85,130,215,370]},
 {id:'nose',tab:1,icon:'i_peak',name:'Nose cone',stages:['Bare bottle','Party hat','Taped cone','Carved balsa','Smooth ogive','Polished ogive'],
  tip:'Cuts through air. A little nose weight steadies it.',cost:[25,60,100,160,290]},
 {id:'fins',tab:1,icon:'finart0',name:'Fins',stages:['Cardboard','Straight cardboard','Plywood','Aluminium','Swept aluminium','Carbon'],
  tip:'Straighter flight. Balances a heavy tail.',cost:[24,50,80,140,250]},
 {id:'shell',tab:1,icon:'i_weight',name:'Weight saving',stages:['All the tape','Less tape','Trimmed','Drilled','Featherweight'],
  tip:'Quicker acceleration, but less nose ballast.',cost:[40,95,155,250]},

 {id:'fuel',tab:2,icon:'i_can',name:'Nitro tank',stages:['One soda can','Two cans','Tall cans','Alloy flask','Long flask','Twin flasks'],
  tip:'Burn for longer. Heavy at the tail.',cost:[31,70,110,185,340]},
 {id:'thrust',tab:2,icon:'i_nozzle',name:'Nitro nozzle',stages:['Bottle cap','Brass jet','Wide jet','Steel bell','Twin bell','Vectored bell'],
  tip:'Pushes harder and empties the tank faster.',cost:[34,75,120,200,355]},
 {id:'mix',tab:2,icon:'i_mix',name:'Nitro mix',stages:['Shaken cola','Mint mix','Kitchen lab','Blue label','Purple label'],
  tip:'More push from every drop.',cost:[50,115,190,300]},
 {id:'spark',tab:2,icon:'i_spark',name:'Igniter',stages:['Wet match','Dry match','Lighter flint','Piezo spark'],
  tip:'Thrust arrives sooner. Short taps waste less.',cost:[34,85,170]},
 {id:'trim',tab:2,icon:'i_wheel',name:'Steering tabs',stages:['None','String tabs','Servo tabs','Gyro tabs'],
  tip:'Lean the rocket in flight with left and right.',cost:[75,210,360]},
 // ---- the second machine: a real rocket, built in the garage
 {id:'k_cat',era:1,tab:0,icon:'i_clamp',name:'Steam catapult',stages:['Garage winch','Boiler','Twin boiler','Pressure rail','Naval catapult','Rail gun coil'],
  tip:'Throws the ship off the pad before the engines take over.',cost:[270,630,1000,2000,3500]},
 {id:'k_tower',era:1,tab:0,icon:'i_rail',name:'Guide tower',stages:['Scaffold','Braced tower','Long tower','Roller guides','Magnet guides'],
  tip:'Holds a straight line longer and widens the perfect release.',cost:[370,850,1400,2800]},
 {id:'k_boost',era:1,tab:0,icon:'i_body',name:'Side boosters',stages:['Firework pair','Long pair','Steel pair','Fat pair','Heavy pair','Titan pair'],
  tip:'Huge first push. They break away when empty.',cost:[460,1100,1700,3500,6000]},
 {id:'k_grain',era:1,tab:0,icon:'i_mix',name:'Booster fuel',stages:['Sugar mix','Packed sugar','Blue grain','Star grain','White grain'],
  tip:'More push from the same boosters.',cost:[330,760,1200,2500]},
 {id:'k_skin',era:1,tab:1,icon:'i_shield',name:'Hull alloy',stages:['Garage sheet metal','Thin steel','Aluminium','Ribbed alloy','Titanium','Carbon shell'],
  tip:'A lighter ship gains speed on every drop.',cost:[430,990,1600,3200,5500]},
 {id:'k_cone',era:1,tab:1,icon:'i_peak',name:'Shock cone',stages:['Kitchen funnel','Welded cone','Long cone','Needle nose','Spike','Ceramic spike'],
  tip:'Splits the wall of air that builds up near Mach 1.',cost:[290,680,1100,2200,3800]},
 {id:'k_wing',era:1,tab:1,icon:'finart3',name:'Fins and gimbal',stages:['Flat plates','Swept fins','Moving fins','Gimbal engine','Smart gimbal'],
  tip:'Steadier in the wind, sharper with left and right.',cost:[390,900,1400,2900]},
 {id:'k_drone',era:1,tab:1,icon:'i_magnet',name:'Helper drones',stages:['None','One drone','Two drones','Three drones','Four drones'],
  tip:'They split off in flight and fetch coins from far away.',cost:[480,1100,1800,3600]},
 {id:'k_tanks',era:1,tab:2,icon:'i_can',name:'Fuel tanks',stages:['Boiler tank','Longer tank','Twin dome','Cold tank','Deep tank','Balloon tank'],
  tip:'Longer main burn. Heavier at lift-off.',cost:[350,810,1300,2600,4500]},
 {id:'k_eng',era:1,tab:2,icon:'i_nozzle',name:'Main engine',stages:['Garage burner','Ring burner','Bell engine','Turbo pump','Twin turbo','Aerospike'],
  tip:'More thrust under your thumb.',cost:[440,1000,1700,3300,5800]},
 {id:'k_prop',era:1,tab:2,icon:'i_cool',name:'Propellant',stages:['Camping gas','Kerosene','Cold oxygen','Methane','Hydrogen','Slush hydrogen'],
  tip:'More speed from every kilo.',cost:[310,720,1200,2300,4000]},
 {id:'k_stage',era:1,tab:2,icon:'i_spark',name:'Upper stage',stages:['None','Kick motor','Small stage','Vacuum stage','Long stage','Star stage'],
  tip:'Drop the empty hull and light a fresh engine.',cost:[410,940,1500,3000,5300]},
 // ---- the third machine: a reactor ship that comes apart all the way up
 {id:'n_cat',era:2,tab:0,icon:'i_magnet',name:'Magnetic rail',stages:['Scrap magnets','Copper coils','Cold coils','Twin rail','Super rail','Silent rail'],
  tip:'Throws the ship out before a single drop is burned.',cost:[2900,9400,17000,29000,42000]},
 {id:'n_boost',era:2,tab:0,icon:'i_body',name:'Booster pods',stages:['Four pods','Long pods','Steel pods','Fat pods','Heavy pods','Titan pods'],
  tip:'Four pods, dropped in two pairs. Each drop is a shove.',cost:[3900,13000,23000,39000,57000]},
 {id:'n_grain',era:2,tab:0,icon:'i_mix',name:'Pod fuel',stages:['White grain','Hot grain','Violet grain','Plasma grain','Star paste'],
  tip:'More push from the same pods.',cost:[4900,16000,29000,49000]},
 {id:'n_kick',era:2,tab:0,icon:'i_spark',name:'Separation charge',stages:['Spring bolts','Gas pushers','Shaped charge','Pulse ring','Shock ring','Thunder ring'],
  tip:'Every separation throws the ship forward harder.',cost:[3500,11000,20000,35000,51000]},
 {id:'n_skin',era:2,tab:1,icon:'i_shield',name:'Dark hull',stages:['Graphite','Woven graphite','Hollow frame','Foam metal','Glass metal','Ghost hull'],
  tip:'A lighter ship gains speed on every drop.',cost:[4500,15000,26000,45000,66000]},
 {id:'n_cone',era:2,tab:1,icon:'i_peak',name:'Heat shield',stages:['Clay tiles','Fired tiles','Smooth tiles','Mirror shield','Plasma skin','Cold plasma'],
  tip:'Slips through thick air at speeds that melt steel.',cost:[3100,10000,18000,31000,45000]},
 {id:'n_wing',era:2,tab:1,icon:'finart3',name:'Gyro and thrusters',stages:['Gimbal','Twin gyro','Cold jets','Ring gyro','Mind link'],
  tip:'Steers where there is no air left to push on.',cost:[4100,13000,24000,41000]},
 {id:'n_drone',era:2,tab:1,icon:'i_magnet',name:'Escort drones',stages:['Two drones','Three drones','Four drones','Five drones','Six drones'],
  tip:'They launch from the hull and fetch coins from far away.',cost:[5100,17000,30000,51000]},
 {id:'n_tanks',era:2,tab:2,icon:'i_can',name:'Stage tanks',stages:['Round tanks','Long tanks','Cold tanks','Deep tanks','Slush tanks','Endless tanks'],
  tip:'Every stage burns longer.',cost:[3700,12000,22000,37000,54000]},
 {id:'n_eng',era:2,tab:2,icon:'i_nozzle',name:'Ship engine',stages:['Triple bell','Hot bell','Ring engine','Twin ring','Plasma bell','White engine'],
  tip:'More thrust in every stage.',cost:[4700,15000,27000,47000,69000]},
 {id:'n_prop',era:2,tab:2,icon:'i_cool',name:'Reactor core',stages:['Warm core','Green core','Bright core','Blue core','Violet core','White core'],
  tip:'More speed from every kilo.',cost:[3300,11000,19000,33000,48000]},
 {id:'n_stage',era:2,tab:2,icon:'i_gear',name:'Stage train',stages:['Three stages','Four stages','Five stages','Six stages'],
  tip:'One more section to burn, drop and kick away from.',cost:[4300,14000,25000]},
 // ---- the fourth machine: a fusion drive to leave the Earth, a warp coil for everything else
 {id:'w_gate',era:3,tab:0,icon:'i_clamp',name:'Launch portal',stages:['Humming arch','Steady arch','Twin field','Deep field','Silent field'],
  tip:'Folds the first kilometre so the ship leaves already fast.',cost:[41000,280000,960000,13000000]},
 {id:'w_drive',era:3,tab:0,icon:'i_nozzle',name:'Fusion drive',stages:['First light','Hot plasma','Tight plasma','Star throat','Small sun'],
  tip:'Climbs harder, so more antimatter is left for deep space.',cost:[59000,400000,1400000,18000000]},
 {id:'w_fuel',era:3,tab:0,icon:'i_can',name:'Deuterium tanks',stages:['Six flasks','Ten flasks','Cold cage','Deep cage','Ocean cage'],
  tip:'The fusion drive burns longer before the coil takes over.',cost:[41000,280000,960000,13000000]},
 {id:'w_hull',era:3,tab:1,icon:'i_shield',name:'Memory hull',stages:['Bent plates','Woven metal','Living metal','Phase metal','Thin as thought'],
  tip:'Lighter, and it forgives a missed release.',cost:[59000,400000,1400000,18000000]},
 {id:'w_nav',era:3,tab:1,icon:'i_meter',name:'Star charts',stages:['A school atlas','Lunar chart','Planet tables','Pulsar map','Galaxy atlas'],
  tip:'Finds more worlds to slingshot around, and pulls you closer.',cost:[41000,280000,960000,13000000]},
 {id:'w_drone',era:3,tab:1,icon:'i_magnet',name:'Swarm',stages:['Four drones','Six drones','Eight drones'],
  tip:'Reaches coins on both sides of the route.',cost:[59000,400000]},
 {id:'w_coil',era:3,tab:2,icon:'i_wheel',name:'Warp coil',stages:['One winding','Three windings','Nested coil','Knot coil','Impossible knot','Coil of coils'],
  tip:'Every fold crosses more space.',cost:[41000,280000,960000,13000000,130000000]},
 {id:'w_anti',era:3,tab:2,icon:'i_mix',name:'Antimatter cells',stages:['4 cells','5 cells','6 cells','7 cells','8 cells','9 cells'],
  tip:'One more fold in every flight.',cost:[59000,400000,1400000,18000000,190000000]},
 {id:'w_res',era:3,tab:2,icon:'i_gauge',name:'Resonator',stages:['Tuning fork','Crystal','Twin crystal','Choir','Perfect pitch'],
  tip:'Widens the light band. Releasing inside it folds deeper.',cost:[41000,280000,960000,13000000]},
 {id:'w_stab',era:3,tab:2,icon:'i_cool',name:'Drift anchor',stages:['Loose','Weighted','Braced','Pinned','Still'],
  tip:'Space pulls back more slowly between folds.',cost:[59000,400000,1400000,18000000]},

 // ---- the last machine is assembled, not bought: one piece from every machine before it
 {id:'z_spring',era:4,tab:0,icon:'i_spring',name:'The first spring',stages:['Missing','Fitted','Remembered'],
  tip:'The mattress coil from flight one, wound around the accelerator.',cost:[400000000,14000000000]},
 {id:'z_fins',era:4,tab:0,icon:'finart0',name:'The cardboard fins',stages:['Missing','Fitted','Remembered'],
  tip:'Nothing else holds a straight line where there are no lines.',cost:[900000000,14000000000]},
 {id:'z_pods',era:4,tab:0,icon:'i_body',name:'The booster heart',stages:['Missing','Fitted','Remembered'],
  tip:'Every separation you ever felt, folded into one kick.',cost:[2500000000,16000000000]},
 {id:'z_core',era:4,tab:1,icon:'i_spark',name:'The reactor heart',stages:['Missing','Fitted','Remembered'],
  tip:'More energy to spend on the way out.',cost:[5000000000,20000000000]},
 {id:'z_coil',era:4,tab:1,icon:'i_wheel',name:'The warp heart',stages:['Missing','Fitted','Remembered'],
  tip:'Reality bends further before it complains.',cost:[8000000000,24000000000]},
 {id:'z_hole',era:4,tab:1,icon:'i_weight',name:'A pocket singularity',stages:['Missing','Fitted','Remembered'],
  tip:'Black holes give energy back instead of taking it.',cost:[11000000000,24000000000]},
 {id:'z_bottle',era:4,tab:2,icon:'i_bottle',name:'The first bottle',stages:['Missing','Fitted','Remembered'],
  tip:'It has been the pilot all along. Give it proper armour.',cost:[14000000000,30000000000]},
 {id:'z_lens',era:4,tab:2,icon:'i_peak',name:'The observer',stages:['Missing','Fitted','Remembered'],
  tip:'Something has to be looking, or the edge will not be there.',cost:[18000000000,36000000000]}
]
const P={};parts.forEach((q,i)=>P[q.id]=i)

// ---- worlds, milestones, feats ----------------------------------------------
// The first five share one continuous sky and can already be flown through.
const worlds=[
 {name:'The Backyard',at:0,pic:'yard',text:'Where every great space program starts.'},
 {name:'Above the Neighborhood',at:60,pic:'roofs',text:'Rooftops, kites and one confused pigeon.'},
 {name:'The City',at:250,pic:'city',text:'The skyline rises behind the roofs.'},
 {name:'The Mountains',at:700,pic:'peaks',text:'Thin streams of cloud around old stone.'},
 {name:'Above the Clouds',at:1500,pic:'clouds',text:'A white sea. Nobody aims a bottle this high.'},
 {name:'The Stratosphere',at:12e3,pic:'strato',text:'Black above, blue below. A bottle will never get here. A rocket will.'},
 {name:'The Edge of Space',at:1e5,pic:'edge',text:'The line where wings stop working and the sky ends.'},
 {name:'Earth Orbit',at:4e5,pic:'orbit',text:'Everyone you have ever met is down there, and it fits in a window.'},
 {name:'The Moon',at:3.84e8,pic:'moon',text:'Twelve people walked here. None of them started with a bottle.'},
 {name:'The Solar System',at:7e10,pic:'solar',text:'The planets keep their distance. The coil does not care.'},
 {name:'Interstellar Space',at:9.46e15,pic:'stars',text:'The light passing you left home before you were born.'},
 {name:'The Milky Way',at:1e20,pic:'galaxy',text:'From above, home is one grain in a spilled handful.'},
 {name:'Intergalactic Space',at:2.4e22,pic:'far',text:'So empty that a single atom counts as a crowd.'},
 {name:'The Cosmic Web',at:1e24,pic:'web',text:'Galaxies strung like dew. Seen from far enough, everything is made of threads.'},
 {name:'The Edge of the Universe',at:4.4e26,pic:'wall',text:'There should be nothing here. There is a surface.'},
 {name:'Unknown Reality',at:Infinity,pic:'yard',text:'You know this place.'}
]
const EDGE=4.4e26
// What a height is worth. Every tenfold gain is worth nearly twice as much.
const pay=y=>y<2e4?4+y*.55*Math.pow(1+y/60,-.13):5180*Math.pow(y/2e4,.28)
const mark_=(at,name,k=.8)=>[at,name,Math.round(pay(at)*k/10)*10]
const marks=[[10,'OVER THE ROOFS',5],[25,'WATER TOWER',10],[40,'KITE LINE',15],[60,'NEIGHBORHOOD CLEARED',35],[100,'TRIPLE DIGITS',50],
 [160,'BALLOON COUNTRY',80],[250,'CITY SKYLINE',130],[400,'TOWER TOPS',200],[550,'HIGH WINDS',260],[700,'MOUNTAIN AIR',350],
 [1000,'ONE KILOMETRE',500],[1500,'ABOVE THE CLOUDS',800],[3000,'DEEP BLUE',1600],[6000,'THIN AIR',2500],[9000,'HIGHER THAN EVEREST',3400],[12000,'THE STRATOSPHERE',5000],
 mark_(2e4,'BLACK SKY AT NOON'),mark_(45e3,'THIN BLUE LINE'),mark_(1e5,'THE EDGE OF SPACE',1.4),mark_(4e5,'EARTH ORBIT',1.2),mark_(2e6,'HOME IS A MARBLE'),mark_(3.6e7,'SATELLITES BELOW'),mark_(3.84e8,'THE MOON',1.4),
 mark_(1e10,'NO MORE MAPS'),mark_(7e10,'MARS',1.2),mark_(6.3e11,'JUPITER'),mark_(1.3e12,'SATURN'),mark_(4.5e12,'LAST PLANET'),mark_(1.5e13,'PAST EVERY PROBE'),mark_(9.46e15,'ONE LIGHT YEAR',1.4),mark_(4e16,'THE NEAREST SUN'),mark_(1.3e19,'THE NEBULA'),
 mark_(1e20,'OUT OF THE GALAXY',1.4),mark_(1e21,'THE WHOLE SPIRAL'),mark_(2.4e22,'ANDROMEDA',1.2),mark_(1e23,'THE QUIET',.5),mark_(1e24,'THE COSMIC WEB',.6),mark_(1e25,'EVERYTHING EVER SEEN',.35),mark_(1e26,'OLDER THAN LIGHT',.3),mark_(4.4e26,'THE EDGE',.4)]
const feats=[
 ['perfect','Clean Snap','Release at peak pressure',10],
 ['streak','Coin Collector','Catch 10 coins in a row',20],
 ['dart','Lawn Dart','Plant the rocket nose first',15],
 ['soft','Feather Touch','Touch down below 32 km/h',30],
 ['frugal','Fuel Saver','Pass 60 m with half a tank left',25],
 ['far','Three Gardens Over','Land 150 m away',30],
 ['fast','Hundred Club','Reach 360 km/h',50],
 ['pulse','Four on the Floor','Fire nitro 4 times in one flight',15],
 ['mach','Sound Barrier','Break Mach 1',400],
 ['mach3','Triple Boom','Reach Mach 3',2500],
 ['stage','Two Is Better','Light an upper stage',600],
 ['mach5','Hypersonic','Reach Mach 5',15000],
 ['kmh','Five Digits','Pass 10,000 km/h',40000],
 ['train','Falling Apart Nicely','Separate 6 times in one flight',20000],
 ['karman','Astronaut','Cross 100 km',25000],
 ['sling','Borrowed Gravity','Slingshot around a world',30000],
 ['chain','In Tune','Fold in the light 4 times in a row',250000],
 ['light','Faster Than Yesterday','Outrun light',60000],
 ['teapot','Tea for Nobody','Find the teapot between the planets',200000],
 ['sock','So That Is Where','Find the missing sock',4000000],
 ['snap','Ow, Reality','Break the strain limit once',2000000],
 ['surf','The Fine Line','Hold the strain light for 6 seconds in one flight',9000000],
 ['radio','Good Listener','Tune in every signal',50000000],
 ['gates','Threading Needles','Fly through 5 rings in one flight',900]
]

// ---- save -------------------------------------------------------------------
function newSave(){return {v:2,own:parts.map(()=>0),use:parts.map(()=>0),coins:0,era:0,eras:0,route:[34,33,33],signals:{},ended:0,free:false,tries:0,soft:0,hard:0,angle:68,fill:38,flights:0,high:0,fast:0,far:0,mark:0,feats:{},
 logs:[],best:{},seen:{},motion:false,quiet:false,buzz:true,volume:80,shake:60,dim:false,hints:0}}
// v1 stored four 0-3 levels: spring, water tank, fins, nitro. Every level bought keeps its worth.
function migrate(old){
 const p=newSave();if(!old||typeof old!=='object')return p
 const num=(v,d)=>Number.isFinite(v)?v:d
 if(old.v===2){
 for(const k in p)if(old[k]!==undefined&&old[k]!==null&&typeof old[k]===typeof p[k])p[k]=old[k]
 for(const k of ['coins','era','eras','angle','fill','flights','high','fast','far','mark','volume','shake','ended','tries','soft','hard'])p[k]=Math.max(0,num(p[k],newSave()[k]))
 p.route=[0,1,2].map(i=>clamp(num(p.route?.[i],33),5,90));p.mark=marks.filter(m=>m[0]<=p.high).length
 p.eras=Math.min(LAST,Math.floor(p.eras));p.era=Math.min(p.eras,Math.floor(p.era))
 p.own=parts.map((q,i)=>clamp(Math.floor(num(old.own?.[i],0)),0,q.cost.length))
 p.use=parts.map((q,i)=>clamp(Math.floor(num(old.use?.[i],p.own[i])),0,p.own[i]))
 }else{
 const l=[0,1,2,3].map(i=>clamp(Math.floor(num(old.level?.[i],0)),0,3))
 ;[['spring',l[0]],['tank',l[1]],['fins',l[2]],['thrust',l[3]],['fuel',Math.max(0,l[3]-1)]].forEach(([k,v])=>p.own[P[k]]=p.use[P[k]]=v)
 for(const k of ['coins','flights','high','fast','shake'])p[k]=Math.max(0,num(old[k],p[k]))
 p.angle=num(old.angle,p.angle)
 for(const k of ['motion','quiet','dim'])p[k]=!!old[k]
 if(Array.isArray(old.logs))p.logs=old.logs.filter(q=>q&&Number.isFinite(q.y)).map(q=>({n:q.n,y:q.y,s:num(q.s,0),x:0,angle:q.angle,gain:num(q.gain,0)}))
 p.mark=marks.filter(m=>m[0]<=p.high).length // already flown past, already paid
 }
 p.angle=clamp(Math.round(p.angle),35,90);p.fill=clamp(Math.round(p.fill),15,70);if(!Array.isArray(p.logs))p.logs=[]
 return p
}
const price=(p,i)=>parts[i].cost[p.own[i]]
// New technology is found by altitude: some parts, then their finest versions.
const FOUND={frame:1,shell:1,mix:1,trim:1}
const eraOf=i=>parts[i].era||0
// The last machine asks for places, not just coins: each piece is found further out.
const PIECE={z_spring:0,z_fins:0,z_pods:11,z_core:11,z_coil:12,z_hole:12,z_bottle:13,z_lens:13}
const needs=(i,level)=>eraOf(i)===4?(level>1?13:PIECE[parts[i].id]):eraOf(i)===3?(level>3?9:0):eraOf(i)===2?(level>3?6:0):eraOf(i)?(level>4?5:0):Math.max(FOUND[parts[i].id]||0,level>4?3:level>3?2:0)
function gate(p,i){const w=needs(i,p.own[i]+1);return p.own[i]<parts[i].cost.length&&region(p.high)<w?w:0}
const maxed=(p,e=0)=>parts.every((q,i)=>eraOf(i)!==e||p.own[i]>=q.cost.length)
const progress=(p,e=0)=>{let a=0,b=0;parts.forEach((q,i)=>{if(eraOf(i)===e){a+=p.own[i];b+=q.cost.length}});return [a,b]}
const LAST=4,canBuild=p=>p.eras<LAST&&maxed(p,p.eras)
function board(p,e){if(e>p.eras){if(e!==p.eras+1||!canBuild(p))return false;p.eras=e}p.era=e;return true}
const canBuy=(p,i)=>eraOf(i)===p.era&&price(p,i)<=p.coins&&!gate(p,i)
// bronze, silver and gold inside every world
function goals(i){const a=worlds[i].at,n=worlds[i+1]?.at;return i===0?[10,30,60]:i<5?[a,Math.round((a+n)/2),n]:i>13?[a]:[a,a*Math.sqrt(n/a),n]}
const medal=(p,i)=>i>14?0:goals(i).filter(g=>p.high>=g).length
function buy(p,i){
 const c=price(p,i);if(!canBuy(p,i))return false
 p.coins-=c;p.own[i]++;p.use[i]=p.own[i];return true
}
function fit(p,i,level){if(level<0||level>p.own[i])return false;p.use[i]=level;return true}
const region=y=>{let i=0;while(i<worlds.length-1&&worlds[i+1].at<=y)i++;return i}
// ---- two rulers ---------------------------------------------------------------
// y is the real height. The picture is laid out on a second ruler that matches metre for metre
// in the yard and folds up with distance, so a backyard and a galaxy fit on one road.
// Rings, coins and sideways motion all live on that ruler.
const WA=150,WK=170,warp=y=>y<=WA?y:WA+WK*Math.asinh((y-WA)/WK),unwarp=w=>w<=WA?w:WA+WK*Math.sinh((w-WA)/WK),warpRate=y=>y<=WA?1:1/Math.hypot(1,(y-WA)/WK)

// ---- the machine ------------------------------------------------------------
// Everything the sim needs, derived once from the fitted levels.
let SEAT=1.75, HALF=2.2, SIDE=.68 // drawn size of the current craft, in world metres
function build(p){
 if(p.era===4)return buildLast(p)
 if(p.era===3)return buildWarp(p)
 if(p.era===2)return buildReactor(p)
 if(p.era)return buildShip(p)
 SEAT=1.75;HALF=2.2;SIDE=.68
 const u=k=>p.use[P[k]], c={}
 // launcher
 c.energy=72*[1,1.7,2.7,4.2,6.4,9.6][u('spring')]*(1+.24*u('draw'))
 c.flex=.07*Math.max(0,u('spring')+u('draw')-2-2*u('frame'))
 c.eff=clamp(.68+.06*u('latch')+.018*u('rail')-c.flex,.3,.96)
 c.time=1.02+.13*u('draw')
 c.window=.2+.045*u('latch')
 c.stroke=1.2+.12*u('draw');c.rail=2.5+.55*u('rail')
 // bottle
 c.vol=(1.5+[0,.55,1.1,1.7,2.5,3.4][u('tank')])*1e-3
 c.bar=[2.9,4.1,5.7,7.8,10.4,13.5][u('press')]
 c.fill=p.fill/100;c.water=c.vol*1000*c.fill
 c.nozzle=4.1e-5*(1+.5*u('tank'))
 c.noseM=.006+.009*u('nose')
 c.finM=.012+[0,.002,.012,.016,.02,.018][u('fins')]
 c.shell=(.135+.012*u('press')+.012*u('tank'))*[1,.88,.78,.69,.61][u('shell')]
 c.ballast=.05*[1,.72,.5,.3,.14][u('shell')]
 // nitro
 c.fuel=[.030,.052,.09,.155,.265,.44][u('fuel')]
 c.can=.022+.010*u('fuel')
 c.ve=(150+[0,26,58,98,150][u('mix')])*(1+.17*u('thrust'))
 c.thrust=[5.6,8.8,14,22,34,50][u('thrust')]
 c.jetM=.008+.006*u('thrust')
 c.tau=[.17,.11,.07,.035][u('spark')];c.kick=[.32,.45,.6,.8][u('spark')]
 c.steer=[0,1,1.7,2.4][u('trim')]
 c.dry=c.shell+c.ballast+c.noseM+c.finM+c.can+c.jetM
 // aerodynamics. len grows with the bottle; S is the frontal area
 c.len=.40+.045*u('tank')+.02*u('nose')
 c.S=.0084*(1+.03*u('tank'))
 c.cd=[.62,.44,.33,.24,.17,.12][u('nose')]+.006*u('fuel')+.02
 c.cant=[.022,.008,.004,.002,.001,.0006][u('fins')]
 c.finN=2.1+[0,1.9,3.6,5.6,8,11][u('fins')]
 c.cp=(2*(c.len*.94)+.7*c.len*.5+c.finN*.045)/(2.7+c.finN)
 return c
}
// The ship keeps the same interface: 'water' is the booster charge, 'fuel' the main tank.
function buildShip(p){
 const u=k=>p.use[P['k_'+k]],c={era:1}
 SEAT=1.9;HALF=3.7;SIDE=1.05
 c.energy=[9e3,15e3,24e3,38e3,58e3,88e3][u('cat')];c.eff=.86;c.flex=0;c.time=1.35;c.window=.2+.04*u('tower')
 c.stroke=1.1;c.rail=5+.8*u('tower')
 c.water=[5,6.6,8.6,11,14,17.5][u('boost')];c.boostT=[1600,2200,3000,4000,5200,6800][u('boost')];c.boostVe=[1150,1260,1380,1510,1650][u('grain')];c.boostDry=1.6+.13*c.water
 const hull=[24,21,18.4,16,13.8,12][u('skin')],st=u('stage'),e=u('eng')
 c.capM=5+.12*hull;c.kickV=26
 const T=[900,1250,1700,2300,3000,3900][e],V=[1150,1240,1340,1450,1570,1700][u('prop')]*(1+.045*e),F=[4.2,5.6,7.2,9,11,13][u('tanks')]
 c.stg=[{F,T,V,dry:hull+.09*F+2+.55*e+1.2+.2*u('wing')}]
 if(st){const f=[0,1.1,1.6,2.1,2.7,3.4][st];c.stg.push({F:f,T:[0,560,760,980,1240,1540][st],V:V*1.12,dry:1+.1*f})
 if(st>2)c.stg.push({F:f*.45,T:[0,0,0,520,640,780][st],V:V*1.18,dry:.5})}
 c.Ae=[900,850,800,750,700,650][e];c.well=.09;c.tau=.09;c.kick=.5;c.steer=1.5+.75*u('wing');c.drones=u('drone');c.reach=3.2;c.pods=2
 trainUp(c)
 c.len=2.4;c.S=.049;c.cd=[.40,.33,.27,.22,.18,.15][u('cone')];c.wave=[.8,.72,.66,.58,.48,.4][u('cone')]
 c.cant=[.004,.002,.001,.0006,.0004][u('wing')];c.finN=4.5+1.6*u('wing');c.cp=(2*c.len*.94+.7*c.len*.5+c.finN*.2)/(2.7+c.finN)
 return c
}
function trainUp(c){ // totals the rest of the code reads
 c.fuel=c.stg[0].F;c.thrust=c.stg[0].T;c.ve=c.stg[0].V;c.dry=c.capM+c.stg.reduce((s,q,i)=>s+q.dry+(i?q.F:0),0)
}
function buildReactor(p){
 const u=k=>p.use[P['n_'+k]],c={era:2}
 SEAT=2.1;HALF=[3.75,4.25,4.7,5.05][p.use[P.n_stage]];SIDE=1.2
 c.energy=[6e4,1e5,1.7e5,2.8e5,4.4e5,7e5][u('cat')];c.eff=.9;c.flex=0;c.time=1.5;c.window=.26+.02*u('cat')
 c.stroke=1.2;c.rail=7.2;c.pods=4
 c.water=[28,31,35,40,46,53][u('boost')];c.boostT=[9.5e3,11.5e3,13.5e3,16e3,19e3,22.5e3][u('boost')];c.boostVe=[1750,1810,1880,1950,2030][u('grain')];c.boostDry=3+.09*c.water
 const hull=[38,36,34,32,30,28][u('skin')],V=[1900,1930,1960,1995,2035,2080][u('prop')],T=[4600,5400,6300,7300,8500,9900][u('eng')],F=[19,20,21,22.2,23.6,25][u('tanks')],n=3+u('stage')
 c.capM=6+.1*hull;c.kickV=[45,54,64,75,88,102][u('kick')]
 c.stg=[];for(let i=0;i<n;i++){const k=.56**i,f=F*k;c.stg.push({F:f,T:T*.62**i,V:V*(1+.03*i),dry:(i?hull*.4*k:hull*.62)+.1*f+.8})}
 c.Ae=[640,585,530,480,435,390][u('eng')];c.well=[.07,.074,.08,.088,.098,.11][u('eng')];c.tau=.08;c.kick=.6;c.steer=2+.9*u('wing');c.drones=2+u('drone');c.reach=4;c.jets=.5+.4*u('wing')
 trainUp(c)
 c.len=3.4;c.S=.075;c.cd=[.24,.205,.175,.15,.13,.11][u('cone')];c.wave=[.62,.55,.48,.42,.36,.3][u('cone')]
 c.cant=[.001,.0007,.0005,.0003,.0002][u('wing')];c.finN=6+1.4*u('wing');c.cp=(2*c.len*.94+.7*c.len*.5+c.finN*.2)/(2.7+c.finN)
 return c
}
function buildWarp(p){
 const u=k=>p.use[P['w_'+k]],c={era:3}
 SEAT=2.1;HALF=3;SIDE=1.3
 c.energy=[1e6,1.6e6,2.4e6,3.6e6,5e6][u('gate')];c.eff=.95;c.flex=0;c.time=1.4;c.window=.3;c.stroke=1.2;c.rail=7;c.pods=0;c.water=0;c.boostT=0;c.boostVe=1;c.boostDry=0
 const d=u('drive');c.capM=[46,42,38,35,32][u('hull')];c.kickV=0
 c.stg=[{F:[20,23,26,30,34][u('fuel')],T:[9e3,10.5e3,12e3,14e3,16e3][d],V:2600,dry:10}]
 c.tau=.06;c.kick=.7;c.steer=4;c.jets=1.6;c.drones=[4,6,8][u('drone')];c.reach=4.5;c.hold=1
 trainUp(c)
 c.Ae=95-9*d;c.well=.055
 c.fold={cells:4+u('anti'),gain:[1.5,1.7,1.92,2.15,2.4,2.68][u('coil')],band:[.11,.14,.17,.20,.24][u('res')],time:.78,well:[.05,.042,.034,.027,.02][u('stab')],mercy:.35+.1*u('hull'),nav:u('nav')}
 if(p.free)c.fold.cells=60
 c.len=3;c.S=.05;c.cd=.1;c.wave=.25;c.cant=.0002;c.finN=12;c.cp=(2*c.len*.94+.7*c.len*.5+c.finN*.2)/(2.7+c.finN)
 return c
}
// Three dials share one supply: engine (speed), coil (width of the light), shell (what mistakes cost).
function buildLast(p){
 const u=k=>p.use[P['z_'+k]],c={era:4},sum=p.route[0]+p.route[1]+p.route[2],[re,rc,rs]=p.route.map(v=>v/sum)
 SEAT=2.1;HALF=3;SIDE=1.4
 c.energy=[4e6,8e6,1.2e7][u('spring')];c.eff=.95;c.flex=0;c.time=1.7;c.window=.26+.05*u('spring');c.stroke=1.2;c.rail=7;c.pods=0;c.water=0;c.boostT=0;c.boostVe=1;c.boostDry=0
 c.capM=34;c.kickV=0;c.stg=[{F:24,T:[17e3,21e3,24e3][u('pods')],V:3400,dry:8}]
 c.tau=.05;c.kick=.8;c.steer=4+2*u('fins');c.jets=2;c.drones=8;c.reach=5;c.hold=1.6
 trainUp(c)
 c.Ae=90;c.well=.055;c.route=[re,rc,rs]
 c.free=p.free;c.fitted=parts.filter((q,i)=>eraOf(i)===4&&p.use[i]>0).length
 c.surf={rate:(.93+.18*u('coil'))*(.88+.12*c.fitted/8)*(.62+1.14*re),band:clamp(.15+.28*rc+.02*u('fins'),.17,.44),rise:.60-.22*rc,drain:.074/(1+.55*u('core')),mercy:clamp(1.25-1.5*rs-.12*u('bottle'),.3,1.2),well:.03,hole:.02+.03*u('hole')}
 if(p.free)c.surf.drain*=.2
 const kind=Math.min(8,p.tries);c.surf.band=Math.min(.46,c.surf.band+.012*kind);c.surf.drain*=1-.025*kind;c.surf.mercy*=1-.05*kind // the edge remembers who has knocked
 c.whole=parts.every((q,i)=>eraOf(i)!==4||p.use[i]>0)
 c.len=3;c.S=.045;c.cd=.08;c.wave=.2;c.cant=.0001;c.finN=14;c.cp=(2*c.len*.94+.7*c.len*.5+c.finN*.2)/(2.7+c.finN)
 return c
}
// Stages sit in a row, so dropping one simply shortens the row.
function shipBalance(c,charge,fuel,f){
 const L=c.len,si=f?.si||0,n=c.stg.length,set=[[c.capM,.88*L]]
 for(let i=si;i<n;i++){const x=(.1+.72*(i+.5)/n)*L;set.push([c.stg[i].dry+(i===si?fuel:c.stg[i].F),x])}
 if(!f?.sep){const h=f?.half?.5:1;set.push([c.boostDry*h+charge,.3*L])}
 let m=0,s=0;for(const [k,x] of set){m+=k;s+=k*x}
 const cm=s/m;let I=m*L*L*.02;for(const [k,x] of set)I+=k*(x-cm)**2
 return {m,cm:Math.max(cm,c.cp+.05*L),I,margin:(cm-c.cp)/L}
}
// Balance from the masses on board right now. x is measured from the tail.
function balance(c,water,fuel,f){
 if(c.era)return shipBalance(c,water,fuel,f)
 const L=c.len,wl=water/(c.vol*1000)*L*.8
 const set=[[c.shell,.52*L],[c.ballast,.86*L],[c.noseM,.98*L],[c.finM,.05],[c.can,.15],[c.jetM,.02],[fuel,.16],[water,.05+wl/2]]
 let m=0,s=0;for(const [k,x] of set){m+=k;s+=k*x}
 const cm=s/m;let I=c.shell*L*L/12;for(const [k,x] of set)I+=k*(x-cm)**2
 return {m,cm,I,margin:(cm-c.cp)/L}
}
// Numbers for the workshop bars. All come from the same model that flies.
function specs(p){
 const c=build(p),full=balance(c,c.water,c.fuel),dry=balance(c,0,c.fuel,{sep:true})
 if(c.era>2){const o={snap:Math.sqrt(2*c.energy*c.eff/full.m),push:c.thrust/full.m,burn:c.fuel*c.ve/c.thrust,mass:full.m,flex:0,stable:1,drones:c.drones};return Object.assign(o,c.fold?{cells:c.fold.cells,gain:c.fold.gain,band:c.fold.band,well:c.fold.well,nav:c.fold.nav}:{rate:c.surf.rate,sband:c.surf.band,drain:c.surf.drain,mercy:c.surf.mercy,hole:c.surf.hole})}
 if(c.era){let top=0,m=c.capM;for(let i=c.stg.length-1;i>0;i--){const q=c.stg[i];m+=q.dry;top+=q.V*Math.log((m+q.F)/m);m+=q.F}
 return {snap:Math.sqrt(2*c.energy*c.eff/full.m),boost:c.boostVe*Math.log(full.m/(full.m-c.water)),push:c.thrust/dry.m,burn:c.stg.reduce((s,q)=>s+q.F*q.V/q.T,0),drag:c.cd*c.S*1e4,mass:full.m,stable:dry.margin,top,window:c.window,drones:c.drones,flex:0,kick:c.kickV*(c.stg.length-1+c.pods/2),splits:c.stg.length-1+c.pods/2}}
 return {snap:Math.sqrt(2*c.energy*c.eff/full.m),jet:jetSpeed(c,full.m),burn:c.fuel*c.ve/c.thrust,push:c.thrust/dry.m,drag:c.cd*c.S*1e4,mass:full.m,stable:dry.margin,flex:c.flex,window:c.window,
 cm:dry.cm/c.len,cp:c.cp/c.len,nitro:c.ve*Math.log(dry.m/(dry.m-c.fuel))}
}
function jetSpeed(c,m){let v=0,w=c.water;while(w>0){const {f,q}=jet(c,w);v+=f/m*.004;w-=q*.004;m-=q*.004}return v}
const soundAt=y=>Math.max(295,340-.0041*Math.max(0,y))
function jet(c,w){ // adiabatic air spring pushing water through the neck
 const air0=c.vol-c.water/1000,air=c.vol-Math.max(0,w)/1000
 const bar=(c.bar*(c.boost||1)+1)*Math.pow(air0/air,1.4)-1
 if(bar<=0.05)return {f:0,q:0,bar:0}
 const ve=Math.sqrt(200*bar),q=1000*c.nozzle*ve
 return {f:q*ve,q,bar}
}

// ---- flight -------------------------------------------------------------------
// Wind is one function of height and time. The flag, the grass and the rocket all read it.
const gust=(w,t)=>w*(1+.3*Math.sin(t*.83)+.16*Math.sin(t*2.17+1.3))
const windAt=(w,y,t)=>gust(w,t)*(1+Math.min(1.6,Math.max(0,y)/260))
const seat=a=>({x:(SEAT+HALF)*Math.cos(a),y:.55+(SEAT+HALF)*Math.sin(a)})
function shoot(p,{charge=1,perfect=false,wind=0,phase=0}={}){
 const c=build(p),a=p.angle*rad
 c.boost=(.35+.65*charge)*(perfect?1.08:1)
 const E=c.energy*c.eff*(.10+.90*charge*charge)*(perfect?1.08:1)
 const s0=-c.stroke*charge
 const b={c,a,a0:a,w:0,s:s0,vs:0,k:2*E/Math.max(.05,s0*s0),onRail:true,x:s0*Math.cos(a),y:s0*Math.sin(a),vx:0,vy:0,t:0,air:0,
 h0:seat(a).y,water:c.water,fuel:c.fuel,puff:0,hold:false,steer:0,spool:0,burns:0,burnTime:0,badBurn:0,dragBurn:0,peak:0,peakX:0,far:0,speed:0,acc:0,wind,phase,
 charge,perfect,mach:0,gates:[],gateY:450,through:0,sep:!c.era,half:false,si:0,splits:0,trail:[],trailN:0,py:0,ux:0,uy:0,v:0,surfT:0,folds:0,chain:0,topChain:0,slings:0,q:0,cells:c.fold?.cells||0,en:c.surf?1:0,strain:0,chute:0,count:0,coins:0,streak:0,topStreak:0,down:false,done:false,impact:0,style:'',bounces:0,rest:0,events:[]}
 return b
}
function tick(b,h=STEP){
 if(b.done)return
 b.t+=h
 if(b.onRail)rail(b,h);else if(b.down)skid(b,h);else if(b.c.era)shipTick(b,h);else bottleTick(b,h)
 // the picture's ruler: height, sideways and speed as they appear on screen
 const k=warpRate(b.y);b.py=warp(b.y);b.v=Math.hypot(b.vx,b.vy);b.ux=b.vx*k;b.uy=b.vy*k
}
function bottleTick(b,h){
 b.air+=h
 const c=b.c,k=balance(c,b.water,b.fuel,b),m=k.m
 const u=b.vx-windAt(b.wind,b.y,b.phase+b.t),v=b.vy,s=Math.hypot(u,v)
 const rho=1.225*Math.exp(-Math.max(0,b.y)/8500),q=.5*rho*s*s
 // alpha is how far the air stream is off the nose
 const alpha=s>.01?wrap(Math.atan2(v,u)-b.a):0,sa=Math.sin(alpha)
 // air piles up near the speed of sound, then lets go
 const Mn=s/soundAt(b.y),wave=1+(c.wave??1)*Math.exp(-(((Mn-1.03)/.15)**2))+(Mn>1.03?.22*(c.wave??1):0);b.Mn=Mn
 if(b.air>.3&&Mn>=1&&!b.mach){b.mach=1;b.events.push('mach')}
 const area=c.S*(c.cd*wave+(Math.cos(alpha)<0?.35:0)+ (3.4+.25*c.finN)*sa*sa)
 const D=q*area, lift=q*c.S*1.1*Math.sin(2*alpha)
 // propulsion
 let T=0
 if(b.water>0){
 const j=jet(c,b.water);if(!j.f)b.water=0
 T+=j.f;b.water=Math.max(0,b.water-j.q*h);if(!b.water){b.puff=.09;b.events.push('dry')}
 }else if(b.puff>0){T+=16*c.boost*b.puff/.09;b.puff-=h}
 const F1=c.thrust,V1=c.ve
 const firing=b.hold&&b.fuel>0
 if(firing){
 if(!b.firing){b.burns++;b.spool=Math.max(b.spool,c.kick);b.events.push('ignite')}
 b.spool+=(1-b.spool)*(1-Math.exp(-h/c.tau))
 b.fuel=Math.max(0,b.fuel-F1/V1*h);b.burnTime+=h
 if(Math.sin(b.a)<.5)b.badBurn+=h
 if(D>m*9.81*1.5)b.dragBurn+=h // pushing against the air more than against gravity
 if(b.burns===1&&b.litAt===undefined)b.litAt=b.vy
 if(!b.fuel)b.events.push('empty')
 }else{
 if(b.firing)b.events.push('cut')
 b.spool=0 // no free push after shutdown, so mashing the key cannot beat a clean burn
 }
 b.firing=firing&&b.fuel>0
 const N=F1*b.spool;T+=N
 // Forces: thrust along the body, drag against the relative wind, lift across it.
 const ux=s>.01?u/s:0,uy=s>.01?v/s:0,ca=Math.cos(b.a),si=Math.sin(b.a)
 const ax=(T*ca-D*ux+lift*uy)/m, ay=(T*si-D*uy-lift*ux)/m-9.81
 // Torque: centre of pressure behind the centre of mass pulls the nose into the wind.
 // 11 is a feel constant: it slows a real bottle's 5 Hz wobble to something a player can read.
 const I=k.I*11,cn=2.7+c.finN,arm=k.cm-c.cp
 let tq=q*c.S*cn*arm*sa + q*c.S*c.cant*c.finN*.5 + N*.0005*c.cant/.022
 tq-=b.w*(.5*rho*s*c.S*cn*c.len*c.len*2.6+.0035)
 const bite=clamp(s/16,.18,1)+b.spool*.35
 tq-=b.steer*c.steer*bite*I*3.4
 if(c.steer>=2.4&&!b.steer)tq-=b.w*I*1.6
 b.w=clamp(b.w+h*tq/I,-9,9);b.a+=h*b.w
 b.vx+=h*ax;b.vy+=h*ay;b.x+=h*b.vx*warpRate(b.y);b.y+=h*b.vy
 b.acc=Math.hypot(ax,ay+9.81);b.gx=ax;b.gy=ay+9.81;b.q=q;b.alpha=alpha
 if(b.y>b.peak){b.peak=b.y;b.peakX=b.x;b.peakT=b.t}
 b.speed=Math.max(b.speed,Math.hypot(b.vx,b.vy));b.far=Math.max(b.far,b.x)
 if(!b.top&&b.vy<=0&&b.air>.25){b.top=true;b.events.push('apex')}
 if(b.y+b.h0<=reach(b.a)&&b.vy<0)touch(b)
 if(b.t>1200)b.done=true
}
// ---- ships ----------------------------------------------------------------------
// One clock, one law, engine on or off. Two things change smoothly with height:
//  - thrust grows as the outside pressure falls away (1 + y/Ae), so height is won under power;
//  - the climb home gets steeper (9.81 + well*y), so a ship that stops pushing slows down at once
//    and tops out a few seconds later instead of minutes.
const grav=(c,y)=>9.81+c.well*Math.max(0,y-1500)
const MACHS=[1,2,3,5,10,25,60]
function shipTick(b,h){
 b.air+=h
 if(b.edge&&!b.edge.over)return edgeTick(b,h)
 if(b.home)return homeTick(b,h)
 if(b.deep)return b.c.fold?foldTick(b,h):surfTick(b,h)
 const c=b.c,k=balance(c,b.water,b.fuel,b),m=k.m,A=Math.max(0,b.y),wind=A<3e4?windAt(b.wind,A,b.phase+b.t):0
 const u=b.vx-wind,v=b.vy,s=Math.hypot(u,v),rho=1.225*Math.exp(-A/8500),q=.5*rho*s*s
 const alpha=s>.01?wrap(Math.atan2(v,u)-b.a):0,sa=Math.sin(alpha)
 const Mn=A<9e4?s/soundAt(A):0,wave=1+c.wave*Math.exp(-(((Mn-1.03)/.15)**2))+(Mn>1.03?.22*c.wave:0);b.Mn=Mn
 const nx=MACHS.findIndex(n=>n>b.mach);if(b.air>.3&&nx>=0&&Mn>=MACHS[nx]){b.mach=MACHS[nx];b.events.push('mach')}
 const area=c.S*Math.max(.34,1-.2*b.si-(b.sep?.12:0))*(c.cd*wave+(Math.cos(alpha)<0?.35:0)+(3.4+.25*c.finN)*sa*sa)+b.chute*1.25
 let T=0
 if(b.water>0){const q=boosterPush(b);T+=q;b.water=Math.max(0,b.water-q/c.boostVe*h);if(!b.water)b.water=0}
 else if(!b.sep){b.sep=true;if(c.pods)split(b,'sep')}
 if(c.pods===4&&!b.half&&!b.sep&&b.water<c.water*.42){b.half=true;split(b,'pods')}
 const Q=c.stg[b.si],firing=b.hold&&b.fuel>0
 if(firing){
 if(!b.firing){b.burns++;b.spool=Math.max(b.spool,c.kick);b.events.push('ignite')}
 b.spool+=(1-b.spool)*(1-Math.exp(-h/c.tau));b.fuel=Math.max(0,b.fuel-Q.T/Q.V*h);b.burnTime+=h;if(Math.sin(b.a)<.5)b.badBurn+=h
 if(!b.fuel){ // the next engine is already lit when the old section lets go: thrust never drops out
 if(b.si<c.stg.length-1&&b.sep){b.si++;b.fuel=c.stg[b.si].F;split(b,'stage')}
 else if(!b.sep)b.fuel=1e-6
 else b.events.push('empty')}
 }else{if(b.firing)b.events.push('cut');b.spool=0}
 b.firing=firing&&b.fuel>0;T+=Q.T*b.spool
 T*=1+A/c.Ae
 const ca=Math.cos(b.a),si=Math.sin(b.a),ax=T*ca/m,ay=T*si/m-grav(c,A)
 // drag is solved for the end of the step, so hitting thick air at any speed stays stable
 const f=1/(1+.5*rho*area/m*s*h);b.vx=(b.vx+h*ax-wind)*f+wind;b.vy=(b.vy+h*ay)*f
 const I=k.I*11,cn=2.7+c.finN,qq=Math.min(q,5e4),sp=Math.min(s,900)
 let tq=qq*c.S*cn*(k.cm-c.cp)*sa+qq*c.S*c.cant*c.finN*.5-b.w*(.5*rho*sp*c.S*cn*c.len*c.len*2.6+I*(.5+(c.jets||0)))
 if(b.chute)tq=I*(wrap(Math.PI/2-b.a)*9-b.w*5)
 else tq+=I*(wrap(clamp(b.a0+(1.5-b.a0)*Math.min(1,b.air/5),.6,1.7)-b.steer*.17-b.a)*14-b.w*5)*Math.min(1,b.air*2) // leaning is done with side thrusters, so chasing a ring costs almost nothing
 b.w=clamp(b.w+h*tq/I,-6,6);b.a+=h*b.w;if(!b.top)b.a=clamp(b.a,.5,2.64)
 const k0=warpRate(A);b.sx=(b.sx||0)+(b.steer*(7+2.2*c.steer)*Math.min(1,b.air)-(b.sx||0))*Math.min(1,h*4);if(b.chute)b.sx*=.96;b.x+=h*(b.vx*k0+b.sx);b.y+=h*b.vy
 b.acc=Math.hypot(ax,ay)*k0;b.gx=ax*k0;b.gy=(T*si/m)*k0+(b.top?0:.01);b.q0=qq;b.alpha=alpha
 track(b)
 if(!b.top){rings(b);if(b.vy<=0&&b.air>.25)turn(b)}
 else if(b.y<520){if(!b.chute)b.events.push('chute');b.chute=b.y>62?Math.min(.1,b.chute+h*.2):Math.min(1.5,b.chute+h*2.4)}
 if(!b.top&&(c.fold||c.surf)&&!b.fuel&&b.y>2e5){b.deep=b.wentDeep=true;b.wait=b.hold;b.deepT=0;b.snaps=0;b.early=b.late=0;b.events.push('deep')}
 if(b.y+b.h0<=reach(b.a)&&b.vy<0)touch(b)
 if(b.t>400)b.done=true
}
function track(b){if(b.y>b.peak){b.peak=b.y;b.peakX=b.x;b.peakT=b.t}b.speed=Math.max(b.speed,Math.hypot(b.vx,b.vy));b.far=Math.max(b.far,b.x)}
function turn(b){b.top=true;b.deep=false;b.foldT=b.q=0;b.lam=0;b.firing=false;b.spool=0;b.strain=0;b.events.push('apex');if(b.y>2000){b.home=.001;b.homeR=clamp(Math.log(b.y/90)/3.4,.6,12)}}
// Coming home is the same road, read backwards.
function homeTick(b,h){
 b.home=Math.min(1,b.home+h*1.1);const near=clamp(Math.log(Math.max(1,b.y/600))/5,0,1),R=(1.15+(Math.max(1.15,b.homeR)-1.15)*near)*b.home*b.home
 b.vy=-b.y*R;b.vx*=1-h*2;b.y*=Math.exp(-R*h);b.a+=wrap(Math.PI/2-b.a)*h*2.4;b.Mn=b.y<9e4?-b.vy/soundAt(b.y):0;b.gx=0;b.gy=3;b.x+=b.vx*warpRate(b.y)*h
 if(b.y<76){b.home=0;b.vy=-34;b.chute=.7;b.events.push('chute')}
}
const slide=(b,h,k)=>{b.sx=(b.sx||0)+(b.steer*k-(b.sx||0))*Math.min(1,h*5);b.x+=b.sx*h;b.a+=(1.5708-b.sx*.022-b.a)*Math.min(1,h*6);b.vx=0}
// Warp: hold to wind the coil, let go in the light, and space folds under you.
function foldTick(b,h){
 const F=b.c.fold;b.deepT+=h;b.Mn=0;slide(b,h,17);b.gx=0;b.gy=.1;b.spool=0
 if(b.wait&&!b.hold)b.wait=false
 let R=0
 if(b.foldT>0){const k=1-b.foldT/b.foldD;R=b.foldG/b.foldD*Math.PI/2*Math.sin(Math.PI*Math.min(1,k));b.foldT-=h;b.y*=Math.exp(R*h);b.vy=b.y*Math.max(R,.36);b.gy=60*R/3}
 else{b.vy-=F.well*b.y*h;b.y+=b.vy*h}
 const can=!b.wait&&b.cells>0&&!(b.foldT>.25)
 if(b.hold&&can){if(!b.q)b.events.push('wind');b.q+=h/F.time;if(b.q>1.24)letGo(b)}
 else if(!b.hold&&b.q>0)letGo(b)
 track(b);rings(b);if(b.vy<=0)turn(b)
}
function letGo(b){
 const F=b.c.fold,q=b.q;b.q=0;b.wait=b.hold;if(q<.14)return
 const lit=q>=1-F.band&&q<=1.05;b.cells--;b.folds++;let g
 if(lit){b.chain++;b.topChain=Math.max(b.topChain,b.chain);g=1+Math.min(.3,(b.chain-1)*.06)}
 else{b.chain=0;q<1?b.early++:b.late++;g=q<1?Math.max(F.mercy*.6,q*q*.75):F.mercy+.2}
 b.lit=lit;b.foldD=.95;b.foldG=F.gain*g+(b.foldT>0?b.foldG*b.foldT/b.foldD:0);b.foldT=b.foldD;b.events.push('fold')
}
// The last engine leans on reality itself. Strain is speed. Past the limit, reality lets go.
function surfTick(b,h){
 const S=b.c.surf;b.deepT+=h;b.Mn=0;slide(b,h,19);b.gx=0
 if(b.wait&&!b.hold)b.wait=false
 const push=b.hold&&!b.wait&&b.en>0&&!(b.numb>0);b.numb=Math.max(0,(b.numb||0)-h)
 b.strain=clamp(b.strain+h*(push?S.rise*(1.15-.35*b.strain):-.62),0,1.2);b.lit=b.strain>1-S.band&&b.strain<1
 if(b.strain>=1){b.snaps++;b.numb=.28;b.strain=.55;b.en=Math.max(0,b.en-.028*S.mercy);b.lam=(b.lam||0)*.6;b.events.push('snap!')}
 if(push)b.en=Math.max(0,b.en-S.drain*(b.lit?.55:1)*h);if(b.lit&&b.en>0)b.surfT+=h
 if(push&&!b.firing)b.events.push('lean');b.firing=push;b.spool=push?1:Math.max(0,b.spool-h*6)
 if(b.sling>0){b.sling-=h}
 const want=(b.en>0||b.strain>.05?S.rate*(.30+.86*b.strain)*(b.lit?1.25:1):0)+(b.sling>0?1.6:0)
 b.lam=(b.lam??.5)+(want-(b.lam??.5))*Math.min(1,h*4);b.gy=20*b.lam
 if(b.en>0||b.lam>.12){b.y*=Math.exp(b.lam*h);b.vy=b.y*b.lam}else{b.vy-=S.well*b.y*h;b.y+=b.vy*h}
 if(b.en<=0&&!b.saidOut){b.saidOut=true;b.events.push('empty')}
 if(b.y>=EDGE){b.y=EDGE;b.vy=0;b.peak=EDGE;if(b.c.whole){b.edge={n:0,q:0,t:0,ok:0,rest:1.6,arrive:b.en,flash:0};b.wait=true;b.strain=0;b.firing=false;b.spool=0;b.events.push('edge')}else{b.blocked=true;b.events.push('blocked');turn(b)}return}
 track(b);rings(b);if(b.vy<=0)turn(b)
}
// The edge answers to four things, and by now the player has done every one of them.
const BEAT=1.15
function edgeTick(b,h){
 const e=b.edge,S=b.c.surf,press=b.hold&&!b.was,let_=!b.hold&&b.was;b.was=b.hold;b.vy=0;b.y=EDGE;b.peak=EDGE;b.gy=.1;b.lam=0;slide(b,h,3);e.flash=Math.max(0,e.flash-h*1.5);e.push=(e.push||0)+(e.n/4+e.ok*.05-(e.push||0))*h*2.5
 if(e.rest>0){e.rest-=h;if(e.rest<=0&&b.hold)e.up=true;return}
 if(e.up){if(!b.hold)e.up=false;return}
 b.en-=.016*h;e.t+=h
 const good=(need)=>{e.ok++;e.flash=1;e.q=0;b.events.push('yes');if(e.ok>=need){e.n++;e.ok=0;e.t=0;e.rest=1.1;b.strain=0;b.events.push(e.n>3?'beyond':'step');if(e.n>3){e.over=true;b.beyond=true;b.done=true}}}
 const bad=(c)=>{e.q=0;e.miss=(e.miss||0)+1;b.en-=c*S.mercy;b.events.push('no')}
 if(e.n===0||e.n===2){const T=e.n?.7:1.25,lo=e.n?1-Math.max(.12,S.band*.6):.88;e.lo=lo
 if(b.hold){e.q+=h/T*(e.n?1:1.5-e.q*.8);if(e.q>1.12)bad(.13),e.up=true}else if(e.q>.12){e.q>=lo&&e.q<=1.04?good(e.n?2:1):bad(.13)}else e.q=0}
 else if(e.n===1){const k=e.t/BEAT;if(press){Math.abs(k-1)<.13?(good(3),e.t=e.n===1?0:e.t):bad(.09);if(e.n===1)e.t=0}else if(k>1.22){e.t=0;b.en-=.012}}
 else{b.strain=clamp(b.strain+h*(b.hold?S.rise*(1.15-.35*b.strain):-.62),0,1.2);b.lit=b.strain>1-S.band&&b.strain<1;e.q=clamp((e.q||0)+h*(b.lit?.36:-.05),0,1);if(b.strain>=1){b.strain=.2;e.q*=.6;b.en-=.12*S.mercy;b.events.push('no');e.up=b.hold}else if(e.q>=1)good(1)}
 if(b.en<=0&&!b.beyond){b.en=0;e.over=true;b.events.push('lost');turn(b)}
}
// Rings and worlds hang just off the predicted path: some come free, the rest need a nudge.
const ringPay=b=>Math.round(pay(b.y)*.02)
function rings(b){
 const wr=warpRate(b.y),ux=b.vx*wr+(b.sx||0),uy=b.vy*wr,v=Math.hypot(ux,uy),n=b.gates.length
 if(uy>12&&b.t>(b.gateT??1.6)&&n<60&&b.y>400){
 const lead=b.deep?1.5:1.25,off=(hash(n,Math.round(b.wind*10),71)-.5)*(b.deep?46:26),nav=b.c.fold?.nav??4;b.gateT=b.t+(b.deep?3.4-.3*nav:2.6)
 if(!b.deep||(b.c.fold?(b.cells>0||b.foldT>0)&&(b.worlds||0)<b.folds+2:b.en>.04))b.gates.push({x:b.x+ux*lead+off*(b.deep?1-.08*nav:1),y:warp(b.y)+uy*lead,a:b.deep?1.5708:Math.atan2(uy,ux),r:b.deep?10+nav:9,body:b.deep?bodyAt(b.y,n):0}),b.worlds=(b.worlds||0)+(b.deep?1:0)
 }
 if(uy>12&&b.y>1500&&b.t>b.trailN){
 const k=Math.round(b.t*3),q=hash(k,3,17),off=(q-.5)*22,bend=(hash(k,5,17)-.5)*16,nx=-uy/v,ny=ux/v,w=Math.max(8,Math.round(pay(b.y)*.0022));b.trailN=b.t+2.2+q*1.3
 for(let i=0;i<7;i++){const d=1.1+i*Math.max(.06,2.4/Math.max(20,v)),o=off+bend*Math.sin(i/6*Math.PI);b.trail.push({x:b.x+ux*d+nx*o,y:warp(b.y)+uy*d+ny*o,v:w})}
 if(b.trail.length>60)b.trail.splice(0,21);b.fresh=true
 }
 const py=warp(b.y)
 for(const g of b.gates)if(!g.done){const d=(b.x-g.x)*Math.cos(g.a)+(py-g.y)*Math.sin(g.a);if(d<0)continue
 g.done=true;const off=Math.abs((b.x-g.x)*Math.sin(g.a)-(py-g.y)*Math.cos(g.a));if(off>g.r||b.vy<0)continue
 g.hit=true;b.coins+=ringPay(b)
 if(g.body){b.slings++;b.lastBody=g.body;if(b.c.fold){b.foldG=(b.foldT>0?b.foldG*b.foldT/b.foldD:0)+.45+.05*b.c.fold.nav;b.foldD=.8;b.foldT=.8}else{b.sling=.5;if(g.body==='hole')b.en=Math.min(1,b.en+b.c.surf.hole)}b.events.push('sling')}
 else{b.through++;b.fuel=Math.min(fullTank(b),b.fuel+.05*fullTank(b));b.vx*=1.05;b.vy*=1.05;b.events.push('gate')}}
}
// Which world to put in the way, by how far from home we are.
function bodyAt(y,n){const h=hash(n,7,91),L=Math.log10(y),pick=a=>a[Math.floor(h*a.length)]
 return L<8.9?'moon':L<11.4?pick(['mars','rock','moon']):L<13.2?pick(['jupiter','saturn','neptune','ice']):L<16?pick(['comet','ice','rock']):L<19?pick(['star','lava','alien','star']):L<21?pick(['star','hole','pulsar']):L<25?pick(['galaxy','hole','galaxy']):pick(['hole','veil','galaxy'])}
// Every separation is a push: springs, then the blast of the next engine against the old hull.
function split(b,what){b.splits++;b.sepT=b.t;b.spool=Math.max(b.spool,b.hold?1:0);const k=b.kick=b.c.kickV+.0016*b.c.kickV*Math.hypot(b.vx,b.vy);b.vx+=Math.cos(b.a)*k;b.vy+=Math.sin(b.a)*k;b.events.push(what)}
const fullTank=b=>b.c.stg?b.c.stg[b.si].F:b.c.fuel
const boosterPush=b=>b.c.boostT*(.6+.4*b.charge)*(b.perfect?1.08:1)
function rail(b,h){
 // The spring pushes the sled until its free length, then the rocket glides up the rail.
 const c=b.c,m=c.dry+(c.boostDry||0)+b.water+b.fuel
 let F=b.s<0?-b.k*b.s:0
 if(c.era){const q=boosterPush(b);F+=q;b.water=Math.max(0,b.water-q/c.boostVe*h)}
 b.vs+=h*(F/m-9.81*Math.sin(b.a)*(b.s<0?.35:1)-.6);if(b.s>=0&&!b.freed){b.freed=true;b.events.push('snap')}
 b.vs=Math.max(1.2,b.vs);b.s+=h*b.vs;b.acc=F/m
 b.gx=b.acc*Math.cos(b.a);b.gy=b.acc*Math.sin(b.a)+9.81
 b.x=b.s*Math.cos(b.a);b.y=b.s*Math.sin(b.a);b.vx=b.vs*Math.cos(b.a);b.vy=b.vs*Math.sin(b.a);b.speed=Math.max(b.speed,b.vs)
 b.peak=Math.max(b.peak,b.y);b.peakX=b.x
 if(b.s>=c.rail-SEAT){
 b.onRail=false;b.events.push('pop')
 // Slow exits off a short rail get nudged by the wind before the fins wake up.
 b.w=clamp(gust(b.wind,b.phase+b.t)*(c.era?.05:.11)/(1+.55*(c.rail-(c.era?5:2.5)))*clamp(11/b.vs,.3,1.4),-.9,.9)
 }
}
const reach=a=>HALF*Math.abs(Math.sin(a))*.92+SIDE*Math.abs(Math.cos(a))
function touch(b){
 const v=Math.hypot(b.vx,b.vy);b.down=true;b.impact=v;b.air=b.t;b.hitX=b.x;b.firing=false;b.spool=0;b.hold=false
 const nose=Math.sin(b.a)<-.99&&Math.abs(wrap(Math.atan2(b.vy,b.vx)-b.a))<.12
 if(b.chute>.6)b.style='chute';
 if(nose&&v>15&&v<46){b.style='dart';b.rest=.9;b.vx=b.vy=b.w=0;b.y-=.5}
 else{if(b.style!=='chute')b.style=v<9?'soft':v>46?'crater':'';bounce(b,v)}
 b.events.push('land')
}
function bounce(b,v){
 b.bounces++;b.vy=Math.abs(b.vy)*(v>40?.2:.34);b.vx*=.66
 b.w=clamp(-b.vx*.55+(Math.cos(b.a)>0?-1:1)*b.vy*.5,-13,13)
}
function skid(b,h){
 if(b.rest>0){b.rest-=h;if(b.rest<=0)b.done=true;return}
 b.vy-=9.81*h;b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h
 const floor=reach(b.a)-b.h0
 if(b.y<=floor){
 b.y=floor
 if(b.vy<-2.2){b.hit=Math.hypot(b.vx,b.vy);bounce(b,b.hit);b.events.push('bounce')}
 else{
 b.vy=0;const f=Math.min(Math.abs(b.vx),9*h);b.vx-=Math.sign(b.vx)*f
 // settle flat on its side
 const flat=Math.cos(b.a)>=0?0:Math.PI,d=wrap(flat-b.a);b.w+=h*(d*46-b.w*9)
 if(Math.abs(b.vx)<.25&&Math.abs(b.w)<.25&&Math.abs(d)<.06){b.vx=0;b.rest=.18}
 }
 }
 b.far=Math.max(b.far,b.x);if(b.t-b.air>5)b.done=true
}

// ---- coins --------------------------------------------------------------------
// Ribbons of coins fill an endless sky in cells. Same flight number, same sky.
const CX=30,CY=26
function hash(a,b,c=0){let h=Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(c,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
function coinCell(i,j,seed){
 const real=unwarp(j*CY);if(real>=1500)return []
 const out=[],r=k=>hash(i*7+k,j*13+k*3,seed*31+k)
 if(j<0||i<0&&j===0)return out
 const y0=real,worth=y0<60?2:y0<250?3:y0<700?5:y0<1500?8:y0<4000?10:y0<9000?13:16
 if(i===0&&j===0){for(let n=0;n<5;n++)out.push({x:2.6+n*1.9,y:7.2+n*4.2-n*n*.12,v:2});return out} // a trail everybody can follow
 if(r(1)>(j<3?.62:y0<1500?.5:.05))return out // thin air, thin pickings
 const n=3+Math.floor(r(2)*4),dir=(r(3)<.75?1:-1)*(35+r(4)*50)*rad,x=(i+.15+r(5)*.5)*CX,y=j*CY+5+r(6)*9
 if(j>1&&y0<1500&&r(7)<.12){out.push({x,y:y+5,can:true,v:0});return out}
 for(let k=0;k<n;k++){const d=k*2.7,bend=k*k*.16*(r(8)-.5);out.push({x:x+Math.cos(dir)*d-Math.sin(dir)*bend,y:y+Math.sin(dir)*d+Math.cos(dir)*bend,v:worth})}
 return out.filter(q=>q.y>2.5)
}

// ---- payout -------------------------------------------------------------------
function finish(p,b){
 const before={high:p.high,fast:p.fast,far:p.far},rows=[],y=b.peak,far=Math.max(0,b.x)
 const add=(label,n)=>{n=Math.round(n);if(n>0)rows.push([label,n])}
 const top=b.c.era?pay(y):0
 add('Altitude',pay(y));add('Distance',Math.min(far*.09,top?top*.1:1e9));add('Top speed',b.c.era?top*.05:b.speed*.12);add('Coins',b.coins)
 if(b.style==='dart')add('Lawn dart!',4+y*.04)
 if(b.style==='chute')add('Safe recovery',20+top*.05)
 if(b.through)add('Rings x'+b.through,b.through*top*.025)
 if(b.mach)add('Sonic booms',Math.min(150*b.mach**2,top*.12))
 if(b.c.era&&b.splits)add('Clean separations',b.splits*top*.02)
 if(b.slings)add('Slingshots x'+b.slings,b.slings*top*.04)
 if(b.topChain>1)add('Folds in tune x'+b.topChain,b.topChain*top*.03)
 if(b.surfT>1)add('On the edge '+b.surfT.toFixed(1)+' s',b.surfT*top*.03)
 if(b.style==='crater')add('Crater!',10+y*.03)
 if(b.style==='soft')add('Soft landing',8+y*.06)
 const passed=[];while(p.mark<marks.length&&y>=marks[p.mark][0]){passed.push(marks[p.mark]);p.mark++}
 for(const m of passed)add(m[1],m[2])
 const got=[],win=(id,ok)=>{if(ok&&!p.feats[id]){p.feats[id]=1;const f=feats.find(q=>q[0]===id);got.push(f);add('Trophy: '+f[1],f[3])}}
 win('perfect',b.perfect);win('streak',b.topStreak>=10);win('dart',b.style==='dart');win('soft',b.style==='soft'&&y>15);win('frugal',b.saver);win('far',far>=150);win('fast',b.speed>=100);win('pulse',b.burns>=4);win('mach',b.mach>=1);win('mach3',b.mach>=3);win('stage',b.si>0);win('mach5',b.mach>=5);win('kmh',b.speed>=2778);win('train',b.splits>=6);win('karman',b.peak>=1e5);win('gates',b.through>=5);win('sling',b.slings>0);win('chain',b.topChain>=4);win('light',b.speed>3e8);win('snap',b.snaps>0);win('surf',b.surfT>=6);win('teapot',b.found?.teapot);win('sock',b.found?.sock)
 if(b.style==='chute'||b.style==='soft')p.soft++;else p.hard++
 if(b.edge&&!b.beyond)p.tries++
 const gain=rows.reduce((s,q)=>s+q[1],0)
 p.coins+=gain;p.flights++
 const rec={high:y>before.high,fast:b.speed>before.fast,far:far>before.far}
 const kit={era:p.era,use:[...p.use],route:[...p.route],angle:p.angle,fill:p.fill}
 for(const [k,v] of [['high',y],['fast',b.speed],['far',far]])if(rec[k]){p[k]=v;p.best[k]=kit}
 p.logs.unshift({n:p.flights,y,s:b.speed,x:far,angle:p.angle,gain});p.logs.length=Math.min(10,p.logs.length)
 const world=region(p.high),opened=world>region(before.high)?world:0
 return {before,rows,gain,rec,passed,got,opened,next:marks[p.mark]||null,tip:advise(p,b,rec)}
}
// One line the player can act on. Only said when the flight data backs it up.
function advise(p,b,rec){
 if(b.c.era)return adviseShip(p,b)
 const left=b.fuel/b.c.fuel,k=specs(p)
 if(b.burnTime>.15&&b.badBurn/b.burnTime>.45)return 'Nitro fired while the nose was below 30°. Wait for it to point up.'
 if(left>.35)return Math.round(left*100)+'% of the nitro came home unused. Hold it on the climb.'
 if(b.litAt!==undefined&&b.litAt<7&&!b.water)return 'Nitro lit at '+Math.max(0,Math.round(b.litAt*3.6))+' km/h. Lit sooner, it adds to speed you already have.'
 if(b.charge<.8)return 'Released at '+Math.round(b.charge*100)+'% pressure. Hold until the needle reaches the green.'
 if(k.stable<.03)return 'The tail is heavy, so it wobbles. Fins or a nose cone would steady it.'
 if(k.flex>.1)return 'The frame bent and wasted '+Math.round(k.flex*100)+'% of the spring. Brace it.'
 if(p.angle<60&&b.x>b.peak)return 'A steeper rail trades distance for height.'
 if(b.wind<-.5&&b.x<b.peak*.2)return 'Headwind turned the nose back. A lower rail or longer guide helps.'
 if(p.use[P.nose]<2&&b.speed>38)return 'At '+Math.round(b.speed*3.6)+' km/h the blunt nose costs most of the climb.'
 if(b.speed>130&&b.dragBurn/b.burnTime>.45)return 'Air took most of the push at '+Math.round(b.speed*3.6)+' km/h. Feather the nitro below 360 km/h and it goes further.'
 const now=trial(p,{}),less=trial(p,{fill:Math.max(15,p.fill-8)}),more=trial(p,{fill:Math.min(70,p.fill+8)}),up=p.angle<82?trial(p,{angle:p.angle+5}):0
 if(b.perfect||p.flights%2){
 if(up>now*1.04)return 'Bench test: 5° steeper adds about '+Math.round((up/now-1)*100)+'% height before nitro.'
 if(Math.max(less,more)>now*1.02)return 'Bench test: a little '+(less>more?'less':'more')+' water climbs higher with these parts.'
 }
 if(!b.perfect)return 'Let go right as the needle tops out for 8% extra pressure.'
 return 'Clean flight. The next step is in the workshop.'
}
function adviseWarp(p,b){
 if(!b.wentDeep)return 'The fusion drive ran out before deep space. Hold it all the way, nose up.'
 if(b.cells>0)return b.cells+' antimatter '+(b.cells>1?'cells':'cell')+' came home. Start the next charge while the last fold is still fading.'
 if(b.early>b.late&&b.early>0)return b.early+' of '+b.folds+' folds were let go early. Wait for the ring to reach the light.'
 if(b.late>0)return b.late+' folds were held past the light. Let go as the ring touches it.'
 if(!b.slings)return 'Lean toward a world as it comes close. A slingshot is a free half fold.'
 return 'Every fold in tune. A stronger coil is the only way to go further.'
}
function adviseLast(p,b){
 const c=b.c,e=b.edge
 if(e&&!b.beyond)return ['The edge heard you, but not for long enough. ','You reached the edge with '+Math.round(e.arrive*100)+'% energy. ',''][e.n?1:0]+['Charge it like the very first launch.','It moves with the beat. Press as the rings meet.','It folds. Let go in the light, twice.','Almost. Hold the strain in the light and breathe.'][e.n]
 if(b.blocked)return 'The edge will not open for an unfinished ship. '+parts.filter((q,i)=>eraOf(i)===4&&!p.use[i]).length+' pieces are missing.'
 if(b.snaps>1)return 'Reality snapped '+b.snaps+' times. Let go a little sooner, or give the coil more power for a wider light.'
 if(b.surfT<b.deepT*.35)return 'Only '+Math.round(b.surfT/Math.max(.1,b.deepT)*100)+'% of the flight was in the light. Tap to stay in it: faster, and half the energy.'
 return 'Clean run. More power to the engine reaches further, as long as you can hold the light.'
}
function adviseShip(p,b){
 if(b.c.surf)return adviseLast(p,b)
 if(b.c.fold)return adviseWarp(p,b)
 const cap=fullTank(b),left=b.fuel/cap
 if(b.burnTime>.5&&b.badBurn/b.burnTime>.35)return 'The engine burned with the nose below 30°. Wait until it points up.'
 if(left>.3)return Math.round(left*100)+'% of the last tank came home. Hold it on the climb.'
 if(!b.mach&&b.speed>230)return 'Top speed '+Math.round(b.speed*3.6)+' km/h. The sound barrier waits at 1,224.'
 if(b.c.stg.length<2)return 'An upper stage would drop the empty hull and keep climbing.'
 if(p.angle<80&&b.peak>1500)return 'At these heights a steep rail pays off. Try 84° or more.'
 if(b.through<b.gates.length/2)return 'You passed '+b.through+' of '+b.gates.length+' rings. Each one refuels the ship.'
 if(!b.perfect)return 'Let go in the green for 8% more booster thrust.'
 return 'Clean flight. The next step is in the hangar.'
}
// A quick bench run without nitro, used only to back up advice.
function trial(p,change){const b=shoot({...p,...change},{charge:1});while(!b.top&&!b.done){tick(b);b.events.length=0}return b.peak}
const nextWind=n=>[1.4,2.2,-1.2,.6,-2,3,1,-2.6,2.6,.3][n%10]
if(typeof module!=='undefined')module.exports={warp,unwarp,pay,EDGE,fullTank,LAST,maxed,progress,canBuild,board,eraOf,soundAt,newSave,migrate,shoot,tick,buy,fit,price,gate,canBuy,goals,medal,needs,finish,build,specs,balance,parts,worlds,marks,feats,P,coinCell,windAt,region,nextWind,CX,CY,STEP,jet}
