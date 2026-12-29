import * as T from './vendor/three.js'
import {daylight} from './daylight.js'
import {model} from './models.js'
import {movingModels} from './moving-models.js'
import {waterTaxiCrew} from './street-life.js'
import {grip} from './wardrobe.js'

const pi=Math.PI,tau=2*pi,sides=[-1,1]
const red='#ef5541',gold='#ffaf1e',ink='#142d4b'
const colors=['#21a995',red,gold,'#5295ab','#93d4c2','#ba4c48']

export function flotilla(area,cove=false){
  const boats=Array.from({length:7},(_,i)=>({
    // Mix pairs and single kayaks on a circuit through the moorings.
    crew:waterTaxiCrew((cove?162:130)+i,i%3===0?[[-1.423,0,pi*.5,'paddle'],[1.046,0,pi*.5,'paddle']]:[[0,0,pi*.5,'paddle']])
  }))
  const oars=boats.flatMap(q=>q.crew)
  for(const p of oars)p.stature*=.739
  const hulls=movingModels(boats,({crew},i,p)=>{
    const k=crew.length===2?8.121:6.161
    p('hull',colors[(i+1)%6],0,.227,0,k,.823,1.661)
    p('ball',ink,0,.561,0,k*.613,.164,1.279)
    p('soft',gold,k*.39,.505,0,.751,.143,.679)
    for(const side of sides)p('ball','#cef5e9',-k*.51,.043,side*.812,k*.497,.063,.132,0,side*.249)
  })
  const paddles=movingModels(oars,(_,i,p,b)=>{
    b(ink,[0,0,-2.19],[0,0,2.19],.115)
    for(const s of sides)p('ball',i%2?gold:red,0,0,s*1.996,.27,.55,1.24)
  })
  area.add(hulls.group,paddles.group)
  const step=new T.Matrix4(),orientation=new T.Euler()
  function update(t,escorting=false){
    for(const [i,q] of boats.entries()){
      const u=i*tau/7+t*.174+.081*Math.sin(i*2.87)
      q.x=(cove?19.13:24.5)*Math.sin(u)
      q.z=(cove?39.415:35.984)+4.501*Math.cos(u)+.837*Math.sin(2*u)
      // The club splits into smaller groups either side of the marked
      // channel while Robin is out. Keep blades clear of the player.
      if(escorting){
        const side=i%2?-1:1,theta=i*.5*tau/(side<0?3:4)+t*.218
        const rx=cove?10:6.62,rz=cove?6.74:5.36
        q.x=(cove?-16.68:side*15.82)+rx*Math.sin(theta)
        q.z=(cove?side*8.27+52.734:35.369)+rz*Math.cos(theta)
        q.yaw=Math.atan2(rz*Math.sin(theta),rx*Math.cos(theta))
      }
      q.y=-.813+.079*Math.sin(2.37*t+i)
      q.yaw=Math.atan2(4.501*Math.sin(u)-1.674*Math.cos(2*u),(cove?19.13:24.5)*Math.cos(u))
      q.transform.makeRotationY(q.yaw).setPosition(q.x,q.y,q.z)
      for(const p of q.crew){
        const a=t*3.116+p.seed*13
        step.makeRotationFromEuler(orientation.set(.609*Math.sin(a),.463*Math.cos(a),0,'YXZ'))
        p.transform.copy(q.transform).multiply(step.setPosition(p.x+grip(p),.548+.828*p.stature,0))
      }
    }
    hulls.update();paddles.update()
  }
  function populate(extras,n,z0,a){
    const c=Math.cos(a),s=Math.sin(a)
    for(const q of boats){
      const yaw=a+q.yaw
      const x=n+q.x*c+q.z*s,z=z0+q.z*c-q.x*s
      for(const p of q.crew)
        extras.show(p,x+p.x*Math.cos(yaw),q.y+.548-p.stature*1.447,z-p.x*Math.sin(yaw),yaw+p.angle)
    }
  }
  return {update,populate}
}

// Distances are in the actual shore scene. Both bows fit through the
// narrowest part of the arch, including the return in the smaller tunnel.
export function paddleRoute(cove){
  const path=cove?[
    [-3,34],[2.91,43.73],[7.739,51.16],[8.982,62.34],[9.612,74.51],
    [14.366,84.681],[23.11,85.379],[28.93,75.349],[29.781,62],
    [30.25,48.31],[26.81,40.739],[17.2,38.33],[4,36.4],[-6,35.911]
  ]:[
    [2.21,30.8],[-.263,41.32],[.603,56.349],[2.57,68.4],[4.021,80.97],
    [9.671,94.613],[8.776,105.203],[-1.076,110.209],[-9.251,104.052],[-9.395,94.331],[-4.612,81.89],
    [-2.538,67.33],[.083,53.21],[-.817,44.227],[2.671,31.884]
  ]
  return new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z)))
}

// A closed deck with a recessed cockpit, tapered at both ends. Each color
// is its own strip of clay, swollen in the middle and pinched at the seams.
function tandemHull(){
  const section=[[0,-.428,'#175067'],[.72,-.134,'#db3519'],[.933,.234,'#fc5724'],
    [1,.366,'#fffbdc'],[.993,.473,'#e4371a'],[.931,.643,'#ffae0e'],
    [.759,.711,'#ffd548'],[.707,.625,'#1f475b'],[.62,.413,'#243849'],[0,.379]]
  const pos=[],tint=[],faces=[],color=new T.Color()
  function point(i,j,s){
    const u=i/14,tip=Math.abs(u),[width,height]=section[j]
    const rim=1-.113*u*u-.887*Math.pow(tip,3.593)
    const recess=j<6?1:1-T.MathUtils.smoothstep(tip,.694,.916)
    return [u*4.592,.219*tip**3+T.MathUtils.lerp(.672,height,recess),width*s*rim]
  }
  for(const s of sides)for(let j=0;j<section.length-1;j++)for(let i=-14;i<=14;i++){
    color.set(j>=6&&Math.abs(i)>10?gold:section[j][2])
    const a=point(i,j,s),b=point(i,j+1,s)
    const w=b[2]*s-a[2]*s,h=b[1]-a[1],l=Math.hypot(w,h)||1
    const swell=j<6?Math.min(.055,l*.2)*(1-(i/14)**4):0
    for(const [f,out] of [[0,0],[.25,.8],[.5,1],[.75,.8],[1,0]]){
      const lump=out*swell*(1+.3*Math.sin(i*1.9+j*2.3+s))
      pos.push(a[0],a[1]+h*f-w/l*lump,a[2]+(b[2]-a[2])*f+s*h/l*lump)
      tint.push(color.r,color.g,color.b)
    }
    if(i>-14)for(let k=0;k<4;k++){
      const o=pos.length/3-5+k,q=o-5
      faces.push(...s>0?[q,o,o+1,q,o+1,q+1]:[q,o+1,o,q,q+1,o+1])
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  mesh.setIndex(faces)
  mesh.computeVertexNormals()
  return mesh
}
let shell,finish

export function harborPaddle(area,cove){
  const path=paddleRoute(cove),length=path.getLength()
  const kayak=model((p,b)=>{
    for(const s of sides){
      p('soft',ink,s*1.43,.541,0,.997,.252,1.196)
      p('soft',ink,s*1.43-.398,.909,0,.161,.501,1.116,0,0,.201)
      b(ink,[3.238,.786,s*.411],[3.854,.857,-s*.359],.095)
      b(ink,[-3.099,.748,s*.421],[-2.618,.733,-s*.408],.095)
      for(let i=0;i<5;i++)p('ball','#c0f6f1',-2.65-i*.978,.052,s*(1.102+i*.329),
        3.224+i*.374,.059,.197-i*.018,0,s*.298)
    }
    p('soft','#55bdd3',-2.82,.566,0,.765,.292,.759)
    p('cyl',ink,-3.564,.814,0,.623,.122,.623)
    p('cyl','#69b4b1',-3.564,.877,0,.507,.094,.507)
    p('ball','!#fff3d1',4.103,.852,0,.219,.144,.247)
  })
  shell??=tandemHull();finish??=daylight('hull')
  const skin=new T.Mesh(shell,finish)
  skin.receiveShadow=true
  kayak.add(skin)
  area.add(kayak)
  const blades=sides.map((side,j)=>{
    const oar=model((p,b)=>{
      b(ink,[0,0,-2.384],[0,0,2.384],.128)
      for(const s of sides){
        p('ball',j?'#23b0ae':red,0,0,s*2.34,.29,.6,1.36)
        p('cyl','#f4f8e5',0,0,s*1.663,.2,.15,.2,pi/2)
        b('#ffd852',[0,0,s*.232],[0,0,s*.718],.165)
      }
    })
    kayak.add(oar)
    return oar
  })
  kayak.traverse(m=>m.castShadow=false)
  const robin={profile:6,stature:.844,width:1,shade:0,seed:.149,section:'boat',pose:'paddle',pace:0,gait:0}
  let friend,passenger,first
  function view(progress,t,mode,mobile,guest){
    if(friend!==guest){
      friend=guest
      passenger=guest&&{...guest,id:undefined,section:'boat',pose:'paddle',stature:guest.stature*.796,pace:0,gait:0}
    }
    first=mode===1
    kayak.visible=true
    path.getPointAt(progress,kayak.position)
    const pos=kayak.position,dir=path.getTangentAt(progress)
    const bob=Math.sin(t*2.193)
    pos.y=-.763+.069*bob
    kayak.rotation.y=Math.atan2(-dir.z,dir.x)
    for(const [i,p] of [robin,passenger].entries()){
      const oar=blades[i]
      oar.visible=!!p&&!(i===0&&first)
      if(!p)continue
      const a=t*3.116+p.seed*13
      p.x=i?-1.43:1.43
      oar.position.set(p.x+grip(p),.724+.828*p.stature,0)
      oar.rotation.set(.609*Math.sin(a),.463*Math.cos(a),0,'YXZ')
    }
    // Sample the route behind the stern for a camera that stays inside
    // the tunnel on bends. Extrapolate backwards over the beach at launch.
    function offset(metres){
      const p=progress+metres/length
      if(p<0||p>1)return pos.clone().addScaledVector(dir,metres)
      return path.getPointAt(p)
    }
    if(first){
      const eye=offset(1.83),aim=offset(13)
      eye.y=1.196+.038*bob;aim.y=1.254
      return [eye,aim]
    }
    if(mode===2){
      const eye=pos.clone().add(new T.Vector3(mobile?-9:-23,mobile?41:31,-21))
      return [eye,pos.clone()]
    }
    const back=mobile?14.263:12.831
    const eye=offset(-back).lerp(pos.clone().addScaledVector(dir,-back),mobile?.79:.687)
    eye.sub(pos).setLength(back).add(pos)
    const aim=offset(mobile?1.034:2.261)
    eye.y=(mobile?4.03:3.637)+.035*bob
    aim.y=1.286
    return [eye,aim]
  }
  function populate(extras,n,z0,a){
    if(!kayak.visible)return
    const pos=kayak.position,yaw=a+kayak.rotation.y,c=Math.cos(a),s=Math.sin(a)
    const x=n+pos.x*c+pos.z*s,z=z0+pos.z*c-pos.x*s
    for(const p of [robin,passenger]){
      if(!p||first&&p===robin)continue
      extras.show(p,x+p.x*Math.cos(yaw),pos.y+.724-p.stature*1.447,z-p.x*Math.sin(yaw),yaw+pi/2)
    }
  }
  return {view,populate,hide(){kayak.visible=false}}
}
