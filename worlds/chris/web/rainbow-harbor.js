import * as T from './vendor/three.js'
import {daylight} from './daylight.js'
import {model} from './models.js'
import {datePalm,flowers,lettering} from './balboa.js'
import {reflectable} from './reflection.js'
import {waterTaxiCrew} from './street-life.js'
import {movingModels} from './moving-models.js'

const mint='#0aad91',blue='#256a93',cream='#fff5d9',sun='#ffbd34',brick='#d44030',ink='#16384b',wood='#99442f'
const sides=[-1,1],pi=Math.PI
const bins=['#36506b','#d25644','#e5ad4a','#48896b','#5495b2','#efdbb1']

function gantry(p,b,x,z,i){
  const main=i%2?mint:'#d75a35'
  const h=17.416+i%3*2.247
  for(const side of sides){
    const at=(a,y,d)=>[x+a,y,z+side*5.481+d]
    for(const k of sides){
      b(main,at(k*7.67,.241,0),at(k*4.374,h,0),1.024)
      b(cream,at(k*7.37,1.36,0),at(-k*4.614,h,0),.462)
    }
    p('box',main,...at(-8.132,h,.1),35.486,.854,1.237)
    p('box',main,...at(4.874,h+6.44,.077),1.014,13.201,1.136)
    for(let j=0;j<4;j++)b(ink,at(4.866,h+12.831,0),at(-25.278+j*5.61,h+.648,0),.108)
    p('ball','!#ff7344',...at(4.872,h+13.37,0),.672,.667,.678)
    for(let j=0;j<10;j++){
      const k=-25.3+j*3.327
      b(main,at(k,h,.1),at(k+1.663,h+1.873,.1),.251)
      b(main,at(k+1.663,h+1.873,.1),at(k+3.327,h,.1),.251)
    }
  }
  p('box',cream,x+4.842,h+.584,z,7.939,5.629,10.406)
  p('pane',ink,x+4.843,h+1.277,z,8.066,2.094,10.694)
  p('box',main,x-15.348,h-.527,z,3.732,1.436,10.814)
  b(ink,[x-15.342,h-.46,z],[x-15.343,h-8.76,z],.141)
  p('box',bins[(i+1)%6],x-15.343,h-9.827,z,8.14,3.273,3.173)
}

// A retired liner now serves as a floating neighborhood. The former funnels
// vent the galleries, with gardens and a solar canopy on the upper deck.
let linerMesh
function shipHull(){
  const shape=[[-32.31,0,.464],[-32,4.661,.238],[-30.128,6.049,.115],[-26.1,7.793,0],
    [15.34,7.796,0],[22.869,7.484,.133],[27.741,6.516,.409],[32.163,4.221,.876],[37.497,0,1.589]]
  const bands=[[-1.58,.814,brick],[.524,.971,'#d84b2b'],[.875,.983,ink],[4.042,1,sun],
    [4.287,1.001,ink],[5.036,1.014,cream],[5.644,1.016,'#eba85c']]
  const pos=[],dye=[]
  const color=new T.Color()
  const point=(i,j,s)=>{
    const [u,r,h]=shape[i],[y,f]=bands[j]
    return [11.368+u*(1-.284*(1-f)),y+h*(.572+y*.103),69.751+s*r*f]
  }
  for(let i=1;i<shape.length;i++){
    for(let j=0;j<bands.length;j++)for(const side of j===6?[1]:sides){
      const k=Math.min(j+1,6),s=j===6?-side:side
      const a=point(i-1,j,side),b=point(i,j,side),c=point(i-1,k,s),d=point(i,k,s)
      pos.push(...a,...b,...c,...b,...d,...c)
      color.set(bands[j][2])
      for(let v=0;v<6;v++)dye.push(color.r,color.g,color.b)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(dye,3))
  g.computeVertexNormals()
  return new T.Mesh(g,daylight('ground'))
}
function horizon(p,b){
  const x=11.368,z=69.751
  for(let i=0;i<35;i++){
    const u=x-24.434+i*1.301
    p('cyl',i%9>6?'!#ffc969':'#9bbfca',u,2.79,z-7.787,.519,.219,.519,pi*.5)
  }
  for(let i=-2;i<3;i++)p('ring',brick,x+i*8.61,6.481,z-7.196,1.012,1.012,1.7)
  for(let j=0;j<3;j++){
    const y=7.072+j*2.998,w=46.728-j*5.236
    p('soft',cream,x+1,y,z,w,3.141,10.88)
    p('pane',blue,x+1,y+.176,z-4.896,w-.681,1.933,1.147)
    p('soft',cream,x+1,y+1.579,z,w+1.635,.437,12.416)
    for(let i=-9;i<=9;i++){
      const u=x+1+i*(w-1.16)/18
      p('box',cream,u,y,z-5.497,.189,2.423,.314)
      if(j===0)p('box',cream,u,y-.482,z-6.693,.099,1.678,.107)
    }
    if(j===0)b(cream,[x-21.814,y-.467,z-7.114],[x+23.843,y-.467,z-7.114],.112)
  }
  for(let j=-1;j<=1;j++){
    const u=x+j*9.118
    p('cyl',brick,u,17.478,z,4.817,7.092,4.488,0,0,-.12)
    p('cyl',ink,u+.385,20.541,z,4.851,1.782,4.515,0,0,-.12)
    p('cyl',sun,u+.289,19.363,z,4.914,.588,4.56,0,0,-.12)
    for(let i=0;i<4;i++){
      const a=u-2.197+i*1.998
      p('ball',j%2?sun:brick,a,9.073,z-6.484,1.883,.746,.876)
      p('box',cream,a,9.646,z-6.35,1.842,.412,.763)
    }
  }
  for(const s of sides){
    const u=x+26.66*s
    b(wood,[u,5.541,z],[u,22.246,z],.276)
    p('sails',mint,u,22.718,z,2.161,4.14,3,0,.228,-pi*.5)
    const end=x+s*8.75
    for(let j=0;j<9;j++){
      const at=q=>[u+(end-u)*q,19.18+1.527*q-3.019*Math.sin(pi*q),z]
      b(ink,at(j/9),at((j+1)/9),.065)
      const [a,y,d]=at(j/9)
      p('ball',j%2?'!#ffe289':'!#ffa567',a,y-.283,d,.389,.481,.399)
    }
    datePalm(p,b,x+s*14.537,z-2.463,5.91,s*1.091,14.543,true)
    for(let j=0;j<4;j++)p('leaf',j%2?'#347940':'#6fa532',x+s*(12.149+j*1.263),14.941,z-4.454,2.361,1.722,1.781)
  }
  p('box',ink,x+1,12.946,z-5.746,22.112,2.27,.384)
  p('box',blue,x-16.14,14.888,z+2.704,6.116,.248,6.235,.228)
  for(let j=-2;j<3;j++)p('box',cream,x-16.14,15.373+j*.208,z+.747+j,.156,.151,.174)
}

function waterfront(p,b){
  p('boards','#d9a365',0,.067,23.414,59.954,.274,10.677)
  p('box',wood,0,-.388,28.639,60,1.08,.462)
  for(let j=-9;j<=9;j++){
    p('cyl',wood,j*3.242,.063,28.616,.47,2.993,.47)
    p('cyl',cream,j*3.242,1.751,28.616,.55,.526,.55)
    if(j<9)b(cream,[j*3.242,1.274,28.616],[(j+1)*3.242,1.274,28.616],.119)
  }
  for(const s of sides){
    const x=s*16.7
    p('soft',cream,x,.83,22,9.17,1.29,3.314)
    datePalm(p,b,x,22.18,11.544,-s*1.892,.431)
    for(let j=-1;j<2;j++)flowers(p,x+j*3.12,21.671,1.378,1.817)
    p('box',ink,s*23.076,2.191,25.136,6.799,4.115,3.373)
    p('box',cream,s*23.076,4.153,25.136,7.222,.426,4.82)
    for(let j=-4;j<5;j++)p('box',j%2?cream:(s>0?mint:brick),s*23.076+j*.832,3.763,22.536,.838,.195,2.364,-.286)
    p('box',wood,s*23.076,1.619,23.084,6.784,.284,1.128)
  }
}

function waterBuses(area){
  const boats=Array.from({length:4},(_,i)=>{
    const seats=[]
    for(let j=0;j<5;j++)for(const s of sides)seats.push([j*1.292-2.54,s*.894,pi/2,i%2||j%2?'sit':'hands'])
    const crew=waterTaxiCrew(248+i,seats)
    for(const p of crew)p.stature*=.741
    return {crew}
  })
  const batch=movingModels(boats,(_,i,p,b)=>{
    const c=[mint,brick,sun,blue][i]
    p('hull',c,0,.542,0,11.766,2.134,3.711)
    p('soft',cream,-.455,1.067,0,9.182,.57,3.016)
    p('ball',cream,3.196,1.222,0,5.932,.266,2.547)
    for(let i=0;i<5;i++)p('soft',wood,i*1.292-2.54,1.463,0,1.106,.338,2.67)
    p('soft',c,-.112,3.953,0,8.442,.584,3.798)
    p('box',blue,0,4.263,0,6.736,.123,2.591)
    p('pane',blue,3.938,1.841,0,.157,1.446,3.217,0,0,-.274)
    for(const s of sides){
      for(const j of [-1,0,1])b(cream,[j*3.659,1,s*1.524],[j*3.659,3.931,s*1.524],.146)
      p('box',cream,-.06,1.934,s*1.561,7.484,.14,.129)
      p('ring',brick,2,2,s*1.564,1.184,1.184,2.877)
      p('ball','#e5fbfc',-5.54,-.163,s*1.716,6.873,.297,.686,0,s*.352)
    }
  })
  area.add(batch.group)
  const passengers=waterTaxiCrew('liner',[-9,-7.76,-6.51,-2.427,2.812,4.153,9.29,10.916,15.13,16.31,17.657,24.912,28.33,29.536].map((x,j)=>
    [x,63.217+.196*Math.sin(j),pi+(j%2?.771:-.781),j%4?'chat':'wave']))
  const strollers=waterTaxiCrew('portwalk',Array.from({length:6},()=>[0,63.764,pi/2,'walk']))
  for(const p of strollers){
    p.stature*=.672;p.gait=1.44;p.pace=1
  }
  for(const p of passengers)p.stature*=.675
  const front=boats[0].crew
  const regulars=front.slice(-2)
  const local={...regulars[0],profile:6,stature:.742,width:1,shade:0,pose:'sit'}
  let friend,seat
  function update(t,run){
    if(run?.guest!==friend){
      friend=run?.guest
      seat=friend&&{...regulars[1],...friend,id:undefined,stature:friend.stature*.74,pose:'sit'}
    }
    front[8]=run?.taxi?local:regulars[0]
    front[9]=run?.taxi&&seat?seat:regulars[1]
    for(const [i,q] of boats.entries()){
      const u=(run?.taxi?run.progress*pi*2-.772:t*.091-.116)+i*1.571
      q.x=53.186*Math.sin(u);q.z=44.38+7.371*Math.cos(u)
      q.y=-.666+.094*Math.sin(2.678*t+i)
      q.yaw=Math.atan2(7.371*Math.sin(u),53.186*Math.cos(u))
      q.transform.makeRotationY(q.yaw).setPosition(q.x,q.y,q.z)
    }
    for(const p of strollers){
      const q=t*.078+p.seed*13.613
      p.x=12.492+21.148*Math.sin(q);p.z=63.421+.4*Math.cos(q)
      p.angle=pi/2+pi*T.MathUtils.smoothstep(-Math.cos(q),-.09,.09)
      p.pace=Math.min(1,Math.abs(Math.cos(q))*2)
    }
    batch.update()
  }
  function populate(extras,n,z0,a){
    const c=Math.cos(a),s=Math.sin(a)
    for(const p of passengers)extras.show(p,n+p.x*c+p.z*s,5.677,z0-p.x*s+p.z*c,a+p.angle)
    for(const p of strollers)extras.show(p,n+p.x*c+p.z*s,5.677,z0-p.x*s+p.z*c,a+p.angle)
    for(const q of boats){
      const angle=a+q.yaw,u=Math.cos(angle),v=Math.sin(angle)
      const x=n+q.x*c+q.z*s,z=z0+q.z*c-q.x*s
      for(const p of q.crew)extras.show(p,x+p.x*u+p.z*v,q.y+1.603-p.stature*1.361,z-p.x*v+p.z*u,angle+p.angle)
    }
  }
  function view(run,mobile){
    const q=boats[0],facing=new T.Vector3(Math.cos(q.yaw),0,-Math.sin(q.yaw))
    const center=new T.Vector3(q.x,q.y+2.12,q.z)
    // From the forward observation deck, keep the bow in view and
    // turn to the port side as the liner comes alongside.
    if(run.mode===1){
      const eye=center.clone().addScaledVector(facing,4.333)
      eye.y+=.318
      const target=eye.clone().addScaledVector(facing,13.732)
      target.z+=17.423*facing.x;target.y+=2.487
      return [eye,target]
    }
    if(run.mode===2)return [center.clone().add(new T.Vector3(12,36,-39)),center]
    const eye=center.clone().addScaledVector(facing,-9.914)
    eye.z-=mobile?28:19.53;eye.y+=6.132
    const target=center.addScaledVector(facing,3.039)
    target.y+=mobile?3.25:2.724
    return [eye,target]
  }
  return {update,populate,view}
}
export function rainbowHarbor(area,rand){
  linerMesh??=shipHull()
  const hull=linerMesh.clone()
  hull.castShadow=hull.receiveShadow=true
  reflectable(hull);area.add(hull)
  const liner=model((p,b)=>{
    horizon(p,b)
    waterfront(p,b)
    p('box','#927869',0,-.541,124.5,277,3.86,48.778)
    for(let i=0;i<5;i++)gantry(p,b,-69.626+25.372*i,106.232+i*1.769,i)
    for(let i=0;i<24;i++){
      const x=(i-12)*9.525
      for(let j=0;j<1+Math.floor(rand()*4);j++){
        const u=x+rand()*.317,y=3.061+3.324*j
        const col=bins[Math.floor(rand()*6)]
        p('box',col,u,y,116.27,9.316,3.296,3.712)
        for(let k=0;k<6;k++)p('box',col,u+1.392*k-3.548,y,114.331,.35,3.089,.191)
      }
      const height=11.238+rand()*23.127
      p('pane',i%2?blue:ink,x,height*.5,134.795,8.981,height,10.946)
      for(let j=0;j<height;j+=3.857)p('box',cream,x,j,134.795,9.076,.523,11.349)
      p('box',cream,x,height,134.795,9.191,.849,11.461)
    }
  })
  reflectable(liner);area.add(liner)
  lettering(area,'H O R I Z O N',12.367,12.952,63.779,18.623,2.401,true)
  return waterBuses(area)
}
