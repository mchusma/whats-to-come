import * as T from './vendor/three.js'
import {model,setDetail,discard} from './models.js'
import {altitude,discs,steepness} from './island-terrain.js'
import {deep,fbm,gridX,gridZ,survey,wide} from './island-height.js'
import {grove} from './island-trees.js'
import {patch,shape,watchLands} from './island-mini.js'
import {blank,cityScale,clearing,lake,lakeLevel,lakeSize,landAt,sandy,seat,wedge} from './island-guide.js'
import {inPlace,places} from './island-places.js'
import {plots,readPlan} from './neighborhood.js'

const stucco='#eadcc0',chalk='#f0ece2',dark='#1c3540',metal='#69969f',rust='#b5482f',teak='#8a5a38',window='#35525e'
const tau=Math.PI*2,both=[-1,1]
const greens=['#50713a','#628146','#446336','#748c50','#5a7840']
const blossoms=['#e59ab8','#efb8cd','#d67fa3','#f3d3dc']
const pick=(list,f)=>list[Math.floor(Math.abs(f))%list.length]
// A house seen from the air is mostly its roof, so that gets real tiles,
// real eaves and a chimney. The walls are plaster or painted boards.
function house(p,x,z,h,w,i,y=altitude(x,z),turn=0){
  const wall=[stucco,'#e3c9a4','#d8b596','#efe3c4','#c3d2cc',chalk,'#dccbbd'][i%7]
  const roof=['#a8533a','#96492f','#6b6f73','#b0633f','#7d5140','#8b8579'][i%6]
  const cos=Math.cos(turn),sin=Math.sin(turn)
  const place=(form,c,u,v,d,a,b,l)=>p(form,c,x+u*cos+d*sin,y+v,z-u*sin+d*cos,a,b,l,0,turn)
  place(i%3?'box:stucco':'box:siding',wall,0,h*.5-.2,0,w,h+.4,w*.78)
  place(i%6===2?'hip:metalroof':'hip:rooftile',roof,0,h+w*.13,0,w*1.12,w*.27,w*.92)
  place('box:paint',chalk,0,h-.03,0,w*1.1,.06,w*.9)
  // A wing under its own lower roof breaks up the box.
  if(i%2){
    place('box:stucco',wall,w*.42,h*.36-.1,w*.36,w*.5,h*.74+.2,w*.5)
    place('hip:rooftile',roof,w*.42,h*.74+w*.07,w*.36,w*.6,w*.16,w*.6)
  }
  for(const s of both){
    place('box:glass',window,-w*.2,h*.56,s*w*.392,w*.38,h*.36,.03)
    place('box:glass',window,s*w*.502,h*.56,-w*.1,.03,h*.34,w*.3)
  }
  place('box:wood','#7a4a30',w*.12,h*.3,w*.394,w*.12,h*.6,.04)
  if(i%2===0)place('box:brick','#9c5a44',w*.28,h+w*.22,-w*.16,.16,w*.26,.2)
}
function condo(p,x,z,h,i,turn=0,y=altitude(x,z)){
  const w=2.6+(i%3)*.4,d=2.2,cos=Math.cos(turn),sin=Math.sin(turn)
  const paint=[chalk,'#d9b193','#e7d3ab','#dfe3da'][i%4],floors=Math.max(2,Math.round(h/1.05))
  const place=(form,c,u,v,q,a,b,l)=>p(form,c,x+u*cos+q*sin,y+v,z-u*sin+q*cos,a,b,l,0,turn)
  place('box:stucco',paint,0,h*.5-.2,0,w,h+.4,d)
  for(let j=0;j<floors;j++)for(const s of both){
    const v=(j+.52)*h/floors
    place('box:glass',window,0,v,s*d*.502,w*.86,h/floors*.58,.03)
    place('box:concrete',chalk,0,v-h/floors*.38,s*d*.56,w*.94,.07,.42)
    place('box:glass','#7fa2a8',0,v-h/floors*.2,s*(d*.56+.2),w*.94,.26,.02)
  }
  place('box:concrete','#cfc8ba',0,h+.24,0,w+.06,.12,d+.06)
  place('box:concrete','#a9a69c',0,h+.31,0,w-.2,.04,d-.2)
  place('box:solar','#1a3056',-w*.18,h+.46,0,w*.4,.04,d*.6)
  place('box:stucco',paint,w*.28,h+.55,-d*.18,.7,.5,.7)
}
function harborBoat(p,b,x,z,k,trim,y=0){
  p('hull','#f3f1ea',x,y+.05,z,k*3,k*.5,k*1.05)
  p('box:teak','#a97b50',x+k*.1,y+.05+k*.23,z,k*1.7,.04,k*.62)
  p('box:varnish','#8a4422',x-k*.1,y+.1+k*.3,z,k*.9,k*.2,k*.5)
  b('#d8dadb',[x+.1*k,y+.15,z],[x+.1*k,y+4.4*k,z],.045*k)
  p('sails','#f4efe2',x+.1*k,y+.45*k,z,k*1.5,k*3.7,1)
  p('sails',trim,x+.04*k,y+.45*k,z,k*1.05,k*2.9,1,0,Math.PI)
}
export function observatory(p,b,x,y,z,k){
  const put=(form,paint,dx,dy,dz,w,h,d,rx=0,ry=0)=>p(form,paint,x+k*dx,y+dy*k,z+k*dz,w*k,h*k,d*k,rx,ry)
  put('box',stucco,0,1.6,0,20,3.196,6.71)
  for(let i=-4;i<=4;i++){
    put('pane',dark,i*1.92,1.61,3.368,1.392,2.036,.206)
    put('box',chalk,i*1.92+.79,1.61,3.57,.261,3.552,.34)
  }
  for(const s of [-1,0,1]){
    const w=s===0?7.78:5.11,h=s===0?6.17:4.5
    put('cyl',chalk,s*8.36,h*.5,-.574,w,h,w)
    put('cyl',metal,s*8.36,h,-.574,w*1.075,.411,w*1.075)
    put('dome','#377676',s*8.36,h+.251*w,-.574,w,.501*w,w)
    put('box',dark,s*8.36,h+.339*w,.412,w*.127,w*.296,w*.431)
    put('cyl','#2d5257',s*8.36,h+w*.298,w*.33,w*.214,w*.42,w*.214,1.152)
  }
  put('box',chalk,0,3.391,0,20.74,.442,7.05)
  put('box','#fae7bc',0,2.447,3.51,4.387,4.761,1.512)
  put('arch',chalk,0,2.844,4.317,3.76,2.95,.611)
  for(const s of both)put('box',dark,s*.791,1.379,4.54,1.484,2.724,.286)
  for(let j=0;j<4;j++)put('box',stucco,0,.074+.137*j,6.469-j*.491,8.773-j*.32,.16,1.113)
}
// Balboa: the harbor, the little island behind its seawall and the two piers.
const harborFloor=[[12,1.17,74.53,15.6,7.3,'#c4bba9'],[12,1.25,74.53,14.9,6.7,'#d5cbb6']]
function pier(p,x,z,w,y,length){
  p('box:teak','#a67a52',x,y,z,w,.16,length)
  for(let i=0;i<=length/1.1;i++)for(const s of both)
    p('cyl:bark','#6b5140',x+s*(w*.5-.1),y*.5-.6,z-length/2+i*1.1,.13,y+1.3,.13)
  for(const s of both){
    p('box:wood','#e4ddcf',x+s*(w*.5-.05),y+.42,z,.04,.04,length)
    for(let i=0;i<=length/2.2;i++)p('box:wood','#e4ddcf',x+s*(w*.5-.05),y+.25,z-length/2+i*2.2,.05,.36,.05)
  }
}
function beach(p,b,plant){
  p('drum:concrete','#cbc2b0',12,.1,74.53,15.7,2.1,7.4)
  p('drum:grass','#7a8c55',12,1.24,74.53,12.9,.06,5.1)
  pier(p,5.13,85.4,1.5,.72,7.6)
  p('box:teak','#a67a52',5.13,.72,88.6,3.9,.16,2)
  p('hip:metalroof','#3f7f7c',5.13,2.2,88.5,3.9,.7,2.1)
  for(const s of both)for(const k of both)p('box:wood',chalk,5.13+s*1.65,1.3,88.5+k*.8,.1,1.2,.1)
  for(let j=-2;j<=2;j++)house(p,12+j*2.444,74.31,1.3+j%2*.25,1.95,j+3,1.26)
  for(let j=-4;j<=5;j++){
    house(p,9+j*2.9,80.7,1.7+j%2*.35,2.1,j+4,.84)
    const x=9.6+j*2.9
    p('cone:canvas',j%2?'#cf5a42':'#efe9da',x,1.55,83.1,1.05,.3,1.05)
    p('cyl:wood',chalk,x,1.15,83.1,.05,.8,.05)
    p('box:canvas',j%2?'#e8dfc9':'#4d8f9a',x+.7,.9,83.3,.35,.04,.8)
    if(j%2)plant('palm',x+.8,.84,82,2.6,3.4,greens[1])
  }
  for(const s of both){
    harborBoat(p,b,11.241+s*8.167,70.668,.693,'#2e5f77')
    plant('palm',12+s*6.3,1.25,74.73,2.6,3.5,greens[3])
    // The arched footbridge.
    for(let j=0;j<10;j++){
      const point=(i,up=0)=>[4.63+i*.34+s*.6,1.1+up+1.1*Math.sin(i*Math.PI/10),65.98+i*.806]
      b('#e9e4d8',point(j,.5),point(j+1,.5),.06);b('#e9e4d8',point(j),point(j,.5),.05)
      if(s>0)p('box:teak','#a67a52',4.63+(j+.5)*.34,1.08+1.1*Math.sin((j+.5)*Math.PI/10),65.98+(j+.5)*.806,1.3,.1,.95,-.34*Math.cos((j+.5)*Math.PI/10),.4)
      if(j%3===0)b('#cfc8ba',point(j),[point(j)[0],-.6,point(j)[2]],.12)
    }
  }
  p('box:teak','#a67a52',12,1.41,64.45,15.43,.14,1.3)
  for(let j=0;j<8;j++)for(const s of both)p('cyl:bark','#6b5140',4.8+j*2.05,.4,64.45+s*.55,.14,2,.14)
  for(let j=0;j<5;j++){
    const x=9.82+j*1.964,z=67.073+j*.287
    p('box:teak','#a67a52',x,.5,z,.4,.09,3.6)
    // Duffy boats: white hull, varnished deck and a striped canopy.
    p('hull','#f3f1ea',x+.921,.2,z+.92,2.2,.46,.85,0,Math.PI/2)
    p('box:varnish','#8a4422',x+.921,.38,z+.92,.5,.06,1.5)
    p('box:canvas',j%2?'#c9503a':'#e2b24c',x+.921,1.02,z+.92,.84,.05,1.45)
    for(const s of both)for(const k of both)p('box:steel','#d5d9da',x+.921+s*.36,.7,z+.92+k*.6,.03,.62,.03)
  }
  harborBoat(p,b,21.43,76.81,.839,'#d9a441')
  // The pavilion tower.
  p('cyl:stucco',chalk,11,2.9,72.6,1.5,3.6,1.5)
  p('cone:rooftile',rust,11,5.2,72.6,1.9,1.5,1.9)
  p('cyl:paint',dark,11,4,73.35,.8,.05,.8,Math.PI/2)
  p('cyl:paint',stucco,11,4,73.37,.68,.05,.68,Math.PI/2)
  for(let i=0;i<9;i++)plant('palm',-5+i*2.05,altitude(-5+i*2.05,63),63,2.7,3.4+Math.cos(i)*.5,greens[i%4])
  pier(p,48,75.5,2,1.15,20.5)
  p('box:teak','#a67a52',48,1.15,85.6,6.4,.16,3)
  p('box:siding',chalk,48,2.1,85.8,4,1.75,1.7)
  p('hip:metalroof','#8a3f30',48,3.4,85.8,4.6,.85,2.3)
  for(const s of both)p('box:glass',window,48,2.2,85.8+s*.86,3.4,.8,.03)
}
// Room to build: a flag, lanterns on posts around a clearing of packed earth
// and a first plot already staked out.
function frame(p,b,l){
  const [x,z]=seat(l),{color}=l,y=altitude(x,z)
  for(let i=0;i<10;i++){
    const a=(i+.5)*Math.PI/5,u=x+Math.sin(a)*clearing*.94,v=z+Math.cos(a)*clearing*.94
    if(altitude(u,v)<=.9)continue
    p('box:wood',teak,u,y+.42,v,.12,.9,.12);p('lamp','#ffd98a',u,y+.95,v,.2,.24,.2)
  }
  const fx=x-15,fz=z-13.4
  p('cyl:rock','#a39a8b',fx,y+.12,fz,1.3,.3,1.3)
  p('cyl:paint','#efece4',fx,y+3.7,fz,.11,7.4,.11)
  for(let i=0;i<6;i++)p('box:canvas',color,fx+.35+i*.6,y+6.4-.02*i*i,fz+.16*Math.sin(i*1.1),.64,1.9,.03,0,-.28*Math.cos(i*1.1))
}
function plot(p,b,l){
  const [x,z]=seat(l),y=altitude(x,z),s=4.1,cx=x+1.4,cz=z+1.6
  p('box:soil','#9a7450',cx,y+.03,cz,s*1.9,.05,s*1.9)
  for(const i of both)for(const j of both){
    b('#c39a6b',[cx+i*s,y,cz+j*s],[cx+i*s,y+.95,cz+j*s],.11)
    if(i>0)b('#f1ecdc',[cx-s,y+.75,cz+j*s],[cx+s,y+.75,cz+j*s],.035)
    else b('#f1ecdc',[cx+j*s,y+.75,cz-s],[cx+j*s,y+.75,cz+s],.035)
  }
  // Timber and stone, delivered and waiting.
  for(let i=0;i<8;i++)p('box:wood',i%3?'#c39a6b':'#b0854f',x-5.6+(i%4)*.32,y+.12+Math.floor(i/4)*.2,z+7.4,.28,.17,3)
  for(let i=0;i<6;i++)p('box:brick','#a5553d',x+8+i%3*.62,y+.17+Math.floor(i/3)*.34,z-5.4,.56,.32,.8)
}
// A person can put a small model of their land on the map. It is only ever
// this many plain pieces inside the clearing, whatever the file does.
const shapes=new Set(['box','soft','ball','leaf','clump','cyl','cone','ring','hoop','peak','fir','lamp','hip','gable','arch','crown','pane',
  'drum','dome','spire','lawn','pavers','boards','tiles','hull','sails'])
export function gather(mini,{color}){
  const pieces=[],stop={},n=(v,a,b,other)=>Number.isFinite(+v)&&v!=null?Math.max(a,Math.min(b,+v)):other
  try{
    mini((shape,tone,x,y,z,w,h,d,rx,ry,rz)=>{
      if(pieces.length>=400)throw stop
      x=n(x,-99,99,0);z=n(z,-99,99,0)
      if(Math.hypot(x,z)>13)return
      pieces.push([shapes.has(shape)?shape:'box',/^!?#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(tone)?tone:color,x,n(y,-2,30,0),z,
        n(w,.02,26,1),n(h,.02,30,1),n(d,.02,26,1),n(rx,-99,99,0),n(ry,-99,99,0),n(rz,-99,99,0)])
    })
  }catch(e){if(e!==stop)return null}
  return pieces.length?pieces:null
}
// What stands in each land. The map builds that by itself from the real land.
// A mini.js is only used when somebody wrote one.
export function openLands(scene,changed){
  scene.add(discs(harborFloor))
  const drawn={},tops={},plots={}
  for(const l of blank){
    const posts=model((p,b)=>frame(p,b,l))
    plots[l.id]=model((p,b)=>plot(p,b,l))
    for(const g of [posts,plots[l.id]]){setDetail(g,115);scene.add(g)}
  }
  async function custom(l,hash){
    try{
      const m=await import(new URL('../../'+l.id+'/mini.js',import.meta.url).href+'?'+hash),pieces=typeof m.mini==='function'&&gather(m.mini,l)
      if(!pieces)return null
      const [x,z]=seat(l),root=model(p=>{
        const y=altitude(x,z)
        for(const [shape,tone,u,h,v,...rest] of pieces)p(shape,tone,x+u,y+.02+h,z+v,...rest)
      })
      setDetail(root,115)
      return root
    }catch{return null}
  }
  const watch=watchLands(async(l,data,hash)=>{
    for(const old of drawn[l.id]??[])discard(old)
    const built=data.at.length||data.trees.length,own=hash&&l.id!=='brooke'&&await custom(l,hash)
    const next=drawn[l.id]=[]
    if(own)next.push(own)
    else if(built){const g=shape(l,data);tops[l.id]=g.userData.top;next.push(g)}
    if(data.ground&&(l.land||blank.includes(l)))next.push(patch(l,data.ground))
    for(const g of next)scene.add(g)
    if(plots[l.id])plots[l.id].visible=!next.length||!built&&!own
    changed()
  })
  return {...watch,top:id=>tops[id]}
}

// Every land grows what would really grow there. Trees gather in woods and
// along the water, and thin out toward the clearings.
function wilds(plant,roads,random){
  const taken=new Map(),key=(x,z)=>Math.floor(x/2)*512+Math.floor(z/2)
  const crowded=(x,z,r)=>{
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const [a,c] of taken.get(key(x+i*2,z+j*2))??[])if((a-x)**2+(c-z)**2<r*r)return true
  }
  const put=(kind,x,z,w,h,color,r)=>{
    if(crowded(x,z,r))return
    const k=key(x,z);taken.has(k)||taken.set(k,[]);taken.get(k).push([x,z])
    plant(kind,x,altitude(x,z)-.06,z,w,h,color)
  }
  for(let i=0;i<24000;i++){
    const x=random()*290-145,z=random()*166-90,y=altitude(x,z),f=random()
    if(y<.95||cityScale(x,z)<1.1||z>66)continue
    const l=wedge(x,z),steep=steepness(x,z),wood=fbm(x*.055,z*.055,3)+(random()-.5)*.16
    const edge=blank.includes(l)?Math.hypot(x-seat(l)[0],z-seat(l)[1])-clearing+3:99
    if(edge<1.5||!roads.clear(x,z,.7)||Math.hypot((x-lake[0])/lakeSize[0],(z-lake[1])/lakeSize[1])<1.3)continue
    if(inPlace(x,z)>-.85)continue
    const alpine=y>5.8&&l.id!=='harrison',beach=sandy(x,z)>.5&&y<1.45
    if(alpine){
      if(y<13&&steep<1.5&&wood>-.24)put('pine',x,z,1.7+f*1.1,2.3+f*1.9,pick(['#35582f','#41683a','#2f4f33','#4c7040'],f*97),.86)
      continue
    }
    if(steep>.8)continue
    if(beach){
      if(f<.05&&l.id!=='holden')put('palm',x,z,2.4+f*8,3+f*20,greens[1],2.4)
      continue
    }
    if(Math.hypot((x-lake[0])*.85,z-lake[1])<15.5){
      // The meadow in the middle stays open, with a few old trees.
      if(f<.1)put(f<.05?'oak':'maple',x,z,2.2+f*8,2.6+f*8,f<.03?blossoms[1]:pick(greens,f*997),3)
      else if(f<.2)put('bush',x,z,.8,.55,pick(['#d67fa3','#e8c65a','#7f9a4e'],f*997),1.6)
      continue
    }
    if(l.id==='chris'){
      if(wood>-.12)put(f<.6?'oak':'maple',x,z,1.5+f*1.1,1.8+f*1.3,f<.12?blossoms[1]:pick(greens,f*97),1.15)
    }else if(l.id==='brooke'){
      if(z<44&&wood>.02)put(f<.7?'oak':'palm',x,z,f<.7?1.6+f:2.4,1.8+f*1.5,pick(greens,f*97),1.3)
    }else if(l.id==='vivian'){
      if(wood>-.03&&edge>2.5)put(f<.6?'oak':'maple',x,z,1.7+f*1.2,1.9+f*1.3,f<.42?pick(blossoms,f*331):pick(greens,f*97),1.2)
      else if(f<.18)put('bush',x,z,.9,.6,f<.08?blossoms[0]:greens[1],1.2)
    }else if(l.id==='holden'){
      if(wood>.12)put('pine',x,z,1.7+f,2.4+f*1.6,pick(['#3a5c34','#48693a','#335438'],f*97),.95)
      else if(f<.4)put('bush',x,z,.7+f*1.2,.35+f*.7,pick(['#77558a','#8a6399','#6a7a3c','#b3a03e','#6b5079'],f*97),1)
      else if(f<.44)put('rock',x,z,.8+f*2,.6+f,'#8f8e89',1.4)
    }else if(l.id==='cole'){
      if(wood>.07&&f<.35)put('acacia',x,z,3+f*3,2.1+f*2,pick(['#76843c','#87904a','#667a38'],f*97),2.6)
      else if(f<.14)put('bush',x,z,.8+f*3,.5+f*2,pick(['#8c8a4a','#a3934c','#6f7d3f'],f*197),1.4)
      else if(f<.16)put('rock',x,z,1.3,.9,'#a88f76',1.5)
    }else if(l.id==='harrison'){
      if(f<.09)put('cactus',x,z,1.5+f*4,1.3+f*8,'#647a42',2)
      else if(f<.4)put('bush',x,z,.5+f*.9,.35+f*.5,pick(['#8c8f66','#9a9668','#767f55'],f*97),1.3)
      else if(f<.45)put('rock',x,z,.7+f*2,.6+f*1.4,'#93624c',1.5)
    }
  }
  for(const [i,q] of places().entries())hillsides(q,put,roads,dice(4099+i*77))
  // Green follows the water, even across the desert.
  for(const path of roads.brooks)for(const q of path)for(let k=0;k<5;k++){
    const x=q.x+(random()-.5)*9,z=q.z+(random()-.5)*9,f=random(),y=altitude(x,z)
    if(y<.8||!roads.clear(x,z,.25)||cityScale(x,z)<1.1||y>7||inPlace(x,z)>-.05)continue
    if(f<.55)put('maple',x,z,1.3+f,1.7+f*1.6,pick(greens,f*197),1.15)
    else put('bush',x,z,.8+f*.4,.5+f*.4,pick(greens,f*197),.8)
  }
}
// Woods on the hills around a neighborhood, in the colors of its own season.
const seasons={
  autumn:['#c9622a','#d98a2e','#b8432c','#d8ad3f','#a85a2c','#7d8a45'],spring:[...blossoms,...greens],winter:['#dfe6e6','#c3d0cd','#5f7a66'],snow:['#dfe6e6','#c3d0cd','#5f7a66']
}
function hillsides({seat:[x,z],r,land,weather},put,roads,random){
  const colors=seasons[weather]??greens
  for(let i=0;i<520;i++){
    const a=random()*tau,d=r*(1.03+random()*.8),u=x+Math.cos(a)*d,v=z+Math.sin(a)*d,f=random(),y=altitude(u,v)
    if(y<1||wedge(u,v)!==land||cityScale(u,v)<1.1||!roads.clear(u,v,.6)||steepness(u,v)>1.1||Math.hypot((u-lake[0])/lakeSize[0],(v-lake[1])/lakeSize[1])<1.35)continue
    if(blank.includes(land)&&Math.hypot(u-seat(land)[0],v-seat(land)[1])<clearing)continue
    if(land.id==='brooke'&&v>z+r*1.02)continue
    put(f<.16?'pine':f<.55?'oak':'maple',u,v,1.5+f*1.2,1.8+f*1.4,f<.16?'#4c6a42':pick(colors,f*331),1.25)
  }
}
// Fallen boulders at the foot of the cliffs, and reeds around the lake.
function shoreline(plant,random){
  const {h,cliffs,share}=survey()
  for(let j=2;j<deep-2;j++)for(let i=2;i<wide-2;i++){
    const k=j*wide+i
    if(h[k]<-.9||h[k]>.7||cliffs[k-wide-1]+cliffs[k+wide+1]+cliffs[k]<.8||random()>.34)continue
    const s=.7+random()**3*2.6
    plant('rock',gridX(i)+random()-.5,Math.min(.1,h[k])-.2*s,gridZ(j)+random()-.5,s,s*.95,share.harrison[k]>.5?'#94604a':share.cole[k]>.5?'#a08a70':'#85827c')
  }
  for(let i=0;i<80;i++){
    const a=random()*tau,r=1.09+random()*.22,x=lake[0]+Math.cos(a)*lakeSize[0]*r,z=lake[1]+Math.sin(a)*lakeSize[1]*r
    if(altitude(x,z)>lakeLevel+.05&&altitude(x,z)<lakeLevel+1.6)plant(i%9?'bush':'maple',x,altitude(x,z)-.05,z,i%9?.8:1.9,i%9?.6:2.3+random(),greens[i%5])
  }
}
// Each street has two frontages. A tiny occupancy grid keeps cross streets
// clear and lets the village thin out toward the edge of Brooke Land.
function village(p,b,roads,plant,random){
  const occupied=new Set()
  function reserve(x,z,r){
    if(!roads.clear(x,z,r*.8)||altitude(x,z)<1.02||landAt(x,z).id!=='brooke'||inPlace(x,z)>-.55)return false
    if(Math.abs(x-11.7)<14.5&&z>49.5&&z<66)return false
    const a=Math.round(x*2),c=Math.round(z*2),d=Math.ceil(r*2)
    for(let i=-d;i<=d;i++)for(let j=-d;j<=d;j++)if(occupied.has((a+i)*1024+c+j))return false
    for(let i=-d;i<=d;i++)for(let j=-d;j<=d;j++)occupied.add((a+i)*1024+c+j)
    return true
  }
  function lot(x,z,rot,i){
    const y=altitude(x,z),c=Math.cos(rot),s=Math.sin(rot),to=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
    p('box:grass',i%3?'#7f8d58':'#8c9864',x,y-.12,z,3.1,.34,3.3,0,rot)
    if(i%6===0)condo(p,x,z,2.6+random()*2.6,i,rot,y+.05)
    else{
      house(p,x,z,1.15+random()*.75,1.85+random()*.4,i,y+.05,rot)
      const [u,v]=to(.95,1.3);p('box:concrete','#c4bcac',u,y+.07,v,.6,.03,.9,0,rot)
      if(i%4===1){const [u,v]=to(-.8,-1.25);p('box:paving','#d8cfbd',u,y+.07,v,1.35,.04,.9,0,rot);p('box:paint','#3fb0bd',u,y+.1,v,1,.03,.55,0,rot)}
    }
    const [u,v]=to(-1.3,1.3)
    if(i%2)plant('palm',u,y,v,2.3,2.6+random()*1.2,greens[i%4])
    else plant('oak',u,y,v,1.2,1.35,greens[i%5])
  }
  for(const path of roads.streets)for(let j=2;j<path.length-2;j++)for(const s of both){
    const a=path[j-1],c=path[j+1],theta=Math.atan2(c.z-a.z,c.x-a.x)
    const x=path[j].x+s*3.15*Math.sin(theta),z=path[j].z-s*3.15*Math.cos(theta)
    if(reserve(x,z,1.5))lot(x,z,-theta+(s===1?0:Math.PI),Math.floor(random()*988))
  }
  for(let u=-54;u<70;u+=3.6)for(let v=35;v<70;v+=3.7){
    const x=u+Math.sin(v)*.5,z=v+Math.sin(u*.3)*.8
    if(random()<.16||!reserve(x,z,1.5))continue
    lot(x,z,.06*Math.sin(u)+(Math.floor(u)%2?Math.PI:0),Math.floor(random()*988))
  }
  for(let i=0;i<1500;i++){
    const x=random()*122-54,z=random()*44+32
    if(!reserve(x,z,.45))continue
    const y=altitude(x,z)-.05,f=random()
    if(z>60||f<.3)plant('palm',x,y,z,2.4,2.7+f*2,greens[i%4])
    else if(f<.75)plant('oak',x,y,z,1.3+f*.7,1.4+f,greens[i%5])
    else plant('bush',x,y,z,.9,.7,greens[i%5])
  }
  // Two lighthouses stand guard over the harbor.
  for(const [x,z] of [[58,66],[-38,71]]){
    const y=altitude(x,z)
    p('cyl:rock','#a89a86',x,y+.1,z,3.4,.7,3.4)
    p('peak:stucco',chalk,x,y+2.6,z,1.5,4.8,1.5);p('cyl:stucco',chalk,x,y+2.7,z,.78,4.8,.78)
    p('cyl:paint',rust,x,y+3.2,z,.98,.9,.98)
    p('cyl:steel',dark,x,y+5.12,z,1.3,.08,1.3)
    p('cyl','!#ffe390',x,y+5.5,z,.6,.66,.6)
    p('cone:metalroof',rust,x,y+6.1,z,1,.55,1)
  }
  for(const [x,z] of [[-52,76],[-26,84],[40.25,82.1],[69,78],[58,85],[-43,88]])
    harborBoat(p,b,x,z,.914+random()*.38,['#b5482f','#d9a441','#2e5f77'][Math.floor(random()*3)])
}
const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647
export function sixLands(p,b,roads,plant){
  const random=dice(116)
  beach(p,b,plant)
  harborBoat(p,b,lake[0]-2.4,lake[1]+.6,.8,'#b5482f',lakeLevel)
  village(p,b,roads,plant,random)
  // The woods have their own dice, so a new street never moves a far tree.
  const wild=dice(1295301446)
  wilds(plant,roads,wild)
  shoreline(plant,wild)
}

export function changingBlocks(group){
  let last,root
  return plan=>{
    if(root&&plan===last)return
    if(root)discard(root)
    last=plan
    const types=plan||readPlan(),trees=grove()
    root=model((p,b)=>{
      for(const {id,row,col} of plots){
        const x=1.14+col*4.241,z=62.36-row*4.411,y=altitude(x,z)
        p('box:grass','#7f8d58',x,y-.1,z,3.7,.3,3.7)
        switch(types[id]){
          case 'tower':
            for(let j=0;j<8;j++){
              p('box:glass',window,x,y+.55+j*1.02,z,2.7,.9,2.7);p('box:concrete',chalk,x,y+1.05+j*1.02,z,3.1,.12,3.1)
              for(const s of both)trees.plant('bush',x+s*1.3,y+1.08+j*1.02,z+(j%2?1.3:-1.3),.7,.55,greens[(j+2)%5])
            }
            p('box:solar','#1a3056',x,y+8.6,z,2.1,.05,2.1,.2)
            break
          case 'grove':
            for(let i=0;i<9;i++)trees.plant('oak',x+(i%3-1)*1.12,y,z+(Math.floor(i/3)-1)*1.12,1.05,1.3,i%2?'#4f8034':'#6a9440')
            break
          case 'market':
            for(const s of both)house(p,x+s*.95,z-.5,1.3,1.7,s===1?4:0,y+.05)
            for(let i=0;i<4;i++)p('box:canvas',['#cf5a42','#efe9da','#d9a441','#4d8f9a'][i],x-1.2+i*.8,y+.85,z+1.2,.72,.04,.8,.2)
            break
          case 'stage':
            for(let i=-3;i<=3;i++)p('box:canvas',i%2?chalk:stucco,x+i*.42,y+1.1-Math.abs(i)*.13,z-.3,.44,2.2-Math.abs(i)*.24,1.5,-.35,0,-i*.12)
            p('box:teak','#a67a52',x,y+.16,z+.7,2.6,.16,1.3)
            break
          case 'lab':
            p('cyl:concrete',chalk,x,y+.7,z,3.2,1.4,3.2)
            p('cyl:glass',window,x,y+.8,z,3.24,.6,3.24)
            p('dome','#6b9a9c',x,y+2.1,z,3,1.5,3)
            break
          case 'homes':house(p,x,z,1.7,2.6,id,y+.05);break
          default:trees.plant('bush',x+1,y,z+1,.9,.6,greens[id%5])
        }
      }
    })
    root.add(trees.meshes())
    setDetail(root,115);group.add(root)
  }
}
