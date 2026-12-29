import {daylight} from './daylight.js'
import {model} from './models.js'
import {datePalm,flowers,sailboat} from './balboa.js'
import {reflectable} from './reflection.js'
import {flotilla} from './kayaks.js'
import {movingModels} from './moving-models.js'
import * as T from './vendor/three.js'

const sides=[-1,1],pi=Math.PI
const wood='#664238',kelp='#25654b',lime='#8ab332',gold='#ffb232',blue='#115c75',white='#fff5d8',brick='#c44933'
const sandstone=['#bc8054','#cc9d70','#e3b878','#a66444','#95644e','#e4be95']
const warm=['#ff7145','#dd3e5a','#f4ac31','#73bcbb','#4d86b6']

// A wind-pruned pine. The broad, crooked crown and exposed branches are
// intentionally different from both the street palms and the alpine firs.
function pine(p,b,x,y,z,k,s=1){
  const wood='#663f32'
  const v=(a,h,d=0)=>[x+s*a*k,y+h*k,z+d*k]
  b(wood,v(0,0),v(.7,2.19),.788*k)
  b(wood,v(.7,2.01),v(.36,4.594),.573*k)
  for(let i=0;i<6;i++){
    const a=i*2.399,r=i>0?2.67:0
    const dx=1.284+Math.sin(a)*r,dz=Math.cos(a)*r
    const h=6.63+(i%3)*.672-(i===0?-1.865:.39)
    const j=v(dx*.59,h-1.573,dz*.639)
    b(wood,v(.415,3.804),j,.379*k)
    b(wood,j,v(dx,h,dz),.23*k)
    p('crown',i%2?'#246244':kelp,...v(dx,h,dz),5.18*k,2.379*k,4.394*k,0,a)
    p('crown',i%2?'#57913b':'#448731',...v(dx+.227,h+.609,dz),4.754*k,2.17*k,4.12*k,0,a)
  }
}
function crag(p,b,x,y,z,s,rand,trees=true){
  const w=13.53+rand()*7.331
  for(let j=0;j<4;j++){
    const h=j*.248*y
    p('leaf',sandstone[(j+Math.floor(3*rand()))%6],x+.545*j*s,h,z,w-j*.515,y*.734,17.41,0,.425*j,.228*s)
    p('leaf',sandstone[j+1],x-w*.35*s,h*.735,z-2,6.699,y*.576,7.445,.31,j,.143*s)
  }
  p('leaf','#81a342',x+1.171*s,y-.61,z,w*.941,3.28,16.373,-.032,.36,.194*s)
  if(trees)pine(p,b,x+s*1.41,y-.367,z,1.063,s)
  for(let j=0;j<7;j++){
    const r=1.84+rand()*3.913
    p('leaf',sandstone[j%4],x-(4.53+rand()*8.456)*s,0,z-9.25+rand()*14.382,r*1.314,r,r,.611,j)
  }
}

function lookout(p,b){
  const x=-19.438,z=44.273
  p('cyl','#977153',x,.568,z,11.871,3.911,11.871)
  p('cyl','#cead8a',x,9.713,z,7.759,15.286,7.759)
  p('cyl','#eece9d',x,16.081,z,8.752,.546,8.752)
  p('cyl','#864932',x,16.52,z,8.6,.264,8.6)
  p('cyl','#eaad75',x,17.627,z,8.337,2.197,8.337)
  p('cone','#4d8391',x,21.447,z,9.315,5.533,9.315)
  p('ball','!#ffe180',x,24.281,z,.813,1.019,.813)
  for(let i=0;i<10;i++){
    const a=i*pi*.2
    p('lamp',blue,x+4.137*Math.sin(a),17.621,z+4.137*Math.cos(a),1.267,1.588,.129,0,a)
    p('box','#775138',x+4.241*Math.sin(a),18.6,z+4.241*Math.cos(a),1.784,.24,.261,0,a)
  }
  for(let i=0;i<34;i++){
    const a=2.23+i*.166,h=2.703+i*.385
    const at=(a,y,r)=>[x+r*Math.sin(a),y,z+r*Math.cos(a)]
    p('box','#deae77',...at(a,h,4.458),1.066,.351,2.43,0,a)
    b('#624331',at(a,h,5.399),at(a,h+1.481,5.399),.118)
    if(i)b('#624331',at(a-.166,h+1.096,5.399),at(a,h+1.481,5.399),.156)
    if(i%9===1){
      const u=a+pi*.367
      p('soft','#402c32',...at(u,h+1.736,3.885),.774,2.215,.112,0,u)
    }
  }
  for(let i=0;i<76;i++){
    const h=2.699+Math.floor(i/8)*1.336,a=i%8*.449+1.611+i*.017
    p('box',i%3?'#ddb78e':'#a37b59',x+3.818*Math.sin(a),h,z+3.818*Math.cos(a),.857,.49,.143,0,a)
  }
}

function easel(p,b,x,z,i){
  const y=-(z-18)*.054
  for(const s of sides)b('#6b4125',[x+s*1.017,y,z-.467],[x,y+3.989,z],.142)
  b('#6b4125',[x,y,z+1.346],[x,y+3.889,z],.155)
  p('box',white,x,y+2.272,z-.29,2.893,2.458,.158)
  p('box',i%2?'#66cbe4':'#ff9469',x,y+2.369,z-.389,2.613,1.971,.052)
  p('box',i%2?'#057b87':'#393964',x,y+1.757,z-.429,2.613,.73,.052)
  p('ball','#fff6a6',x-.727,y+2.664,z-.439,.624,.624,.078)
  p('box','#955345',x+.613,y+2.223,z-.466,.452,1.266,.029)
  p('cone',warm[(i+2)%5],x+.613,y+2.984,z-.491,.829,.691,.122)
  p('boards','#af6332',x,y+1.096,z-.436,3.151,.133,.59)
  for(let j=-2;j<=2;j++)p('cyl',warm[j+2],x+.423*j,y+1.261,z-.523,.213,.242,.223)
}

export function laguna(area,rand){
  const tower=model(lookout)
  tower.scale.set(.9,.773,.9);tower.position.set(-1.994,0,11.406)
  reflectable(tower);area.add(tower)
  const shore=model((p,b)=>{
    for(let j=0;j<7;j++)crag(p,b,-36.116-2.347*j,7.687+3.611*Math.cos(j*.719),32.11+j*9.541,-1,rand,j%2)
    for(let i=0;i<16;i++){
      const z=28.342+i*.934
      p('leaf',sandstone[i%5],-21.469+4.414*Math.sin(i*2.847),.37,z,6.46,3.591,5.331,.182,i*.73)
    }
    for(let i=0;i<5;i++){
      sailboat(p,b,-12+14.692*i,82.31+11.813*Math.cos(i*1.6),.842+.457*rand(),warm[i])
      const x=14.647+5.94*i
      p('leaf','#ac7149',x,.08,37.2+.714*i,7.52,6.04,5.643,0,.371*i)
      p('leaf',kelp,x,2.9,37.4+.714*i,6.653,1.41,5.21,.128,.743*i)
    }
    for(const [i,x] of [-24,-17,-10.221,8.13,14.633,22.272].entries())easel(p,b,x,i%2?21.264:21.95,i)
    datePalm(p,b,-19.89,18.45,11.4,2.463)
    datePalm(p,b,19.91,19.117,9.351,.831)
    for(const s of sides)for(let i=0;i<7;i++)flowers(p,s*(5.05+1.166*i),23.43+rand()*1.761,-.319,1.2)
  })
  reflectable(shore);area.add(shore)
  return {}
}

// A sea arch eroded through compact sandstone. The inner surface retreats
// in ledges as it approaches the water. The thin cap keeps its green color.
function archGeometry(){
  const pos=[],dye=[],c=new T.Color()
  function row(u,j,section){
    const v=u/26,a=pi*v
    const x=section?29.32:8.053,z=section?52.5:58.74,w=section?7.92:10.218,h=section?7.33:10.342
    const rough=.61*Math.sin(47*v+12.95*j)+.338*Math.cos(94*v+j*32.74)
    const wrinkle=.497*Math.sin(9.41*v)+.685*Math.cos(21.543*v+.151*j)
    const profile=[
      [-.712,13.04],[-.143,9.52],[.256,6.03],[.461,2.493],[-.577,-.18],
      [.519,-1.639],[2.149,-2.633],[4.029,-2.284],[5.116,-.693],
      [5.232,1.529],[5.372,4.451],[5.535,8.619],[5.891,13.031]
    ]
    const [r,depth]=profile[j]
    const dx=Math.cos(a)*(w+r+rough)+1.619*Math.sin(a)+.68*Math.sin(3*a)
    const layer=h+r+rough*.61+wrinkle
    const y=-1.977+Math.max(0,Math.sin(a))**.663*layer
    return [x+dx,y,z+depth+rough*.63+wrinkle-.162*dx]
  }
  const tones=['#6c4533','#835137','#996346','#ba8156','#bb7e53','#d29660','#d9a267','#eabe82','#b59156','#7a963e','#73943a','#749450']
  for(let k=0;k<2;k++)for(let j=0;j<12;j++)for(let i=0;i<26;i++){
    const a=row(i,j,k),b=row(i+1,j,k),d=row(i,j+1,k),e=row(i+1,j+1,k)
    const base=j>=9&&d[1]<6?sandstone[1]:tones[j]
    c.set(base).multiplyScalar(.962+.129*Math.sin(i*2.423+j*3.657))
    pos.push(...a,...b,...d,...b,...e,...d)
    for(let m=0;m<6;m++)dye.push(c.r,c.g,c.b)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(dye,3))
  g.computeVertexNormals()
  return g
}
const archMat=daylight('ground')
let arches
function caves(p,b,rand){
  for(let i=0;i<11;i++){
    const x=20.556+Math.sin(i*4.121)*4.411
    p('leaf',sandstone[i%6],x,.258,55.156+4.343*Math.cos(i*2.422),7.291,6.162,6.564,.38,i)
  }
  for(const [x,y,z,r] of [[9.672,13.31,61.873,.76],[14.557,11.884,61.233,.653],[30.034,10.297,55.481,.849]]){
    pine(p,b,x,y,z,r,-1)
    p('crown',lime,x,y+.52,z,5.443,1.994,5.917)
  }
  for(let i=0;i<7;i++)crag(p,b,38.431+i*4.411,9.668+3.877*Math.sin(i*.49),34.793+6.454*i,1,rand,i%3)
  for(let i=0;i<6;i++)crag(p,b,-43.918-i*6.81,7.821+5.34*Math.sin(i*.817),29.974+7.494*i,-1,rand,i%2)
  for(const [x,y,z] of [[-21,1,32.07],[-17.57,.84,32.12],[-13.62,1.14,32.243],[10.57,.36,31.38],[15.76,1.13,31.96],[20.97,.69,31.64]]){
    p('leaf','#9f7555',x,y-1.887,z,7.75,3.846,4.83,.047,x)
    p('leaf','#c89769',x,y-.937,z,6.631,2.083,4.111,.062,z)
  }
  for(let j=0;j<4;j++)sailboat(p,b,-43.5+12.217*j,97.981+16.21*rand(),.814+rand()*.369,warm[j])
}

function rookery(area){
  const rest=[[-20.86,1,32,-.431],[-17.57,.84,32.12,1.895],[-13.62,1.14,32.243,.434],
    [10.57,.36,31.38,-1.356],[15.76,1.13,31.96,2.919],[20.97,.69,31.64,-.437]]
  const lions=rest.map(([x,y,z,a],i)=>({x,y,z,a,k:[1,.72,1.125,.83,1.063,.673][i]}))
  const paint=(x,i)=>['#684432','#b27953','#533636'][i%3]
  const bodies=movingModels(lions,(q,i,p)=>{
    const c=paint(q,i)
    p('ball',c,0,.618,0,1.48,1.173,3.209,-.196)
    p('ball',c,0,1.135,.937,1.464,2.039,1.528,.212)
    p('ball','#d8ad85',0,1.337,1.493,.988,1.631,.368,.351)
    for(const s of sides){
      p('ball',c,.744*s,.317,.491,.479,.334,1.393,.119,-s*.735)
      p('ball',c,.283*s,.338,-1.608,.571,.296,1.047,.037,-s*.491)
    }
  })
  const faces=lions.map(()=>({}))
  const heads=movingModels(faces,(q,i,p,b)=>{
    const c=paint(q,i)
    p('ball',c,0,.142,0,1.109,1.248,1.123)
    for(const s of sides){
      p('ball','#b88767',s*.123,.093,.561,.534,.421,.563)
      p('ball','#291e2f',s*.307,.317,.458,.189,.201,.137)
      p('ball',white,s*.292,.367,.504,.066,.076,.061)
      for(let j=0;j<2;j++)b('#ffe1b1',[s*.201,.012+j*.064,.799],[s*.674,-.059+j*.097,.712],.019)
    }
    p('ball','#312130',0,.233,.787,.279,.207,.186)
  })
  area.add(heads.group,bodies.group)
  reflectable(heads.group);reflectable(bodies.group)
  const temp=new T.Object3D()
  for(const q of lions){
    temp.position.set(q.x,q.y,q.z);temp.scale.setScalar(q.k);temp.rotation.y=pi+q.a
    temp.updateMatrix();q.transform.copy(temp.matrix)
  }
  bodies.update()
  temp.scale.setScalar(1)
  return t=>{
    for(const [i,q] of lions.entries()){
      const a=t*.764+i*.971
      temp.rotation.set(-.21+.416*Math.sin(a*1.716),.637*Math.cos(a),.221*Math.sin(a*.878))
      temp.position.set(0,1.996+.073*Math.sin(a*2.629),1.184)
      temp.updateMatrix();faces[i].transform.multiplyMatrices(q.transform,temp.matrix)
    }
    heads.update()
  }
}
export function laJolla(area,rand){
  arches??=archGeometry()
  const cave=new T.Mesh(arches,archMat)
  cave.castShadow=cave.receiveShadow=true;reflectable(cave);area.add(cave)
  const shore=model((p,b)=>{
    caves(p,b,rand)
    pine(p,b,-17.514,-.047,18.762,1.431,1)
    pine(p,b,18.563,-.207,22.031,1.314,-1)
    for(let i=0;i<3;i++){
      const x=-10.536+i*2.868
      p('hull',warm[i],x,.072,23.662,7.523,.861,1.731,0,1.214)
      p('ball','#263143',x,.414,23.662,3.756,.206,1.27,0,1.214)
      p('box',gold,x-.262,.617,24.159,3.871,.13,.168,0,-.396)
    }
    for(let i=0;i<5;i++)flowers(p,8.541+i*1.749,18.768,-.048,1.318)
    b(wood,[11.412,.382,21.821],[11.455,4.671,21.473],.208)
    p('sails','#eb572d',11.41,4.476,21.447,1.771,3.665,2,0,.259,pi/2)
  })
  reflectable(shore);area.add(shore)
  const watch=rookery(area)
  const boats=flotilla(area,true)
  return {update(t,run){watch(t);boats.update(t,run?.kayak)},populate:boats.populate}
}
