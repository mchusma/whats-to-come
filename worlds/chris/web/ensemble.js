import * as T from './vendor/three.js'
import {evening,sunlight,patch,shadowMaterial} from './daylight.js'
import {pauseWalker,resumeWalker} from './street-life.js'
import {creature} from './people.js'
import {makeGear,equipment,carryTreat} from './outings.js'
import {design,fitting,hip,chair} from './wardrobe.js'
import {props,propGeometry} from './creature-props.js'
import {creatureVertex,creatureFragment,shadowVertex,gearVertex,gearFragment} from './puppet.js'
import {basics,citizen,streetShadow,shelter} from './cast.js'
import {feel,gale,struck,hurried,hasty,splashes,canopy,wrapped} from './moods.js'

const poses={walk:0,chat:1,wave:2,sit:3,dance:4,wait:5,hands:6,jog:7,skate:8,pup:9,surf:10,balloon:11,meeting:12,paw:13,paddle:14,carve:15,reel:16,blade:17,banana:18,pennant:19,offer:22}
// Three ways to fill a batch: a body, its shadow, or something it carries.
function batch(geometry,material,capacity,kind){
  // Bodies share their points between scenes, but not the crowd's own lists.
  const g=new T.BufferGeometry()
  for(const [name,a] of Object.entries(geometry.attributes))g.setAttribute(name,a)
  g.setIndex(geometry.index)
  const mesh=new T.InstancedMesh(g,material,0)
  mesh.frustumCulled=false
  mesh.count=0
  // Everything about one figure sits side by side in one list, so a batch is
  // sent to the card in one go.
  const body=kind==='body',each=kind==='gear',wide=body?31:each?37:25
  const row=new Float32Array(capacity*wide),list=new T.InstancedInterleavedBuffer(row,wide).setUsage(T.DynamicDrawUsage)
  const part=(size,from)=>new T.InterleavedBufferAttribute(list,size,from)
  mesh.instanceMatrix=part(16,0)
  g.setAttribute('motion',part(4,16));g.setAttribute('trait',part(4,20));g.setAttribute('mien',part(1,24))
  if(body){mesh.instanceColor=part(3,25);g.setAttribute('tint2',part(3,28))}
  if(each)['shoulder','build','fit'].forEach((n,i)=>g.setAttribute(n,part(4,25+i*4)))
  function put(p,x,y,z,angle,scale,lift=0,at){
    const i=mesh.count++,d=design(p)
    const a=row,k=i*wide
    const c=Math.cos(angle)*scale,s=Math.sin(angle)*scale
    if(p.basis){
      const m=p.basis.elements
      for(let col=0;col<3;col++)for(let row=0;row<3;row++)
        a[k+col*4+row]=m[col*4+row]*scale*(col===0?p.width:1)
    }else{
      a[k]=p.width*c;a[k+2]=-p.width*s
      a[k+5]=scale
      a[k+8]=s;a[k+10]=c
      a[k+1]=a[k+4]=a[k+6]=a[k+9]=0
    }
    a[k+12]=x;a[k+13]=y;a[k+14]=z;a[k+15]=1
    // The integer selects the action. The fraction controls an overlaid
    // wave or how far to reach across the counter, including the shadow.
    a[k+16]=p.seed;a[k+17]=p.pace;a[k+18]=p.gait*3.2/(scale*180)+3.314
    a[k+19]=(p.waveToRobin?2:p.exchange||poses[p.pose])+(p.serve||lift)*.99
    const t=d.trait
    a[k+20]=t[0];a[k+21]=t[1];a[k+22]=t[2];a[k+23]=p.canopy?1:t[3]
    a[k+24]=p.mien||0
    if(body){
      const u=d.tone,v=d.second
      a[k+25]=u.r;a[k+26]=u.g;a[k+27]=u.b;a[k+28]=v.r;a[k+29]=v.g;a[k+30]=v.b
    }
    if(each){
      const {shoulder,build}=basics(d),f=fitting(d,at)
      shoulder.value.toArray(a,k+25);build.value.toArray(a,k+29)
      for(let n=0;n<4;n++)a[k+33+n]=f[n]
      if(at==='canopy')a[k+34]=p.canopy*1.12
    }
  }
  function flush(){
    if(!(mesh.visible=mesh.count>0))return
    list.clearUpdateRanges()
    list.addUpdateRange(0,wide*mesh.count)
    list.needsUpdate=true
  }
  return {mesh,put,flush,capacity}
}

const busyHands=new Set(['sit','hands','paddle','reel','offer','dance','skate','carve','jog'])

// World-space instances keep the batch count independent of the number of
// blocks. Only visitors in the camera cone are written to GPU buffers.
export function ensemble(scene,camera){
  const bounds=new T.Vector2()
  const clock={value:0},coastSun={value:sunlight}
  const reach={value:1}
  const uniforms={...evening,gale,struck,hurried,clock,coastSun,reach,haze:{value:scene.fog.color},range:{value:bounds}}
  const batches=[],bodies=new Map(),shadows=new Map(),carried=new Map()
  function store(map,key,make){
    let b=map.get(key)
    if(!b){
      map.set(key,b=make())
      batches.push(b);scene.add(b.mesh)
    }
    return b
  }
  // One batch for each outline and level of detail. Only the ones in view
  // are drawn, and nothing is modelled before somebody needs it.
  const body=(d,level,player)=>store(bodies,d.shape+level+(player?'!':''),()=>batch(creature(d.shape,level),new T.ShaderMaterial({
    vertexShader:creatureVertex,fragmentShader:creatureFragment,uniforms:{...uniforms,...basics(d)},
    defines:player?{RELIEF:1,PLAYER:1}:level?{RELIEF:1}:{}}),player?1:[180,48,14][level],'body'))
  let shades=0
  const shade=d=>store(shadows,d.shape,()=>{
    const b=batch(creature(d.shape,0),new T.ShaderMaterial({
      transparent:true,depthWrite:false,stencilWrite:true,stencilRef:1,
      stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp,
      uniforms:{...evening,gale,struck,hurried,clock,coastSun,...basics(d)},vertexShader:shadowVertex,
      fragmentShader:'void main(){gl_FragColor=vec4(.041,.051,.115,.335);}'}),40,'shadow')
    b.mesh.renderOrder=-1
    return b
  })
  const gearClay=[0,1,2].map(fixture=>new T.ShaderMaterial({vertexShader:gearVertex,fragmentShader:gearFragment,
    uniforms:{...uniforms,fixture:{value:fixture}},defines:{RELIEF:1,EACH:1}}))
  const gear=(key,far=false)=>store(carried,key+(far?' far':''),()=>batch(makeGear(key,far),gearClay[0],32,'gear'))
  const worn=(key,level)=>store(carried,key+level,()=>batch(propGeometry(key,level),gearClay[props[key].at==='hand'?1:2],[64,24,8][level],'gear'))
  const brolly=gearClay[1].clone()
  Object.assign(brolly,{uniforms:gearClay[1].uniforms,defines:{...brolly.defines,BROLLY:1}})
  const umbrella=level=>store(carried,'brolly'+level,()=>batch(propGeometry('umbrella',level),brolly,[120,48,14][level],'gear'))
  const anchors=new T.InstancedMesh(patch,shadowMaterial,256)
  anchors.frustumCulled=false
  anchors.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const footprint=new T.Matrix4()
  function contact(x,y,z,angle,w,d){
    if(anchors.count>=anchors.instanceMatrix.count)return
    const c=Math.cos(angle),s=Math.sin(angle)
    footprint.set(w*c,0,d*s,x,0,1,0,y+.019,-w*s,0,d*c,z,0,0,0,1)
    anchors.setMatrixAt(anchors.count++,footprint)
  }
  scene.add(anchors)
  const stage=new T.Vector3(),screen=new T.Vector3()
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere()
  const visible=[],cast=[],local=[]
  let visitor,partner
  function greet(p){
    if(!main?.parent)return
    talking(false,clock.value)
    visitor=p
    pauseWalker(p,clock.value)
    partner=citizen(p.profile,true,p)
    partner.scale.setScalar(cell)
    const root=main.parent
    root.add(partner)
    partner.position.set(p.worldX,p.worldY,p.worldZ)
    root.worldToLocal(partner.position)
    partner.rotation.y=Math.atan2(main.position.x-partner.position.x,main.position.z-partner.position.z)
    if(p.canopy)shelter(partner,p.canopy*1.12)
    streetShadow(partner).material.uniforms.floorY.value=p.worldY+.02
  }
  function talking(active,t){
    if(active&&visitor){
      carryTreat(partner,visitor.pose==='banana'||visitor.offered||visitor.treatUntil>t)
      partner.userData.animate(t,0,0,false,false,0,1)
      return partner
    }
    if(visitor){
      resumeWalker(visitor,t)
      delete visitor.paw
      if(visitor.offered){
        visitor.treatUntil=t+12
        delete visitor.offered
      }
      partner.removeFromParent()
      for(const m of partner.children)m.material.dispose()
      visitor=partner=null
    }
  }
  // How far the street figures go, squared and in body heights. A packed
  // promenade draws the line closer, always at the same rank of the crowd.
  const ranks=new Float32Array(1024)
  // Two lines: who gets every thumb print, and who gets the plain far body.
  let farthest=900,most=70,limit=farthest,ranked=0,close=45
  let fine=10
  let count=0,cell,wide,hero,main,protectedCount=0,focus=0
  let known,contacts,companionId,greeting
  function waveFromBoat(call){greeting=call}
  function begin(t,scale,players,far=false,distance=0,friends,walkingWith){
    greeting=null
    companionId=walkingWith
    if(friends&&friends!==contacts){
      contacts=friends
      known=new Set(friends.map(p=>p.id))
    }
    focus=distance
    wide=far
    cell=scale
    bounds.set(scene.fog.near,scene.fog.far)
    clock.value=t
    feel(t)
    anchors.count=0
    for(const {mesh} of batches)mesh.count=0
    visible.length=local.length=count=ranked=shades=protectedCount=0
    // An upright phone has less room for detail and less power to draw it.
    const phone=camera.aspect<1
    farthest=phone?420:900;most=phone?34:70;fine=phone?6:10
    limit=Math.min(limit,farthest)
    reach.value=cell*Math.sqrt(close)*1.35
    camera.updateMatrixWorld()
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(matrix)
    sphere.radius=cell*1.24
    main=players?.get(0)
    hero=null
    if(!wide&&main?.visible){
      for(const a of players.values())if(a.visible){
        const q=cast[protectedCount]??=new T.Vector3()
        a.getWorldPosition(q)
        if(a===main)hero=q
        protectedCount++
      }
      if(visitor)partner.getWorldPosition(cast[protectedCount++]??=new T.Vector3())
    }
  }
  function emit(p,x,y,z,angle,d2){
    p.waveToRobin=false
    const pair=p.route?.pair
    const free=p.pose==='walk'||p.pose==='chat'||p.pose==='wait'
    const carrying=free&&p.treatUntil>clock.value
    const action=carrying?'banana':p.pose
    p.exchange=pair&&pair.left!==companionId&&pair.right!==companionId&&action==='walk'?(p.id===pair.left?20:21):0
    if(carrying)p.exchange=poses.banana
    if(p.pacer)p.exchange=23
    if(hero&&known?.has(p.id)&&free&&!carrying&&!p.pacer){
      const dx=hero.x-x,dz=hero.z-z
      if(dx*dx+dz*dz<cell*cell*11.66){
        p.waveToRobin=true
        if(!p.route)angle=Math.atan2(dx,dz)
      }
    }
    const d=design(p),{kind}=d,scale=p.stature*cell/180*d.size
    let level=wide||d2>=cell*cell*limit?0:d2<cell*cell*close||p.profile===6?2:1,b=body(d,level,p.profile===6)
    while(b.mesh.count>=b.capacity){
      if(!level)return
      b=body(d,--level)
    }
    let lift=0
    if(!carrying&&greeting?.interested(p)){
      const head=stage.set(x,y+scale*(kind.crown+28),z).project(camera)
      lift=greeting.answer(p,x,z,head)
      if(lift&&!p.route&&p.pose!=='sit'){
        const turn=Math.atan2(greeting.bow.x-x,greeting.bow.z-z)-angle
        angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*lift
      }
    }
    // Rain changes what is in their hands. Rides and boats have a roof.
    const wet=gale.value[0]>.12&&free&&!carrying&&!p.pacer&&p.section!=='boat'&&p.section!=='ride'
    const jumping=wet&&splashes(p)
    p.canopy=wet?canopy(p):0
    p.mien=(hasty(p)?4:0)+(p.canopy?1:jumping?2:0)
    b.put(p,x,y,z,angle,scale,lift)
    const extra=d.extra&&props[d.extra],carry=d.carry&&props[d.carry]
    if(p.canopy){
      let l=level,q=umbrella(l)
      while(q.mesh.count>=q.capacity&&l)q=umbrella(--l)
      if(q.mesh.count<q.capacity)q.put(p,x,y,z,angle,scale,lift,'canopy')
    }
    const pin=(key,at)=>{const q=gear(key);if(q.mesh.count<q.capacity)q.put(p,x,y,z,angle,scale,lift,at)}
    if(jumping&&!p.route&&gale.value[0]>.25&&d2<cell*cell*300)pin('splash')
    if(!p.pacer&&extra?.at!=='waist'&&action!=='paddle'&&d2<cell*cell*300&&wrapped(p))pin('scarf','neck')
    const wears=(name,{at})=>{
      if(at==='hand'&&(p.canopy||equipment[action]||busyHands.has(action)))return
      const q=worn(name,level)
      if(q.mesh.count<q.capacity)q.put(p,x,y,z,angle,scale,lift,at)
    }
    if(extra)wears(d.extra,extra)
    if(carry)wears(d.carry,carry)
    const prop=p.pacer?'bib':action
    if(equipment[prop]&&d2<cell*cell*640){
      const q=gear(prop,d2>cell*cell*60)
      if(q.mesh.count<q.capacity)q.put(p,x,y,z,angle,scale,0,'waist')
    }
    count++
    if(!p.station&&p.section!=='boat'&&p.section!=='ride'&&d2<cell*cell*462){
      const q=shade(d)
      if(shades<112&&q.mesh.count<q.capacity){q.put(p,x,y,z,angle,scale,lift);shades++}
      if(p.pose!=='sit'){
        contact(x,y,z,angle,scale*(kind.legs[0]*2+58),scale*(p.pose==='skate'?152:84+22*p.pace))
        if(p.pose==='pup'){
          const c=Math.cos(angle)*scale,s=Math.sin(angle)*scale
          contact(x+73*p.width*c+42*s,y,z-73*p.width*s+42*c,angle,scale*69,scale*92)
        }
      }
    }
  }
  function show(p,x,y,z,angle,interactive=false){
    if(p===visitor||p.id!==undefined&&(p.id===companionId||p.id===visitor?.id))return
    if(p.seated)y-=p.stature*cell*hip(design(p).kind)/180
    else if(p.pose==='sit'||p.pose==='hands'||p.pose==='paddle')y+=p.stature*cell*(chair-hip(design(p).kind))/180
    const center=sphere.center.set(x,y+p.stature*cell*.5,z)
    const d2=center.distanceToSquared(camera.position)
    // Keep the shot between two speakers clear even on a narrow screen.
    if(focus){
      const clear=focus+cell*1.509
      if(d2<clear*clear)return
    }
    if(d2>bounds.y*bounds.y||!frustum.intersectsSphere(sphere))return
    if(d2<cell*cell*farthest&&ranked<ranks.length)ranks[ranked++]=d2/(cell*cell)
    if(p.section==='ride'||wide||d2>cell*cell*165)return emit(p,x,y,z,angle,d2)
    p.worldX=x;p.worldY=y;p.worldZ=z;p.heading=angle
    p.d2=d2;p.interactive=interactive
    local.push(p)
  }
  const pet={pose:'meeting',profile:0,seed:0,shade:.3,width:1,pace:0,gait:0}
  function stopForDog(){
    if(!hero||visitor?.pose!=='pup'||!partner)return
    const friend=partner.getWorldPosition(stage)
    const at=screen.lerpVectors(hero,friend,.53)
    const c=camera.position
    const forward=Math.atan2(c.x-at.x,c.z-at.z)
    at.x+=Math.sin(forward)*cell*.215
    at.z+=Math.cos(forward)*cell*.215
    const look=Math.atan2(hero.x-at.x,hero.z-at.z)-.15
    const scale=visitor.stature*cell/180
    pet.seed=visitor.seed
    pet.pose=visitor.paw?'paw':'meeting'
    const h=gear('pup')
    if(h.mesh.count<h.capacity){
      h.put(pet,at.x,at.y,at.z,look,scale)
      contact(at.x,at.y,at.z,look,scale*73,scale*99)
    }
  }
  const compare=(a,b)=>Number(!!b.pacer)-Number(!!a.pacer)||Number(!!a.route)-Number(!!b.route)||a.id-b.id
  function finish(){
    const c=camera.position
    // Only the small, visible foreground needs personal space. Seated and
    // stationary groups have priority, moving people yield to them.
    // Keep the running club visible when crossing behind another local.
    local.sort(compare)
    const spacing=cell*.452
    crowd: for(let j=0;j<local.length;j++){
      const p=local[j],y=p.worldY,d2=p.d2
      let x=p.worldX,z=p.worldZ
      if(d2<cell*cell*3.838)continue
      if(p.route){
        for(let k=0;k<j;k++){
          const other=local[k]
          if(Math.abs(other.worldY-y)>cell*.3)continue
          const dx=x-other.worldX,dz=z-other.worldZ
          const dist=dx*dx+dz*dz
          if(dist>=spacing*spacing)continue
          const offset=spacing/Math.max(.013,Math.sqrt(dist))-1
          x+=dx*offset;z+=dz*offset
        }
      }
      for(let i=0;i<protectedCount;i++){
        const q=cast[i],hx=x-q.x,hz=z-q.z
        const r=hx*hx+hz*hz
        if(r>cell*cell*54||Math.abs(y-q.y)>cell)continue
        const vx=c.x-q.x,vz=c.z-q.z,mag=vx*vx+vz*vz
        const u=(vx*hx+vz*hz)/mag
        if((!p.pacer||q===hero)&&u>0&&u<1&&q.y+u*(c.y-q.y)<y+cell*1.06){
          const side=Math.abs(hx*vz-hz*vx)/Math.sqrt(mag)
          const width=cell*(.413+.119*u)
          if(side<width)continue crowd
        }
        const space=cell*.576
        if(r<space*space){
          if((!p.route&&!p.pacer)||r<.001){
            if(r<space*space*.781)continue crowd
          }
          else{
            const s=space/Math.sqrt(r)-1
            x+=hx*s;z+=hz*s
          }
        }
      }
      p.worldX=x;p.worldZ=z;p.height=p.stature*cell*design(p).kind.crown/180
      const near=d2<cell*cell*133
      emit(p,x,y,z,p.heading,d2)
      if(p.interactive&&near&&hero&&Math.hypot(x-hero.x,z-hero.z)<cell*5.47&&p.pose!=='sit'&&Math.abs(y-hero.y)<cell*.57)
        visible.push(p)
    }
    // Ease the line toward the budget. The relief has already faded there.
    const aim=ranks.subarray(0,ranked).sort()[most]??farthest
    limit+=(aim-limit)*(aim<limit?.3:.04)
    const line=ranked>fine?Math.min(45,ranks[fine]):45
    close+=(line-close)*(line<close?.3:.04)
    stopForDog()
    anchors.visible=anchors.count>0
    if(anchors.visible){
      anchors.instanceMatrix.clearUpdateRanges()
      anchors.instanceMatrix.addUpdateRange(0,anchors.count*16)
      anchors.instanceMatrix.needsUpdate=true
    }
    for(const b of batches)b.flush()
  }
  function pick(x,y,w,h){
    let nearest=Infinity,who
    for(const p of visible){
      if(p.d2>=nearest)continue
      stage.set(p.worldX,p.worldY,p.worldZ).project(camera)
      screen.set(p.worldX,p.worldY+p.height*1.09,p.worldZ).project(camera)
      const height=(screen.y-stage.y)*h*.5
      const cx=(stage.x+screen.x+2)*w*.25
      if(Math.abs(x-cx)>Math.max(9,height*.194)||y<(1-screen.y)*h*.5-3||y>(1-stage.y)*h*.5-height*.2)continue
      nearest=p.d2;who=p
    }
    return who
  }
  function nearby(){
    let closest=cell*1.265,person
    for(const p of visible){
      const gap=Math.hypot(hero.x-p.worldX,hero.z-p.worldZ)
      if(gap<closest){
        stage.set(p.worldX,p.worldY+p.height*.81,p.worldZ).project(camera)
        if(Math.abs(stage.x)>.96||Math.abs(stage.y)>.95)continue
        closest=gap;person=p
      }
    }
    return person
  }
  return {begin,show,finish,pick,greet,talking,nearby,waveFromBoat,get count(){return count},get neighbors(){return visible.length}}
}
