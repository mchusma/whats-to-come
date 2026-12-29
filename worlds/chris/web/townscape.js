import * as T from './vendor/three.js'
import {blockInfo,plots,metres,mapPoint} from './neighborhood.js'
import {building} from './architecture.js'
import {model,discard,setDetail,cutAway} from './models.js'
import {showTreat} from './outings.js'
import {foreground,streetShadow} from './cast.js'
import {harborLights} from './harbor-lights.js'
import {harborHour} from './day-clock.js'
import {townCrowd,harborCrowd,promenade,streetClock,theaterCrowd,dockGathering} from './street-life.js'
import {boulevard} from './boulevard.js'
import {reflectable} from './reflection.js'
import {gather} from './gather.js'

const tau=Math.PI*2, clamp=T.MathUtils.clamp
const point=new T.Vector3(),up=new T.Vector3(0,1,0)
const pavement=new T.Plane(up,-.32)
const smooth=(dt,speed=6)=>1-Math.exp(-dt*speed)
const flat=(x,z)=>z>33?z>60?.327:z>57?.349:z<41.33?.328:.262:
  z>-31?z<-20.2?.35:z>11.896?.345:z>-7.693&&z<-3.416?.506:.469:z>-57?.287:z>-65?.323:Math.min(Math.abs((Math.abs(x)+12)%24-12),Math.abs((-z-86+36)%24-12))<3.03?.272:.348

function streetLife(){
  let waterfront,dancing
  let residents=[],audience=[],current,show,crossing=[]
  const clock=streetClock()
  let gathering=[],session,market,offset=0
  const lines=[{},{}]
  function linkLine(p){
    const r=p.station||p.route
    if(r?.counter)r.line=lines[r.counter>0?1:0]
  }
  function arrange(plan,festival,hour,joined,dance){
    if(dancing!==dance){
      dancing=dance
      waterfront=harborCrowd(dance)
    }
    const key=hour+(joined?'show':'')
    if(session!==key){
      session=key
      market=hour==='market'
      gathering=dockGathering(hour,joined)
      gathering.forEach(linkLine)
    }
    if(plan!==current){
      current=plan
      residents=townCrowd(plan)
      residents.forEach(linkLine)
      crossing=residents.filter(p=>p.role==='local')
    }
    if(show!==festival){
      show=festival
      audience=show?theaterCrowd(show.id):[]
    }
  }
  function advance(t,minutes){
    offset=clock(t,minutes)
    for(const p of crossing){
      promenade(p,t,market,offset)
      p.vz=p.route.dz?Math.cos(p.angle)*p.gait*p.pace:0
    }
    return crossing
  }
  function populate(extras,t,coast,island,spit,blocks,guests,landing,shops,club){
    if(coast){
      for(const p of residents){
        if(guests.length&&guests.some(q=>q.id===p.id))continue
        if(p.station&&!shops)continue
        if(p.role==='roof'&&blocks[p.lot].userData.cut)continue
        if(p.role!=='local')promenade(p,t,market,offset)
        let y=p.floor||flat(p.x,p.z)
        if(p.role==='bridge')y=.635+6.65*Math.sin(Math.PI*(p.z+61.85)/45.2)**1.35
        extras.show(p,p.x,y,p.z,p.angle,!p.station&&p.role!=='bridge'&&p.role!=='deck')
      }
      for(const p of audience)extras.show(p,p.x,p.y,p.z,p.angle,true)
    }
    if(club)for(const p of club.members)extras.show(p,p.x,p.floor,p.z,p.angle)
    for(const p of gathering){
      if(club?.ids.has(p.id))continue
      const other=p.section==='island'
      if(other?!island:!coast)continue
      if(guests.length&&guests.some(q=>q.id===p.id))continue
      promenade(p,t,market,offset)
      extras.show(p,p.x,p.y,p.z,p.angle,other?landing==='balboa':!landing)
    }
    if(island||spit)for(const p of waterfront){
      if(p.section==='island'?!island:!spit)continue
      if(guests.length&&guests.some(q=>q.id===p.id))continue
      promenade(p,t,market,offset)
      extras.show(p,p.x,p.y,p.z,p.angle,landing===(p.section==='island'?'balboa':'peninsula'))
    }
  }
  // Count the active cast independently of the camera crop. Housing
  // capacity is a separate metric calculated from the plan.
  function attendance(){
    return residents.length+gathering.length+waterfront.length+audience.length
  }
  return {arrange,populate,advance,attendance}
}
function performanceKites(){
  const root=new T.Group()
  const kites=['#ff594b','#ffb331','#28abb2','#f26b87','#f3d072','#44b8b8'].map((c,i)=>{
    const kite=model((p,b)=>{
      for(const s of [-1,1])p('sails',s===1?c:'#ffefc7',0,0,0,1.34,2.63,1,0,s<0?Math.PI:0)
      for(let j=0;j<6;j++)b(j%2?c:'#ffc96a',[Math.sin(j)*.22,-.51*j,0],[Math.sin(j+1)*.22,-.51*(j+1),0],.07)
    })
    root.add(kite)
    return kite
  })
  return {root,fly(t,event){
    root.visible=!!event
    if(!event)return
    const where=plots[event.id],age=t-event.start
    root.position.set(where.x,2+Math.min(1,age*.42)*7,where.z)
    for(const [i,kite] of kites.entries()){
      const a=i*tau/kites.length+t*.43
      kite.position.set(Math.cos(a)*7.4,Math.sin(a*2)*1.89+i*.53,Math.sin(a)*4)
      kite.rotation.set(.21*Math.cos(a),.29*Math.sin(a),.42*Math.cos(a))
    }
  }}
}

export function townscape(shore,camera,group){
  const glow=harborLights(group)
  const blocks=[],cast=new Map(),pedestrians=streetLife(),cars=boulevard(),kites=performanceKites()
  const ray=new T.Raycaster(),stationary=new T.Group(),moving=new T.Group()
  const selection=model(p=>{
    for(const s of [-1,1]){
      p('box','!#abffdc',0,.44,9.19*s,18.68,.162,.32)
      p('box','!#abffdc',9.19*s,.44,0,.32,.162,18.68)
    }
  })
  const spot=model(p=>p('ring','!#ffe479',0,0,0,1.14,1.14,1.67,Math.PI/2))
  const marker=model(p=>p('ring','!#ffb546',0,0,0,1.11,1.11,3.52,Math.PI/2))
  const ball=model(p=>p('ball','#ffee4d',0,0,0,.252,.252,.252))
  moving.add(cars.group,kites.root,selection,spot,marker,ball)
  shore.add(stationary,moving)
  const aim=new T.Vector3(),desired=new T.Vector3(),target=new T.Vector3()
  let w,h,previousPlan,reef,first=true,heading=0,dirty=false
  function arrange(plan,living){
    if(plan===previousPlan&&reef===living)return
    previousPlan=plan;reef=living
    for(const {x,z,id} of plots){
      const info=blockInfo(plan,id)
      const key=[info.kind,info.garden,info.juice,info.kind==='lab'&&reef].join('-')
      if(blocks[id]?.userData.key===key)continue
      if(blocks[id])discard(blocks[id])
      const b=blocks[id]=gather(building(id,info,reef))
      b.userData.key=key;b.position.set(x,.285,z)
      reflectable(b)
      stationary.add(b);dirty=true
    }
  }
  function actorFor(p){
    const previous=cast.get(p.sprite)
    if(previous&&previous.userData.neighbor===p.friend?.id&&previous.userData.cast===p.build?.id)return previous
    if(previous)discard(previous)
    const a=foreground(p.build?{...p,friend:p.build}:p,true)
    // Someone Brooke added, dressed the way she asked.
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
  const watchingFish=(state,x,z,angle)=>state.reefGarden&&z>-57.341&&z< -51.3&&Math.abs(x)<2.688&&Math.cos(angle)<-.53
  function peopleAt({hero,people,t,dt,talking,state,goal,task},wide){
    for(const a of cast.values())a.visible=false
    const [hx,hz]=metres([hero.x,hero.y])
    const fish=!wide&&!talking&&watchingFish(state,hx,hz,heading)
    const dance=state.danceClass&&Math.abs(hx)<7.294&&hz>41&&hz<43.561&&!hero.moving&&!talking&&!state.ride
    for(const p of [hero,...people]){
      const a=actorFor(p),d=a.userData
      const [x,z]=metres([p.x,p.y])
      const dx=x-a.position.x,dz=z-a.position.z
      a.visible=true
      const riding=p===hero&&state.ride&&!talking
      const walk=p.moving&&!riding&&!talking
      const step=p===hero?hero.stride*1.31:p.friend?p.stride:t*6.1+p.sprite
      const rotation=walk&&Math.abs(dx)+Math.abs(dz)>.001?Math.atan2(dx,dz):
        fish&&(p===hero||p.friend)?.416*Math.cos(t*1.021)-.207:p===hero?
        heading+.34:Math.atan2(hx-x,hz-z)
      const difference=rotation-a.rotation.y
      if(!talking||!d.ready)a.rotation.y+=Math.atan2(Math.sin(difference),Math.cos(difference))*(d.ready?smooth(dt,10):1)
      const y=flat(x,z)
      a.position.set(x,y+(riding?.219:0),z)
      d.ready=true
      if(d.board)d.board.visible=!!riding
      const running=!!task?.club&&(p===hero||!!p.friend)
      if(p===hero||p.friend)showTreat(a,state,p,hero,dance||riding||running)
      d.groundShadow.visible=!wide
      d.groundShadow.material.uniforms.floorY.value=y+.019
      if(dance&&!walk&&(p===hero||p.friend)){
        const beat=t*5.91
        a.position.x+=Math.sin(beat*.5)*.182
        a.rotation.y=heading+.576*Math.sin(beat*.5)
        d.animate(t,.313*Math.sin(beat),-.2,Math.cos(beat*.25)>0,false,.249*Math.cos(beat),0,0,true)
      }else d.animate(t,walk?Math.sin(step):0,walk?0:.111,p!==hero&&!running&&t%19<1.23,false,walk?Math.cos(step):0,0,0,false,walk&&running)
    }
    spot.position.set(hx,flat(hx,hz)+.029,hz)
    spot.visible=!wide&&!talking
    const mark=task?.target||goal
    marker.visible=!!mark
    if(mark){
      const [x,z]=metres(mark)
      marker.position.set(x,.442,z)
      marker.scale.setScalar(1+.167*Math.sin(4*t))
    }
    ball.visible=!!task?.ball
    if(ball.visible){
      const {from,end,t:progress,carry}=task.ball
      const [x,z]=metres(carry?[task.dog.x,task.dog.y]:from.map((q,i)=>q+(end[i]-q)*progress))
      ball.position.set(x,carry?.91:.53+Math.sin(progress*Math.PI)*1.82,z)
    }
    return [hx,hz]
  }
  function life(state,view,t){
    const plan=view?.preview||state.blocks
    if(!plan)return
    arrange(plan,!!state.reefGarden)
    const hour=harborHour(state.minutes)
    pedestrians.arrange(plan,view?.festival,hour,!!state.harborLights,!!state.danceClass)
    glow(t,state,hour==='lights',h||768,view?.launch)
    cars.animate(t,pedestrians.advance(t,state.minutes),cast)
    kites.fly(t,view?.festival)
  }
  let landing,club
  function look(frame,width,height){
    landing=frame.world.landing
    w=width;h=height
    const {t,dt,state,view}=frame
    const wide=view.mode==='city',portrait=w<h
    if(first)heading=view.angle
    const [x,z]=peopleAt(frame,wide)
    club=frame.task?.club
    club?.follow(x,z,frame.dt)
    selection.visible=wide&&view.lot!==null
    if(selection.visible){
      const p=plots[view.lot];selection.position.set(p.x,0,p.z)
    }
    let range,elevation
    if(wide){
      target.set(view.x,view.lot===null?2:0,view.z)
      range=(portrait?218:184)/view.zoom
      elevation=view.tilt
    }else if(club){
      target.set(x+.663,portrait?1.884:1.694,z)
      range=portrait?13.968:11.143
      elevation=portrait?.353:.238
    }else if(landing){
      // Walk straight down the gangway at eye level, then rise above
      // the shopfronts as the path narrows behind the ferry arch.
      const south=landing==='peninsula'
      const lane=south?
        T.MathUtils.smoothstep(z,43.142,49.44)*(1-T.MathUtils.smoothstep(z,59,69)):
        1-T.MathUtils.smoothstep(z,9.92,14.571)
      target.set(x,portrait?3.035:2.942,z)
      const approach=south?T.MathUtils.smoothstep(43.916-z,0,4.276):T.MathUtils.smoothstep(z,11.22,14.84)
      const dock=portrait?14.643+approach*(south?7.27:10.451):14.643
      range=T.MathUtils.lerp(dock,portrait?14.68:13.64,lane)
      elevation=.109+.537*lane
      if(south&&Math.cos(view.angle)<-.61&&z<44.671&&Math.abs(x)<12.07){
        // Clear the HUD above the pavilion and keep both lines of dancers
        // on the boardwalk in front of the player.
        const mix=(1-T.MathUtils.smoothstep(Math.abs(x),5.72,12.07))*(1-T.MathUtils.smoothstep(z,43.248,44.671))
        range+=mix*(portrait?3.06:2.67)
        target.y+=mix*(portrait?.471:.696)
      }
      const clockHouse=z<-17.64&&Math.cos(view.angle)<-.64
      const canal=x>4.611&&x<12.942&&Math.sin(view.angle)<-.69&&z<0&&z>-10.46
      if(clockHouse||canal){
        const mix=clockHouse?T.MathUtils.smoothstep(-z,17.64,21.43):T.MathUtils.smoothstep(x,4.611,10.931)
        range=T.MathUtils.lerp(range,clockHouse?portrait?23.21:25.174:portrait?18.421:16.371,mix)
        target.y=T.MathUtils.lerp(target.y,clockHouse?5.044:2.731,mix)
        elevation=T.MathUtils.lerp(elevation,clockHouse?.091:.181,mix)
      }
    }else if(view.lookout!==null){
      const p=plots[view.lookout]
      target.set(p.x,18,p.z+17)
      range=47;elevation=.52
    }else{
      const seaside=z>-67&&Math.cos(view.angle)<-.3
      target.set(x,view.festival?5.48:seaside?portrait?3.178:2.961:portrait?2.795:2.743,z)
      range=view.festival?25:seaside?portrait?15.267:14.66:portrait?14.87:11.95
      elevation=view.festival?.366:seaside?.081:.231
      const show=state.skyDesign&&harborHour(state.minutes)==='lights'
      if(watchingFish(state,x,z,view.angle)){
        const approach=T.MathUtils.smoothstep(z,-57.341,-56.132)
        target.y=T.MathUtils.lerp(target.y,portrait?.457:.789,approach)
        target.z+=approach*(portrait?4.04:4.276)
        range=T.MathUtils.lerp(range,portrait?17.012:14.84,approach)
        elevation=T.MathUtils.lerp(elevation,.466,approach)
      }
      if(seaside&&show&&Math.abs(x)<6.45&&z>-65&&z<(state.reefGarden?-57.341:-56.6)){
        target.y=portrait?5.452:5.684
        range=portrait?21.776:19.342;elevation=.042
      }
    }
    const blend=first||view.instant?1:smooth(dt,wide?6.8:5.66)
    aim.lerp(target,blend)
    const turn=view.angle-heading
    const a=landing&&!view.instant?heading+Math.atan2(Math.sin(turn),Math.cos(turn))*.736:view.angle
    desired.set(target.x+range*Math.cos(elevation)*Math.sin(a),target.y+range*Math.sin(elevation),
      target.z+range*Math.cos(elevation)*Math.cos(a))
    camera.position.lerp(desired,blend)
    if(landing){
      // Do not cut through the player on a 180-degree turn.
      const gap=Math.hypot(camera.position.x-aim.x,camera.position.z-aim.z)
      const minimum=range*Math.cos(elevation)*.927
      if(gap<minimum){
        const yaw=heading+Math.atan2(Math.sin(turn),Math.cos(turn))*blend
        camera.position.x=aim.x+Math.sin(yaw)*minimum
        camera.position.z=aim.z+Math.cos(yaw)*minimum
      }
    }
    camera.lookAt(aim)
    camera.updateMatrixWorld()
    heading=Math.atan2(camera.position.x-aim.x,camera.position.z-aim.z)
    life(state,view,t)
    // A building immediately behind Robin can obscure the whole street.
    // Cut away only the obstructing parcel, leaving its paving in place.
    for(const {id,x:u,z:v} of plots){
      const b=blocks[id]
      setDetail(b,1.6*Math.hypot(u-camera.position.x,v-camera.position.z))
      let cut=false
      if(!wide&&camera.position.y<23&&!view.festival){
        for(let j=.15;j<=1;j+=.13){
          if(Math.abs(u-x-(camera.position.x-x)*j)<7.58&&Math.abs(v-z-(camera.position.z-z)*j+.86)<6.86){cut=true;break}
        }
      }
      cutAway(b,cut)
    }
    const inShop=!wide&&Math.cos(heading)>.24&&z>-75&&z<-57.8
    shore.userData.shops.visible=!inShop
    first=false;view.instant=false
    return {x,z,wide}
  }
  function sail(state,t){
    landing=club=undefined
    if(state)life(state,null,t)
    for(const b of blocks)cutAway(b,false)
    for(const a of cast.values())a.visible=false
    selection.visible=spot.visible=marker.visible=ball.visible=false
    shore.userData.shops.visible=true;first=true
  }
  function project(x,z,y=.32){
    const q=point.set(x,y,z).project(camera)
    if(q.z>1)return [-200,-200]
    return [(q.x+1)*w*.5,(1-q.y)*h*.5]
  }
  function locate(x,y){
    ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),camera)
    return ray.ray.intersectPlane(pavement,new T.Vector3())
  }
  function hitLot(x,y){
    const q=locate(x,y)
    if(!q)return null
    // Check roofs as well as the lot beneath them. The box spans only
    // the solid part of each structure, so adjacent paths remain tappable.
    let nearest=Infinity,chosen=null
    for(const p of plots){
      const b=blocks[p.id]
      if(!b||b.userData.cut)continue
      const kind=previousPlan[p.id]
      if(!kind||kind==='grove')continue
      const top=kind==='tower'?22+p.id%3*3+(blockInfo(previousPlan,p.id).garden?6:0):kind==='market'?5.76:kind==='stage'?6.4:8.66
      const half=kind==='tower'?5:6.87
      const hit=ray.ray.intersectBox(new T.Box3(new T.Vector3(p.x-half,0,p.z-6),new T.Vector3(p.x+half,top,p.z+5.439)),new T.Vector3())
      if(hit&&ray.ray.origin.distanceToSquared(hit)<nearest){
        nearest=ray.ray.origin.distanceToSquared(hit);chosen=p.id
      }
    }
    return chosen??plots.find(p=>Math.abs(p.x-q.x)<10.66&&Math.abs(p.z-q.z)<10.66)?.id??null
  }
  // The high signs, clock face and wheel extend well above the street.
  // Intersect their facades so taps on the sky behind a sign still miss.
  const shoreHits={
    balboa:[
      ['duffy',-6.558,17.442,1.51,1.63,2.59],
      ['taffy',-2.83,8.298,5.481,2.81,.593],
      ['kitchen',-18.35,8.239,5.481,2.81,.593],
      ['clockHouse',-22,-19.678,9.61,5.882,1.49],
      ['clockHouse',-22,-15,17.1,1.996,2.19],
      ['canal',12.241,-5.58,1.563,.694,1.93]
    ],
    peninsula:[
      ['duffy',24.73,35.913,1.51,1.63,2.59],
      ['funZone',21,47.089,18.66,8.726,1.679],
      ['pavilion',0,45.79,10.154,8.495,1.918],
      ['pavilion',0,48.32,16.866,3.116,2.719],
      ['balboaPier',5.543,103.047,5.621,3.736,2.47]
    ]
  }
  function shoreHit(x,y){
    ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),camera)
    const box=new T.Box3()
    let closest=Infinity,action
    for(const [id,u,v,top,dx,dz] of shoreHits[landing]){
      if(Math.hypot(aim.x-u,aim.z-v)>27)continue
      box.min.set(u-dx,id==='duffy'?-.67:.42,v-dz)
      box.max.set(u+dx,top,v+dz)
      const hit=ray.ray.intersectBox(box,point)
      if(!hit)continue
      if(id==='funZone'&&hit.y>4.652&&Math.hypot(hit.x-u,hit.y-9.85)>8.86)continue
      const d=hit.distanceToSquared(ray.ray.origin)
      if(d<closest){closest=d;action=id}
    }
    return action
  }
  function landmark(x,y){
    if(landing)return shoreHit(x,y)
    const q=locate(x,y)
    if(!q)return
    const dock=project(0,-52,1.3)
    if(Math.hypot(dock[0]-x,dock[1]-y)<54||q.z>-57.8&&Math.abs(q.x)<6)return 'duffy'
    if(shore.userData.shops.visible)for(const s of [-1,1]){
      const p=project(s*10.6,-59.4,2)
      if(Math.abs(p[0]-x)<102&&Math.abs(p[1]-y)<96)return s<0?'club':'banana'
    }
    const i=hitLot(x,y)
    if(i!==null&&previousPlan[i])return 'lot'+i
  }
  return {look,sail,project,locate,landmark,hitLot,cast,attendance:pedestrians.attendance,
    populate(extras,t,island,spit,guests){pedestrians.populate(extras,t,shore.visible,island,spit,blocks,guests,landing,shore.userData.shops.visible,club)},
    get height(){return h},get width(){return w},get angle(){return heading},
    reset(){first=true},
    changed(){const result=dirty;dirty=false;return result},
    screen(x,y,height=0){const [u,v]=metres([x,y]);return project(u,v,height+.32)},
    ground(x,y){const q=locate(x,y);return q?mapPoint(q.x,q.z):mapPoint(0,-62)}
  }
}

