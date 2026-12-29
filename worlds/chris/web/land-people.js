// Neighbors in a built land: the ones with names, and the crowd behind them.
import * as T from './vendor/three.js'
import {clay} from '../../../shared/clay.js'
import {propNames} from './creature-props.js'
import {point} from './land-ground.js'

const tau=2*Math.PI
const random=i=>{const n=Math.sin(i*38.719+1.239)*13898.169;return n-Math.floor(n)}
const spots=route=>(Array.isArray(route)?route:[]).map(p=>Array.isArray(p)?p:[p?.x,p?.z]).filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]))

// A name nobody has heard of gets one from the list, always the same for that
// neighbor. Left out stays out, and '' means none.
const known=(value,names,salt,more=[])=>value===undefined||value===null?undefined:value===''?'':
  names.includes(value)||more.includes(value)?value:names[salt%names.length]
const shapes=Object.keys(clay.shapes),styles=Object.keys(clay.styles),hats=Object.keys(clay.hats),held=Object.keys(clay.props)
function dye(value){
  if(value?.isColor)return '#'+value.getHexString()
  if(Number.isInteger(value)&&value>=0&&value<=0xffffff)return '#'+value.toString(16).padStart(6,'0')
  if(typeof value!=='string')return
  const name=value.trim().toLowerCase()
  if(Object.hasOwn(clay.colors,name)||Object.hasOwn(T.Color.NAMES,name)||/^(#([\da-f]{3}|[\da-f]{6})|(rgb|hsl)a?\([\d\s.,%]+\))$/.test(name))return name
}
export function landPerson(i,options,guard){
  let {name='Neighbor',x=0,z=0,says=['Hello!'],route=[],color,shape,shirt,style,hat,holding}=options??{}
  const at=[...String(name)].reduce((n,c)=>n*31+c.charCodeAt(0)|0,i*97+7),salt=Math.abs(at%9973)
  shape=known(shape,shapes,salt);style=known(style,styles,salt+1)
  hat=known(hat,hats,salt+2,propNames);holding=known(holding,held,salt+3,propNames)
  // The cast looks at the hat first, so an empty one must not hide what is held.
  if(!hat&&holding)hat=undefined
  const [u,v]=point(+x||0,+z||0)
  return {
    id:'neighbor'+i,name:String(name),sprite:20+i,x:u,y:v,left:false,path:[],index:0,wait:2+i%4,moving:false,stride:0,
    route:spots(route).map(p=>point(...p)),action:'Talk to '+name,icon:'chat',line:0,
    says:typeof says==='function'?guard(says,name+' says'):[says].flat(),
    // The cast makes the creature. What is left out it picks from the seed.
    build:{id:500000+salt,role:'local',color:dye(color??shirt),shape:shape||undefined,style:style||undefined,hat,holding,profile:salt%6,shade:random(salt),seed:random(salt+3),
      stature:.94+random(salt+5)*.1,width:.94+random(salt+9)*.14}
  }
}

// n people spread around a loop of points, some each way.
export function strollers(group,n,loop){
  const points=spots(loop)
  if(!points.length)points.push([0,10])
  if(points.length===1)points.push([points[0][0]+6,points[0][1]])
  const legs=points.map((a,i)=>{
    const b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
    return {a,dx,dz,length,heading:Math.atan2(dx,dz)}
  }).filter(l=>l.length>.01)
  const total=legs.reduce((sum,l)=>sum+l.length,0)||1
  const cast=Array.from({length:Math.round(n)},(_,i)=>{
    const id=700000+group*1000+i,seed=random(id),speed=1.15+random(id+61)*.7
    return {id,seed,x:0,z:0,y:0,floor:0,angle:0,pose:i%9===4?'pup':'walk',role:'local',section:'land',
      profile:Math.floor(random(id+17001)*6),shade:random(id+21001),stature:.9+random(id+909)*.141,width:.89+random(id+117)*.265,
      pace:1,gait:speed,route:null,seated:false,way:i%2?-1:1,start:(i+random(id+5)*.7)/n*total,lane:.35+random(id+8)*.75,facing:null,held:0}
  })
  // Talking to someone stops them. The others keep walking.
  function walk(p,t,dt,held){
    if(held===p){p.held+=dt;p.pace=0;return p}
    let d=(p.start+(t-p.held)*p.gait*p.way)%total
    if(d<0)d+=total
    let leg=legs[0]
    for(const l of legs){leg=l;if(d<=l.length)break;d-=l.length}
    const u=Math.min(1,d/leg.length),want=leg.heading+(p.way<0?Math.PI:0)
    p.facing??=want
    p.facing+=Math.atan2(Math.sin(want-p.facing),Math.cos(want-p.facing))*(1-Math.exp(-dt*4))
    // Keep right, easing across at the corners.
    p.x=leg.a[0]+leg.dx*u-Math.cos(p.facing)*p.lane
    p.z=leg.a[1]+leg.dz*u+Math.sin(p.facing)*p.lane
    p.angle=p.facing%tau;p.pace=1
    return p
  }
  return {cast,walk}
}
