// Ready clay characters for any land:
//   blocks.add('pirate', 4, -6, {name:'Captain Socks', says:['Arr!'], does:'dance'})
//   person({like:'pirate', x:4, z:-6})   // the same thing
// name   what they are called            says   lines, or a function that returns them
// route  [[x, z], ...] to stroll along   color  the clay of their body
// does   'dance' 'wave' 'sleep' 'follow' 'guard'. Left out, they do their own move now and then
// look   a costume of your own instead, drawn like the recipes in kit-characters-cast.js
// size and turn work as on every block. The result has go(x, z, turn) or
// go([[x, z], ...], turn) to walk there once, say(...lines), talk(), play() and remove().
// kit-characters-cast.js says what each one looks like, kit-characters-parts.js makes the pieces.
import * as T from './vendor/three.js'
import {clay} from '../../../shared/clay.js'
import {bench} from './creature-props.js'
import {cast,characterNames} from './kit-characters-cast.js'
import {sculpt,sculpting} from './kit-characters-parts.js'
export {characterNames}

const {PI,sin,cos,abs,sign,min,max,floor,hypot,atan2}=Math,tau=2*PI
// A land's people are 2 units tall, hat and all.
const tall=1.36
const small=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches
const jobs=['dance','wave','sleep','follow','guard']

const keep=m=>{m.userData.shared=true;return m}
const near=keep(clay('#ffffff',{vertexColors:true,print:.075})),plain=keep(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
const gloss=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.22}))
const cloth=keep(clay('#ffffff',{vertexColors:true,print:.075,side:T.DoubleSide}))
const glass=keep(new T.MeshStandardMaterial({color:'#cfeefb',roughness:.06,transparent:true,opacity:.26,depthWrite:false}))
const skins={eyes:gloss,glass,loose:cloth,arm:cloth,trick:near}

// Every pirate of one color shares its clay.
const made=new Map(),own=new WeakMap()
let looks=0
const id=recipe=>{if(!own.has(recipe))own.set(recipe,++looks);return own.get(recipe)}
function template(recipe,color,close){
  const key=[id(recipe),color,close].join()
  if(!made.has(key)){
    const t=sculpt(recipe,color,close)
    for(const p of t.parts)keep(p.geometry)
    made.set(key,t)
  }
  return made.get(key)
}
// The full versions are made one at a time and a piece at a time, so a crowd
// never stops the game. Whoever asks helps to finish the one under way.
let ready=0,job=null
const waiting=(recipe,color)=>{
  const key=[id(recipe),color,true].join()
  if(!made.has(key)&&performance.now()>=ready){
    job??={key,steps:sculpting(recipe,color,true)}
    const now=job
    // One that cannot be made says so once, and the next one gets its turn.
    job=null
    const {done,value}=now.steps.next()
    if(done){for(const p of value.parts)keep(p.geometry);made.set(now.key,value)}else job=now
    ready=performance.now()+20
  }
  return made.get(key)??null
}
// While you stand still, the people round about are made ready.
const stood={x:0,z:0,time:0,since:0}
function still(you,time){
  if(time!==stood.time){
    if(abs(you.x-stood.x)+abs(you.z-stood.z)>.02||time<stood.since)stood.since=time
    stood.x=you.x;stood.z=you.z;stood.time=time
  }
  return time-stood.since>.7
}

let snore
function zzz(){
  if(!snore){
    const b=bench(1);for(const [x,y,s] of [[0,0,.6],[11,17,.85],[27,38,1.15]])b.roll('#fbf5e6',[[-7*s+x,7*s+y,0,2*s],[7*s+x,7*s+y,0,2*s],[-7*s+x,-7*s+y,0,2*s],[7*s+x,-7*s+y,0,2*s]],{m:9,n:6})
    snore=keep(b.finish());snore.scale(.01,.01,.01);snore.setAttribute('color',snore.attributes.dye)
  }
  return snore
}

function dye(value){
  if(value?.isColor)return '#'+value.getHexString()
  if(Number.isInteger(value)&&value>=0&&value<=0xffffff)return '#'+value.toString(16).padStart(6,'0')
  if(typeof value!=='string')return
  const name=value.trim().toLowerCase()
  if(Object.hasOwn(clay.colors,name))return clay.colors[name]
  if(Object.hasOwn(T.Color.NAMES,name)||/^(#([\da-f]{3}|[\da-f]{6})|(rgb|hsl)\([\d\s.,%]+\))$/.test(name))return '#'+new T.Color(name).getHexString()
}
const stops=list=>(Array.isArray(list)?list:[]).map(p=>Array.isArray(p)?p:[p?.x,p?.z]).map(p=>p.map(Number)).filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]))
const words=says=>[typeof says==='function'?says():says].flat().filter(l=>l!==undefined&&l!==null&&l!=='').map(String)
const turnTo=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k

let born=0
function character(name,options={}){
  const recipe=options.look?.act&&(options.look.clay||options.look.beast)?{says:['Hello!'],title:'Neighbor',color:'#14a096',...options.look}:cast[name],color=dye(options.color)??recipe.color,thing=new T.Group(),me=++born
  const source=options.look?.act?options.look:recipe,far=template(source,color,false),beat=me*1.7%9
  const node=(parent,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
  const pose=node(thing),figure=node(pose),torso=node(figure,0,far.waist,0),r={pose,figure,torso,legs:[],armR:node(torso),armL:node(torso),eyes:node(torso),loose:node(recipe.glide?figure:torso),trick:node(pose)}
  r.loose.rotation.order='YXZ'
  const base=tall*(recipe.scale??1),raise=recipe.raise??0,rest=far.rest
  for(let i=0;i<(recipe.clay?2:recipe.beast.legs?.length??0);i++)r.legs.push(node(figure))
  pose.scale.setScalar(base);r.trick.visible=false
  const mesh=(parent,p)=>{const m=new T.Mesh(p.geometry,p.kind==='far'?plain:skins[p.kind]??near);m.castShadow=m.receiveShadow=p.kind!=='glass';if(p.kind==='glass')m.renderOrder=2;parent.add(m);return m}
  const distant=mesh(figure,far.parts[0]),full=[]
  let close=false,sleepers=null
  const dress=t=>{
    let leg=0,arm=0
    for(const p of t.parts){
      const [x,y,z]=p.pivot,o=p.kind==='leg'?r.legs[leg++]:p.kind==='arm'?[r.armR,r.armL][arm++]:r[p.kind]??torso
      if(p.kind==='leg'||(p.kind==='loose'&&recipe.glide))o.position.set(x,y,z)
      else if(p.kind!=='trick'&&o!==torso)o.position.set(x,y-t.waist,z)
      const m=mesh(o,p);if(p.kind!=='trick')full.push(m)
    }
    r.home=r.loose.position.clone()
  }
  r.home=r.loose.position.clone()

  let once=false,then=null,says=options.says,line=0,home=null,facing=null,walk=stops(options.route),at=0,pause=me%3,speed=0,stride=0,side=me%2?1:-1,trail=null,last=-1,quiet=3+me*2.3%6,start=-1,awake=0,greeted=0
  const does=jobs.includes(options.does)?options.does:'',long=recipe.long??2.6
  const title=options.name===undefined||options.name===''?recipe.title:String(options.name)
  Object.assign(thing,{
    name:title,label:'Talk to '+title,shy:does==='follow',
    // Their own move, right now.
    play(){if(start<0)start=0;return thing},
    talk(from){
      if(from&&does!=='dance')facing=atan2(from.x-thing.position.x,from.z-thing.position.z)
      if(does==='sleep'&&awake<=0){awake=6;return 'Zzz... huh? What? I was not sleeping!'}
      awake=6;pause=max(pause,3.5);thing.play()
      let lines=[];try{lines=words(says)}catch(e){console.warn('[characters] '+title+' cannot say that: '+e.message)}
      if(!lines.length)lines=recipe.says
      return lines[line++%lines.length]
    },
    go(x,z,turn){
      const path=stops(Array.isArray(x)?x:[[x,z]])
      if(Array.isArray(x))turn=z
      if(path.length){walk=path;at=0;pause=0;once=true;then=Number.isFinite(turn)?turn:null}
      return thing
    },
    get walking(){return once&&at<walk.length},
    say(...lines){says=lines.flat();line=0;return thing},
    remove(){thing.removeFromParent()},
    update(dt,time,{camera,hero}={}){
      const p=thing.position,you=hero?.position??hero
      home??={x:p.x,z:p.z,turn:thing.rotation.y}
      const size=thing.scale.x||1,gap=you?hypot(you.x-p.x,you.z-p.z):99
      dt=min(dt,.1)
      // Where to go.
      let goal=null,fast=1.25
      if(does==='follow'&&you){
        // Beside you, not between you and the camera, and further out the bigger they are.
        trail??={x:you.x,z:you.z,ax:0,az:-1}
        const mx=you.x-trail.x,mz=you.z-trail.z,m=hypot(mx,mz)
        if(m>.3){trail.ax=mx/m;trail.az=mz/m;trail.x=you.x;trail.z=you.z}
        const out=1.2+size*(recipe.scale??1)+me%3*.7,over=(p.z-you.z)*trail.ax-(p.x-you.x)*trail.az
        if(abs(over)>.8)side=sign(over)
        const x=you.x-trail.az*side*out,z=you.z+trail.ax*side*out,d=hypot(x-p.x,z-p.z)
        if(gap>60){p.x=x;p.z=z}else if(d>(speed>0?.25:1.4)){goal=[x,z];fast=min(7,1.2+d*1.6)}
      }
      else if(walk.length&&(does!=='sleep'||awake>0)){if(pause>0)pause-=dt;else if(!once||at<walk.length)goal=walk[at%walk.length]}
      if(goal&&does!=='follow'&&gap<1.5*size&&abs(atan2(sin(atan2(you.x-p.x,you.z-p.z)-thing.rotation.y),cos(atan2(you.x-p.x,you.z-p.z)-thing.rotation.y)))<1)goal=null
      let want=facing
      if(goal){
        const x=goal[0]-p.x,z=goal[1]-p.z,d=hypot(x,z)
        if(d<(once&&at<walk.length-1?.6:.15)&&does!=='follow'){at++;if(!once)pause=walk.length>1?.8+(me*7+at*3)%4*.7:1e9;if(once?at===walk.length:walk.length===1)home={x:p.x,z:p.z,turn:then??thing.rotation.y}}
        else{
          want=atan2(x,z);facing=null
          speed+=(fast-speed)*min(1,dt*5)
          const s=min(d,speed*dt);p.x+=x/d*s;p.z+=z/d*s
        }
      }else speed=0
      if(want===null&&you&&!goal&&gap<(does==='guard'?9:4.5)*size&&does!=='dance'&&does!=='sleep')want=atan2(you.x-p.x,you.z-p.z)
      else if(want===null&&!goal&&(!walk.length||(once&&at>=walk.length))&&does!=='follow')want=home.turn+(does==='guard'?sin(time*.5+beat)*.7:0)
      if(want!==null)thing.rotation.y=turnTo(thing.rotation.y,want,1-Math.exp(-dt*7))
      if(facing!==null&&(awake<=0||goal))facing=null
      stride+=speed*dt;awake-=dt
      if(start>=0&&(start+=dt)>long)start=-1
      // The full version is for close by.
      let away=30
      if(camera){const e=camera.matrixWorld.elements,o=thing.matrixWorld.elements;away=hypot(e[12]-o[12],e[13]-o[13],e[14]-o[14])/size}
      const limit=(small?13:24)*(recipe.scale>1?1.3:1)
      if(away<limit*(close?1.12:1)){
        if(!close){const t=full.length?true:waiting(source,color);if(t){if(t!==true)dress(t);close=true}}
      }else{
        close=false
        if(!full.length&&away<70&&you&&still(you,time))waiting(source,color)
      }
      distant.visible=!close;for(const m of full)m.visible=close
      if(away>90)return
      // Twelve poses a second, like a stop-motion film.
      const step=floor(time*12);if(step===last)return
      last=step
      const t=step/12+beat
      if(!does||does==='wave'||does==='guard'){if(gap<13&&speed===0&&(quiet-=1/12)<0){quiet=7+(me*5+step)%50/10;thing.play()}}
      act(t,gap)
    }
  })
  function act(t,gap){
    const asleep=does==='sleep'&&awake<=0,going=min(1,speed/1.2),swing=sin(stride*(speed>3?4.4:6.2)/(recipe.scale??1))*going,float=recipe.slide||recipe.glide
    pose.position.set(0,raise*base,0);pose.rotation.set(going*.05,0,0);figure.rotation.y=recipe.yaw??0;pose.scale.setScalar(base);figure.visible=true;figure.scale.set(1,1,1)
    const breath=1+sin(t*(asleep?1.5:2.6))*(asleep?.05:.022)
    torso.rotation.set(0,sin(t*.7)*.05,swing*(float?.03:.11)+sin(t*1.3)*.025);torso.scale.set(1/Math.sqrt(breath),breath,1/Math.sqrt(breath))
    torso.position.y=far.waist+abs(swing)*(float?0:.05);if(recipe.slide)pose.position.y+=abs(sin(stride*4))*going*.12
    r.legs.forEach((l,i)=>l.rotation.set((i===0||i===3?1:-1)*swing*(float?.05:.8),0,0))
    const [a,b]=rest,free=!recipe.held&&!recipe.pose,freeL=!recipe.heldL&&!recipe.poseL
    r.armR.rotation.set(a[0]+(free?-swing*.7:swing*.06),0,a[1]+sin(t*1.9)*.05);r.armL.rotation.set(b[0]+(freeL?swing*.7:0),0,b[1]-sin(t*1.9+1)*.05)
    r.eyes.scale.set(1,asleep||t%3.7<.17?.1:1,1)
    r.loose.position.copy(r.home);r.loose.rotation.set(0,-(recipe.yaw??0),0);r.trick.position.set(0,0,0);r.trick.rotation.set(0,0,0);r.trick.scale.set(1,1,1)
    recipe.idle?.(r,t)
    if(asleep){
      // Four legs fold up, two legs sit down and lean.
      if(r.legs.length>2){pose.position.y-=(far.waist-.13)*base;for(const l of r.legs)l.rotation.x=1.45*(r.legs.indexOf(l)<2?-1:1)}
      else if(!recipe.slide){pose.rotation.x=-.3;pose.position.y-=.05*base;for(const l of r.legs)l.rotation.x=-1.1}
      torso.rotation.z+=.16
      r.armR.rotation.z=min(r.armR.rotation.z,.5)
      if(!sleepers){sleepers=new T.Mesh(zzz(),plain);sleepers.scale.setScalar(base);thing.add(sleepers)}
      sleepers.position.set(.35*base,(far.height+.15+sin(t*1.5)*.06)*base,.2);sleepers.rotation.z=sin(t*1.5)*.12
    }
    if(sleepers)sleepers.visible=asleep
    if(does==='dance'){
      const k=t*6.4,bar=floor(t/2.4)%3
      pose.position.y+=abs(sin(k))*.14*base;torso.rotation.z+=sin(k)*.18;pose.rotation.y+=bar===2?(t/2.4%1)*tau:sin(k/2)*.35
      r.armL.rotation.z-=bar===1?1.9+sin(k*2)*.3:.6+sin(k)*.5;r.armR.rotation.z+=bar===0?.7+sin(k)*.5:.4
      r.legs.forEach((l,i)=>l.rotation.x=sin(k+i%2*PI)*.55);r.loose.rotation.z+=sin(k)*.2
    }
    if(does==='wave'||(!does&&start<0&&gap<6&&gap>2.2&&speed===0))r.armL.rotation.set(0,0,-2.45+sin(t*9)*.3)
    if(does==='guard'&&gap<4&&start<0){torso.rotation.x-=.1;torso.scale.multiplyScalar(1.05);r.armL.rotation.set(-1.3,0,-.1)}
    const on=start>=0&&!asleep&&does!=='dance'
    r.trick.visible=on&&close
    if(on){const u=min(1,start/long);recipe.act(r,u,sin(u*PI)**.7,t)}
  }
  act(beat,99)
  return thing
}

export const blocks=characterNames.map(name=>{
  const r=cast[name],s=r.scale??1
  return {
    name,group:'characters',also:r.also,about:`A clay ${name} who ${r.about}`,
    options:{name:r.title,says:[...r.says],route:[],color:r.color,does:'',look:null},
    size:r.box??[1.6*s,2.1*s,1.5*s],moves:true,solids:()=>[],
    make:options=>character(name,options.look?{...options,...options.name===r.title&&{name:undefined},...options.color===r.color&&{color:undefined}}:options),
    use:{label:thing=>thing.label,run:(thing,tools)=>tools.say(`${thing.name}: ${thing.talk(tools.hero.position)}`),reach:3.4},
    update:(thing,dt,time,clock,tools)=>thing.update(dt,time,tools)
  }
})
