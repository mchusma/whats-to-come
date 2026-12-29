import * as T from './vendor/three.js'
import {movingModels} from './moving-models.js'
import {model,setDetail} from './models.js'
import {altitude} from './island-terrain.js'

const x=9,z=11,y=altitude(x,z),turn=2*Math.PI
const cream='#fff5d5',blue='#164a62',red='#e03a48',teal='#119f9a',gold='#ffb12d'
const colors=[red,gold,teal,'#fb7842','#954375']
const wheel=[2.504,y+4.061,10.411],swings=[15.667,y+5.049,10.137]
const rail=new T.CatmullRomCurve3(Array.from({length:60},(_,i)=>{
  const a=i*turn/60
  return new T.Vector3(x+10.744*Math.sin(a),y+3.852+2.483*Math.sin(a*3),z+6.727*Math.cos(a))
}),true)

export function gardens(p,b){
  p('cyl','#a2bd54',x,y+.056,z,23.528,.545,18.481)
  p('cyl','#e6b170',x,y+.261,z,19.618,.294,12.227)
  p('cyl','#26a69d',x,y+.417,z,11.753,.261,8.039)
  p('box',cream,x,y+.526,z+3.311,2.473,.345,4.46)
  p('box',cream,x,y+1.758,z,6.776,2.654,2.57)
  p('hip',blue,x,y+3.625,z,7.536,1.797,3.236)
  for(let i=-2;i<=2;i++){
    const h=8.232-Math.abs(i)*1.794,u=x+1.73*i,v=z+Math.abs(i)*.478
    p('cyl',i%2?'#ffc29c':cream,u,y+.5*h,v,1.971,h,2.112)
    p('cone',i%2?gold:blue,u,y+h+1.761,v,2.354,3.836,2.347)
    p('cyl','!#ffd874',u,y+h,v,2.321,.19,2.315)
    p('cyl',gold,u,y+h+3.852,v,.079,1.524,.084)
    p('sails',red,u,y+h+4.51,v,1.039,1.332,1,0,0,-Math.PI/2)
    for(const side of [-1,1]){
      p('lamp',blue,u,y+h-1.009,v+side, .487,1.136,.173)
      p('box',gold,u,y+h-1.538,v+side*1.055,.752,.169,.324)
    }
    if(i!==0)for(const side of [-1,1])p('box',blue,u,y+2.221,v+side*1.022,.389,1.267,.133)
  }
  p('box',blue,x,y+1.667,z+1.45,1.871,2.262,.521)
  p('arch',cream,x,y+1.92,z+1.755,2.39,1.987,.566)
  p('cyl',gold,x,y+4.887,z+1.03,1.862,.361,1.862,Math.PI/2)
  p('cyl',cream,x,y+4.887,z+1.223,1.537,.137,1.537,Math.PI/2)
  for(let j=0;j<2;j++)p('box',blue,x+.144*j,y+4.994,z+1.324,.077,.753,.071,0,0,-j*1.131)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const q=x+s*(2.779+j*1.716)
      p('box',cream,q,y+.927,15.38,1.571,1.036,1.448)
      p('hip',colors[(j+(s>0?1:3))%5],q,y+1.801,15.38,1.749,.72,1.747)
      p('box',blue,q,y+1.117,16.102,1.198,.488,.11)
    }
    for(const k of [-1,1])b('#156483',[wheel[0]+s*2.324,y+.361,wheel[2]+k*.671],[wheel[0],wheel[1],wheel[2]+k*.277],.286)
  }
  p('cyl',red,swings[0],y+2.55,swings[2],.571,4.877,.571)
  p('cyl',blue,swings[0],y+.487,swings[2],3.92,.381,3.86)
  p('cone',gold,swings[0],y+5.661,swings[2],4.195,1.484,4.195)
  p('ball',red,swings[0],y+6.389,swings[2],.71,.694,.724)
  const nodes=rail.getSpacedPoints(76)
  for(let i=0;i<76;i++){
    const a=nodes[i],c=nodes[i+1]
    b('#e95036',a.toArray(),c.toArray(),.251)
    if(i%4===0){
      b(cream,a.toArray(),[a.x,y,a.z],.173)
      p('ball','!#ffdd79',a.x,a.y,a.z,.322,.286,.326)
    }
  }
}

export function miniatureRides(scene){
  const cars=Array.from({length:5},()=>({}))
  const train=movingModels(cars,(_,i,p)=>{
    p('box',blue,0,.15,0,.938,.276,1.119)
    p('box',colors[i],0,.347,0,.981,.347,1.157)
    p('box','!#fff69e',0,.473,.569,.822,.089,.061)
    for(const s of [-1,1]){
      p('box',blue,.212*s,.583,0,.291,.281,.294)
      p('leaf',i%2?'#ac673f':'#fabb7c',s*.212,.766,0,.267,.286,.271)
    }
  })
  const carousel=model((p,b)=>{
    for(let j=0;j<10;j++){
      const a=j*turn/10,dx=Math.sin(a),dz=Math.cos(a)
      p('box',colors[j%5],dx*2.839,-3.184,dz*2.839,.759,.617,.611,0,a)
      p('leaf','#ffbc87',dx*2.839,-2.781,dz*2.839,.37,.361,.36)
      b(cream,[dx*1.85,0,dz*1.85],[dx*2.839,-3.184,dz*2.839],.072)
    }
    p('cyl',red,0,-.067,0,4.193,.491,4.193)
  })
  const disk=model((p,b)=>{
    p('ring',teal,0,0,0,6.25,6.25,5.12)
    p('ring','!#ffcd65',0,0,0,5.339,5.339,2.81)
    p('cyl',gold,0,0,0,1.134,.816,1.136,Math.PI*.5)
    for(let i=0;i<12;i++){
      const a=i*turn/12,dx=Math.sin(a)*2.981,dy=Math.cos(a)*2.981
      p('box',colors[i%5],dx,dy,0,.789,.696,.881,0,0,-a)
      b(cream,[0,0,0],[dx,dy,0],.105)
    }
  })
  disk.position.set(...wheel);carousel.position.set(...swings)
  for(const g of [train.group,disk,carousel]){
    setDetail(g,118)
    g.traverse(m=>m.castShadow=false)
    scene.add(g)
  }
  const forward=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3()
  const vertical=new T.Vector3(0,1,0),pos=new T.Vector3()
  const gap=1.296/rail.getLength()
  return t=>{
    for(let i=0;i<cars.length;i++){
      const u=(1.014+.122*t-i*gap)%1
      rail.getPointAt(u,pos)
      rail.getTangentAt(u,forward)
      right.crossVectors(vertical,forward).normalize()
      up.crossVectors(forward,right)
      cars[i].transform.makeBasis(right,up,forward).setPosition(pos)
    }
    train.update()
    disk.rotation.z=.412*t
    carousel.rotation.y=1.273*t
  }
}
