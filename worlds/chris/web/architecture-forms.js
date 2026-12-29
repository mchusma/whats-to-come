import * as T from './vendor/three.js'
import {plants,plainPlants} from './coastal-forms.js'

// Unit forms shared by every district. Local Y runs from the sill to the roof.
// Edges are crisp and thin: grain, laps, tiles and joints come from the
// surface kinds in daylight.js. Each form has a cheaper twin in `plainForms`.
function shape(points,index){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  if(index)g.setIndex(index)
  g.computeVertexNormals()
  return g
}
// A turned piece. Profile runs bottom to top as [radius, height].
export function turned(n,profile,uneven=0){
  const at=[],index=[],last=profile.length-1
  for(const [r,y] of profile)for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,w=1+uneven*(Math.sin(a*2+y*5)+Math.sin(a*3-y*4+1))
    at.push(r*w*Math.sin(a),y,r*w*Math.cos(a))
  }
  for(let j=0;j<last;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n
    index.push(a,b,b+n,a,b+n,a+n)
  }
  for(let i=1;i<n-1;i++)index.push(0,i+1,i,last*n,last*n+i,last*n+i+1)
  return shape(at,index)
}
// A weathered stone. Flat facets with worn corners, never a perfect ball.
export function boulder(detail){
  const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,v=new T.Vector3()
  // Each plane slices a piece off the ball, which is how rock breaks.
  const cuts=Array.from({length:13},(_,i)=>{
    const y=1-(2*i+1)/13,r=Math.sqrt(1-y*y),a=i*2.399
    return [new T.Vector3(r*Math.sin(a),y,r*Math.cos(a)),.76+.14*Math.sin(i*5.7)]
  })
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).normalize()
    let r=1
    for(const [n,far] of cuts)r=Math.min(r,far/Math.max(.01,v.dot(n)))
    r*=.6*(1+.025*Math.sin(v.x*9+v.y*7)*Math.sin(v.z*8))
    p.setXYZ(i,v.x*r,v.y*r,v.z*r)
  }
  g.computeVertexNormals()
  return g
}
function plainHip(ridge=.28){
  const corner=[[-.5,-.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,-.5,-.5],[-ridge,.5,0],[ridge,.5,0]]
  return shape([0,1,4, 1,2,4, 4,2,5, 2,3,5, 3,0,5, 5,0,4, 0,3,1, 3,2,1].flatMap(i=>corner[i]))
}
// A hipped roof with a thin fascia under the eaves and a sharp ridge.
function hip(){
  const eave=-.455,corners=[[-.5,-.5],[-.5,.5],[.5,.5],[.5,-.5]],at=[]
  const tri=(...p)=>p.forEach(v=>at.push(...v))
  for(let i=0;i<4;i++){
    const [a,b]=corners[i],[c,d]=corners[(i+1)%4]
    tri([a,-.5,b],[c,-.5,d],[c,eave,d]);tri([a,-.5,b],[c,eave,d],[a,eave,b])
  }
  const [a,b,c,d]=corners.map(([x,z])=>[x,eave,z]),l=[-.28,.5,0],r=[.28,.5,0]
  tri(a,b,l);tri(b,c,r);tri(b,r,l);tri(c,d,r);tri(d,a,l);tri(d,l,r)
  tri([-.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]);tri([-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5])
  return shape(at)
}
function arch(n){
  const s=new T.Shape()
  s.moveTo(-.5,-.5)
  for(let i=0;i<=n;i++){
    const a=Math.PI*i/n
    s.lineTo(-.41*Math.cos(a),-.5+.86*Math.sin(a))
  }
  s.lineTo(.5,-.5);s.lineTo(.5,.5);s.lineTo(-.5,.5)
  s.closePath()
  return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
}
// The painted shell of a small electric car, lofted along X. Its windows are
// a second, slightly narrower shell in glass.
function loft(stations,section){
  const at=[],index=[],n=section(...stations[0].slice(1)).length
  for(const [x,...rest] of stations)for(const [y,z] of section(...rest))at.push(x,y,z)
  for(let j=0;j<stations.length-1;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n
    index.push(a,a+n,b,b,a+n,b+n)
  }
  const last=(stations.length-1)*n
  for(let i=1;i<n-1;i++)index.push(0,i,i+1,last,last+i+1,last+i)
  return shape(at,index)
}
// foot, top and half width of the slice; the flank tucks in below and above.
const flank=(foot,top,w)=>{
  const half=[[foot,.72],[foot+.05,.93],[foot+(top-foot)*.45,1],[foot+(top-foot)*.78,.98],[top-.05,.9],[top,.72]]
  return [...half.map(([y,z])=>[y,z*w]),...half.reverse().map(([y,z])=>[y,-z*w])]
}
const body=()=>loft([[-2.24,.42,.86,.7],[-2.16,.3,.98,.86],[-1.7,.25,1.04,.93],[-.6,.23,1.02,.95],[.6,.23,1,.95],[1.35,.25,.95,.94],[1.9,.28,.83,.88],[2.16,.32,.7,.76],[2.24,.4,.6,.6]],flank)
const cabin=()=>loft([[-1.98,.9,1.02,.8],[-1.35,.9,1.36,.82],[-.6,.9,1.52,.83],[.15,.9,1.5,.83],[.75,.9,1.26,.83],[1.4,.9,.97,.82]],
  (foot,top,w)=>{const half=[[foot,1],[foot+(top-foot)*.5,.94],[top-.04,.76],[top,.6]];return [...half.map(([y,z])=>[y,z*w]),...half.reverse().map(([y,z])=>[y,-z*w])]})
export const needles=(detail=1)=>detail?plants.fir:plainPlants.fir
const pane=new T.BoxGeometry(),shell=body(),windows=cabin()
export const architectureForms={...plants,
  lamp:pane,hip:hip(),gable:plainHip(.5),arch:arch(16),pane,apartment:pane,
  drum:new T.CylinderGeometry(.5,.5,1,32),
  dome:new T.SphereGeometry(.5,32,10,0,Math.PI*2,0,Math.PI/2).translate(0,-.5,0),
  // A trunk or a tapering post, wider at the foot where the roots grip.
  spire:turned(8,[[.5,-.5],[.41,-.42],[.34,-.1],[.22,.5]],.03),
  lawn:pane,pavers:pane,road:pane,boards:pane,tiles:pane,frontage:pane,shell,windows
}
export const plainForms={...plainPlants,hip:plainHip(),arch:arch(6),
  drum:new T.CylinderGeometry(.5,.5,1,16),
  dome:new T.SphereGeometry(.5,16,5,0,Math.PI*2,0,Math.PI/2).translate(0,-.5,0),
  spire:new T.CylinderGeometry(.22,.46,1,5),shell,windows
}
export const finishes={lamp:'lamp',pane:'glass',apartment:'apartment',drum:'curved',dome:'curved',hip:'tile',tiles:'tile',
  pavers:'pavers',lawn:'lawn',road:'road',boards:'boards',frontage:'frontage',windows:'glass'}
