import * as T from './vendor/three.js'

// Plants are cut-out pictures of real leaves (art/real/leaves.webp) on a few
// bent cards. Each cell is x, y, width, height in that 1024 pixel picture.
const cells={palm:[0,0,320,1024],leaves:[320,0,512,512],spray:[832,0,192,512],
  bloom:[320,512,352,352],blades:[672,512,352,352],solid:[330,874,140,140]}
const V=(x,y,z)=>new T.Vector3(x,y,z)
// Repeatable, so a plant looks the same on every visit.
const chance=(i,k)=>{const n=Math.sin(i*127.1+k*311.7)*43758.55;return n-Math.floor(n)}
const golden=(n,i)=>{
  const y=1-(2*i+1)/n,r=Math.sqrt(1-y*y),a=i*2.39996
  return V(r*Math.sin(a),y,r*Math.cos(a))
}
function leafy(){
  const at=[],normals=[],uv=[],color=[],index=[]
  const point=(p,n,cell,u,v,light)=>{
    const [x,y,w,h]=cells[cell]
    at.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z)
    uv.push((x+u*w)/1024,1-(y+(1-v)*h)/1024);color.push(light,light,light)
    return at.length/3-1
  }
  // A flat card. `lit` is the way it faces the light, which is outward from
  // the whole plant rather than square to the card.
  const card=(p,right,up,cell,lit,light,low=light)=>{
    const k=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      point(p.clone().addScaledVector(right,a).addScaledVector(up,b),lit,cell,a/2+.5,b/2+.5,b<0?low:light))
    index.push(k[0],k[1],k[2],k[0],k[2],k[3])
  }
  const done=()=>{
    const g=new T.BufferGeometry()
    for(const [name,data,n] of [['position',at,3],['normal',normals,3],['uv',uv,2],['color',color,3]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,n))
    g.setIndex(index)
    return g
  }
  return {point,card,done,index}
}
// A rounded head of twigs. The dark heart hides the far side of the tree.
function crown(n,size,cell='leaves',heart=.31,dark=.26){
  const m=leafy(),core=(n>5?new T.IcosahedronGeometry(heart,0):new T.OctahedronGeometry(heart*1.15)).attributes.position
  for(let i=0;i<core.count;i++){
    const p=V().fromBufferAttribute(core,i),out=p.clone().normalize()
    m.index.push(m.point(p,out,'solid',.5+out.x*.45,.5+(out.y+out.z)*.3,dark+.14*out.y))
  }
  for(let i=0;i<n;i++){
    const out=golden(n,i),face=out.clone().multiplyScalar(.6).add(V(chance(i,1)-.5,chance(i,2)-.25,chance(i,3)-.5).multiplyScalar(1.3)).normalize()
    const right=V().crossVectors(Math.abs(face.y)>.9?V(1,0,0):V(0,1,0),face).normalize().applyAxisAngle(face,chance(i,4)*6.28)
    const up=V().crossVectors(face,right),s=size*(.8+.4*chance(i,5))
    // Boughs reach out unevenly, so no treetop is a ball.
    const bough=1+.2*Math.sin(out.x*3.4+out.y*1.7+.9)*Math.cos(out.z*3.1-out.y)+.13*Math.sin(out.y*5.3+out.x*2.2)
    const p=out.clone().multiplyScalar((.27+.2*chance(i,6))*bough)
    if(p.y<-.3)p.y=-.3-(p.y+.3)*-.4
    m.card(p,right.multiplyScalar(s),up.multiplyScalar(s),cell,out.clone().lerp(face,.35).normalize(),(.98+.27*out.y)*(.8+.4*chance(i,7))*(.55+1.05*p.length()))
  }
  return m.done()
}
// Cards crossed on one stem: a tuft of grass, a sprig, a posy.
function tuft(n,cell,wide,high,foot,lean){
  const m=leafy()
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n+.3,out=V(Math.sin(a),0,Math.cos(a)),right=V(Math.cos(a),0,-Math.sin(a))
    const up=V(0,1,0).addScaledVector(out,lean*(i%2?1:-1)).normalize()
    m.card(V(0,foot+high/2,0).addScaledVector(out,(i-(n-1)/2)*.1),right.multiplyScalar(wide/2),up.multiplyScalar(high/2),cell,V(out.x*.3,1,out.z*.3).normalize(),1.05,cell==='blades'?.55:.85)
  }
  return m.done()
}
// Whorls of drooping sprays down a tapering tree.
function fir(levels,arms){
  const m=leafy()
  for(let j=0;j<levels;j++){
    const f=(j/(levels-1))**.82,r=.54*(1-f*.9),y=-.42+f*.8,n=Math.max(3,Math.round(arms*(1-f*.45)))
    for(let i=0;i<n;i++){
      const a=i*6.2832/n+j*1.45+chance(i,j)*.3,out=V(Math.sin(a),0,Math.cos(a)),side=V(out.z,0,-out.x)
      const reach=r*(.88+.24*chance(j,i)),width=reach*.42+.03,drop=reach*.3+.05
      const lit=V(out.x*.7,.7,out.z*.7),light=.62+.4*f
      // The picture's stem is at its top, so v runs from the tip to the trunk.
      const root=m.point(V(0,y+.1,0).addScaledVector(side,-width),lit,'spray',0,1,light*.45),other=m.point(V(0,y+.1,0).addScaledVector(side,width),lit,'spray',1,1,light*.45)
      const tip=V(0,y+.1-drop,0).addScaledVector(out,reach)
      const c=m.point(tip.clone().addScaledVector(side,width),lit,'spray',1,0,light*1.15),d=m.point(tip.addScaledVector(side,-width),lit,'spray',0,0,light*1.15)
      m.index.push(root,d,other,other,d,c)
    }
  }
  // The leader at the very top, and a dark stem behind the boughs.
  for(const a of [0,1.57])m.card(V(0,.4,0),V(Math.sin(a)*.05,0,Math.cos(a)*.05),V(0,-.12,0),'spray',V(0,1,0),1)
  for(const a of [0,1.05,2.1])m.card(V(0,-.05,0),V(Math.sin(a)*.06,0,Math.cos(a)*.06),V(0,.45,0),'solid',V(0,1,0),.3)
  return m.done()
}
// A feathered frond: it lifts off the trunk, arches and hangs. Its local +Z
// points away from the trunk and the leaflets fold down along the rib.
function frond(n){
  const m=leafy()
  const rib=t=>t*(1-t)*2.94-.54*t*t
  let last
  for(let i=0;i<=n;i++){
    const t=i/n,fold=.42+.5*t,w=.74*(1-.12*t),k=.78+.28*t
    const row=[-1,0,1].map(s=>m.point(V(s*w,rib(t)-Math.abs(s)*fold,t),V(s*.45,.86,-.2+.5*t).normalize(),'palm',.5+s*.5,t,s?k:k*.82))
    if(last)for(const s of [0,1])m.index.push(last[s],row[s],last[s+1],last[s+1],row[s],row[s+1])
    last=row
  }
  return m.done()
}
// Sailcloth has no thickness worth drawing, only a belly full of wind.
function cloth(n){
  const at=[],index=[],row=[]
  for(let j=0;j<=n;j++){
    row.push(at.length/3)
    for(let i=0;i<=n-j;i++){
      const x=i/n,y=j/n
      at.push(x,y+.05*x*(1-y),.11*x+.5*x*(1-x-y)*(1-.4*y))
    }
  }
  for(let j=0;j<n;j++)for(let i=0;i<n-j;i++){
    index.push(row[j]+i,row[j]+i+1,row[j+1]+i)
    if(i+j<n-1)index.push(row[j]+i+1,row[j+1]+i+1,row[j+1]+i)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3))
  g.setIndex(index);g.computeVertexNormals()
  return g
}
function hull(far){
  // Closed transom and a fine curved bow. Split the colors at the waterline
  // and gunwale on one surface, so trim cannot cut through the hull.
  const stations=[[-.5,.38],[-.47,.445],[-.3,.49],[-.1,.5],[.1,.485],[.25,.42],[.37,.3],[.46,.15],[.52,0]]
  // From across the harbor only the bow, the beam and the paint lines count.
  if(far)for(const i of [6,3,1])stations.splice(i,1)
  const perimeter=[...stations,...stations.slice(0,-1).reverse().map(([x,z])=>[x,-z])]
  const section=[[-.58,.62,'#12324c'],[-.36,.82,'#12324c'],[-.11,.93,'#f3eee2'],[-.075,.945,'#1b6f86'],
                 [.14,.985,'#1b6f86'],[.36,1,'#a8683a'],[.375,1.02,'#a8683a'],[.425,1.02,'#b87a48'],
                 [.435,1.005,'#b87a48'],[.435,.93,'#8a5a3a'],[.18,.88,null]]
  if(far)for(const i of [8,6,5,1])section.splice(i,1)
  const at=[],color=[],index=[],n=perimeter.length
  for(let j=0;j<section.length-1;j++){
    const c=new T.Color(section[j][2]),start=at.length/3
    for(const [x,z] of perimeter)for(const [y,scale] of [section[j],section[j+1]]){
      // Bows flare: the foot of the stem sits further back than its head.
      at.push(x-Math.max(0,x-.2)*Math.max(0,.36-y)*.42,y+Math.max(0,x-.1)**2*1.1,z*scale)
      color.push(c.r,c.g,c.b)
    }
    for(let i=0;i<n;i++){
      const a=start+2*i,b=start+2*((i+1)%n)
      index.push(a,b,a+1,a+1,b,b+1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(index);g.computeVertexNormals()
  // The topsides are one smooth skin even though colors split them.
  const normal=g.attributes.normal,a=V(),b=V()
  for(let j=0;j<(far?2:4);j++)for(let i=0;i<n;i++){
    const p=j*2*n+2*i+1,q=(j+1)*2*n+2*i
    a.fromBufferAttribute(normal,p).add(b.fromBufferAttribute(normal,q)).normalize()
    normal.setXYZ(p,a.x,a.y,a.z);normal.setXYZ(q,a.x,a.y,a.z)
  }
  return g
}
export const plants={frond:frond(7),crown:crown(44,.185),blossom:crown(40,.18,'bloom',.3),fir:fir(11,8),
  grass:tuft(4,'blades',1.5,.85,0,.14),sprig:tuft(3,'leaves',1.15,1.1,-.5,.35),posy:tuft(3,'bloom',1.15,1.15,-.55,.45)}
export const plainPlants={frond:frond(3),crown:crown(11,.31,'leaves',.39,.75),blossom:crown(11,.31,'bloom',.38,.7),fir:fir(7,5),
  grass:tuft(2,'blades',1.5,.85,0,.1),sprig:tuft(2,'leaves',1.15,1.1,-.5,.2),posy:tuft(2,'bloom',1.15,1.15,-.55,.2)}
// The skyline: a few cards each.
export const horizonPlants={frond:frond(2),crown:crown(5,.42,'leaves',.42,.8),blossom:crown(5,.42,'bloom',.42,.75),fir:fir(4,3)}
// A crown as big as a hillside of trees keeps its cards at any distance.
plants.grove=plants.crown
plainPlants.grove=horizonPlants.grove=plainPlants.crown
export const coastForms={frond:plants.frond,sails:cloth(5),hull:hull()}
export const smallFrond=plainPlants.frond
export const plainCoast={frond:smallFrond,sails:cloth(1),hull:hull(true)}

