import {design,resident,self,fitting,hip,chair} from './wardrobe.js'
import {sunlight,evening} from './daylight.js'
import {creature,face,mitten,reach} from './people.js'
import {clayBeat} from './clay.js'
import {clayLook,creatureVertex,creatureFragment,gearVertex,gearFragment,shadowVertex} from './puppet.js'
import {props,propGeometry} from './creature-props.js'
import {gale,struck,downwind} from './moods.js'
import * as T from './vendor/three.js'

// Each design lives in a single indexed mesh. The joint ID chooses a rigid
// transform in the vertex shader, so a cuff, hand and sleeve move together.
const body=0,head=1,eyes=2,leftArm=3,rightArm=4,leftLeg=5,rightLeg=6,tail=7
const sides=[-1,1],ink='#291d30',navy='#243853',amber='#ffc245'
const designs=new Map()
const spheres=[new T.SphereGeometry(1,10,7),new T.SphereGeometry(1,16,11),new T.SphereGeometry(1,24,16)],pebble=new T.SphereGeometry(1,7,5)

// The dog and the robot are jointed: each point follows one rigid part.
const renderer={
  vertexShader:`
    attribute vec3 dye,joint;
    uniform float seed,boil;
    uniform mat4 pose[8];
    varying vec3 cloth,at,n,thumb;
    varying float bead,grain;
    void main(){
      vec3 p=position;
      cloth=dye;
      // The marks belong to the un-posed body. Handling it for the next
      // pose shifts them, and the surface, by a hair.
      thumb=p/.12+seed*vec3(37.,61.,23.)+.045*sin(boil*vec3(2.1,3.7,5.3));
      p+=.0038*sin(p.yzx/.12*1.7+boil*vec3(2.4,4.1,1.3));
      bead=joint.z;
      mat4 transform=pose[int(joint.x)];
      vec4 cameraPoint=modelViewMatrix*transform*vec4(p,1.);
      gl_Position=projectionMatrix*cameraPoint;
      at=cameraPoint.xyz;
      n=normalMatrix*mat3(transform)*normal;
      grain=length(modelViewMatrix[1].xyz)*.12;
    }`,
  fragmentShader:gearFragment
}
// Unit is about half a metre in the model's own scale: 1 for the dog and
// robot, 50 for gear in centimetres. It decides how finely lumps are cut.
export function sculpture(unit=1){
  const points=[],normals=[],joints=[],colors=[],indices=[]
  const m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),q=new T.Quaternion(),c=new T.Color()
  const u=new T.Vector3(),slope=new T.Vector3()
  let bone=body,gloss=0,pieces=0
  function join(g,color,x=0,y=0,z=0,w=1,h=1,d=1,roll=0,yaw=0,tilt=0,edit){
    const start=points.length/3
    c.set(color)
    q.setFromEuler(new T.Euler(tilt,yaw,roll,'YXZ'))
    m.makeRotationFromQuaternion(q).scale(v.set(w,h,d)).setPosition(x,y,z)
    nm.getNormalMatrix(m)
    for(let j=0;j<g.attributes.position.count;j++){
      v.fromBufferAttribute(g.attributes.position,j)
      u.fromBufferAttribute(g.attributes.normal,j)
      edit?.(v,u)
      v.applyMatrix4(m);u.applyNormalMatrix(nm)
      points.push(v.x,v.y,v.z)
      normals.push(u.x,u.y,u.z)
      colors.push(c.r,c.g,c.b)
      // Both joints are the same, so the blend is free to mark polish.
      joints.push(bone,bone,gloss)
    }
    for(const i of g.index.array)indices.push(start+i)
  }
  // Every ball is rolled by hand, so none is quite round. Corner below 1
  // pats it into a soft block, above 1 it stays a ball.
  function oval(color,x,y,z,w,h,d,roll=0,yaw=0,tilt=0,corner=1){
    const size=Math.max(w,h,d)/unit,level=size>.4?2:size>.13?1:0
    const a=pieces++*2.399,wobble=gloss?0:.045
    const kx=2.1*Math.cos(a),ky=2.3*Math.sin(a*1.7),kz=2.2*Math.cos(a*2.3+1)
    join(unit>500?pebble:spheres[level],color,x,y,z,w,h,d,roll,yaw,tilt,(p,n)=>{
      const f=kx*p.x+ky*p.y+kz*p.z+a,lump=1+wobble*Math.sin(f)
      slope.set(kx,ky,kz).multiplyScalar(wobble*Math.cos(f))
      slope.addScaledVector(p,-slope.dot(p))
      if(corner!==1)for(const k of ['x','y','z']){
        const s=Math.sign(p[k]),r=Math.abs(p[k])
        p[k]=s*r**corner
        n[k]=s*r**(2-corner)
      }
      p.multiplyScalar(lump)
      n.sub(slope).normalize()
    })
  }
  // Rows of [height,radius], from hem to collar.
  function form(color,x,z,depth,rows){
    const curve=rows.map(([y,r])=>new T.Vector2(r,y))
    join(new T.LatheGeometry(curve,20),color,x,0,z,1,1,depth)
  }
  // A rolled snake of clay with round ends. Thread is too thin to need them.
  function line(color,r,...path){
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
    const thick=r/unit>.02
    join(new T.TubeGeometry(curve,path.length*(thick?4:2),r,thick?9:5,false),color)
    if(thick)for(const p of [path[0],path.at(-1)])oval(color,...p,r*1.03,r*1.03,r*1.03)
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    g.setAttribute('dye',new T.Float32BufferAttribute(colors,3))
    g.setAttribute('joint',new T.Float32BufferAttribute(joints,3))
    g.setIndex(indices)
    g.computeBoundingSphere()
    g.boundingSphere.radius+=.6
    return g
  }
  return {oval,form,line,part:id=>bone=id,polish:on=>gloss=on?1:0,finish}
}

function companion(dog){
  const {oval:o,part,line,polish,finish}=sculpture()
  const fur='#e8862b',light='#f9a845',vanilla='#ffeec6',screen='#14304c',mint='#50faff'
  const ball=(color,x,y,z,r,...turn)=>o(color,x,y,z,r,r,r,...turn)
  if(dog){
    o(fur,0,.63,-.11,.45,.42,.66,0,0,0,.9)
    o(vanilla,0,.55,.2,.38,.38,.4)
    // Two patches thumbed flat onto the back.
    o('#b9561f',.27,.83,-.31,.2,.17,.24,-.7)
    o('#b9561f',-.31,.74,-.03,.13,.17,.18,.9)
    // The scarf is one fat snake with a knot and a tail.
    line('#e2333c',.115,[0,.93,-.03],[.36,.86,.12],[.4,.75,.4],[0,.68,.59],[-.4,.75,.4],[-.36,.86,.12],[0,.93,-.03])
    o('#e2333c',.13,.66,.63,.13,.12,.1)
    o('#c9232f',.2,.5,.63,.1,.17,.06,.25)
    o(amber,-.05,.6,.7,.095,.1,.05)
    part(tail)
    line(fur,.13,[0,.71,-.66],[0,.87,-.87],[0,1.08,-.95])
    o(vanilla,0,1.17,-.95,.155,.2,.16,0,0,.1)
    part(head)
    o(light,0,1.17,.4,.59,.53,.5,0,0,0,.92)
    o(vanilla,0,1.02,.8,.29,.2,.21)
    o('#fb6676',.03,.85,.89,.1,.13,.05,-.08,0,-.2)
    for(const s of sides){
      o('#ab4b1c',s*.55,1.13,.3,.17,.4,.25,s*.24)
      ball(vanilla,s*.12,1.05,.88,.15)
      o(vanilla,s*.23,1.44,.77,.1,.05,.05,-s*(s>0?.35:.18))
      o('#f58467',s*.42,1.07,.71,.09,.065,.04,0,s*.6)
      part(eyes);polish(1)
      o(ink,s*.235,1.231,.855,.083,.098,.062,0,s*.35)
      part(head);polish(0)
    }
    polish(1)
    o(ink,0,1.16,1.02,.135,.1,.09)
    polish(0)
    for(let j=0;j<4;j++){
      const x=j%2?.24:-.24,z=j>1?-.429:.251
      part(j>1?j%2?leftArm:rightArm:j%2?rightLeg:leftLeg)
      o(fur,x,.35,z,.185,.29,.19)
      o(vanilla,x,.125,z+.055,.195,.13,.235,0,0,0,.85)
      for(const s of sides)o('#d9b98d',x+s*.055,.13,z+.27,.015,.055,.02)
    }
  }else{
    o(screen,0,.41,0,.49,.25,.5,0,0,0,.72)
    o('#e8f7f5',0,.64,0,.53,.27,.5,0,0,0,.74)
    line('#08b5b3',.07,[0,.74,.5],[.42,.74,.37],[.52,.74,0],[.42,.74,-.37],[0,.74,-.5],[-.42,.74,-.37],[-.52,.74,0],[-.42,.74,.37],[0,.74,.5])
    // A heart for the badge, from two balls and a point.
    for(const s of sides)o('#ff6b4e',s*.055,.6,.5,.075,.08,.045,s*.5)
    o('#ff6b4e',0,.55,.5,.07,.075,.043,.785,0,0,.8)
    for(const s of sides){
      for(const z of [-.29,.29]){
        o(navy,s*.49,.262,z,.15,.262,.265,0,0,0,.85)
        o('#3ba6a8',s*.62,.262,z,.06,.165,.165)
        ball(amber,s*.68,.262,z,.07)
      }
    }
    part(head)
    line('#08b5b3',.13,[0,.8,0],[0,.92,0])
    o('#fff4dd',0,1.14,0,.69,.5,.52,0,0,0,.76)
    o(screen,0,1.13,.29,.56,.375,.29,0,0,0,.76)
    for(const s of sides){
      o('#0fa9a8',s*.67,1.13,0,.13,.23,.22,0,0,0,.85)
      ball(amber,s*.78,1.13,0,.095)
      o('#ff8f77',s*.36,1.0,.555,.075,.05,.04)
      part(eyes);polish(1)
      o(mint,s*.21,1.162,.565,.078,.125,.05)
      part(head);polish(0)
    }
    line(mint,.032,[-.09,1.02,.59],[0,.97,.595],[.09,1.02,.59])
    line(navy,.045,[0,1.58,0],[.02,1.72,0],[-.01,1.86,0])
    ball('#ff6d28',-.01,1.93,0,.155)
  }
  return finish()
}

// A person walking with Robin still wears the same clothes in conversation
// and the crowd. Their group scale must also match the other main actors.
export function foreground(p,town=false){
  const actor=p.friend?citizen(p.friend.profile,true,p.friend):citizen(p.sprite)
  if(p.friend){
    actor.userData.neighbor=p.friend.id
    actor.children[0].scale.multiplyScalar(town?2.006/.604:3.241)
  }
  if(town)actor.scale.setScalar(.604)
  return actor
}

// A walking friend can change while the boat or tram stays loaded. Keep
// a single place on the vehicle, with shared geometry and a local pose.
export function companionSeat(parent,x,y,z,angle,scale){
  let actor
  return (guest,t,wave=false)=>{
    if(actor&&actor.userData.neighbor!==guest?.id){
      actor.removeFromParent()
      actor.children[0].material.dispose()
      actor=null
    }
    if(!guest)return
    if(!actor){
      actor=foreground({friend:guest})
      actor.scale.setScalar(scale)
      actor.position.set(x,y,z)
      actor.rotation.y=angle
      parent.add(actor)
    }
    actor.userData.animate(t,0,.113*Math.sin(t*.717),wave)
  }
}

// Shared vertex data, independent poses.
export function citizen(i,simple=false,visitor=null){
  return !simple&&(i===7||i===3)?pet(i):figure(visitor||(simple?{profile:i,seed:.13+i*.117,shade:(i*.29+.4)%1}:null),i)
}
function pet(i){
  const dog=i===7,bot=i===3
  if(!designs.has(i))designs.set(i,companion(dog))
  const pose=Array.from({length:8},()=>new T.Matrix4())
  const material=new T.ShaderMaterial({...renderer,defines:{RELIEF:1,CAST:1},uniforms:{...evening,pose:{value:pose},coastSun:{value:sunlight},
    seed:{value:.13+i*.117},boil:{value:0}}})
  const rig=new T.Mesh(designs.get(i),material)
  rig.userData.character=true
  const group=new T.Group()
  group.add(rig)
  const rotation=new T.Euler(),temp=new T.Matrix4()
  function pivot(id,parent,x,y,z,pitch,yaw,roll){
    const transform=pose[id].makeRotationFromEuler(rotation.set(pitch,yaw,roll,'YXZ'))
    const e=transform.elements
    transform.setPosition(x-x*e[0]-y*e[4]-z*e[8],y-x*e[1]-y*e[5]-z*e[9],z-x*e[2]-y*e[6]-z*e[10])
    if(parent!==null)transform.premultiply(pose[parent])
  }
  const phaseShift=material.uniforms.seed.value*7.31%1/12
  let held
  group.userData.animate=(t,stride=0,look=0,wave=false)=>{
    t=clayBeat(t+phaseShift)-phaseShift
    if(t===held)return
    held=t
    material.uniforms.boil.value=Math.round((t+phaseShift)*12)%97
    const time=t+i*2.71,breath=Math.sin(time*2.9)
    const walk=Math.abs(stride),nod=breath*.034
    const blink=Math.max(.095,Math.min(1,Math.abs((time+.82)%4.19-2.1)*13))
    const rise=bot?breath*.042:breath*.017+walk*.079
    pivot(body,null,0,.82,0,walk*.079,-.139*stride,.027*stride)
    pose[body].elements[13]+=rise
    pivot(head,body,0,bot?.8:dog?.86:1.716,dog?.42:0,-.146+nod-walk*.047,look+.093*Math.sin(time*1.64)+stride*.118,
      Math.sin(time*1.91)*.046+(wave?.097:0))
    const eyeY=bot?1.162:dog?1.231:2.17
    pose[eyes].copy(pose[head]).multiply(temp.makeScale(1,blink,1).setPosition(0,eyeY*(1-blink),0))
    if(bot)return
    pivot(tail,body,0,.702,-.62,breath*.089,.67*Math.sin(time*9),0)
    for(const s of sides){
      pivot(s<0?leftLeg:rightLeg,null,s*.24,.569,.251,s*stride*.663,0,0)
      pivot(s<0?leftArm:rightArm,null,s*.24,.569,-.429,-s*stride*.68,0,0)
    }
  }
  return group
}

// A creature to stand close to. Its strings are pulled here, where the game
// knows what it is doing. See puppet.js for what the two tables mean.
const bases=new Map()
export function basics({shape,kind}){
  if(!bases.has(shape)){
    const f=face(shape),v=([x,y,z,w])=>new T.Vector4(x,y,z,w)
    bases.set(shape,{
      shoulder:{value:v(reach(kind))},mitt:{value:new T.Vector3(...mitten(kind))},
      build:{value:new T.Vector4(hip(kind),kind.crown,f.belly,kind.middle||0)},
      eyes:{value:[...f.eyes,f.single].map(v)},
      mouthAt:{value:new T.Vector4(kind.middle||0,...kind.mouth,0)},bellyAt:{value:new T.Vector4(...kind.belly,0)}
    })
  }
  return bases.get(shape)
}
export function fixture(geometry,at,uniforms,fit){
  const material=new T.ShaderMaterial({vertexShader:gearVertex,fragmentShader:gearFragment,defines:{RELIEF:1,CAST:1},
    uniforms:{...uniforms,fixture:{value:at==='hand'?1:2},fit:{value:new T.Vector4(...fit)}}})
  const m=new T.Mesh(geometry,material)
  m.frustumCulled=false
  m.userData.character=true
  return m
}
// Somebody you stop in the rain keeps their umbrella up while you talk.
export function shelter(actor,size){
  const d=actor.userData,m=fixture(propGeometry('umbrella',2),'hand',d.uniforms,[0,size,1,1])
  m.material.defines.BROLLY=1
  actor.children[0].add(m)
  d.umbrella=m
}
const mixed=(v,x,y,z,t)=>{v[0]+=(x-v[0])*t;v[1]+=(y-v[1])*t;v[2]+=(z-v[2])*t}
function figure(visitor,i){
  let d,kind,shape,fine,Sx,Sy,Sz,L,front,held
  const first=visitor?design(visitor):resident(i)
  const pose=[new T.Matrix4(),new T.Matrix4()],A=pose[0].elements,B=pose[1].elements
  const uniforms={...evening,pose:{value:pose},coastSun:{value:sunlight},seed:{value:first.seed},boil:{value:0},
    tint:{},tint2:{},trait:{value:new T.Vector4()}}
  for(const k in basics(first))uniforms[k]={}
  const rig=new T.Mesh(undefined,new T.ShaderMaterial({vertexShader:creatureVertex,fragmentShader:creatureFragment,defines:{RELIEF:1,CAST:1},uniforms}))
  // From the same distance as in the crowd, the street shape will do.
  rig.onBeforeRender=(renderer,scene,camera)=>{
    const m=rig.matrixWorld.elements,c=camera.matrixWorld.elements
    const d=Math.hypot(m[12]-c[12],m[13]-c[13],m[14]-c[14])/Math.hypot(m[4],m[5],m[6])
    if(player)return
    if(d>1300)rig.geometry=creature(shape,1)
    else if(d<1200)rig.geometry=fine
  }
  const scale=(visitor?.stature?visitor.stature/180:visitor?.0186:.0196)*first.size
  rig.scale.set(scale*(visitor?.width||1),scale,scale)
  rig.userData.character=true
  const group=new T.Group()
  group.add(rig)
  let worn=[]
  // Becoming someone else keeps every uniform, which shadows and snacks share.
  const wear=(next,level=2)=>{
    d=next;({kind,shape}=d);[Sx,Sy,Sz,L]=reach(kind);held=null
    const b=basics(d)
    front=b.build.value.z
    for(const k in b)uniforms[k].value=b[k].value
    uniforms.tint.value=d.tone;uniforms.tint2.value=d.second;uniforms.trait.value.set(...d.trait)
    rig.geometry=fine=creature(shape,level)
    for(const m of worn){m.removeFromParent();m.material.dispose()}
    worn=[d.extra,d.carry].filter(Boolean).map(name=>{
      const {at}=props[name],m=fixture(propGeometry(name,2),at,uniforms,fitting(d,at))
      m.userData.at=at
      rig.add(m)
      return m
    })
    const shadow=group.userData.groundShadow
    if(shadow)shadow.geometry=creature(shape,1)
    Object.assign(group.userData,{uniforms,wear,kind,shape,eyeLine:kind.look[0],seat:hip(kind)*scale})
  }
  wear(first)
  // The player answers the controls at full frame rate. Everyone else holds
  // each pose for a twelfth of a second. The stride arrives with the pose,
  // so the whole figure waits and not just the clock.
  const player=i===0&&!visitor,phaseShift=d.seed*7.31%1/12
  const clamp=x=>Math.min(1,Math.max(0,x))
  const hand=[0,0,0]
  group.userData.animate=(t,stride=0,look=0,wave=false,seated=false,phase=0,speech=0,gaze=0,dance=false,jog=false)=>{
    const treat=group.userData.treat?.visible
    if(player&&d!==self())wear(self())
    if(!player){
      t=clayBeat(t+phaseShift)-phaseShift
      const key=[t,wave,seated,speech,dance,jog,treat].join()
      if(key===held)return
      held=key
      uniforms.boil.value=Math.round((t+phaseShift)*12)%97
    }
    const cover=group.userData.umbrella
    for(const m of worn)if(m.userData.at==='hand')m.visible=!treat&&!jog&&!cover
    const beat=t+i*1.817+d.seed*9,rest=Math.sin(beat*1.87),speed=seated?0:Math.min(1,Math.hypot(stride,phase))
    const hop=Math.abs(phase),run=jog?speed:0,pump=.5+.5*Math.cos(5.91*t),half=Math.sin(t*2.955)
    const talk=speech>0?Math.max(0,Math.sin(beat*8.3))*(.55+.45*Math.sin(beat*2.7)):0
    A.fill(0);B.fill(0)
    // Rise, squash, pitch, yaw, roll, twist.
    A[0]=(3.2+9*run)*hop*speed+(wave?1.6*Math.abs(Math.sin(beat*6)):0)
    A[1]=.012*rest+speed*(.075+.07*run)*(hop-.55)+talk*.035
    A[2]=.02*rest*(1-speed)+.05*speed+.12*run+(speech?.03+gaze*.35:0)
    A[3]=-.1*stride+.04*Math.sin(beat*.7)*(1-speed)
    A[4]=.15*stride+.03*Math.sin(beat*1.3)*(1-speed)+(speech>0?.05*Math.sin(beat*3.1):0)
    A[5]=look*.8+.09*Math.sin(beat*.9)*(1-speed)
    A[8]=seated?-1.3-.12*Math.sin(beat*1.9):stride*(.62+.25*run)
    A[9]=seated?-1.3+.12*Math.sin(beat*1.9):-stride*(.62+.25*run)
    A[10]=seated?3:Math.max(0,-phase)*(6+5*run)
    A[11]=seated?3:Math.max(0,phase)*(6+5*run)
    if(seated)A[0]+=chair-hip(kind)
    const glance=Math.floor(beat*.83)
    A[12]=Math.max(-.55,Math.min(.55,look*.9))+(speech?.1:.3)*Math.sin(glance*2.31)
    A[13]=-gaze*.9+(speech?.08:.2)*Math.sin(glance*3.77)
    A[14]=1-clamp(Math.abs((beat+.54)%4.43-2.215)*13)
    A[15]=Math.max(talk,wave?.8:0,dance?.5+.4*pump:0,run*.4)
    if(dance){
      A[0]=9*(1-pump);A[1]=.09*(.5-pump);A[3]+=.35*half;A[4]=.2*half
      A[8]=A[9]=0;A[10]=Math.max(0,half)*9;A[11]=Math.max(0,-half)*9
    }
    const [rain,wind,,bow]=gale.value,calm=!speech&&!dance
    if(!seated){
      const h=group.rotation.y,c=Math.cos(h),q=Math.sin(h),gust=wind*(.8+.2*Math.sin(t*2.3+i))
      A[2]-=.2*gust*(q*downwind[0]+c*downwind[1])
      A[4]+=.2*gust*(c*downwind[0]-q*downwind[1])
    }
    if(calm){
      // Tongue out for the rain, eyes up for a rainbow, heavy lids at night.
      if(!cover&&rain>.2&&Math.sin(beat*.7)>-.2){A[15]=2;A[13]=.4;A[2]-=.1}
      if(bow>.4){A[15]=Math.max(A[15],.8);A[13]=.42}
      A[14]=Math.max(A[14],.38*evening.nightfall.value)
    }
    const bang=t-struck.value-.1*d.seed,startle=bang>0&&bang<.62?Math.sin(bang*5.07):0
    if(startle){A[0]+=startle*(seated?8:27);A[1]+=.1*startle;A[14]=0;A[15]=1}
    for(const s of sides){
      const go=(x,y,z,t=1)=>mixed(hand,s*(Sx+x*L),Sy+y*L,Sz+z*L,t)
      go(.46+.05*rest,-.72+.1*Math.abs(stride),.2-s*stride*.5)
      if(seated)go(.3,-.5,.62)
      if(run)go(.36,-.16-s*stride*.24,.46-s*stride*.5,run)
      const say=speech>0?clamp(.6+.6*Math.sin(beat*1.9+s)):speech<0&&s<0?.25:0
      if(say)go(.42+.14*Math.sin(beat*4.6+s),-.12+.12*Math.sin(beat*3.7+s),.72,say)
      if(dance)go(.62+.2*half*s,.35+.5*s*Math.cos(t*2.955),.2)
      const full=s>0&&(treat||cover||d.trait[3]&&!jog&&!dance)
      if(full)go(.4,-.12+.04*rest,.7)
      else if(startle)go(.8,.6,.2,startle)
      if(full&&cover&&!treat){hand[0]=Sx+13;hand[1]=Math.max(Sy+7,kind.crown-57)+1.5*rest;hand[2]=24}
      if(wave&&(s>0)!==!!full)go(.55+.2*Math.sin(beat*7),.84,.12)
      // Mittens stay outside the belly.
      if(hand[2]<front*.5&&Math.abs(hand[0])<Sx*1.12)hand[0]=s*Sx*1.12
      for(let k=0;k<3;k++)B[k+(s<0?0:4)]=hand[k]
    }
  }
  return group
}

// Reuse the animated vertices to project a silhouette onto the promenade.
// The static shadow map remains cached while the cast moves.
const petShadow=`
  attribute vec3 joint;
  uniform mat4 pose[8];
  uniform float floorY;
  uniform vec3 coastSun;
  void main(){
    vec4 world=modelMatrix*pose[int(joint.x)]*vec4(position,1.);
    world.xyz-=coastSun*max(0.,(world.y-floorY)/coastSun.y);
    world.y=floorY;
    gl_Position=projectionMatrix*viewMatrix*world;
  }`
export function streetShadow(actor){
  const rig=actor.children[0]
  const material=new T.ShaderMaterial({
    uniforms:{...rig.material.uniforms,floorY:{value:.38}},
    defines:{CAST:1},
    // A silhouette often folds back on itself. A shared stencil keeps
    // overlapping limbs at the same opacity, even at oblique angles.
    transparent:true,depthWrite:false,
    stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp,
    vertexShader:actor.userData.kind?shadowVertex:petShadow,
    fragmentShader:'void main(){gl_FragColor=vec4(.026,.041,.065,.419);}'
  })
  // Flat on the ground, the street shape has the same outline.
  const {shape}=actor.userData,shadow=new T.Mesh(shape?creature(shape,1):rig.geometry,material)
  shadow.frustumCulled=false
  shadow.scale.copy(rig.scale)
  shadow.userData.character=true
  shadow.renderOrder=-1
  actor.add(shadow)
  actor.userData.groundShadow=shadow
  return shadow
}
