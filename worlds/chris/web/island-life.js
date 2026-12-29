import * as T from './vendor/three.js'
import {ferryPoint} from './island-guide.js'
import {islandCrowd} from './island-crowd.js'
import {canalBoats} from './island-stops.js'
import {movingModels} from './moving-models.js'
import {setDetail} from './models.js'

const palette=['#f9bf46','#fdf1db','#40bcaf','#df5238','#89bcc9','#f6f1e3','#f56846','#ffae3d','#9174ba','#efdee6','#195c75']
const glass='#203748',cargo=['#a8452f','#2f6276','#c99a3c','#6f7f7a','#d6d0c2']
const frac=n=>n-Math.floor(n)
const random=i=>frac(Math.sin(i*31.616)*7616.71)
const tau=Math.PI*2

// Road samples are already draped over the hills. Interpolating the samples
// also lets a car keep its lane on both sides of a bridge or sharp bend.
function streetTraffic(scene,roads){
  const travelers=[]
  for(const [j,path] of roads.streets.entries()){
    const n=Math.max(2,Math.ceil(path.length/(j?18:22)))
    for(const sign of [1,-1])for(let i=0;i<n;i++){
      const k=travelers.length
      const bus=k%13===2
      travelers.push({path,bus,sign,offset:(i+.62*random(k+7))/n,
        scale:j?.743:.906,lane:sign*(j?.41:.596),speed:j?2.722+random(j)*1.297:5.16})
    }
  }
  const {group,update}=movingModels(travelers,({bus},i,p)=>{
    const c=palette[(i*13+Math.floor(i/3))%palette.length],w=bus?3.31:2.21
    p('box:paint',c,0,.33,0,w,.36,.92)
    p('box:glass',glass,-.05,.62,0,w-(bus?.08:.85),.3,.84)
    p('box:paint',c,-.05,.79,0,w-(bus?.06:1),.05,.86)
    for(const j of [-1,1])p('box:paint','#1d1f22',j*w*.3,.16,0,.36,.3,.96)
    p('box','!#fff9ca',w*.5,.36,0,.04,.09,.7)
    p('box','!#e23c2c',-w*.5,.36,0,.04,.07,.74)
  })
  scene.add(group)
  const e=new T.Euler(),v=new T.Vector3(),m=new T.Vector3()
  return t=>{
    for(const {transform,path,sign,lane,speed,scale,offset} of travelers){
      const last=path.length-1
      const f=(offset+t*speed/last)%(path.closed?1:2)
      const u=(f>1?2-f:f)*last
      const dir=sign*(f>1?-1:1)
      const r=sign>0?u:last-u,k=Math.min(last-1,Math.floor(r))
      const q=path[k],next=path[k+1]
      const yaw=-Math.atan2(next.z-q.z,next.x-q.x)
      const grade=Math.atan((next.y-q.y)/1.22)
      v.lerpVectors(q,next,r-k)
      const shift=lane*(f>1?-1:1)
      v.x+=shift*Math.sin(yaw);v.z+=shift*Math.cos(yaw);v.y+=.06
      transform.makeRotationFromEuler(e.set(0,yaw+(dir<0?Math.PI:0),grade*dir,'YXZ'))
        .scale(m.setScalar(scale)).setPosition(v)
    }
    update()
  }
}

function seaTraffic(scene){
  const fleet=Array.from({length:21},(_,i)=>({
    convoy:i%4===1,lane:3.77+random(i+717)*24.25,phase:(i+random(i+173)*1.2)/21
  }))
  const {group,update}=movingModels(fleet,({convoy},i,p,b)=>{
    const c=palette[(i*7+2)%palette.length]
    if(convoy){
      p('hull','#2d4250',0,.163,0,7.911,1.1,2.3)
      p('box:paint','#eeeae0',-2.5,1.3,0,1.2,1.5,1.9)
      p('box:glass',glass,-2.5,1.7,0,1.24,.34,1.94)
      for(let j=-1;j<2;j++)for(const s of [1,-1])
        p('box:metalroof',cargo[(i+j+s+11)%5],j*1.5+.57,.9,s*.47,1.4,.62,.86)
    }else{
      p('hull','#f3f1ea',0,.16,0,4.2,.6,1.3)
      p('box:teak','#a97b50',-.2,.42,0,2.6,.05,.86)
      p('box:paint','#eeeae0',.1,.55,0,1.2,.26,.6)
      b('#d8dadb',[.062,.36,0],[.062,5.5,0],.06)
      p('sails','#f4efe2',0,.75,0,2.1,4.5,1,0,Math.PI)
      p('sails',i%3?'#f4efe2':c,.02,.75,0,1.5,3.5,1)
    }
  })
  setDetail(group,112)
  scene.add(group)
  const e=new T.Euler()
  function lane(u,d){
    const [x,z]=ferryPoint(u),len=Math.hypot(x,z)
    d+=4.89+4.55*Math.cos(4*tau*u+d*.17)
    return [x+x*d/len,z+z*d/len]
  }
  return t=>{
    for(const {transform,phase,lane:d,convoy} of fleet){
      const sign=convoy?1:-1
      const u=phase+t*(.0019+.000038*d)*sign
      const [x,z]=lane(u,convoy?d+8:d),[a,b]=lane(u+.00084*sign,convoy?d+8:d)
      const yaw=Math.atan2(z-b,a-x)
      transform.makeRotationFromEuler(e.set(Math.sin(t*2+phase*tau)*.061,yaw,0,'YXZ'))
        .setPosition(x,0,z)
    }
    update()
  }
}

export function islandLife(scene,roads){
  const drive=streetTraffic(scene,roads),sail=seaTraffic(scene),stroll=islandCrowd(scene,roads,palette.map(c=>new T.Color(c)))
  const hum=canalBoats(scene,roads)
  return t=>{drive(t);sail(t);stroll(t);hum(t)}
}
