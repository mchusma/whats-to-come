import {counterLine,counterHosts,shopVisit} from './boardwalk.js'
import {plots,blockInfo} from './neighborhood.js'
import {hurried,hasty} from './moods.js'

// Short, repeatable walks instead of a navigation graph for every extra.
// A group owns a phase, so friends stay together and never need to catch up
// after being offscreen. A new shop only changes its own street corner.
const pi=Math.PI,turn=pi*2
const frac=x=>x-Math.floor(x)
const random=i=>frac(Math.sin(i*38.719+1.239)*13898.169)
const salt=name=>[...name].reduce((h,c)=>(h*31+c.charCodeAt(0))%5581,7)
const sides=[-1,1]

function casting(name,section='street'){
  const list=[]
  let key=salt(name)*1000
  function person(x,z,angle,role,pose='chat',floor=0){
    const id=key++,seed=random(id)
    const p={id,seed,x,z,y:floor,floor,angle,pose,role,section,
      profile:Math.floor(random(id+17001)*6),shade:random(id+21001),
      stature:.9+random(id+909)*.141,width:.89+random(id+117)*.265,
      pace:0,gait:0,route:null}
    // Stationary seats are measured at the hip. Vehicles and rides supply
    // their own moving origin and pose after casting.
    p.seated=pose==='sit'&&section!=='boat'&&section!=='ride'
    list.push(p)
    return p
  }
  // An oval with long straight edges. People return in the opposite lane.
  function walk(count,ax,az,bx,bz,role,{speed=1.55,lane=.48,floor=0,rest=2.4,pairs=false}={}){
    const dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz)
    const heading=Math.atan2(dx,dz),sx=dz/length,sz=-dx/length
    const steps=speed/length,breakTime=rest*steps,phase=random(key+.91)
    for(let i=0;i<count;i++){
      const p=person(ax,az,heading,role,'walk',floor)
      const offset=(phase+(i+random(p.id+317)*.42)/count)*(2+breakTime*2)
      p.route={ax,az,dx,dz,sx,sz,lane,heading,steps,breakTime,offset,speed}
      // Keep pairs together and give equipment its own space on the outer
      // edge. A faster loop uses the same normalized starting position.
      if(role==='runner')p.pose='jog'
      if(role==='promenade'||role==='beach'||role==='pier'||role==='marina'){
        if(i%8===(role==='promenade'?2:3))p.pose='pup'
        if(i%8===6&&role==='beach')p.pose='surf'
        if((i%8===4&&role==='promenade')||(i%10===8&&role==='pier'&&length>36)){
          p.pose='skate'
          p.route.speed=speed*2.18
          p.route.steps=steps*2.18
          p.route.lane=lane*1.34
        }
      }
      if(role==='fair'&&i%7===3)p.pose='balloon'
      if(role==='music'&&i%7===3)p.pose='pup'
      if(pairs&&i%4===1){
        const friend=person(ax,az,heading,role,'walk',floor)
        // They walk side by side and pause together when asked a question.
        const pair={left:p.id,right:friend.id}
        p.route.pair=pair
        friend.route={...p.route,lane:lane*2.58,offset:offset+.27/length}
      }
    }
  }
  function circle(x,z,n,role,r=.84,floor=0,pose='chat'){
    const phase=random(key)*turn
    for(let j=0;j<n;j++){
      const a=phase+j*turn/n
      person(x+r*Math.sin(a),z+r*Math.cos(a),a+pi+(random(key+8)-.5)*.36,role,pose,floor)
    }
  }
  function queue(x,z,n,role,angle=pi,gap=1.16,floor=0){
    const dx=Math.sin(angle),dz=Math.cos(angle)
    for(let i=0;i<n;i++){
      const u=(random(key+.5)-.5)*.44
      person(x-dx*i*gap+u*dz,z-dz*i*gap-u*dx,angle+u,role,i?'wait':'chat',floor)
    }
  }
  return {list,person,walk,circle,queue}
}

// A pair or a queue shares a clock. Asking a question holds that group
// from the first tap through the conversation. The street keeps moving.
function schedule(p){return p.route?.pair||p.route?.line||p.station?.line||p}
export function pauseWalker(p,t){
  const clock=schedule(p)
  clock.held??=t
  clock.rushed??=hurried.value
}
export function resumeWalker(p,t){
  const clock=schedule(p)
  if(clock.held===undefined)return
  clock.delay=(clock.delay||0)+Math.max(0,t-clock.held)
  if(hasty(p))clock.delay+=hurried.value-clock.rushed
  delete clock.held
  delete clock.rushed
}

// Each game minute takes two seconds. On arrival or after waiting, put
// walkers where their routes would have taken them since the first 4 PM.
// Between jumps use the animation clock, which keeps running during a chat.
export function streetClock(){
  let last,offset=0
  return (t,minutes)=>{
    if(!Number.isFinite(minutes))return offset
    if(last===undefined||Math.abs(minutes-last)>1)offset=(minutes-960)*2-t
    last=minutes
    return offset
  }
}

// Sample directly from the clock. No per-frame allocations or step-by-step
// simulation. Round the end of a walk over a short pause at the destination.
export function promenade(p,t,market=true,offset=0){
  const r=p.route||p.station
  if(!r)return p
  const clock=schedule(p)
  t=(clock.held??t)-(clock.delay||0)+offset
  if(hasty(p))t+=clock.rushed??hurried.value
  if(r.counter)return shopVisit(p,t,market)
  const half=1+r.breakTime
  let cycle=(r.offset+t*r.steps)%(2*half)
  if(cycle<0)cycle+=2*half
  const back=cycle>=half
  const leg=back?cycle-half:cycle,side=back?-1:1
  const turnTime=leg<=1?0:(leg-1)/r.breakTime
  const phase=Math.min(1,turnTime*1.6)
  const ease=phase*phase*(3-2*phase)
  const u=back?1-Math.min(1,leg):Math.min(1,leg)
  const shift=side*(r.lane*Math.cos(ease*pi)+.092*Math.sin(4*u+p.seed*turn))
  p.x=r.ax+r.dx*u+r.sx*shift
  p.z=r.az+r.dz*u+r.sz*shift
  p.angle=r.heading+(back?pi:0)-pi*ease
  p.pace=leg<1?Math.min(1,Math.min(leg,1-leg)/r.steps*5.3):0
  p.gait=r.speed
  return p
}

function neighbors({id,x,z},plan){
  const {kind,garden,juice,residents}=blockInfo(plan,id)
  const {list,walk,circle,person,queue}=casting('block'+id)
  if(!kind)return list
  const y=.328
  if(kind==='homes'||kind==='tower'){
    // Some neighbors are heading home. Others take the next street over.
    const n=Math.floor(residents/6)
    // Leave space for the planters. Friends stop on either side of the
    // entrance while the outer sidewalk carries through traffic.
    walk(n,x-7.21,z+7.685,x+7.31,z+7.685,'home',{speed:1.12,lane:.324,floor:y})
    circle(x-2.136,z+6.081,2,'home',.621,y)
    if(garden)circle(x+2.136,z+6.081,2,'garden',.63,y)
    if(kind==='tower'){
      const roof=4.85+(6+id%3+(garden?2:0))*3.02
      person(-2.26+x,z+2.74,.22,'roof','wave',roof)
      circle(x+.063,z+2.36,2,'roof',.71,roof)
    }
  }
  if(kind==='grove'){
    walk(6,x,z+6.46,x,z-6.48,'citrus',{speed:.94,lane:.624,floor:.388,rest:3.89})
    for(const s of sides){
      person(x+s*2.41,z+3.18,-s*pi/2,'citrus','sit',.904)
      person(x+s*4.29,z+.81,s*1.63,'garden','chat',.364)
    }
  }
  if(kind==='market'){
    for(const s of [-1,0,1]){
      person(x+s*4.8,z+.59,0,'seller','chat',y)
      queue(x+s*4.8,z+3.27,s?1:juice?4:3,juice?'juice':'market',pi,1.01,y)
    }
    for(const s of sides)for(const offset of juice?[6.6,3]:[6.6]){
      for(const d of sides){
        const p=person(x+offset*s+d,z+5.39,-d*pi/2,juice?'juice':'market','sit',1.019)
        // The opening view looks over this one's shoulder, so give it ears.
        if(p.id===4047011)p.seed=.127
      }
    }
    circle(x-3.62,z+6.96,3,'market',.78,y)
    circle(x+3.61,z+6.91,2,'market',.68,y)
  }
  if(kind==='lab'){
    for(const s of sides)for(let j=0;j<3;j++)person(x+4.58*s+j*1.42-1.42,z+6.52,pi+(j-1)*.23,'tide','chat',y)
    circle(x-.12,z+5.94,3,'tide',.718,y)
  }
  if(kind==='stage'){
    for(const s of sides){
      person(x+s*1.72,z-.55,-s*.54,'stage','dance',1.266)
      for(let j=0;j<3;j++)for(let k=0;k<2;k++)
        person(x+s*(2.17+k*2.1+.59*random(j+k+id)),z+2.35+j*1.43,pi+s*.263,'stage','sit',1.101)
    }
  }
  for(const p of list)p.lot=id
  return list
}

export function theaterCrowd(id){
  const {list,person}=casting('skyshow')
  const {x,z}=plots[id]
  for(let i=0;i<26;i++){
    const j=i%13-6
    person(x+j*1.083+random(i)*.29,z+6.34+Math.floor(i/13)*1.29+random(i+17)*.33,pi+j*.068,
      'stage',i%3?'dance':'wave',.346)
  }
  return list
}

export function townCrowd(plan){
  const {list,walk,circle,person}=casting('newport')
  // Boardwalk, yacht club, banana stand and the footbridge to Balboa.
  walk(38,-76,-62.56,76,-62.56,'promenade',{speed:1.53,lane:.675,floor:.308,pairs:true})
  for(const s of sides){
    walk(11,s*17,-60.22,s*43.46,-60.22,'marina',{speed:1.29,lane:.459,floor:.302})
    counterLine(person,s)
    circle(4.54*s,-60.08,2,'promenade',.646,.315)
    // Friends at the two sides of the dock dress differently.
    if(s>0)list.at(-2).shade=.31
    else list.at(-2).shade=.026
    person(1.19*s,-55.07,s<0?.66:-.81,'marina',s===1?'chat':'wave',.286)
    for(const j of [2,3,5,6]){
      person(s*9.69*j+3.3,-58.64,pi,'marina','sit',.891)
    }
  }
  for(const x of [-68,-47,-30,-15.8,15.8,32,68])person(x,-53.54,.19,'marina','wave',.315)
  walk(14,48,-61.5,48,-16.93,'bridge',{speed:1.773,lane:.873,rest:1.2})
  // The two-way paths run outside shops and cut across the striped crossings.
  for(let j=0;j<3;j++){
    const z=-86-24*j
    for(const s of sides){
      const curb=z+(s>0?4.36:-3.727)
      walk(13,-74.48,curb,74.48,curb,'local',{speed:1.36+j*.123+.1*s,lane:.349})
    }
  }
  for(let i=-3;i<=3;i++){
    const x=24*i+(i%2?4.018:-4.018)
    walk(7,x,-64.22,x,-130.77,'local',{speed:1.39+.084*(i+3),lane:.322})
  }
  for(const s of sides){
    person(s*10.6-1.037,-54.886,.471,'deck',s<0?'pennant':'banana',.306)
    person(s*10.6+.319,-54.893,-.377,'deck','wave',.306)
    person(s*10.6+1.643,-54.957,-.857,'deck','chat',.306)
  }
  counterHosts(person)
  for(const p of plots)list.push(...neighbors(p,plan))
  return list
}

export function harborCrowd(dance=false){
  const {list,walk,circle,person,queue}=casting('balboa','island')
  walk(12,-11.836,-19.35,-12.913,9.26,'ferry',{floor:.474,lane:.844,speed:1.36})
  walk(14,-36,-5.58,10,-5.58,'avenue',{floor:.478,speed:1.44})
  walk(13,-22,10.271,5.37,10.271,'avenue',{floor:.459,speed:1.12,lane:.514})
  walk(10,-32,-23.41,8.99,-23.41,'ferry',{floor:.356,speed:1.15,lane:.273})
  queue(-8.326,12.52,5,'ferry',-.174,1.318,.42)
  for(const x of [4.48,-5.08,-18.52,-25.38])for(const s of sides)
    person(x+s*1.14,-21.83,-s*pi/2,'avenue','chat',.36)
  for(const x of [7,-7.17,-16.23,-30.01])person(x,-26.76,pi,'ferry','wave',.313)
  for(const x of [-27,4,44])person(x,x===44?11.51:15.11,0,'marina','wave',.318)
  circle(36.42,4.61,3,'marina',.81,.393)
  const spit=casting('peninsula','peninsula')
  spit.walk(37,-96,55.269,54,55.269,'beach',{lane:.312,speed:1.66,floor:.279,pairs:true})
  spit.walk(17,-96,58.42,56,58.42,'runner',{lane:.612,speed:3.16,floor:.356})
  spit.walk(14,1.74,60.11,1.74,99.34,'pier',{floor:.324,speed:1.49,lane:.76})
  for(const x of [-27,21,-66])spit.circle(x,38.19,3,'marina',.69,.321)
  for(let i=0;i<6;i++)spit.circle(9+i*6.734,47.19,i%2?2:3,'beach',.765,.319)
  for(let i=0;i<9;i++)spit.person(-79+i*16.681,54.37,pi,'pier','sit',.788)
  const club=casting('marineshops','island')
  for(const x of [-19.05,-2.638,3.101]){
    club.person(x-1.031,8.979,.971,'candy','wave',.391)
    club.person(x+.056,9.213,-.954,'candy','chat',.4)
  }
  club.walk(5,-8.792,-19.5,-8.28,3.347,'cafe',{floor:.464,lane:.621,speed:1.163})
  club.circle(9.937,-5.93,3,'tide',1.131,.501)
  club.walk(7,33.15,-12.361,33.139,5.297,'kayak',{floor:.466,speed:1.269,lane:.401})
  club.person(33.846,-1.829,-1.772,'candy','wave',.446)
  club.person(4.511,-8.447,0,'tide','sit',.918)
  club.person(5.79,-8.558,-.547,'tide','sit',.916)
  const fun=casting('funzone','peninsula')
  fun.walk(12,8.621,42.057,28.824,42.156,'fair',{floor:.277,lane:.31,speed:1.433})
  fun.walk(6,12.438,43.353,12.511,52.41,'fair',{floor:.301,lane:.268,speed:1.373})
  fun.queue(17.819,43.336,4,'fair',1.507,1.194,.277)
  fun.circle(26.012,43.079,3,'fair',.708,.274)
  for(const x of [-4.87,-2.826,.592])fun.person(x,104.441,.17,'angler','chat',.31)
  fun.person(.717,102.142,1.621,'angler','wait',.309)
  fun.person(-4.877,101.564,-.517,'angler','wave',.314)
  for(const s of sides){
    fun.person(1.71+s*1.564,97.44,s*1.628,'angler','wait',.331)
    fun.person(1.71+s*1.401,85.32+s*2.34,s*1.361,'angler','chat',.331)
    for(let j=0;j<5;j++){
      const x=s*(2.028+1.637*j)
      fun.person(x,43.177,Math.PI+s*.38,'stage',dance||j===1?'dance':'chat',.28)
      if(dance||j%2)fun.person(x+s*.459,41.951,-s*.366,'stage',dance?'dance':'chat',.279)
    }
  }
  return list.concat(spit.list,club.list,fun.list)
}

// The passenger view and the walking view use the same local coordinates.
// A light scattering on the intervening blocks connects the busy centers.
// Shore positions and line lengths are shared with the Ventura cloth.
export const leadKite=5
export const kiteField=[
  [-26,21,-8,12,27,1.161],[-20,26,-3,18,31,1.04],[-15,26,3,9.428,25,.889],
  [-9,24.518,2,14.641,31,1.241],[-4,21.74,3.613,10.687,21,.921],
  [1.417,26.22,6.213,19.318,36,1.201],[6.043,21.41,5.37,10.46,24,.956],
  [11.221,24.632,7.33,14.213,23,1.251],[15,21,13.296,8.463,21,.947],
  [19.357,25,10.154,17.35,32,1.236]
]
export function plazaCrowd(id,sea,encore=false){
  const {list,walk,circle,person,queue}=casting(id,'plaza')
  const alpine=id==='hills'||id==='summit'
  const downtown=id==='metro',strip=id==='vegas',park=id==='anaheim',pier=id==='coast'
  const quiet=id==='baker'||id==='barstow'
  const role=alpine?'hiker':park?'fair':strip?'show':downtown?'music':sea?'pier':'local'
  const floor=alpine?.059:pier?.057:downtown?.053:.032
  const main={floor,speed:2.18,lane:.704,rest:1.64}
  const dense=strip||downtown||park||pier
  if(quiet){
    const cafe=id==='baker',kind=cafe?'diner':'solar'
    walk(12,-26.91,-7.753,26.39,-7.753,kind,{...main,lane:.568,floor:.08,pairs:true})
    walk(13,-21.651,6.731,21.651,6.731,kind,{...main,lane:.512,pairs:true})
    walk(8,-22.4,14.11,24.462,14.11,'promenade',{...main,lane:.45})
    for(const s of sides){
      circle(s*10.504,11.244,4,kind,1.147)
      circle(s*17.276,-11.285,3,kind,.942,.083)
      if(cafe){
        for(const j of [0,1])for(const k of sides)person(s*(7.868+4.47*j)+k*1.667,-12.327,-k*pi/2,kind,'sit',1.059)
        queue(s*1.927,-13.834,3,'diner',pi,1.233,.094)
      }else for(let i=0;i<5;i++)person(s*(.896+i*2.11),-10.51+random(i)*.378,pi,'solar',i===0?'wave':'wait',.1)
    }
    if(encore)for(const s of sides)for(let i=0;i<6;i++)person(s*(1.716+i*1.639),5.239+random(i)*.447,pi,kind,i%3?'wave':'dance')
    return list
  }
  if(id==='pasadena'||id==='bernardino'){
    const fruit=id==='bernardino',kind=fruit?'market':'garden'
    walk(18,-27.63,-6.26,27.63,-6.26,kind,{...main,lane:.47,floor:fruit?.02:.126,pairs:true})
    walk(17,-26.31,6.649,26.31,6.649,kind,{...main,lane:.49,pairs:true})
    walk(12,-26.966,15.134,26.964,15.134,'promenade',{...main,lane:.554})
    for(const s of sides){
      circle(9.48*s,11.451,3,kind,.987)
      circle(12.7*s,-8.611,3,kind,.896)
      queue(s*(fruit?5.232:1.958),fruit?-9.517:-12.89,fruit?3:4,kind,Math.PI,1.051,fruit?.033:.128)
      circle(19.721*s,6.834,3,kind,1.168)
    }
    if(encore)for(const s of sides)for(let i=0;i<4;i++)person(s*(3.62+i*1.247),9.941+.23*random(i),s*.04,kind,i===0?'wave':'chat')
    return list
  }
  if(id==='longbeach'){
    walk(18,-27.664,7.932,27.171,7.932,'pier',{...main,lane:.71,pairs:true})
    walk(12,-26.956,15.915,25.629,15.915,'marina',{...main,lane:.497,floor:.106})
    walk(14,-18.612,24.869,18.626,24.869,'ship',{...main,lane:.675,floor:.217,pairs:true})
    walk(9,-10.212,20.298,10.247,20.298,'ship',{...main,lane:.7,speed:1.932,floor:.223})
    for(const s of sides){
      circle(s*10.911,10.717,3,'ship',1.058)
      circle(s*14.258,19.265,3,'ferry',1.182,.227)
      circle(s*25.633,14.721,3,'ship',.939)
      queue(s*23.189,21.686,4,'market',0,1.267,.228)
      for(let j=0;j<7;j++)person(s*(1.648+2.632*j),27.232+random(11*j+s),-.208,'ship',j%3?'wait':'wave',.226)
    }
    return list
  }
  if(id==='laguna'||id==='lajolla'){
    const gallery=id==='laguna'
    walk(19,-28.693,7.72,28.681,7.72,'pier',{...main,lane:.648,pairs:true})
    walk(14,-27.661,15.513,28.351,15.513,'beach',{...main,lane:.596,floor:.087})
    walk(11,-26.273,27.244,27.383,27.244,'runner',{...main,lane:.552,speed:4.391,floor:-.544})
    for(const s of sides){
      circle(s*12.34,10.133,3,gallery?'painter':'tide',1.046)
      circle(s*21.613,14.163,3,'beach',1.341)
      walk(5,s*16,10.893,s*28.276,10.893,'marina',{...main,lane:.594})
      circle(s*23.591,24.163,3,gallery?'painter':'tide',1.321,-.354)
      for(let j=0;j<4;j++){
        const x=s*(.84+j*1.667)
        person(x,18.79+random(j*s),.083+s*.241,gallery?'painter':'kayak',j%3?'wait':'wave',-.073)
      }
    }
    if(gallery){
      for(const x of [-24,-17,-10.221,8.13,14.633,22.272]){
        person(x-.381,19.623,.18,'painter','reel',-.083)
        person(x+1.257,18.817,-.48,'painter','chat',-.055)
      }
    }else{
      queue(-12.674,21.413,4,'kayak',.171,1.545,-.126)
      for(let j=0;j<6;j++)person(6.72+j*1.812,24.13+Math.sin(j),.272,'tide',j%3?'chat':'wave',-.349)
      person(-8.592,20.458,pi,'kayak','wave',-.086)
    }
    return list
  }
  if(id==='ventura'){
    walk(17,-28.633,7.812,27.53,7.812,'pier',{...main,pairs:true})
    walk(11,-8.062,15.932,26.77,15.932,'beach',{...main,lane:.593,floor:.11})
    walk(12,-25.718,28.102,26.321,28.102,'runner',{...main,floor:-.639,lane:.316,speed:4.694})
    for(const [i,[x,z,dx,,length]] of kiteField.entries()){
      const floor=-(z-18)*.054
      const angle=Math.atan2(dx,length)
      const holder=person(x,z-.85,angle,'kite','reel',floor)
      holder.stature=1;holder.lead=i===leadKite
      person(x-1.713,z-.813,angle,'kite','wave',floor)
    }
    queue(-13.188,17.85,4,'kite',0,1.207,.118)
    person(-12.271,19.627,pi,'kite','wave',.039)
    for(const s of sides){
      circle(s*10.231,9.984,3,'kite',1.141)
      circle(s*21.78,14.633,3,'beach',1.054)
      circle(s*23.681,22.064,2,'kite',1.15,-.218)
    }
    if(encore)for(const s of sides)for(let j=0;j<4;j++)person(s*(3.432+j*1.533),19.867,.177*s,'kite',j%2?'dance':'wave',-.101)
    return list
  }
  if(id==='oceanside'){
    walk(17,-28.354,7.634,28.114,7.634,'pier',{...main,lane:.689,pairs:true})
    walk(12,-27,16.324,27,16.324,'beach',{...main,lane:.629,floor:.092})
    walk(17,0,19.613,0,60.309,'angler',{...main,lane:.763,floor:.233,pairs:true,speed:2.316})
    for(const s of sides){
      walk(6,s*7.031,24.526,s*27.36,24.526,'beach',{...main,floor:-.338})
      walk(5,s*7.214,27.149,s*28.471,27.149,'runner',{...main,floor:-.526,speed:4.819})
      circle(s*13.642,10.383,3,'ferry',1.114)
      circle(s*21.217,22.399,3,'beach',1.143,-.247)
      for(let j=0;j<4;j++){
        const z=27.371+j*8.253+s*.741
        person(s*3.122,z,s*pi*.5,'angler','chat',.241)
        if(j%2)person(s*3.224,z+1.667,s*pi*.5+.367,'angler','wait',.241)
      }
      circle(s*6.37,66.641,3,'angler',1.036,.241)
      person(s*3.94,62.516,pi,'cafe','sit',1.861)
      person(s*1.957,62.516,pi,'cafe','sit',1.861)
    }
    return list
  }
  if(id==='malibu'){
    walk(19,-28.61,7.474,28.61,7.474,'pier',{...main,lane:.604,pairs:true})
    walk(16,-28.73,16.488,28.896,16.488,'beach',{...main,lane:.594,floor:.103,pairs:true})
    walk(12,-27.161,26.49,28.177,26.49,'runner',{...main,lane:.576,speed:4.279,rest:1.3,floor:-.45})
    walk(9,-26.85,-5.713,26.85,-5.713,'pier',{...main,lane:.44})
    for(const s of sides){
      for(const x of [11.382,21.514])circle(s*x,10.721,3,'beach',1.053)
      for(const x of [12.197,13.733,22.741])person(s*x,12.139,pi,'beach','sit',.787)
      for(let j=0;j<4;j++)person(s*(3.56+j*1.533),20.355+random(j+s)*.863,-.18,'beach',j%3?'wait':'wave',-.162)
      circle(s*18.686,21.472,3,'beach',1.043,-.211)
      circle(s*24.531,24.073,2,'beach',1.073,-.32)
    }
    person(11.47,21.217,pi,'beach','wave',3.146)
    if(encore)for(const s of sides)for(let j=0;j<3;j++)
      person(s*(4.716+j*1.491),17.75+random(8+s*j)*.67,pi+s*.218,'beach',j%2?'wave':'dance',.072)
    return list
  }
  if(id==='catalina'){
    walk(21,-26.079,6.582,26.274,6.582,'avenue',{...main,lane:.709,pairs:true})
    walk(12,-13.688,14.537,12.821,14.537,'marina',{...main,lane:.635,speed:1.693})
    walk(5,-12.38,18.621,-12.38,25.784,'kayak',{...main,lane:1.068,floor:.267,speed:1.257})
    walk(6,5.516,17.917,5.516,27.654,'dive',{...main,lane:.791,floor:.273,speed:1.284})
    queue(8.281,25.47,6,'dive',0,1.357,.261)
    for(const s of sides){
      walk(7,s*17.66,9.813,s*28.123,9.813,'pier',{...main,lane:.836})
      circle(s*20.59,13.221,3,'marina',1.126,.042)
      circle(s*10.944,10.646,3,s===1?'dive':'kayak',1.351,.042)
      circle(s*6.966,11.228,2,'local',.934,.042)
      for(let j=0;j<3;j++)person(s*(1.26+1.218*j),17.041,.109,'marina',j===0?'wave':'chat',.042)
    }
    return list
  }
  if(id==='barbara'){
    walk(18,-26.18,-6.241,27.25,-6.241,'bells',{...main,lane:.514,floor:.063,pairs:true,speed:1.993})
    walk(12,-19.63,8.111,17.553,8.111,'tiles',{...main,lane:.481})
    walk(12,-21.66,16.418,21.714,16.418,'local',{...main,lane:.668,speed:2.373})
    for(const s of sides){
      walk(6,s*21.836,8.647,s*28.77,8.647,'garden',main)
      circle(s*22.381,13.21,3,'garden',1.276,floor)
      for(let j=0;j<3;j++)person(s*(14.442+4.422*j),-11.54,.03,'bells',j===0?'wave':'chat',.076)
    }
    queue(15.096,9.443,4,'tiles',pi+.096,1.371,floor)
    circle(-8.772,11.812,3,'bells',1.183,floor)
    circle(8.4,11.346,3,'tiles',1.216,floor)
    for(let j=0;j<6;j++){
      const a=j*1.047
      person(-14.62+Math.sin(a)*2.698,12.585+Math.cos(a)*2.698,a,'garden','sit',.741)
    }
    if(encore)for(let j=0;j<14;j++){
      const a=j*.233
      person(7.36*Math.cos(a),13.21-4.316*Math.sin(a),a-pi*.5,'bells',j%4?'dance':'wave',.051)
    }
    return list
  }
  if(id==='diego'){
    walk(20,-25.87,7.041,26.55,7.041,'marina',{...main,pairs:true,lane:.583})
    walk(9,-7.08,15.668,6.179,15.668,'local',{...main,lane:.596,speed:1.457})
    walk(8,11.352,17.7,11.352,33,'ferry',{...main,lane:.868,floor:.26,speed:1.69})
    queue(14.426,20.621,6,'ferry',0,1.487,.271)
    circle(7.673,33.182,3,'ferry',.918,.26)
    circle(17.114,33.477,3,'marina',.821,.26)
    for(const side of sides){
      walk(7,side*16.781,10.846,side*28.26,10.846,'pier',{...main,lane:1.066})
      walk(6,side*10.546,26.171,side*27.152,26.171,'runner',{...main,lane:.71,speed:4.331,floor:-.47})
      circle(side*22.47,19.25,4,'beach',1.43,-.06)
      circle(side*19.611,24.891,2,'marina',.932,-.362)
    }
    for(let j=0;j<4;j++)person(-13.997+j*1.597,11.092-.411*Math.sin(j),.461-.31*j,'turtle',j%2?'chat':'wave',floor)
    person(-7.336,13.141,-1.112,'turtle','wait',floor)
    circle(-20.923,11.825,3,'marina',1.178,floor)
    circle(8.834,13.273,3,'ferry',1.109,floor)
    return list
  }
  if(pier){
    walk(14,-26.31,13.78,24.1,13.78,'pier',{...main,lane:.542,pairs:true})
    walk(6,-26.94,9.34,-16.11,9.34,'fair',main)
    walk(7,5.5,7.88,25.34,7.88,'beach',main)
    queue(-10.54,9.64,4,'tacos',2.12,1.487,floor)
    circle(-13.21,10.17,2,'tacos',.98,floor)
    circle(16.2,11.26,3,'pier',1.187,floor)
    walk(11,-24,16.57,-24,31.3,'fair',{...main,lane:.918,floor:.401,speed:1.66})
    circle(-21.358,28.252,3,'fair',1.12,.408)
    circle(-26.782,38.33,3,'pier',1.14,.405)
    walk(11,-26,-4.866,25.12,-4.866,'clinic',{...main,floor:.042,lane:.27})
  }else{
    if(strip){
      // Keep the center of the opposite sidewalk clear for the fountain.
      for(const s of sides){
        walk(7,s*14.56,-5.6,s*28.26,-5.6,role,{...main,lane:.63,speed:1.74})
        for(let j=0;j<6;j++)person(s*(1.28+j*1.443),4.75+random(j+s)*.43,
          pi+s*(.091+j*.052),role,encore?'dance':j===1?'wave':'wait',floor)
      }
    }else if(park){
      for(const s of sides){
        if(s<0){
          walk(5,-24.596,-5.36,-29.592,-5.36,role,{...main,lane:.448,speed:1.638})
          for(let j=0;j<3;j++)person(-23.412-j*.243,-5.189-j*.825,1.466,'fair',j?'wait':'wave',.099)
        }else walk(8,12.44,-5.04,27.563,-5.04,role,{...main,lane:.368,speed:1.721})
        // Each visitor stands on the actual tread of the circular steps.
        for(let j=0;j<6;j++){
          const x=s*(2.83+j*1.622),z=-9.783+j*.601,r=Math.hypot(x,z+16)
          const y=r<9.205?1.655:r<9.97?1.295:r<10.735?.935:r<11.5?.575:.067
          person(x,z,-s*2.272,'fair',j?'wait':'wave',y)
        }
      }
    }else if(!alpine)walk(dense?19:quiet?4:11,-26,-5.57,26,-5.57,role,{...main,floor:.05,lane:.461,pairs:dense})
    const along=alpine?7.42:downtown?5.036:strip?7.049:6.337
    const edge=downtown?8.16:13.43
    walk(downtown?8:dense?14:quiet?4:10,-edge,along,edge,along,role,{...main,lane:downtown?.449:.607})
    for(const s of sides){
      const x=s*10.764
      walk(dense?9:quiet?3:5,s*19.31,9.97,s*28.6,9.97,role,{...main,lane:1.41,speed:1.661})
      if(park){
        person(s*12.54,9.598,0,'candy','chat',floor)
        queue(s*12.615,12.785,4,'candy',Math.PI+s*.052,1.25,floor)
        circle(s*8.042,14.618,3,'fair',1.129,floor)
      }else circle(x,14.98,quiet?2:3,role,1.07,floor)
      circle(s*23.25,15.12,quiet?2:3,role,1.203,floor)
      if(!downtown&&!park)circle(x,9.83,2,role,.92,floor)
    }
    if(alpine){
      if(id==='summit'){
        for(let j=0;j<3;j++)person(8.526+(j%2)*.967,-3.15-j*.833,Math.PI,'tram','wait',.624+j*1.16)
        person(9.68,-5.67,Math.PI,'tram','chat',4.001)
        walk(4,-.784,-10.75,-.784,-21.314,'lake',{...main,lane:.45,floor:.681,speed:1.698})
        person(-14.08,-7.56,.162,'hiker','wave',1.738)
        circle(-34.31,-63.45,3,'tram',1.02,29.006)
      }else{
        walk(7,-11.58,-6.011,11.58,-6.011,'stars',{...main,lane:.384,floor:.343})
        circle(-18.51,-6.99,3,'stars',1.11)
      }
    }
    if(strip||downtown){
      for(const s of sides){
        circle(s*6.55,16.44,3,role,1.041,floor)
        const x=s*18.99
        for(let j=0;j<4;j++)person(x+s*j*1.87,7.316+random(x+j),pi+s*.24,role,'dance',floor)
      }
    }
    if(downtown&&encore)for(let j=0;j<14;j++){
      const a=j*.213
      person(-9+7.21*Math.cos(a),8.46+6.451*Math.sin(a),-pi/2-a,'music',j%3?'dance':'wave',.076)
    }
  }
  if(park){
    // The gardens across the road use the same scale as the ride seats.
    for(const p of list)if(p.z<0)p.stature*=.575
    const mid=casting('midway','midway')
    mid.walk(16,-28.361,24.82,29.312,24.82,'fair',{...main,lane:1.146,floor:.047,pairs:true})
    mid.walk(8,1.68,27.376,.421,44.391,'fair',{...main,lane:2.215,floor:.047,pairs:true})
    mid.circle(-4.442,38.171,3,'fair',1.356,.047)
    mid.circle(6.146,28.733,2,'candy',1.215,.047)
    const fan=mid.person(-.732,45.269,-.112,'fair','wave',.05)
    fan.shade=3.5/24
    mid.walk(19,-27.715,73.347,27.819,73.347,'market',{...main,lane:1.06,floor:.033})
    for(const s of sides){
      mid.walk(9,s*21.91,52.44,s*21.91,69.272,'fair',{...main,lane:1.294,floor:.033})
      mid.circle(s*17.15,56,4,'fair',1.497,.033,'wave')
      for(let j=0;j<4;j++){
        const x=s*(16.986+j*3.17),z=36.38+(j%2)*1.442
        for(const k of sides)mid.person(x,z+1.513*k,k<0?0:pi,'candy','sit',1.108)
      }
    }
    mid.queue(8.81,52.668,6,'fair',-.866,1.534,.033)
    mid.circle(16.448,48.961,3,'fair',1.164,.033)
    list.push(...mid.list)
  }
  if(sea){
    if(!pier)walk(8,-24.,15,-24,31.148,'pier',{...main,floor:.38})
    walk(pier?14:12,-17.526,19.417,25.13,19.417,'beach',{...main,floor:-.058,lane:.638,pairs:false})
    walk(9,-18.35,26.617,26.35,26.617,'runner',{speed:4.776,lane:.56,floor:-.48,rest:1.56})
    circle(-6.654,23.57,3,'beach',1.139,-.271)
    circle(6.257,23.848,2,'beach',.984,-.262)
  }
  return list
}

export function roadside(id,block,sea){
  const {list,walk}=casting('road'+block,'road')
  const busy=['coast','vegas','metro','diego','anaheim','newport'].includes(id)
  const quiet=['barstow','baker','summit','hills','bernardino'].includes(id)
  const main={lane:.497,floor:.061,speed:1.946,rest:1.83}
  if(!quiet)walk(busy?12:6,-28,-5.5,28,-5.5,'local',main)
  walk(busy?13:quiet?3:7,-28,6.77,28,6.77,'local',{...main,speed:2.385})
  if(sea)walk(busy?10:4,-26,20.132,26,20.132,'beach',{...main,speed:2.61,floor:-.098})
  return list
}

export function waterTaxiCrew(index,seats){
  const {person}=casting('launch'+index,'boat')
  return seats.map(([x,z,yaw,pose])=>person(x,z,yaw,'marina',pose))
}

export function rideGuests(name,n){
  const {person}=casting(name,'ride')
  return Array.from({length:n},(_,i)=>{
    const p=person((i%2?1:-1)*.491,-.21,0,'fair',i%3?'hands':'sit')
    p.ticket=i
    p.baseHeight=p.stature
    return p
  })
}

// Short-lived visitors get their own IDs. A change in daylight must never
// recast a friend, interrupt an invitation, or reset the walkers on the pier.
export function dockGathering(hour,joined=false){
  const {list,walk,circle,person}=casting('dock'+hour,'outings')
  if(hour==='running'){
    walk(15,-71,-64.128,71,-64.128,'runner',{floor:.319,lane:.422,speed:3.05,rest:1.35})
    walk(8,-69,-64.832,69,-64.832,'runner',{floor:.32,lane:.358,speed:3.438,rest:1.12})
    for(const s of sides){
      circle(18.07*s,-59.506,4,'runner',1.03,.32)
      person(s*3.037,-59.519,-s*.647,'runner','wave',.319)
    }
  }else if(hour==='market'){
    for(const s of sides){
      counterLine(person,s,true)
      circle(s*26.916,-59.26,4,'market',.952,.317)
      walk(7,s*27,-64.716,s*69,-64.716,'marina',{floor:.312,lane:.353,speed:1.446,rest:1.874})
    }
  }else if(hour==='lights'){
    for(const s of sides){
      for(let j=0;j<14;j++){
        const x=s*(16.522+j*3.442),z=-58.851-.406*random(j-18)
        person(x,z,-s*.576,'lantern',j%4===1?'wave':'chat',.32)
        if(j%2)person(x-s*.926,z-.211,-s*.429,'lantern','wait',.32)
      }
      for(let j=0;j<3;j++)person(s*(2.716+j*.974),-58.784-random(j)*.66,-s*.411,'lantern',j%2?'wave':'chat',.32)
    }
    if(joined)for(const s of sides)circle(s*6.422,-64.412,4,'lantern',.943,.319,'dance')
    const other=casting('lanternIsland','island')
    for(let j=-12;j<5;j++){
      const x=-2+j*2.557
      if(Math.abs(x+12)<1.36)continue
      other.person(x,-23.447+random(j+17)*.718,pi+.219,'lantern',j%3?'wave':'wait',.37)
    }
    list.push(...other.list)
  }
  return list
}
