import {daylight,surface,evening,shadowMaterial} from './daylight.js'
import {form} from './street-kit-forms.js'
import * as T from './vendor/three.js'

// How the building kit puts a house together. Every part of one building goes
// into one mesh per material, in metres, standing on y 0 with its front to +z.
export const PI=Math.PI,both=[-1,1]
export const range=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
const grainy=['wood','teak','varnish','rope']

// ---- materials: the shared ones, reading a color per corner
const mats=new Map()
const clear=new T.MeshStandardMaterial({color:'#cfe3e6',transparent:true,opacity:.24,roughness:.05,metalness:.2,depthWrite:false,side:T.DoubleSide})
const pool=new T.MeshBasicMaterial({map:shadowMaterial.map,vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
const beam=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide})
const special={clear,pool,beam}
// Set by the material itself, so it still works after the host has packed things.
for(const m of Object.values(special)){m.userData.shared=true;m.name='kit';m.onBeforeRender=nightfall}
// Rooms people walk into stay warm after dark: an 'in ' material carries a
// little of the lamp's own light.
function tuned(kind,{glow=0,map}={}){
  const m=daylight(kind),base=m.onBeforeCompile
  m.vertexColors=!map;if(map)m.map=map
  m.userData.shared=true;m.name='kit '+kind
  // Boards run the way each part says: `grain` 1 is up, 2 is front to back.
  const key=m.customProgramCacheKey?.()
  if(!map&&kind!=='glass'){
    m.customProgramCacheKey=()=>key+' grain'
  }
  m.onBeforeCompile=shader=>{
    base(shader)
    if(!map&&kind!=='glass')shader.vertexShader='attribute float grain;\n'+shader.vertexShader.replace('pieceSpot=position*pieceSize;',`pieceSpot=position*pieceSize;
      if(grain>1.5)pieceSpot=vec3(pieceSpot.z,pieceSpot.y,-pieceSpot.x);else if(grain>.5)pieceSpot=vec3(pieceSpot.y,-pieceSpot.x,pieceSpot.z);`)
      .replace(/pieceFace=vec4\(abs[^;]+;/,line=>line+`
      if(grain>1.5)pieceFace.xyz=pieceFace.zyx;else if(grain>.5)pieceFace.xyz=pieceFace.yxz;`)
    const u=shader.uniforms
    // Balboa's lamps are not here, and cloth on a building is lashed down.
    if(u.street)u.street={value:0}
    if(u.breeze)u.breeze={value:0}
    if(glow&&u.trade){const t=u.trade.value.clone();t.w=glow;u.trade={value:t}}
  }
  return m
}
export function material(kind){
  if(special[kind])return special[kind]
  if(!mats.has(kind)){
    const inner=kind.startsWith('in '),m=kind==='pane'?tuned('glass'):tuned(inner?kind.slice(3):kind,{glow:inner?.24:0})
    m.userData.shared=true
    mats.set(kind,m)
  }
  return mats.get(kind)
}
export function nightfall(){
  const night=Math.min(1,evening.nightfall.value+.45*evening.afterglow.value)
  pool.opacity=.5*night;beam.opacity=.16*night
}

// ---- shapes
const cube=new T.BoxGeometry()
// Far away nobody sees under a box, and nobody ever sees the ends of a picket.
const without=(...faces)=>{const g=cube.clone();g.setIndex([...cube.index.array].filter((_,i)=>!faces.includes(Math.floor(i/6))));return g}
const tent=without(3),picket=without(2,3),front=without(5),paneFace=without(0,1,2,3,5)
const cylinders=new Map()
function cylinder(top,n,open){
  const key=top+','+n+open
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(.5*top,.5,1,n,1,open))
  return cylinders.get(key)
}
const spheres=new Map()
const sphere=n=>{if(!spheres.has(n))spheres.set(n,new T.SphereGeometry(.5,n,Math.ceil(n*.65)));return spheres.get(n)}
// A flat outline [x,y] pushed `deep` along z, centred.
export function extrude(points,deep,holes=[]){
  const s=new T.Shape(points.map(p=>new T.Vector2(...p)))
  for(const h of holes)s.holes.push(new T.Path(h.map(p=>new T.Vector2(...p))))
  const g=new T.ExtrudeGeometry(s,{depth:deep,bevelEnabled:false,curveSegments:1})
  return g.translate(0,0,-deep/2)
}
// The outline of an opening with a round head, from its lower left corner.
export function archway(w,h,n=10,pointed=0){
  const r=w/2,out=[[-r,0]]
  for(let i=0;i<=n;i++){
    const a=PI-PI*i/n
    out.push([r*Math.cos(a),h-r*(1+pointed)+r*Math.sin(a)*(1+pointed)])
  }
  out.push([r,0])
  return out
}
// Light plants: a dark heart inside a coat of leaves that all face outward.
function coat(n,size,{heart=.8,low=-.5,flower=false,seed=11}={}){
  const position=[],normal=[],index=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Vector3(),out=new T.Vector3(),up=new T.Vector3(0,1,0)
  let s=seed;const r=()=>(s=s*16807%2147483647)/2147483647
  if(heart){
    const g=new T.SphereGeometry(.5*heart,9,6),a=g.attributes
    for(let i=0;i<a.position.count;i++){position.push(a.position.getX(i),Math.max(low,a.position.getY(i)),a.position.getZ(i));normal.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i))}
    for(let i=0;i<g.index.count;i++)index.push(g.index.getX(i))
  }
  for(let i=0;i<n;i++){
    const y=low*2+(1-low*2)*(i+.5)/n,a=i*2.4,f=Math.sqrt(Math.max(0,1-y*y)),far=.5*(.84+.2*r())
    out.set(f*Math.sin(a),y,f*Math.cos(a));p.copy(out).multiplyScalar(far)
    q.copy(out).add(new T.Vector3(r()-.5,r()-.2,r()-.5).multiplyScalar(flower?.3:1.5))
    m.lookAt(q,new T.Vector3(),up).multiply(new T.Matrix4().makeRotationZ(r()*6.3))
    const w=size*(.7+.6*r()),from=position.length/3
    const shape=flower?[0,1,2,3,4].map(k=>[Math.sin(k*1.257)*.5,Math.cos(k*1.257)*.5,0]):[[0,-.62,-.06],[.36,0,.06],[0,.7,-.1],[-.36,0,.06]]
    for(const c of shape){q.set(...c).multiplyScalar(w).applyMatrix4(m).add(p);position.push(q.x,Math.max(low,q.y),q.z);normal.push(out.x,out.y*.8+.2,out.z)}
    for(let k=1;k<shape.length-1;k++)index.push(from,from+k,from+k+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setIndex(index)
  return g
}
const plants={shrub:()=>coat(46,.32,{low:-.5}),blossom:()=>coat(20,.13,{heart:0,flower:true,low:-.1,seed:23}),crown:()=>coat(115,.21,{heart:.84,seed:5})},grown=new Map()
function leafy(name){
  if(!plants[name])return form(name)
  if(!grown.has(name))grown.set(name,plants[name]())
  return grown.get(name)
}
export const lathe=(points,n=20)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n)

const temp=new T.Object3D(),tone=new T.Color(),vec=new T.Vector3(),flat=new T.Matrix3()
const way={x:0,y:1,z:2}

export function builder(){
  let frame=new T.Matrix4(),level='near',pivot=null,shake=1
  const sets={near:new Map(),far:new Map()},pivots=[],panes=[],signs=[],solids=[],walks=[]
  const hash=()=>{shake=shake*16807%2147483647;return shake/2147483647}
  function add(kind,color,whole,matrix,dir='x',vary=.05){
    const place=frame.clone().multiply(matrix),levels=[level]
    tone.set(color).multiplyScalar(1+(hash()-.5)*vary*2)
    for(const l of levels){
      const k=l==='far'&&!['paint','pane','lamp'].includes(kind)?'paint':kind
      const book=pivot?pivot[l]:sets[l]
      if(!book.has(k))book.set(k,{kind:k,position:[],normal:[],color:[],uv:[],grain:[],index:[]})
      const o=book.get(k),m=place,geometry=l==='far'&&whole===cube?tent:whole,from=o.position.length/3,p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv,fade=geometry.attributes.fade
      flat.getNormalMatrix(m)
      for(let i=0;i<p.count;i++){
        vec.fromBufferAttribute(p,i).applyMatrix4(m);o.position.push(vec.x,vec.y,vec.z)
        vec.fromBufferAttribute(n,i).applyMatrix3(flat).normalize();o.normal.push(vec.x,vec.y,vec.z)
        const k=fade?fade.getX(i):1;o.color.push(tone.r*k,tone.g*k,tone.b*k);o.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0);o.grain.push(way[dir])
      }
      for(let i=0;i<(geometry.index?geometry.index.count:p.count);i++)o.index.push(from+(geometry.index?geometry.index.getX(i):i))
    }
  }
  const at=(x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
    temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix()
    return temp.matrix.clone()
  }
  // Grain follows the longest side, wherever the piece has been turned to.
  function along(matrix,w,h,d){
    const e=frame.clone().multiply(matrix).elements,i=w>=h&&w>=d?0:h>=d?4:8
    const a=[Math.abs(e[i]),Math.abs(e[i+1]),Math.abs(e[i+2])]
    return a[1]>a[0]&&a[1]>a[2]?'y':a[2]>a[0]?'z':'x'
  }
  // y is the BOTTOM of a box or a post when it is not tilted.
  function box(kind,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const upright=kind.endsWith('^'),k=upright?kind.slice(0,-1):kind
    const m=at(x,y+h/2,z,w,h,d,rx,ry,rz)
    add(k,color,cube,m,upright?'y':grainy.includes(k.replace('in ',''))?along(m,w,h,d):'x')
  }
  // A box that stands on something, so it has no underside.
  const lump=(kind,color,x,y,z,w,h,d,ry=0)=>add(kind,color,tent,at(x,y+h/2,z,w,h,d,0,ry,0))
  function post(kind,color,x,y,z,w,h,{top=1,sides=12,d=w,open=false,ry=0}={}){
    if(level==='far')sides=Math.min(6,sides)
    const m=at(x,y+h/2,z,w,h,d,0,ry,0)
    add(kind,color,cylinder(top,sides,open),m,grainy.includes(kind)?'y':'x')
  }
  function ball(kind,color,x,y,z,w,h=w,d=w,sides=12){
    if(level==='far')sides=Math.min(5,sides)
    add(kind,color,sphere(sides),at(x,y,z,w,h,d))
  }
  // From one point to another: square when `d` is given, else round.
  function bar(kind,color,a,b,w,d=0,sides=7){
    const from=new T.Vector3(...a),way=new T.Vector3(...b).sub(from),long=way.length()
    const q=new T.Quaternion()
    if(d){
      // Stays level across, so a sloping rail does not roll.
      const y=way.clone().normalize(),x=Math.abs(y.y)>.999?new T.Vector3(1,0,0):new T.Vector3(y.z,0,-y.x).normalize()
      q.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,new T.Vector3().crossVectors(x,y)))
    }else q.setFromUnitVectors(new T.Vector3(0,1,0),way.clone().normalize())
    const m=new T.Matrix4().compose(from.addScaledVector(way,.5),q,new T.Vector3(w,long,d||w))
    add(kind,color,d?cube:cylinder(1,sides,false),m,grainy.includes(kind)?along(m,w,long,d||w):'x')
  }
  const shape=(kind,color,geometry,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>
    add(kind,color,geometry,Array.isArray(s)?at(x,y,z,...s,rx,ry,rz):at(x,y,z,s,s,s,rx,ry,rz))
  const plant=(name,kind,color,x,y,z,w,h,d,ry=0)=>add(kind,color,leafy(name),at(x,y+h/2,z,w,h,d,0,ry,0))
  function within(x,y,z,ry,fn,rx=0,rz=0){
    const old=frame
    frame=old.clone().multiply(at(x,y,z,1,1,1,rx,ry,rz));fn();frame=old
  }
  // The whole callback runs once for each level, so a shape can ask which it is.
  const on=name=>fn=>{const old=level;for(const l of name==='both'?['far','near']:[name]){level=l;fn()}level=old}
  // A window pane: one box, with lit rooms behind it after dark.
  function glass(x,y,z,w,h,d=.05,{tint='#2b4c5e',lit=true,far=true}={}){
    const m=frame.clone().multiply(at(x,y+h/2,z,w,h,d))
    if(level!=='far')panes.push({matrix:m,color:tint,lit})
    if(far&&level==='near'||level==='far'){
      const old=level;level='far'
      // Far away a room is on or off.
      const shiny=lit&&hash()<.62
      add(shiny?'pane':'paint',shiny?tint:'#26343b',faceOf,at(x,y+h/2,z+d/2+.2,w,h,1),'x',0)
      level=old
    }
  }
  function sign(text,x,y,z,w,h,style={},ry=0){
    signs.push({text:String(text),w,h,style,matrix:frame.clone().multiply(at(x,y+h/2,z,w,h,1,0,ry,0))})
  }
  const solid=(x,z,w,d,top=3)=>{
    const e=frame.elements
    vec.set(x,0,z).applyMatrix4(frame)
    solids.push({x:vec.x,z:vec.z,w,d,turn:Math.atan2(-e[2],e[0]),top:top+e[13]})
  }
  // A deck to walk on. y may be [north end, south end] for a slope.
  const walk=(x,z,w,d,y=.05)=>walks.push({x,z,w,d,turn:0,y})
  const lamplight=(x,z,w,color='#ffb562',y=.03)=>add('pool',color,flatPatch,at(x,y,z,w,1,w),'x',0)
  // Parts that turn: fn(time) gives the angle about an axis.
  function turning(x,y,z,axis,angle,fn){
    const old=frame,was=pivot
    pivot={at:new T.Vector3(x,y,z).applyMatrix4(frame),axis,angle,near:new Map(),far:new Map()}
    frame=new T.Matrix4();fn();pivots.push(pivot);frame=old;pivot=was
  }
  return {isFar:()=>level==='far',box,lump,post,ball,bar,shape,plant,within,glass,sign,solid,walk,walks,lamplight,turning,add,at,hash,
    far:on('far'),all:on('both'),near:on('near'),sets,pivots,panes,signs,solids}
}
const faceOf=new T.PlaneGeometry(),flatPatch=new T.PlaneGeometry(1,1).rotateX(-PI/2)

// ---- painted words, one picture per building
const fonts={serif:'Georgia,"Times New Roman",serif',plain:'Outfit,"Avenir Next","Helvetica Neue",sans-serif',hand:'"Bradley Hand","Segoe Print","Chalkboard SE",cursive'}
function drawSign(g,w,h,{text,style:{back='#1f4a50',ink='#f3e3bd',font='plain',line=true,clock,round}}){
  g.fillStyle=back;g.fillRect(0,0,w,h);g.fillStyle=g.strokeStyle=ink
  if(clock){
    g.beginPath();g.arc(w/2,h/2,h*.47,0,7);g.fillStyle='#f4eedd';g.fill();g.lineWidth=h*.035;g.strokeStyle='#33393b';g.stroke();g.lineCap='round'
    for(let i=0;i<12;i++){const a=i*PI/6;g.lineWidth=h*(i%3?.018:.035);g.beginPath();g.moveTo(w/2+h*.41*Math.sin(a),h/2-h*.41*Math.cos(a));g.lineTo(w/2+h*(i%3?.37:.33)*Math.sin(a),h/2-h*(i%3?.37:.33)*Math.cos(a));g.stroke()}
    for(const [a,l,t] of [[5.24,.2,.045],[.9,.31,.03]]){g.lineWidth=h*t;g.beginPath();g.moveTo(w/2,h/2);g.lineTo(w/2+h*l*Math.sin(a),h/2-h*l*Math.cos(a));g.stroke()}
    return
  }
  const u=Math.min(w,h)
  if(line){g.lineWidth=u*.022;g.strokeRect(u*.075,u*.075,w-u*.15,h-u*.15)}
  const lines=text.split('\n'),room=h*.72/lines.length
  g.textAlign='center';g.textBaseline='middle'
  lines.forEach((s,i)=>{
    let size=room*.84
    g.font=`700 ${size}px ${fonts[font]??fonts.plain}`
    const wide=g.measureText(s).width,most=w-u*.4
    if(wide>most){size*=most/wide;g.font=`700 ${size}px ${fonts[font]??fonts.plain}`}
    g.fillText(s,w/2,h*.525+(i-(lines.length-1)/2)*room)
  })
}
const pictures=new Map()
function signMesh(signs){
  const key=JSON.stringify(signs.map(s=>[s.text,s.w,s.h,s.style]))
  const cells=[],wide=1024
  let x=0,y=0,row=0
  const seen=new Map()
  for(const s of signs){
    const id=JSON.stringify([s.text,s.w,s.h,s.style])
    if(!seen.has(id)){
      const k=Math.min(260,(wide-4)/s.w,512/s.h),w=Math.floor(s.w*k),h=Math.floor(s.h*k)
      if(x+w+4>wide){x=0;y+=row+4;row=0}
      const c={s,x,y,w,h};seen.set(id,c);cells.push(c);x+=w+4;row=Math.max(row,h)
    }
    s.cell=seen.get(id)
  }
  const tall=2**Math.ceil(Math.log2(Math.max(64,y+row)))
  if(!pictures.has(key)){
    let texture=null
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=wide;canvas.height=tall
      const g=canvas.getContext('2d')
      texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
      const paint=()=>{for(const c of cells){g.save();g.beginPath();g.rect(c.x,c.y,c.w,c.h);g.clip();g.translate(c.x,c.y);drawSign(g,c.w,c.h,c.s);g.restore()};texture.needsUpdate=true}
      paint();document.fonts?.load('700 40px Outfit').then(paint,()=>{})
    }
    pictures.set(key,tuned('paint',{glow:.3,map:texture}))
  }
  const position=[],normal=[],uv=[],index=[]
  signs.forEach((s,i)=>{
    const c=s.cell,n=new T.Vector3(0,0,1).transformDirection(s.matrix)
    for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
      vec.set(a,b,0).applyMatrix4(s.matrix);position.push(vec.x,vec.y,vec.z);normal.push(n.x,n.y,n.z)
      uv.push((c.x+(a+.5)*c.w)/wide,1-(c.y+(.5-b)*c.h)/tall)
    }
    index.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)
  })
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',position,3],['normal',normal,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(index);g.userData.kit=g.userData.shared=true
  return {geometry:g,material:pictures.get(key),kind:'sign'}
}

// ---- from parts to meshes
const unlit=new Set(['pane','lamp','pool','beam','clear','glass'])
function pack(book){
  return [...book.values()].map(o=>{
    const g=new T.BufferGeometry()
    for(const name of ['position','normal','color'])g.setAttribute(name,new T.Float32BufferAttribute(o[name],3))
    if(['pool','beam','pane'].includes(o.kind))g.setAttribute('uv',new T.Float32BufferAttribute(o.uv,2))
    else if(!special[o.kind])g.setAttribute('grain',new T.Float32BufferAttribute(o.grain,1))
    g.setIndex(o.index);g.userData.kit=true;g.userData.shared=true
    return {geometry:g,material:material(o.kind),kind:o.kind}
  })
}
// Few materials draw fast. The ones that cover least become paint, or join a
// wood that is there already.
const woods=['wood','teak','varnish','bark']
function area({position:p,index:n}){
  let sum=0
  for(let i=0;i<n.length;i+=3){
    const [a,b,c]=[n[i]*3,n[i+1]*3,n[i+2]*3],x=[0,1,2].map(k=>p[b+k]-p[a+k]),y=[0,1,2].map(k=>p[c+k]-p[a+k])
    sum+=Math.hypot(x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0])/2
  }
  return sum
}
function thin(book,most){
  const keep=new Set(['paint','in paint','lamp','pane','glass','pool','beam','clear'])
  const sizes=new Map([...book.values()].map(o=>[o.kind,area(o)]))
  while(book.size>most){
    const small=[...book.keys()].filter(k=>!keep.has(k)).sort((a,b)=>sizes.get(a)-sizes.get(b))[0]
    if(!small)return
    const from=book.get(small),bare=small.replace('in ',''),pre=small===bare?'':'in '
    const wood=woods.includes(bare)&&woods.map(k=>pre+k).find(k=>k!==small&&book.has(k)),to=wood||pre+'paint'
    if(!book.has(to))book.set(to,{kind:to,position:[],normal:[],color:[],uv:[],grain:[],index:[]})
    const o=book.get(to),n=o.position.length/3
    for(const key of ['position','normal','color','uv','grain'])for(const v of from[key])o[key].push(v)
    for(const i of from.index)o.index.push(i+n)
    sizes.set(to,(sizes.get(to)??0)+sizes.get(small));book.delete(small)
    if(!sizes.has(to))sizes.set(to,0)
  }
}
function hang(list,group){
  for(const p of list){
    const m=new T.Mesh(p.geometry,p.material)
    m.name=p.kind
    m.castShadow=!unlit.has(p.kind)&&p.kind!=='sign';m.receiveShadow=!unlit.has(p.kind)
    if(p.kind==='pool'||p.kind==='beam'){m.renderOrder=p.kind==='beam'?207:1}
    group.add(m)
  }
}
const began=typeof performance==='undefined'?0:performance.now()
// Finished once per set of options, then handed out as often as needed.
export function finish(b,most=8){
  thin(b.sets.near,most-(b.signs.length?1:0)-(b.panes.some(p=>p.lit)?1:0)-(b.panes.some(p=>!p.lit)?1:0)-b.pivots.reduce((n,p)=>n+p.near.size,0))
  const near=pack(b.sets.near),far=pack(b.sets.far)
  if(b.signs.length)near.push(signMesh(b.signs))
  const pivots=b.pivots.map(p=>({...p,near:pack(p.near),far:pack(p.far)}))
  const box=new T.Box3(),q=new T.Box3()
  for(const [list,move] of [[near,null],...pivots.map(p=>[p.near,p.at])])for(const p of list){
    if(p.kind==='pool'||p.kind==='beam')continue
    p.geometry.computeBoundingBox()
    q.copy(p.geometry.boundingBox)
    if(move)q.translate(move)
    box.union(q)
  }
  const lit=b.panes.filter(p=>p.lit),dark=b.panes.filter(p=>!p.lit)
  const count=list=>list.reduce((n,p)=>n+p.geometry.index.count/3,0)
  const size=box.getSize(new T.Vector3())
  function make(){
    const lod=new T.LOD(),a=new T.Group(),z=new T.Group()
    hang(near,a);hang(far,z)
    for(const [list,look] of [[lit,surface('glass')],[dark,dim]])if(list.length){
      const m=new T.InstancedMesh(paneFace,look,list.length)
      list.forEach((p,i)=>{m.setMatrixAt(i,p.matrix);m.setColorAt(i,tone.set(p.color))})
      m.name='windows';m.receiveShadow=true;m.computeBoundingSphere()
      a.add(m)
    }
    for(const p of pivots)for(const [list,group] of [[p.near,a],[p.far,z]]){
      if(!list.length)continue
      const g=new T.Group();g.position.copy(p.at);hang(list,g)
      // Turned as it is drawn, so nothing has to be called for it.
      for(const m of g.children)m.onBeforeRender=()=>{
        g.rotation[p.axis]=p.angle((performance.now()-began)/1000);g.updateMatrixWorld(true)
      }
      group.add(g)
    }
    lod.addLevel(a,0);lod.addLevel(z,60+1.4*Math.max(size.x,size.y,size.z),.06)
    return lod
  }
  return {make,solids:b.solids,walks:b.walks,size:[size.x,box.max.y,size.z],box,
    stats:{near:count(near)+b.panes.length*2+pivots.reduce((n,p)=>n+count(p.near),0),far:count(far)+pivots.reduce((n,p)=>n+count(p.far),0),
      draws:near.length+(lit.length?1:0)+(dark.length?1:0)+pivots.reduce((n,p)=>n+p.near.length,0),farDraws:far.length,kinds:near.map((p,i)=>p.kind)}}
}
const dim=new T.MeshStandardMaterial({roughness:.08});dim.userData.shared=true

// ---- one entry of the kit
export function block(name,group,about,options,build,extra={}){
  const kept=new Map()
  const settle=o=>{const all={...options};for(const k in o??{})if(o[k]!==undefined&&o[k]!==null)all[k]=o[k];return all}
  function built(o){
    const all=settle(o),key=JSON.stringify(Object.keys(options).map(k=>all[k]))
    if(!kept.has(key)){
      if(kept.size>60)kept.delete(kept.keys().next().value)
      const b=builder();build(b,all);kept.set(key,finish(b,extra.draws))
    }
    return kept.get(key)
  }
  let size=null
  // Only blocks that say so have decks.
  const {walks,...more}=extra,decks=walks?{walks:o=>built(o).walks.map(s=>({...s}))}:{}
  return {name,group,about,options,...more,...decks,
    get size(){return size??=built().size.map(v=>Math.round(v*10)/10)},
    make(o){const it=built(o),thing=it.make();thing.name=name;return thing},
    solids(o){return built(o).solids.map(s=>({...s}))},
    sizeOf(o){return built(o).size},stats(o){return built(o).stats}}
}
export const number=(v,low,high,or)=>Number.isFinite(+v)&&v!==''&&v!==null?Math.min(high,Math.max(low,+v)):or

// ---- walls with holes in them
// Runs along x, outer face at z 0, `t` thick behind it. A hole is
// {x, y, w, h, type:'window'|'door'|'gap'|'shop'|'garage', ...}
export function wall(b,{len,h,t=.24,y=0,kind='siding',color,inside,trim='#f0ece2',holes=[],far=true,lit=true}){
  const slab=(x0,x1,y0,y1)=>{
    if(x1-x0<.01||y1-y0<.01)return
    const w=x1-x0,x=(x0+x1)/2
    if(inside){
      b.box(kind,color,x,y+y0,-t*.3,w,y1-y0,t*.6);b.box('in '+(inside.kind??'stucco'),inside.color??'#efe4cd',x,y+y0,-t*.8,w,y1-y0,t*.4)
    }else b.box(kind,color,x,y+y0,-t/2,w,y1-y0,t)
  }
  // Cut into bands wherever a hole starts or stops. A stretch of wall that goes
  // on unchanged into the next band stays one piece.
  const cuts=[...new Set([0,h,...holes.flatMap(o=>[o.y,o.y+o.h])].map(v=>+Math.min(h,Math.max(0,v)).toFixed(3)))].sort((p,q)=>p-q)
  let open=new Map()
  for(let i=0;i<cuts.length;i++){
    const next=new Map()
    if(i<cuts.length-1){
      const mid=(cuts[i]+cuts[i+1])/2
      let x=-len/2
      const put=to=>{if(to-x>.01){const k=x.toFixed(3)+'/'+to.toFixed(3);next.set(k,open.get(k)??[x,to,cuts[i]])}}
      for(const o of holes.filter(o=>o.y<mid&&o.y+o.h>mid).sort((p,q)=>p.x-q.x)){put(o.x-o.w/2);x=Math.max(x,o.x+o.w/2)}
      put(len/2)
    }
    for(const [k,[x0,x1,y0]] of open)if(!next.has(k))slab(x0,x1,y0,cuts[i])
    open=next
  }
  if(far)b.far(()=>b.box('paint',color,0,y,-t/2,len,h,t))
  for(const o of holes)b.within(o.x,y+o.y,0,0,()=>opening(b,{t,trim,lit,...o}))
}
// The joinery that fills a hole. Origin at the middle of its lower edge.
export function opening(b,{w,h,t=.24,type='window',trim='#f0ece2',lit=true,across=2,up=2,sill=true,shutters,box:flowers,casing=.09,door='#7a4a30',open=false,clear=false,glass='#2b4c5e',slim=false,head=false,...more}){
  const P=(x,y,z,ww,hh,d,c=trim,k='paint')=>b.add(k,c,front,b.at(x,y+hh/2,z,ww,hh,d))
  if(type==='gap')return
  if(more.bare){
    P(0,0,-t*.4,w,h,.06);for(let i=0;i<across;i++)b.glass((i+.5-across/2)*(w-.06)/across,.07,-t*.4+.03,(w-.06)/across-.08,h-.14,.05,{lit,tint:glass,far:!i})
    return
  }
  if(casing){
    // Trim around the outside, standing a little proud of the wall.
    for(const s of both)P(s*(w/2+casing/2),0,.02,casing,h,.05)
    P(0,h,.025,w+casing*2+(head?.12:0),casing*(head?1.6:1),.07)
  }
  if(type==='window'){
    if(sill)P(0,-.07,.05,w+casing*2+.08,.07,.16)
    const z=-t*.55,f=slim?.035:.055
    if(clear)b.box('clear','#ffffff',0,0,z,w,h,.012)
    else b.glass(0,0,z,w,h,.04,{lit,tint:glass})
    for(const s of both)P(s*(w/2-f/2),0,z+.03,f,h,.07)
    P(0,0,z+.03,w-2*f,f,.07);P(0,h-f,z+.03,w-2*f,f,.07)
    for(let i=1;i<across;i++)P(-w/2+w*i/across,f,z+.03,f*.6,h-2*f,.05)
    for(let i=1;i<up;i++)P(0,h*i/up-f*.3,z+.031,w-2*f,f*.6,.05)
    if(shutters)for(const s of both)b.within(s*(w/2+casing+w*.25+.02),0,.03,0,()=>{
      P(0,0,0,w*.5,h,.03,shutters);for(let i=0;i<5;i++)b.add('paint',shutters,faceOf,b.at(0,.06+(i+.5)*(h-.1)/5,.018,w*.4,(h-.1)/5-.05,1,-.12),'x',.12)
    })
    if(flowers){
      P(0,-.34,.18,w+.1,.24,.26,'#8a5a38')
      for(let i=0;i<3;i++){b.plant('shrub','leaf','#5f8c46',(i-1)*w*.33,-.16,.2,w*.42,.3,.34,i*2);b.plant('blossom','paint',flowers===true?['#d9547a','#f0d9d2','#e39a3b'][i]:flowers,(i-1)*w*.33,-.14,.2,w*.4,.32,.34,i*2+1)}
    }
  }else if(type==='door'){
    const z=-t*.5,leaf=(c,ww,s)=>{
      b.box('paint',c,0,0,0,ww,h-.02,.055)
      // Panels, and a small light at the top.
      for(const f of both){P(0,.16,f*.03,ww*.68,h*.32,.02,c);P(0,.16+h*.37,f*.03,ww*.68,h*.16,.02,c)}
      if(!open)b.glass(0,h*.64,.005,ww*.62,h*.24,.07,{lit,far:false,tint:glass})
      b.ball('paint','#c79a4b',s*ww*.4,1.05,.06,.07,.07,.07,8)
    }
    const two=w>1.9
    for(const s of two?both:[1])b.within(two?s*w/4:0,0,z,0,()=>{
      const ww=(two?w/2:w)-.03
      // Folded back flat against the inside of the wall.
      if(open)b.within(-(two?-s:1)*ww/2,0,-.05,(two?-s:1)*1.75,()=>b.within((two?-s:1)*ww/2,0,0,0,()=>leaf(door,ww,1)))
      else leaf(door,ww,two?-s:1)
    })
    b.far(()=>b.box('paint',door,0,0,.03,w,h,.06))
  }else if(type==='shop'){
    const z=-t*.5,base=.5
    P(0,0,z,w,base,.1);P(0,base,z+.02,w+.0,.06,.18)
    if(clear)b.box('clear','#ffffff',0,base,z,w,h-base,.012)
    else b.glass(0,base+.03,z,w,h-base-.03,.04,{lit,tint:glass})
    for(let i=0;i<=across;i++)P(-w/2+.03+(w-.06)*i/across,base,z+.02,.06,h-base,.09)
    P(0,h*.76,z+.02,w,.05,.08);P(0,h-.06,z+.02,w,.06,.09)
  }else if(type==='garage'){
    const n=Math.round(h/.5)
    for(let i=0;i<n;i++)P(0,i*h/n+.012,-t*.6,w,h/n-.024,.06,door)
    for(let i=0;i<4;i++)b.glass((i-1.5)*w/4.4,h*(n-1.0)/n-h/n*.8,-t*.6+.02,w/5.6,h/n*.6,.05,{lit,far:false})
    P(-0,.25,-t*.6+.05,.3,.05,.04,'#555d60')
    b.far(()=>b.box('paint',door,0,0,.03,w,h,.05))
  }
}
// For the sides and backs people seldom look at.
export const simple={bare:true}
// Evenly spaced windows over some floors.
export function rows({len,floors=1,storey=3,first=0,n,w=1.1,h=1.4,sill=.95,skip=[],...more}){
  const count=n??Math.max(1,Math.round(len/2.6)),out=[]
  for(let f=first;f<floors;f++)for(let i=0;i<count;i++){
    if(skip.some(([a,c])=>a===i&&(c===undefined||c===f)))continue
    out.push({x:(i-(count-1)/2)*len/count,y:f*storey+sill,w,h,type:'window',...more})
  }
  return out
}
// Four walls round a middle. Each side is a list of holes.
export function shell(b,{w,d,h,y=0,t=.24,front=[],back=[],left=[],right=[],corner,...more}){
  b.within(0,0,d/2,0,()=>wall(b,{len:w,h,y,t,holes:front,...more}))
  b.within(0,0,-d/2,PI,()=>wall(b,{len:w,h,y,t,holes:back,...more}))
  b.within(w/2,0,0,PI/2,()=>wall(b,{len:d-2*t,h,y,t,holes:right,...more}))
  b.within(-w/2,0,0,-PI/2,()=>wall(b,{len:d-2*t,h,y,t,holes:left,...more}))
  if(corner)for(const s of both)for(const j of both)b.box('paint',corner,s*(w/2-.05),y,j*(d/2-.05),.16,h,.16)
}
// ---- roofs. `along` is the way the ridge runs.
export function gable(b,{w,d,y,pitch=.7,over=.45,kind='shingle',color='#77685a',wallKind='siding',wallColor,trim='#f0ece2',along='x',t=.24,ends=true,thick=.14,ceiling}){
  b.within(0,y,0,along==='x'?0:PI/2,()=>{
    const long=along==='x'?w:d,wide=along==='x'?d:w,rise=wide/2*pitch,a=Math.atan(pitch),slope=(wide/2+over)/Math.cos(a),L=long+over*2
    if(ends)for(const s of both){
      const g=extrude([[-wide/2,0],[wide/2,0],[0,rise]],t)
      b.all(()=>b.shape(wallKind,wallColor,g,s*(long/2-t/2),0,0,0,s*PI/2))
      // Barge boards.
      for(const j of both)b.bar('paint',trim,[s*(long/2+over-.03),-over*pitch-.02,j*(wide/2+over)],[s*(long/2+over-.03),rise+.03,0],.05,.24)
    }
    for(const s of both){
      const mid=(wide/2+over)/2
      b.all(()=>b.box(kind,color,0,rise-mid*pitch+thick/2*Math.cos(a)-thick/2+.01,s*(mid+thick/2*Math.sin(a)),L,thick,slope,s*a))
      if(ceiling)b.box('in wood',ceiling,0,rise-mid*pitch-.09,s*mid,L-.1,.06,slope-.05,s*a)
      // Gutter.
      b.bar('paint',trim,[-L/2,-over*pitch+.0,s*(wide/2+over+.05)],[L/2,-over*pitch+.0,s*(wide/2+over+.05)],.12,.1)
    }
    b.box(kind==='rooftile'?'rooftile':'paint',kind==='rooftile'?color:trimDark(color),0,rise+thick*.62,0,L,.09,.26)
  })
  return y+(along==='x'?d:w)/2*pitch
}
const trimDark=c=>'#'+new T.Color(c).multiplyScalar(.72).getHexString()
export {trimDark as darker}
// Four slopes to a ridge or a point.
export function hip(b,{w,d,y,pitch=.6,over=.4,kind='rooftile',color='#ad5740',trim='#f0ece2'}){
  const W=w/2+over,D=d/2+over,rise=Math.min(W,D)*pitch,r=Math.max(0,W-D),q=Math.max(0,D-W),low=y-over*pitch*.2
  const p=[[-W,0,D],[W,0,D],[W,0,-D],[-W,0,-D],[-r,rise,q],[r,rise,q],[r,rise,-q],[-r,rise,-q]]
  const g=new T.BufferGeometry(),at=[]
  const quad=(a,c,e,f)=>{for(const i of [a,c,e,a,e,f])at.push(...p[i])}
  quad(0,1,5,4);quad(1,2,6,5);quad(2,3,7,6);quad(3,0,4,7)
  g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.computeVertexNormals()
  // A pointed roof leaves flat triangles without a direction.
  const n=g.attributes.normal
  for(let i=0;i<n.count;i+=3){const k=[i,i+1,i+2].find(j=>Math.hypot(n.getX(j),n.getY(j),n.getZ(j))>.5)??i;for(let j=i;j<i+3;j++)if(Math.hypot(n.getX(j),n.getY(j),n.getZ(j))<.5)n.setXYZ(j,n.getX(k)||0,n.getY(k)||1,n.getZ(k)||0)}
  b.all(()=>b.shape(kind,color,g,0,low+.06,0))
  b.box('paint',trim,0,low-.1,0,W*2,.16,D*2)
  for(const [a,c] of [[0,4],[1,5],[2,6],[3,7]])b.bar(kind,color,[p[a][0],p[a][1]+low+.08,p[a][2]],[p[c][0],p[c][1]+low+.1,p[c][2]],.2,.12)
  if(r)b.box(kind,color,0,low+rise+.03,0,r*2,.13,.24)
  if(q)b.box(kind,color,0,low+rise+.03,0,.24,.13,q*2)
  return low+rise
}
export function flatRoof(b,{w,d,y,lip=.5,kind='concrete',color='#b9b2a5',cap='#e6e0d2',deck='#9a968c'}){
  b.all(()=>b.box('concrete',deck,0,y-.02,0,w-.02,.14,d-.02))
  for(const s of both){
    b.box(kind,color,0,y,s*(d/2-.12),w,lip,.24);b.box(kind,color,s*(w/2-.12),y,0,.24,lip,d-.48)
    b.box('paint',cap,0,y+lip,s*(d/2-.12),w+.1,.07,.36);b.box('paint',cap,s*(w/2-.12),y+lip,0,.36,.07,d-.6)
  }
  b.far(()=>b.box('paint',color,0,y,0,w,lip,d))
}
// ---- details many buildings share
export function chimney(b,x,y,z,h,{kind='brick',color='#96523c',w=.75,d=.6}={}){
  b.all(()=>b.box(kind,color,x,y,z,w,h,d));b.box(kind,color,x,y+h-.18,z,w+.12,.18,d+.12);b.box('paint','#c4b8a6',x,y+h,z,w+.16,.06,d+.16);b.post('paint','#a1583f',x,y+h+.06,z,.26,.3,{sides:10})
}
export function steps(b,z,y,w,{n=Math.max(1,Math.round(y/.17)),run=.3,kind='concrete',color='#b8b1a4'}={}){
  range(n,i=>b.box(kind,color,0,0,z+(n-i-.5)*run,w,y*(i+1)/(n+1),run+.005))
}
export function wallLamp(b,x,y,z,lit=true){
  b.box('paint','#2b302f',x,y,z+.03,.1,.24,.06);b.box('paint','#2b302f',x,y+.2,z+.13,.2,.035,.2);b.box(lit?'lamp':'paint','#ffe0ae',x,y+.02,z+.13,.12,.17,.12);b.box('paint','#2b302f',x,y-.01,z+.13,.16,.03,.16)
}
export function awning(b,x,y,z,w,{out=1.1,drop=.5,color='#c9503c',stripe='#efe6d2'}={}){
  const n=Math.max(3,Math.round(w/.4)|1),s=w/n,a=Math.atan2(drop,out),long=Math.hypot(out,drop)
  range(n,i=>{const px=x+(i-(n-1)/2)*s,c=i%2?stripe:color;b.box('canvas',c,px,y-drop/2-.01,z+out/2,s,.02,long,a);b.shape('canvas',c,form('tab'),px,y-drop-.12,z+out,0,0,0,[s,.24,1])})
  for(const j of both){b.bar('paint','#8f969a',[x+j*(w/2-.03),y-drop,z],[x+j*(w/2-.03),y-drop,z+out],.03);b.bar('paint','#8f969a',[x+j*(w/2-.03),y-.03,z],[x+j*(w/2-.03),y-drop,z+out],.03)}
  b.far(()=>b.box('paint',color,x,y-drop/2,z+out/2,w,.04,long,a))
}
// Posts, rails and pickets between two points.
export function rail(b,a,c,{h=1,color='#f0ece2',kind='paint',gap=.19,post=true,cable=false}={}){
  const long=Math.hypot(c[0]-a[0],c[2]-a[2]),turn=Math.atan2(-(c[2]-a[2]),c[0]-a[0]),y=a[1],posts=Math.max(1,Math.round(long/2))
  b.within((a[0]+c[0])/2,y,(a[2]+c[2])/2,turn,()=>{
    if(post)range(posts+1,i=>b.box(kind,color,(i/posts-.5)*long,0,0,.09,h+.06,.09))
    b.box(kind,color,0,h-.04,0,long,.06,.1)
    if(cable)range(5,i=>b.box('paint','#9aa1a5',0,.14+i*(h-.2)/5,0,long,.014,.014))
    else{const n=Math.max(1,Math.round(long/gap));b.box(kind,color,0,.1,0,long,.05,.06);range(n,i=>b.add(kind,color,picket,b.at((i+.5-n/2)*long/n,.13+(h-.17)/2,0,.04,h-.17,.03),kind==='wood'?'y':'x'))}
  })
}
export function shrubs(b,x0,x1,z,{n=4,h=.7,bloom}={}){
  range(n,i=>{const x=x0+(x1-x0)*(i+.5)/n,s=.85+.3*b.hash();b.plant('shrub','leaf',['#54803f','#66924a','#4a7539'][i%3],x,-.03,z,1.0*s,h*s,.9*s,i*2);if(bloom&&i%2)b.plant('blossom','paint',bloom,x,.0,z,.95*s,h*s,.85*s,i)})
}

// ---- bigger shapes
// A profile of [out, up] points carried round an oval, starting from the front.
export function sweep(profile,{rx,rz=rx,n=32,from=0,to=PI*2}){
  const position=[],index=[]
  for(let k=0;k<profile.length-1;k++){
    const start=position.length/3
    for(let i=0;i<=n;i++){
      const a=from+(to-from)*i/n
      for(const [r,y] of [profile[k],profile[k+1]])position.push((rx+r)*Math.sin(a),y,(rz+r)*Math.cos(a))
      if(i<n){const q=start+i*2;index.push(q,q+2,q+1,q+1,q+2,q+3)}
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals()
  return g
}
// Any grid of points: f(u, v) gives [x, y, z].
export function skin(nu,nv,f){
  const position=[],index=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)position.push(...f(i/nu,j/nv))
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;index.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals()
  return g
}
// A round-headed window laid on the face of a wall.
export function archWindow(b,x,y,w,h,{trim='#e9e2d2',kind='paint',lit=true,pointed=0,glass='#2b4c5e'}={}){
  b.within(x,y,0,0,()=>{
    b.glass(0,.02,.015,w,h-.04,.05,{lit,tint:glass})
    b.shape(kind,trim,extrude([[-w/2-.2,-.1],[w/2+.2,-.1],[w/2+.2,h+.18],[-w/2-.2,h+.18]],.1,[archway(w,h,8,pointed)]),0,0,.07)
    b.box('paint',trim,0,0,.05,.06,h,.06);b.box('paint',trim,0,h*.6,.05,w,.06,.06);b.box('paint',trim,0,-.16,.12,w+.55,.1,.26)
  })
}
// A moulded band right round a box, with small blocks under it if wanted.
export function band(b,w,d,y,{h=.3,out=.2,kind='paint',color='#e9e2d2',blocks=0}={}){
  b.box(kind,color,0,y,0,w+out*2,h,d+out*2)
  if(blocks){const n=Math.round(w/blocks);range(n,i=>b.box('paint',color,(i+.5-n/2)*w/n,y-.2,d/2+out*.45,.18,.2,out*.8))}
}
export function column(b,x,z,h,{r=.3,kind='limestone',color='#ded6c4',y=0,sides=14}={}){
  b.box(kind,color,x,y,z,r*2.7,.16,r*2.7);b.post(kind,color,x,y+.16,z,r*2.4,.14,{sides});b.post(kind,color,x,y+.3,z,r*2,h-.62,{top:.84,sides});b.far(()=>b.box('paint',color,x,y,z,r*1.8,h,r*1.8))
  b.post(kind,color,x,y+h-.34,z,r*1.8,.16,{top:1.25,sides});b.box(kind,color,x,y+h-.18,z,r*2.6,.18,r*2.6)
}
export function flagPole(b,x,y,z,h,color){
  b.post('paint','#dcd8ce',x,y,z,.09,h,{sides:7});b.ball('paint','#d2a445',x,y+h+.05,z,.18,.18,.18,8)
  const n=8,cloth=skin(n,2,(u,v)=>[u*1.7,(1-v)*1-.05*u*u,.13*Math.sin(u*7+v)*u])
  b.shape('canvas',color,cloth,x+.05,y+h-1.15,z)
}
