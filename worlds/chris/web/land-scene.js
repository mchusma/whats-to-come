// The country around a built land, its roads and signposts, the walking
// camera and everyone on foot. Inside the circle belongs to the family.
import * as T from './vendor/three.js'
import {foreground,streetShadow} from './cast.js'
import {model,discard} from './models.js'
import {showTreat} from './outings.js'
import {metres,mapPoint,allGates} from './neighborhood.js'
import {roadsFrom,places,stopOf} from './region.js'
import {coast,beyond,radius} from './land-ground.js'
import {release} from './land-host.js'
import {landscape,lite} from './land-terrain.js'
import {natureFor,timberSign} from './land-nature.js'

export const middle=-62
const tau=2*Math.PI,smooth=(dt,speed=6)=>1-Math.exp(-dt*speed),step=T.MathUtils.smoothstep
const random=i=>{const n=Math.sin(i*38.719+1.239)*13898.169;return n-Math.floor(n)}

// A land's surroundings: the beach and the sea to the south, the next lands
// west and east, and hills to the north where the middle of the island is.
// A neighborhood has no sea unless it asks: hills stand all round it.
export function country(id,shore=!Object.hasOwn(places,id)||places[id].coast){
  const gates=roadsFrom(id,shore)
  const salt=[...id].reduce((n,c)=>n+c.charCodeAt(0),0)
  const beside=(x,z)=>{
    let near=99
    for(const {d} of gates)if(x*d[0]+z*d[1]>0)near=Math.min(near,Math.abs(x*d[1]-z*d[0]))
    return near
  }
  const swell=(x,z)=>.5+.27*Math.sin(x*.037+salt)+.23*Math.sin(z*.043+x*.017-salt)
  function height(x,z){
    const s=shore?z-coast(x):-99,e=shore?beyond(x,z):Math.hypot(x,z)-radius
    // The sand dips under the water, and goes on down.
    if(s>-9)return s<0?-.03-.29*((s+9)/9)**1.4:Math.max(-5,-.32-.045*s)
    if(e<=0)return -.03
    const r=Math.hypot(x,z)||1,north=shore?step(-z/r,-.1,.62):.55+.3*Math.sin(Math.atan2(z,x)*2+salt),dry=1-step(s,-48,-9)
    // Roads leave through a wide dale, not a trench.
    const path=1-step(beside(x,z),4.6,13+Math.min(34,Math.max(0,e-6)*.9))
    const rim=1.5*step(e,0,8)*(.82+.18*Math.sin(Math.atan2(z,x)*13+salt))
    const hill=(5+13*swell(x,z))*(.42+1.05*north)*step(e,9,62)
    return -.03+(rim+hill)*dry*(1-path*(e<40?.93:.8))
  }
  return {gates,salt,height,beside,shore}
}
// What the next land over looks like from here, in its own haze.
function silhouette(p,b,to,x,z,where){
  const low=(u,v)=>where.height(u,v)-.4,color=stopOf(to).color
  if(to==='chris')for(let i=0;i<13;i++){
    const a=i*2.4,r=i?8+i*2.2:0,h=44-r*.95+random(i)*13,w=6+random(i+3)*3,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,y=low(u,v),turn=random(i+8)*.6
    const wall=['#e4d9c6','#cfd6d4','#d8c4a8','#eeeae0'][i%4]
    p(i%3?'box:frontage':'box:glass',i%3?wall:'#39606c',u,y+h/2,v,w,h,w,0,turn)
    p('box:concrete',wall,u,y+h+.3,v,w+.5,.6,w+.5,0,turn)
    p(i%2?'box:solar':'box:grass',i%2?'#16294a':'#5d8440',u,y+h+.75,v,w-1,.4,w-1,0,turn)
    if(i%3===0)for(let k=1;k<5;k++)p('box:concrete',wall,u,y+h*k/5,v,w+.9,.35,w+.9,0,turn)
  }else if(to==='newport'){
    const y=low(x,z)
    p('ring:paint','#e9e4d8',x,y+17,z,29,29,18)
    for(let i=0;i<8;i++){
      const a=i*tau/16,c=Math.cos(a)*14,s=Math.sin(a)*14
      b('#d8d4ca',[x-c,y+17-s,z],[x+c,y+17+s,z],.16)
      for(const k of [-1,1])p('box:paint',['#c84a3c','#e0a63a','#3d8c92','#e9e4d8'][i%4],x+c*k,y+17+s*k-1,z,1.6,1.7,1.6)
    }
    for(const s of [-1,1])b('#e9e4d8',[x+s*7,y,z+1],[x,y+17,z+1],.5)
    for(let i=0;i<14;i++){
      const u=x-38+i*5.9,v=z+9*Math.sin(i*2)-6,f=low(u,v),h=4.5+random(i)*4
      p('box:frontage',['#efe0c4','#e6cbb0','#d9dcd4','#e8b9a0'][i%4],u,f+h/2,v,5,h,6)
      for(const s of [-1,1])p('box:rooftile','#a9543a',u+s*1.45,f+h+.72,v,3.5,.22,6.8,0,0,-s*.5)
    }
  }else for(let i=0;i<9;i++){
    // A village, with a flag in the land's own color.
    const a=i*2.4,r=i?7+i*2.6:0,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,y=low(u,v),h=3.4+random(i)*2,turn=random(i+4)*3
    const c=Math.cos(turn),q=Math.sin(turn)
    p('box:frontage',['#eee2cc','#dfd3bd','#e9d0b4'][i%3],u,y+h/2,v,5,h,7,0,turn)
    for(const s of [-1,1])p('box:rooftile','#8e5b45',u+s*1.45*c,y+h+.85,v-s*1.45*q,3.7,.22,7.8,0,turn,-s*.55)
    // Where there is a neighborhood, a white steeple stands over the roofs.
    if(!i&&to.includes('/')){
      p('box:frontage','#f2efe6',u,y+7,v,4.2,14,4.2);p('box:frontage','#f2efe6',u,y+15.5,v,2.8,4,2.8);p('cone:paint','#5d6b70',u,y+21.5,v,2.1,8,2.1)
    }else if(!i){b('#d9d4c8',[u,y,v],[u,y+19,v],.24);p('box:canvas',color,u+2.3,y+17.2,v,4.4,2.8,.08)}
  }
}
// Woods and boulders on the hills. What grows there depends on the ground.
function wilds(where,look,nature){
  const most=(lite?70:150)*look.woods
  for(let i=0,n=0;i<1500&&n<most;i++){
    const a=random(i+where.salt)*tau,r=86+random(i+where.salt+400)**.8*120,x=Math.cos(a)*r,z=Math.sin(a)*r,y=where.height(x,z)
    // Woods stand together, with open slopes between.
    const clump=Math.sin(x*.045+where.salt)*Math.sin(z*.052-where.salt)+.5*Math.sin(x*.11+z*.09)
    if(y<1||where.beside(x,z)<(r>180?24:8)||clump<-.22+random(i+9)*.4)continue
    const kind=look.wild[Math.floor(random(i+31)*look.wild.length)]
    const o=nature.tree(kind,x,z,{size:.95+random(i+77)*.75,color:look.leaves&&kind!=='pine'?look.leaves[Math.floor(random(i+61)*look.leaves.length)]:undefined})
    o.position.y=y-.1;n++
  }
  for(let i=0,n=0;i<300&&n<(lite?14:34);i++){
    const a=random(i+where.salt+900)*tau,r=82+random(i+where.salt+700)*46,x=Math.cos(a)*r,z=Math.sin(a)*r,y=where.height(x,z)
    if(y<.2||where.beside(x,z)<5)continue
    const size=.35+random(i+50)**3*2.6,o=nature.rock(size,x,z,{color:look.rock})
    o.position.y+=y;n++
  }
}
// Two dry-stone pillars where a road leaves, with a wall running from each.
function gateway(where,nature){
  const posts=[],pillars=[]
  for(const {to,d} of where.gates){
    const turn=Math.atan2(d[0],d[1])
    for(const s of [-1,1]){
      const put=(side,out)=>[d[0]*out-d[1]*side*s,d[1]*out+d[0]*side*s]
      const [x,z]=put(3.95,74.2),[u,v]=put(8.6,74.2)
      nature.wall(x,z,.82,{turn,high:1.5});nature.wall(x,z,.82,{turn:turn+Math.PI/2,high:1.5})
      nature.wall(u,v,8.4,{turn,high:.95})
      pillars.push([x,z,turn])
      posts.push({x,z,w:1,d:1,turn:-turn,top:1.6},{x:u,z:v,w:8.4,d:.6,turn:-turn,top:1})
    }
    const x=d[0]*71.4-d[1]*5.6,z=d[1]*71.4+d[0]*5.6,facing=Math.atan2(-d[0],-d[1])+.3
    nature.sign(stopOf(to).name,x,z,{color:stopOf(to).color,turn:facing})
    posts.push({x,z,w:2.4,d:.4,turn:-facing,top:2})
  }
  return {posts,caps:model((p,b)=>{
    for(const [x,z,turn] of pillars)p('box:limestone','#b3a999',x,1.52,z,1.06,.14,1.06,0,turn)
    for(const {to,d} of where.gates){const far=d[1]?250:212;silhouette(p,b,to,d[0]*far,d[1]*far,where)}
  })}
}
function tintDome(){
  const g=new T.SphereGeometry(386,24,14),n=g.attributes.position.count
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*4),4))
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.BackSide,depthWrite:false,fog:false}))
  mesh.visible=false
  mesh.frustumCulled=false
  return mesh
}

// The same painted signs where the roads leave Balboa.
export function signposts(){
  const group=new T.Group(),planted=new T.Group(),nature=natureFor({root:group,planted})
  group.add(planted)
  for(const {to,x,z,d} of allGates()){
    if(to.includes('/')){archway(group,nature.api,to,x,z);continue}
    const sign=timberSign(stopOf(to).name,stopOf(to).color)
    sign.position.set(x+(d[0]?0:4.6),.323,z-(d[0]?3.4:0))
    sign.rotation.y=Math.atan2(-d[0],-d[1])
    group.add(sign)
  }
  nature.tick(1,new T.Vector3(0,0,-131))
  return group
}
// A neighborhood is behind an arch over the street, with its season's trees beside it.
function archway(group,nature,to,x,z){
  const {name,color,weather}=stopOf(to),autumn=/autumn|fall/.test(weather)
  const sign=timberSign(name,autumn?'#7a3b22':color)
  sign.position.set(x,4.55,z);sign.scale.setScalar(1.25)
  group.add(sign,model(p=>{
    for(const s of [-1,1]){
      p('box:limestone','#b3a999',x+s*4.3,.62,z,.8,.7,.8)
      p('box:paint','#f1ece0',x+s*4.3,2.6,z,.42,3.9,.42)
      p('box:paint','#f1ece0',x+s*3.55,4,z,1.7,.16,.16,0,0,s*.75)
      if(autumn)for(const [u,v,r] of [[.75,.5,.62],[1.25,.2,.42],[.8,-.6,.46]])p('ball:paint',['#d9731f','#e08a2c','#c9611a'][Math.round(r*10)%3],x+s*(4.3+u),.323+r*.38,z+v,r,r*.78,r)
    }
    p('box:paint','#f1ece0',x,4.5,z,9.5,.3,.42)
  }))
  for(const s of [-1,1])for(const [u,v,size] of [[6.2,1.6,.95],[6.6,-3.4,1.15]]){
    const tree=nature.tree(autumn?'maple':'oak',x+s*u,z+v,{size,color:autumn?['#d9792b','#c8462a','#e0a236'][(v>0)+(s>0)]:undefined})
    tree.position.y=.323
  }
}
const crowds=(host,extras,t,dt,held,floor)=>{
  for(const crowd of host.crowds)for(const p of crowd.cast){
    crowd.walk(p,t,dt,held(crowd))
    extras.show(p,p.x,floor(p.x,p.z),p.z+middle,p.angle,true)
  }
}
const landmarkIn=(host,ray)=>{
  const uses=host?.uses.filter(u=>u.seen&&u.thing?.isObject3D)??[]
  for(let o=ray.intersectObjects(uses.map(u=>u.thing),true)[0]?.object;o;o=o.parent){
    const u=uses.find(u=>u.thing===o)
    if(u)return u.id
  }
}
// What Brooke builds stands on Balboa's walks, a third of a metre up.
export function onBalboa(parent,camera){
  const root=new T.Group(),ray=new T.Raycaster(),floor=.323
  root.position.set(0,floor,middle);parent.add(root)
  let current,shadows=0
  return {root,
    look(frame){
      const host=frame.land
      current=frame
      if(!host)return
      host.tick(frame.dt,frame.talking||frame.view.mode==='city'||!!host.eye)
      host.dress(camera,frame.dt)
      if(!host.eye)return
      camera.position.y-=floor;camera.position.z-=middle
      host.eye(camera,frame.dt)
      camera.position.y+=floor;camera.position.z+=middle
      camera.updateMatrixWorld()
      frame.view.instant=true
    },
    changed(){return current?.land?.grown||current?.land?.busy&&++shadows%4===0},
    greet(p){for(const crowd of current?.land?.crowds??[])crowd.met=p},
    populate(extras,t){
      const {land:host,dt,talking,waiting}=current??{}
      if(host)crowds(host,extras,t,dt,crowd=>talking?crowd.met:waiting,()=>floor)
    },
    landmark(x,y){
      ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera)
      return landmarkIn(current?.land,ray)
    }
  }
}

export function landScene(id,scene,camera){
  let where=country(id)
  // What a neighborhood's weather says about its ground, until its builder says more.
  const usual=/autumn|fall/.test(places[id]?.weather)?'autumn':/snow|winter/.test(places[id]?.weather)?'snow':undefined
  const group=new T.Group(),surroundings=new T.Group(),root=new T.Group(),moving=new T.Group(),dome=tintDome()
  surroundings.position.z=root.position.z=middle
  const planted=new T.Group()
  planted.position.z=middle
  const nature=natureFor({root:surroundings,planted})
  let land,posts,caps,stones,fixed,wood,looks
  function lay(){
    if(land){land.close();discard(caps);stones.clear();release(fixed);fixed.removeFromParent()}
    fixed=new T.Group();looks=null
    land=landscape(where);stones=natureFor({root:fixed,planted})
    ;({posts,caps}=gateway(where,stones.api))
    surroundings.add(land.group,fixed,caps)
  }
  lay()
  // What kind of ground this is. The hills follow it.
  function terrain(options={}){
    const shore=typeof options.coast==='boolean'?options.coast:country(id).shore
    if(shore!==where.shore){where=country(id,shore);lay()}
    options={...options,kind:options.kind??usual}
    const next=land.set(options)
    if(wood&&looks===String(next.wild))return
    looks=String(next.wild)
    wood?.removeFromParent()
    wood=new T.Group();surroundings.add(wood)
    wilds(where,next,nature.api)
    // They were made at the root, and leave together with the wood.
    for(const o of [...surroundings.children])if(o.userData.landReach)wood.add(o)
  }
  terrain({})
  const spot=model(p=>p('ring','!#ffe479',0,0,0,1.14,1.14,1.67,Math.PI/2))
  const marker=model(p=>p('ring','!#ffb546',0,0,0,1.11,1.11,3.52,Math.PI/2))
  moving.add(spot,marker)
  group.add(surroundings,planted,root,moving,dome)
  scene.add(group)
  const cast=new Map(),ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),0),point=new T.Vector3()
  const aim=new T.Vector3(),want=new T.Vector3(),seat=new T.Vector3()
  let w=1,h=1,heading=0,first=true,range=8,current,shadows=0,fresh=false
  function actorFor(p){
    const old=cast.get(p.sprite)
    if(old&&old.userData.neighbor===p.friend?.id&&old.userData.cast===p.build?.id)return old
    if(old)discard(old)
    const a=foreground(p.build?{...p,friend:p.build}:p,true)
    if(p.build){a.userData.neighbor=undefined;a.userData.cast=p.build.id}
    streetShadow(a)
    if(p.sprite===0){
      const board=model(put=>{
        put('soft','#249ca1',0,-.09,0,.83,.193,2.34)
        put('soft','!#75ffea',0,-.17,0,.76,.144,2.198)
      })
      a.userData.board=board;a.add(board)
    }
    moving.add(a);cast.set(p.sprite,a)
    return a
  }
  // The top of a pier or a bridge, or the sand, which dips toward the water.
  const footing=(x,z)=>current?.land.ground?.height?.(x,z-middle)??Math.min(0,where.height(x,z-middle)+.03)
  let floor=0
  function everyone({hero,people,t,dt,talking,state,goal,task,land:host,hideHero}){
    for(const a of cast.values())a.visible=false
    const lift=host.height
    const [hx,hz]=metres([hero.x,hero.y])
    for(const p of host.eye?people.filter(p=>!p.friend):[hero,...people]){
      if(p===hero&&hideHero)continue
      const a=actorFor(p),d=a.userData,[x,z]=metres([p.x,p.y]),dx=x-a.position.x,dz=z-a.position.z
      a.visible=true
      const riding=p===hero&&state.ride&&!talking,walk=p.moving&&!riding&&!talking
      const stride=p===hero?hero.stride*1.31:p.friend?p.stride:t*6.1+p.sprite
      // People look at you when you are close, and otherwise mind their business.
      const near=Math.hypot(hx-x,hz-z)<7
      const turn=walk&&Math.abs(dx)+Math.abs(dz)>.001?Math.atan2(dx,dz):p===hero?heading+Math.PI-.42:near?Math.atan2(hx-x,hz-z):a.rotation.y
      const diff=turn-a.rotation.y
      if(!talking||!d.ready)a.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(d.ready?smooth(dt,10):1)
      // Steps up and down are taken smoothly.
      const under=footing(x,z)
      d.floor=d.ready&&Math.abs(dx)+Math.abs(dz)<4?d.floor+(under-d.floor)*smooth(dt,13):under
      const y=(p===hero?lift:0)+d.floor
      a.position.set(x,y+(riding?.219:0),z)
      d.ready=true
      if(d.board)d.board.visible=!!riding
      if(p===hero||p.friend)showTreat(a,state,p,hero,riding)
      d.groundShadow.visible=lift<1||p!==hero
      d.groundShadow.material.uniforms.floorY.value=.06+d.floor
      d.animate(t,walk?Math.sin(stride):0,walk?0:.111,!!p.build&&near&&t%11<1.3&&!walk,false,walk?Math.cos(stride):0,0,0,false,false)
    }
    spot.visible=!talking&&!host.eye&&lift<.3
    const me=cast.get(hero.sprite)?.userData.floor??footing(hx,hz)
    floor=me
    spot.position.set(hx,.075+me,hz)
    const mark=task?.target||goal
    marker.visible=!!mark&&!host.eye
    if(mark){
      const [x,z]=metres(mark)
      marker.position.set(x,.13+footing(x,z),z);marker.scale.setScalar(1+.167*Math.sin(4*t))
    }
    return [hx,hz]
  }
  function tint(host,night,gold){
    const t=host.tint
    dome.visible=!!t?.color&&night<.98
    if(!dome.visible)return
    if(dome.userData.tint!==t){
      dome.userData.tint=t
      const top=new T.Color(t.color),low=new T.Color(t.fog??t.color),c=new T.Color(),p=dome.geometry.attributes.position,q=dome.geometry.attributes.color
      for(let i=0;i<p.count;i++){
        const up=step(p.getY(i)/386,-.02,.5)
        c.copy(low).lerp(top,up)
        q.setXYZW(i,c.r,c.g,c.b,.42-.16*up)
      }
      q.needsUpdate=true
    }
    dome.material.opacity=(1-night)*(1-gold*.62)
    dome.position.copy(camera.position)
  }
  function look(frame,width,height){
    current=frame;w=width;h=height
    const {dt,view,land:host}=frame,portrait=w<h
    const [x,z]=everyone(frame),lift=host.height+floor
    host.tick(dt,frame.talking||!!host.eye)
    if(nature.tick(dt,{x,z:z-middle,y:0,isVector3:true})|stones.tick(dt,{x,z:z-middle,y:0,isVector3:true}))fresh=true
    // The land may have moved you, or taken hold of the camera.
    if(host.eye){
      camera.position.z-=middle
      host.eye(camera,dt)
      camera.position.z+=middle
      camera.updateMatrixWorld()
      land.tick(camera);host.dress(camera,dt)
      first=true
      return {x:camera.position.x,z:camera.position.z,eye:true}
    }
    const {back=8,up=3,aim:lead=3.5}=host.look??{}
    const reach=Math.max(2,(+back||8)*(portrait?1.34:1)),rise=(Number.isFinite(+up)?+up:3)*(portrait?1.12:1)
    if(first){heading=view.angle;range=reach}
    const blend=first||view.instant?1:smooth(dt,5.66)
    heading+=Math.atan2(Math.sin(view.angle-heading),Math.cos(view.angle-heading))*blend
    const sin=Math.sin(heading),cos=Math.cos(heading)
    // Step in closer when something solid is in the way.
    const open=host.ground.sight([x,z-middle],[x+sin*reach,z-middle+cos*reach],rise*.8)
    const room=open<1?Math.max(3.2,open*reach-.4):reach
    range+=(room-range)*(first?1:smooth(dt,room<range?12:3))
    want.set(x+sin*range,lift+rise,z+cos*range)
    want.y=Math.max(want.y,where.height(want.x,want.z-middle)+1.4)
    const forward=6
    seat.set(x-sin*forward,lift+(Number.isFinite(+lead)?+lead:3.5),z-cos*forward)
    if(first||view.instant){camera.position.copy(want);aim.copy(seat)}
    else{camera.position.lerp(want,smooth(dt,9));aim.lerp(seat,smooth(dt,9))}
    camera.lookAt(aim);camera.updateMatrixWorld()
    land.tick(camera);host.dress(camera,dt)
    first=view.instant=false
    return {x,z}
  }
  function project(x,z,y=0){
    const q=point.set(x,y,z).project(camera)
    return q.z>1?[-200,-200]:[(q.x+1)*w*.5,(1-q.y)*h*.5]
  }
  function aimAt(x,y){ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),camera)}
  return {id,group,root,cast,look,tint,project,get posts(){return posts},get gates(){return where.gates},get shore(){return where.shore},
    // Changing shapes need fresh shadows; a still land keeps the ones it has.
    changed(){
      const now=fresh||current?.land.grown
      fresh=false
      return now||current?.land.busy&&++shadows%4===0
    },
    terrain,settle:boxes=>land.settle(boxes),
    populate(extras,t){
      const {land:host,dt,talking,waiting}=current
      crowds(host,extras,t,dt,crowd=>talking?crowd.met:waiting,(x,z)=>footing(x,z+middle))
    },
    greet(p){for(const crowd of current.land.crowds)crowd.met=p},
    landmark(x,y){
      aimAt(x,y)
      return landmarkIn(current?.land,ray)
    },
    screen(x,y,height=0){const [u,v]=metres([x,y]);return project(u,v,height+footing(u,v))},
    ground(x,y){
      aimAt(x,y)
      flat.constant=-Math.max(0,floor)
      const q=ray.ray.intersectPlane(flat,point),[hx,hz]=[aim.x,aim.z]
      if(q&&Math.hypot(q.x-hx,q.z-hz)<90)return mapPoint(q.x,q.z)
      const d=ray.ray.direction,n=Math.hypot(d.x,d.z)||1
      return mapPoint(hx+d.x/n*34,hz+d.z/n*34)
    },
    get angle(){return heading},get width(){return w},get height(){return h},
    reset(){first=true},
    close(){
      for(const a of cast.values())discard(a)
      cast.clear()
      nature.clear();stones.clear();land.close();discard(caps);discard(spot);discard(marker)
      release(surroundings);release(dome)
      dome.geometry.dispose();dome.material.dispose()
      group.removeFromParent()
    }
  }
}
