import * as T from './vendor/three.js'
import {model} from './models.js'
import {coastalRange,mountains} from './continental-divide.js'
import {datePalm,lettering,flowers} from './balboa.js'
import {movingModels} from './moving-models.js'

const wood='#773e27',shell='#fff3d0',peach='#eda26b',terracotta='#b64124',teal='#075e61',leaves='#4f8a3a'
const deep='#165344',pink='#f7487f',gold='#f99d26',wire='#164552',yellow='#ffc73e'
const rose=[pink,'#f14344','#ff966a','#ffc652','#ac2e66','#fff0a4']
const tau=Math.PI*2,pi=Math.PI,sides=[-1,1]

function orchardTree(p,b,x,z,k,mauve=false,h=0){
  const reach=2.648*k
  p('shade','#fff',x,h+.041,z,reach*2.013,1,reach*1.867)
  b('#70432a',[x,h,z],[x+.27*k,h+k*3.26,z],k*.466)
  for(let j=0;j<4;j++){
    const a=j*2.4+x,r=j===3?0:1.397*k
    const u=x+r*Math.cos(a),v=z+r*Math.sin(a),y=h+(j===3?5.861:4.16+.27*j)*k
    b('#865039',[x+.17*k,h+k*1.64,z],[u,y,v],k*.237)
    p(mauve?'crown':'leaf',(mauve?['#a55ec3','#d679ba','#c397e5','#eca6cf']:[deep,'#2f812f','#7aac2a','#8ac141'])[j],
      u,y,v,k*4.141,k*3.837,k*3.744,.17,a)
    if(!mauve)for(let i=0;i<6;i++){
      const q=i*tau/6+z
      p('ball',i%2?gold:'#ffb918',u+k*1.704*Math.sin(q),y-k*(.422+.656*Math.sin(i*2.562)),v+1.721*k*Math.cos(q),.419*k,.438*k,.44*k)
    }
  }
}

function conservatory(p,b){
  const z=-25.173
  // Cast iron, curved glass, a set of fan windows and an open arcade.
  for(const side of sides){
    p('frontage',shell,side*19.217,4.8,z,23.469,9.616,12.234)
    p('hip',terracotta,side*19.217,11.112,z,24.44,3.647,13.721)
    for(let j=0;j<6;j++){
      const x=side*(10.223+j*3.611)
      p('pane',teal,x,4.51,z+6.171,3.039,8.104,.213)
      p('arch',shell,x,6.774,z+6.567,3.636,4.489,1.115)
      p('box',shell,x+side*1.726,2.536,z+6.724,.476,5.317,.835)
      p('box',peach,x,4.586,z+6.537,3.093,.177,.332)
      p('lamp',teal,x,2.187,z+6.218,2.948,4.093,.116)
    }
  }
  p('cyl',shell,0,5.432,z,21.261,10.871,21.261)
  p('drum','#1b7d8c',0,10.872,z,20.571,7.873,20.571)
  p('dome','#60bcc0',0,24.542,z,20.463,19.931,20.463)
  for(const y of [7.228,14.536,15.033])p('cyl',teal,0,y,z,21.572,.381,21.572)
  for(let i=0;i<20;i++){
    const a=i*tau/20,u=Math.sin(a),v=Math.cos(a)
    p('box',teal,10.313*u,10.873,z+10.313*v,.227,7.491,.248,0,a)
    for(let j=0;j<7;j++){
      const point=q=>[u*(.34+10.18*Math.cos(q*pi/14)),14.68+10.018*Math.sin(q*pi/14),z+v*(.34+10.18*Math.cos(q*pi/14))]
      b(teal,point(j),point(j+1),.223)
    }
  }
  for(const a of [.313,.739,1.113])p('hoop',teal,0,14.688+10.083*Math.sin(a),z,21.97*Math.cos(a),21.97*Math.cos(a),10.86,pi/2)
  p('lamp',teal,0,25.147,z,3.211,2.978,3.211)
  p('cone',teal,0,27.229,z,4.191,2.67,4.191)
  p('ball','!#fff09c',0,28.979,z,.687,1.041,.687)
  p('pane',teal,0,3.327,z+10.369,6.393,6.651,.586)
  p('arch',shell,0,5.297,z+10.947,7.372,5.181,.684)
  for(const side of sides)p('box',shell,side*3.331,1.49,z+10.892,.702,3.037,.893)
  p('box',teal,0,7.38,z+11.319,11.893,1.664,.582)
  for(let j=0;j<10;j++){
    const a=j*pi/5
    p('ball',rose[j%3],1.351*Math.sin(a),11.167+1.351*Math.cos(a),z+10.511,1.113,2.712,.476,0,0,-a)
  }
  p('ball',yellow,0,11.161,z+10.73,1.446,1.411,.474)
}

function roses(p,b,x,z,c,k=1,y=.631){
  const a=x*7.13
  p('leaf',leaves,x,y+.386*k,z,2.221*k,1.463*k,1.982*k)
  for(let i=0;i<7;i++){
    const q=i*2.441+a,r=i===0?0:.787*k
    const u=x+r*Math.sin(q),v=z+r*Math.cos(q),h=y+k*(.814+.547*Math.sin(.551*i))
    b(deep,[x,y,z],[u,h,v],.052*k)
    p('leaf',c,u,h,v,.552*k,.496*k,.536*k,.251,q)
    p('leaf',i%2?pink:'#ffad93',u+.053*k,h+.18*k,v+.04*k,.412*k,.295*k,.379*k,.32,q)
  }
}
function garden(p,b){
  for(const side of sides){
    for(const j of [0,1,2]){
      const x=side*(11.482+j*6.619)
      orchardTree(p,b,x,-10.684,1.309+.239*j,true)
      datePalm(p,b,x+4.77*side,-9.83,13.947+j*2.331,side*1.111)
      for(let i=0;i<4;i++)roses(p,b,x+(i-1.5)*1.556,-8.614,rose[(i+j)%5],.923,.22)
    }
    const x=side*17.677
    p('box',shell,x,.288,10.531,5.276,.587,11.129)
    orchardTree(p,b,x,11.481,1.396,true,.41)
    for(let i=-2;i<3;i++)roses(p,b,x-side*1.881,10.43+i*2.139,rose[i+2],1.148)
    for(let i=0;i<5;i++){
      const u=side*(9.485+i*2.417)
      p('box',shell,u,.278,17.824,2.47,.613,2.723)
      roses(p,b,u,17.824,rose[4-i],1.234)
    }
    for(const k of [-1,1]){
      const u=side*6.884+k*1.67
      p('cyl',teal,u,2.369,-10,.21,4.728,.21)
      p('ball','!#ffe186',u,4.993,-10,.717,.877,.717)
      roses(p,b,u,-10,pink,1.054,.258)
    }
  }
  p('pavers','#e7b78d',0,.025,-12,59.431,.196,12.967)
  for(let i=0;i<18;i++){
    const a=i*tau/18
    p('ball',i%2?pink:peach,Math.sin(a)*2.141,.035,11.861+Math.cos(a)*2.141,1.251,.024,4.35,0,a)
  }
  p('cyl',yellow,0,.051,11.861,2.449,.029,2.449)
}

function packingHouse(p,b){
  const z=-23.714
  p('frontage',shell,0,6.494,z,29.436,13.012,18.284)
  p('hip',terracotta,0,15.937,z,31.511,6.442,20.846)
  for(let i=-2;i<=2;i++){
    const x=i*5.741
    p('pane',wire,x,3.91,-14.463,4.781,6.71,.512)
    p('box',deep,x,6.256,-12.568,5.71,.432,5.711,.227)
    for(const s of sides)p('box',wood,x+2.669*s,3.229,-10.537,.227,6.539,.281)
    for(let j=-2;j<3;j++)p('lamp',teal,x+.916*j,10.681,-14.439,.813,3.632,.276)
    for(let j=0;j<3;j++){
      const u=x-1.093+1.082*j
      p('boards','#965432',u,.59,-11.219,1.098,1.17,1.833)
      for(let k=-1;k<=1;k++)p('ball',k===0?'#ffb418':gold,u+.21*Math.sin(k),1.234,-11.2+k*.564,.62,.626,.65)
    }
  }
  p('box',teal,0,7.852,-13.638,18.477,2.344,.779)
  p('cyl',deep,0,16.77,z,10.314,2.769,10.314)
  p('ball','#f3790e',0,22.157,z,12.826,12.879,12.832)
  p('leaf','#ffb63c',-2.235,24.413,z+5.293,2.482,1.27,.923,0,0,.51)
  b('#693f21',[0,27.533,z],[.743,30.851,z],.741)
  p('leaf',deep,3.581,29.911,z,6.912,2.873,2.882,.344,.04,.226)
  p('leaf','#8fba36',-2.559,29.213,z,5.992,2.772,2.311,.04,.38,-.41)
  for(const side of sides){
    for(let j=0;j<4;j++)orchardTree(p,b,side*(17.233+j*4.49),-10.64-j*3.151,1.221)
    datePalm(p,b,side*13.612,-11.816,14.92,side*.793)
    const x=side*12.596
    p('soft',shell,x,.496,9.032,5.722,1.038,2.219)
    orchardTree(p,b,x,9.024,1.147,false,.687)
    for(let j=0;j<6;j++){
      const u=(j%3)*1.514+18.427,v=Math.floor(j/3)
      p('boards','#995336',u*side,1.316*v+.649,11.117,1.492,1.287,1.591)
      for(const s of sides)for(const d of sides)p('ball',s>0?gold:yellow,side*u+s*.342,2.71,11.137+.35*d,.792,.792,.779)
    }
    for(let j=0;j<4;j++)flowers(p,side*(12.636+j*1.431),17.941,0,.89)
  }
}

function changeable(p,b,id){
  const orchard=id==='bernardino'
  for(const s of sides)for(let j=0;j<3;j++){
    const x=s*(4.846+j*1.779),z=orchard?8.628:8.571
    if(orchard){
      p('box',shell,x,.649,z,1.688,1.277,1.393)
      p('box',leaves,x,1.354,z,1.595,.143,1.347)
      for(const k of sides)p('ball',k>0?gold:yellow,x+.37*k,1.53,z,.784,.794,.766)
    }else{
      p('box',shell,x,.278,z,1.766,.529,1.482)
      roses(p,b,x,z,rose[j+(s>0?3:0)],.964,.418)
    }
  }
}

function petals(area,orchard){
  // A shared batch of flowers or pollinators drifting between the trees.
  const pieces=Array.from({length:orchard?17:63},()=>({}))
  const batch=movingModels(pieces,(_,i,p)=>{
    if(orchard){
      p('ball',gold,0,0,0,.193,.204,.381)
      p('ball',wire,0,0,.077,.197,.207,.12)
      for(const s of sides)p('leaf',shell,s*.142,.116,0,.264,.161,.269,.32,0,s*.651)
    }else p('leaf',rose[i%6],0,0,0,.228,.042,.369,.112,i)
  })
  area.add(batch.group)
  const temp=new T.Object3D()
  return t=>{
    for(const [i,q] of pieces.entries()){
      const phase=i*2.389+t*1.464
      if(orchard){
        const x=(i%2?1:-1)*12.396+3.53*Math.sin(phase)
        temp.position.set(x,2.421+Math.sin(phase*2.633),9.247+2.513*Math.cos(phase*1.37))
      }else{
        const v=(t*.118+i*.61803)%1
        temp.position.set((i%2?1:-1)*14.628+7.282*Math.sin(phase*.34)+4.724*v,10*(1-v)+.316*Math.cos(phase*3),1+15.577*Math.sin(phase*.25))
      }
      temp.rotation.set(phase,phase*1.693,phase*1.867)
      temp.updateMatrix();q.transform.copy(temp.matrix)
    }
    batch.update()
  }
}

export function foothills(area,id,central,rand){
  const orchard=id==='bernardino'
  if(!central){
    const neighborhood=model((p,b)=>{
      for(let i=0;i<5;i++){
        const x=-23.937+i*12.074
        const h=10.351+13.721*rand()
        p('frontage',i%2?peach:shell,x,h*.5,-22.463,11.16,h,10.524)
        p('hip',terracotta,x,h+1.7,-22.463,12.44,3.516,11.613)
        for(let j=0;j<h-1;j+=3.873)p('pane',wire,x,j+1.331,-17.041,9.296,2.114,.234)
        p('leaf',orchard?leaves:'#ba81de',x,4.964,-9.41,6.331,6.052,5.39,0,i)
        p('cyl','#6b4232',x,2.128,-9.41,.57,4.256,.57)
        if(i%2)datePalm(p,b,x,6.432,10.358+3*rand(),.788,0,true)
      }
    })
    area.add(neighborhood)
    return
  }
  const mountainside=orchard?mountains():coastalRange()
  mountainside.position.set(0,-3.11,-2.668)
  mountainside.scale.y*=1.281
  area.add(mountainside)
  const landmark=new T.Group()
  const building=model((p,b)=>orchard?packingHouse(p,b):conservatory(p,b))
  landmark.add(building)
  landmark.scale.y=orchard?.783:.833
  if(orchard)lettering(landmark,'CITRUS CO-OP',0,7.889,-13.222,16.07,2.591)
  else lettering(landmark,'ROSE HOUSE',0,7.42,-13.498,10.413,1.793)
  area.add(landmark)
  const town=model((p,b)=>{
    if(!orchard)garden(p,b)
    p('pavers','#dfb184',0,-.106,23.47,58.277,.271,11.452)
    for(const s of sides)for(let j=0;j<6;j++){
      const x=s*(4.442+j*2.603)
      p('box',shell,x,.312,21.883,2.661,.674,3.424)
      if(orchard){
        flowers(p,x,21.886,.617,1.231)
        roses(p,b,x,22.751,j%2?yellow:gold,1.248)
      }else roses(p,b,x,21.899,rose[5-j],1.589)
    }
    for(let i=0;i<12;i++){
      const x=-66+i*11.752,h=6+rand()*5
      const offset=4.326*Math.sin(i*2.61)
      p('box',i%2?peach:shell,x,h/2,-51.728+offset,10.437,h,10.353)
      p('hip',terracotta,x,h+1.24,-51.728+offset,11.177,2.779,11.484)
      for(const k of [-1,0,1]){
        p('lamp',teal,x+2.663*k,h-2.085,-46.486+offset,1.429,2.433,.29)
        p('box',shell,x+2.663*k,h-.812,-46.337+offset,1.986,.248,.41)
      }
      datePalm(p,b,x+2.521,-41.116,11+rand()*7,1.031,0,true)
      for(let j=0;j<2;j++)p('leaf',i%2?deep:leaves,x-1.733+j*5,3.871,-36.72,8.667,7.742,8.936,.221,i)
      if(!orchard&&i%2)p('crown','#dc7fa1',x,7.184,-38.783,9.943,6.687,7.718,0,i)
    }
  })
  area.add(town)
  const planted=model((p,b)=>changeable(p,b,id)),drift=petals(area,orchard)
  area.add(planted)
  return {memory:orchard?'oranges':'roses',update(t,open){drift(t);planted.visible=!!open}}
}
