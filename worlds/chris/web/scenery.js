import {wayside} from './wayside.js'
import {foothills} from './foothills.js'
import {beachTown,isBeach} from './beachfront.js'
import {midway} from './midway.js'
import {wheel} from './ferris.js'
import {sunrunner,fairground} from './sunwheel.js'
import {port} from './port.js'
import {missionGarden} from './mission.js'
import {avalon} from './avalon.js'
import {strip} from './strip.js'
import {oceanAvenue} from './ocean-avenue.js'
import {mountainStop} from './highlands.js'
import {boardwalkScene} from './newport.js'
import {daylight} from './daylight.js'
import {boulevard,downtown,santaMonica} from './los-angeles.js'
import * as T from './vendor/three.js'
import {model,cream,ink,aqua,gold,berry,glass,palm,tree,bush} from './models.js'
import {ferry,inland,stops} from './region.js'
export {inland}

export const bend=x=>Math.sin(x*.018)*9+Math.sin(x*.046)*2.2
export const angle=x=>-Math.atan((bend(x+1)-bend(x-1))/2)
export const center=t=>60*Math.round(t/5)
const styles=['#fff4ce','#ee8964','#73cac8','#f8d08b','#ffe3da','#ffad8b']
const blocks=['#4886a1','#8fbbce','#79a7c6','#bcc7d7','#689aaf']
const darkLand=['barstow','baker','vegas']
export function biome(line,n){
  const districts=line===ferry?[ferry[1]]:line
  const [id,t]=districts.reduce((a,b)=>Math.abs(center(b[1])-n)<Math.abs(center(a[1])-n)?b:a)
  return {id,t,central:center(t)===n}
}
function hotel(p,x,z,w,h,col,tall=false){
  p('box',col,x,h/2,z,w,h,7)
  p('box',cream,x,h,z,w+.48,.34,7.44)
  p('box',tall?glass:'#ce5a3e',x,h+.26,z,w,.28,7)
  const floors=Math.max(1,Math.floor(h/2.9))
  for(let i=0;i<floors;i++){
    const y=(i+.52)*h/floors
    p('box',tall?cream:glass,x,y,z+3.55,w*.91,1.84,.13)
    if(tall){
      p('box',col,x+w*.5,y,z,.14,1.91,6.8)
      p('box',glass,x,y,z+3.65,w*.84,1.67,.15)
    }else{
      p('box',cream,x,y-.64,z+3.96,w+.29,.21,1.14)
      for(let j=0;j<5;j++)p('soft',cream,x+(j-2)*w*.203,y,z+3.67,.32,2.05,.26)
      p('box',aqua,x,y-.38,z+4.46,w,.55,.07)
    }
  }
  if(!tall)for(let i=0;i<11;i++){
    {
    p('soft',i%2?cream:berry,x+(i-5)*w*.088,2.91,z+4.54,w*.093,.36,2.1,.21)
    p('ball',i%2?cream:berry,x+(i-5)*w*.088,2.62,z+5.55,w*.093,.55,.36)
  }
  }
}
export const track=new T.CatmullRomCurve3([
  [13,4,-7],[2,10,-6],[-9,17,-8],[-25,8,-17],[-18,4,-30],[-3,11,-29],
  [10,18,-26],[20,12,-21],[24,9,-16],[26,12,-10],[22,11,-8]
].map(v=>new T.Vector3(...v)),true)
function rails(p,b) {
  let previous
  for(let i=0;i<=135;i++){
    const v=track.getPointAt(i/135),t=track.getTangentAt(i/135)
    const rail=[-.71,.71].map(side=>[v.x+side*t.z,v.y,v.z-side*t.x])
    if(previous)for(let j=0;j<2;j++)b('#e43f41',previous[j],rail[j],.36)
    if(i%2)b(gold,rail[0],rail[1],.28)
    if(i%5===1){
      if(Math.abs(v.x)<7&&v.z>-10){
        b('#147d8d',[v.x<1?-9.91:8.62,5.814,-6.92],v.toArray(),.351)
      }else b('#147d8d',[v.x,-.12,v.z],v.toArray(),.423)
    }
    previous=rail
  }
}
function sunwheelGardens(p,b){
  // A raised observatory with a sun dial surrounded by terraced flowers.
  for(let i=0;i<4;i++)p('cyl',i%2?'#f3b86c':cream,0,.37+i*.36,-16,23-i*1.53,.41,23-i*1.53)
  for(let j=-2;j<=2;j++){
    const x=j*3,h=19-Math.abs(j)*4.5
    p('cyl','#ef9b59',x,2.85,-16,3.83,2.6,3.83)
    for(const y of [4.2,h-4.25,h])p('cyl',gold,x,y,-16,3.92,.38,3.92)
    p('soft','#87385c',x,3.58,-14.07,2,4,.32)
    p('ball','#87385c',x,5.45,-14.07,2,2,.32)
    p('cyl',gold,x,h+6.71,-16,.24,2.2,.24)
    p('soft',berry,x+.85,h+7.33,-16,1.75,1.05,.26,0,0,.08)
  }
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      const x=side*(5.25+j*4.22)
      for(let i=0;i<6;i++)bush(p,x+Math.cos(i*1.05)*1.6,-11+Math.sin(i*1.05)*1.63,1.22,true)
      p('cyl',cream,x,.32,-11,3,.63,3)
      p('cyl',aqua,x,.67,-11,2.85,.1,2.85)
      p('ball','!#a1f7fe',x,1.31,-11,1,1.86,1)
      if(j>1){
        p('cyl',side>0?'#ff9991':aqua,x,2.28,-18,3.65,4.56,3.65)
        p('cone',side>0?berry:gold,x,6,-18,5.52,3.68,5.52)
        p('ball',gold,x,8,-18,.6,.6,.6)
        p('soft',glass,x,2,-16.14,2.46,2.75,.22)
      }
    }
    for(let k=0;k<4;k++)tree(p,side*(10+4.6*k),-37,2,k%2===0)
    // A curved row of lanterns either side of the walk.
    for(let i=0;i<=(side<0?7:20);i++){
      const x=side*(2+i*1.23),h=4.5-1.7*Math.sin(i*Math.PI/10)
      if(i%10===0)p('cyl',ink,x,2.36,-5.9,.27,4.76,.27)
      if(i>0)b('#844e32',[x-side*1.23,4.5-1.7*Math.sin((i-1)*Math.PI/10),-5.9],[x,h,-5.9],.1)
      p('ball',i%3===0?'!#ffd347':i%3===1?'!#fff0b1':'!#ff6c5d',x,h-.24,-5.9,.62,.68,.62)
    }
  }
}

function observatory(p,b){
  rails(p,b)
  sunwheelGardens(p,b)
  for(const [x,h] of [[-6,10],[-3,14],[0,19],[3,14],[6,10]]){
    p('cyl',cream,x,h*.5,-16,3.53,h,3.53)
    p('cone',x===0?gold:'#008fa4',x,h+2.87,-16,4.38,6.6,4.38)
    p('cyl',gold,x,h-.418,-16,4.49,.222,4.49)
    p('cyl','#874238',x,h-.573,-16,3.972,.105,3.972)
    p('ball','!#fff8b4',x,h+6.28,-16,.8,.8,.8)
    p('soft',glass,x,h-2.24,-14.23,.84,2,.12)
  }
  // The gold face of the observatory is mounted by fairground().
}
function stripWalk(p,b){
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(16+i*5)
      palm(p,b,x,6.2,6+i%2*2)
      bush(p,x,6.62,1.56,true)
      if(s<0) tree(p,x,18,1.7,true)
    }
    p('box',cream,s*17,.37,13,2.73,.75,10)
    for(let i=0;i<6;i++)bush(p,s*17,9+1.5*i,1.56,true,.7)
    for(let i=0;i<3;i++)p('soft','#a85c32',s*14.95,.58,12+i*.32,2.45,.22,.33)
    for(let j of [-1,1])p('box',ink,s*14.95+j,.28,12.35,.16,.55,.9)
    p('cyl',ink,s*10,2.61,5.12,.26,5.22,.26)
    p('ball','!#fff8c4',s*10,5.27,5.12,.78,.95,.78)
  }
  for(let i=-2;i<=2;i++)bush(p,i*6,20,2.3,true)
}
// A continuous graded road with a different road shoulder on each side.
// Ribbons share their endpoints even when adjacent blocks are recycled.
const roadMat=daylight('ground')
function paving(n,sea,dry,central,boulevard,harbor) {
  const pos=[],colors=[]
  function band(a,b,y,dy,col,start=-30,end=30){
    const color=new T.Color(col)
    for(let x=start;x<end;x+=3){
      for(const [dx,z,h] of [[0,a,y],[0,b,dy],[3,a,y],[3,a,y],[0,b,dy],[3,b,dy]]){
        pos.push(Math.min(end,x+dx),h,bend(Math.min(end,x+dx)+n)+z-bend(n))
        colors.push(color.r,color.g,color.b)
      }
    }
  }
  band(-210,-5,-.06,-.06,dry?'#eca268':'#8ec962')
  band(-5,-4,.02,.02,'#ffe5c5')
  band(-4,4,0,0,'#53617a')
  for(const z of [-3.8,3.68])band(z,z+.17,.025,.025,'#fffbde')
  for(const z of [-.14,.07])band(z,z+.07,.025,.025,'#ffcd58')
  // Roll the curb over rather than leaving a hard step.
  band(4,4.1,0,.075,'#f9d5ae');band(4.1,4.25,.075,.075,'#f9d5ae');band(4.25,4.36,.075,.02,'#f9d5ae')
  if(!harbor)band(4.36,18,0,0,central?'#f4ceac':dry?'#d08753':'#8dd069')
  if(boulevard){
    band(-8.77,-5,.025,.03,'#efd2aa')
    band(4.36,6.05,.02,.02,'#f8dfbf')
    band(7.44,10.45,.02,.02,'#2bb49d')
    for(const z of [7.55,10.21])band(z,z+.09,.031,.031,'#fff6e6')
    for(let i=-30;i<30;i+=4)band(8.92,9.01,.04,.04,'#fff6cd',i,i+2.17)
  }
  if(central&&!harbor) {
    for(let i=-27;i<=27;i+=3)band(4.36,18,.006,.006,'#ddb794',i,i+.02)
    for(let z=5;z<18;z+=3)band(z,z+.046,.01,.01,'#ddb594')
  }
  if(sea&&!harbor){
    band(18,26,0,-.43,'#ffdd90')
    band(26,38,-.43,-1.8,'#f4cc83')
  }else if(!sea)band(18,240,-.05,-.05,dry?'#efad6c':'#89c363')
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,roadMat)
  mesh.receiveShadow=true
  return mesh
}
export function block(line,n){
  const {id,central}=biome(line,n)
  const isSea=!inland.includes(id),dry=darkLand.includes(id)
  let seed=n+1513
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const root=new T.Group()
  root.position.set(n,0,bend(n))
  const delta=n-center(stops.metro.time)
  const grand=id==='metro'&&central
  const approach=id==='metro'&&!central
  const waterfront=id==='newport'&&central
  root.add(paving(n,isSea,dry,central,approach&&delta!==120,waterfront||(id==='catalina'&&central)))
  const area=new T.Group()
  area.rotation.y=angle(n)
  root.add(area)
  if(id==='coast'){
    oceanAvenue(area,n-center(stops.coast.time),rand)
    if(central){
      root.userData.skaters=santaMonica(area)
      const w=wheel('pier'),base=new T.Group()
      base.position.set(-24,9.641,21.111)
      base.rotation.y=1.267;base.add(w)
      area.add(base);root.userData.wheel=w
    }
    return root
  }
  if(id==='summit'||id==='hills'){
    root.userData.highlands=mountainStop(area,id,central,rand)
    return root
  }
  if(isBeach(id)){
    root.userData.beach=beachTown(area,id,central,rand)
    return root
  }
  if(id==='pasadena'||id==='bernardino'){
    root.userData.inlandPlaza=foothills(area,id,central,rand)
    return root
  }
  if(id==='barstow'||id==='baker'){
    root.userData.inlandPlaza=wayside(area,id,central,rand)
    return root
  }
  if(id==='catalina'){
    root.userData.avalon=avalon(area,central,rand)
    return root
  }
  if(id==='barbara'){
    root.userData.mission=missionGarden(area,central,rand)
    return root
  }
  if(id==='diego'&&central){
    root.userData.port=port(area)
    return root
  }
  if(waterfront){
    root.userData.newport=boardwalkScene(area)
    return root
  }
  if(grand){
    root.userData.la=downtown(area)
    return root
  }
  if(approach){
    // Offset the curb from the block tangent to match the road's bends.
    boulevard(area,delta,x=>bend(n+x)-bend(n)+Math.sin(angle(n))*x)
    return root
  }
  const town=id==='vegas'||id==='diego'
  const main=central||Math.abs(n-center(biome(line,n).t))<=60
  area.add(model((p,b)=>{
    for(let i=-2;i<=2;i++){
      const x=12*i
      if(central&&id==='anaheim')continue
      if(!central||Math.abs(i)===2){
        if(main||town||(!dry&&rand()<.51)) hotel(p,x,-14,10.85,town?12+rand()*17:6+rand()*6,styles[Math.floor(rand()*6)])
        else tree(p,x,-13,1+rand()*1.5)
        if(!central){
          if(rand()>.24) palm(p,b,x,6,5+rand()*4)
          else bush(p,x,8,1+rand(),!dry)
          if(!isSea)tree(p,x,16,1+rand(),!dry)
        }
      }
      if(!dry){if(!central||Math.abs(i)>0)tree(p,x+2,-8.4,1.06,rand()<.35)}
      else if(!central||Math.abs(i)===2)palm(p,b,x,-8.7,4+rand()*4)
      if(town) {
        const height=15+rand()*29
        hotel(p,x,-36,11.95,height,blocks[Math.floor(rand()*5)],true)
        if(id==='vegas'){
          const neon=['!#ff618d','!#ffc359','!#11dcff','!#ffad3e','!#db69fc'][i+2]
          for(let j=0;j<=5;j++)p('box',neon,x-5.75+j*2.29,height*.5,-32.18,.18,height,.15)
          p('box',neon,x,height,-32.15,12,.45,.2)
        }
      }
      else if(!dry)tree(p,x,-28,2+rand()*2)
    }
    for(let i=0;i<5;i++){
      const c=dry?['#9c5755','#d27452','#f59356']:['#568573','#679663','#8d9e65']
      p('peak',c[i%3],rand()*80-40,id==='anaheim'?-17:5,-72-i*18,70+rand()*48,id==='anaheim'?38+rand()*27:29+rand()*65,70+rand()*35,0,i)
      if(!isSea)p('peak',c[i%3],rand()*65-32,2,(id==='anaheim'?142:60)+i*21,61+rand()*52,18+rand()*57,52,0,i)
    }
    if(isSea) {
      for(let i=0;i<5;i++)p('ball','!#fffcdb',rand()*60-30,-.82,29+rand()*3,3+rand()*5,.19,1)
      const x=rand()*56-28,z=57+rand()*95
      p('soft',cream,x,.11,z,9,1.86,3.42)
      p('cyl',ink,x,5,z,.24,10,.24)
      p('cone',rand()<.5?'#fffdf4':gold,x,5.66,z,6,9,.6)
    }else if(!central&&dry){
      for(let i=0;i<7;i++)p('leaf','#b06747',rand()*62-31,.55,12+rand()*13,5,4,6)
    }
    if(central){
      if(id==='anaheim')observatory(p,b)
      else stripWalk(p,b)
      const z=id==='anaheim'?-8.036:-8
      for(const s of [-1,1])b('#f3ead1',[-17+s*4,0,z],[-17,id==='anaheim'?12.7:10.4,z],.45)
    }
  }))
  if(central){
    const park=id==='anaheim',w=wheel(park?'park':'strip'),base=new T.Group()
    base.position.set(-17,park?12.7:10.4,park?-8.036:-8)
    base.rotation.y=park?0:.55
    base.add(w)
    area.add(base)
    root.userData.wheel=w
  }
  if(central&&id==='vegas')root.userData.strip=strip(area)
  if(central&&id==='anaheim'){
    root.userData.train=sunrunner(area,track)
    root.userData.fair=fairground(area)
    root.userData.midway=midway(area)
  }
  return root
}
