import {architectureForms,plainForms,finishes,turned,boulder} from './architecture-forms.js'
import {coastForms,plainCoast,plants,horizonPlants} from './coastal-forms.js'
import {daylight,surface,shadowMaterial,spillMaterial,patch} from './daylight.js'
import * as T from './vendor/three.js'

// Primitives are shared across districts. Static pieces of a block are batched
// by geometry and surface, so a whole row of balconies takes a single draw call.
const box=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.5,1,10)
const thinRod=new T.CylinderGeometry(.5,.5,1,5,1,true)
const forms={...architectureForms,...coastForms,
  shade:patch,spill:patch,box,soft:cushion(),
  ball:new T.SphereGeometry(.5,10,7),leaf:new T.SphereGeometry(.53,7,5),bulb:new T.SphereGeometry(.5,7,5),clump:boulder(2),
  // Ask for a rod where a cylinder is thinner than a wrist: rails, wires, rope.
  cyl:rod,rod:thinRod,prism:new T.CylinderGeometry(.5,.5,1,3),
  cone:turned(12,[[.5,-.5],[.5,-.49],[.008,.5]]),
  ring:new T.TorusGeometry(.48,.024,6,36),hoop:new T.TorusGeometry(.48,.009,6,64),
  peak:new T.CylinderGeometry(.08,.5,1,12)
}
// A district spans 60 metres. Beyond the nearest one everything is a plain
// shape with the same outline.
const distant={...plainForms,...plainCoast,
  box,soft:box,ball:new T.SphereGeometry(.5,6,4),bulb:new T.SphereGeometry(.5,5,3),
  leaf:new T.SphereGeometry(.55,5,3),clump:boulder(1),cyl:new T.CylinderGeometry(.5,.5,1,6),rod:thinRod,
  cone:new T.CylinderGeometry(.01,.5,1,7,1,true),ring:new T.TorusGeometry(.48,.026,4,24),hoop:new T.TorusGeometry(.48,.009,3,32),
  peak:new T.CylinderGeometry(.08,.5,1,7),prism:new T.CylinderGeometry(.5,.5,1,3)
}
// Past the far shore a piece is a handful of pixels: no undersides, no caps.
const lidded=new T.BoxGeometry(),post=new T.CylinderGeometry(.5,.5,1,4,1,true)
lidded.setIndex([...lidded.index.array].filter((_,i)=>i<18||i>=24))
const horizon={...distant,...horizonPlants,box:lidded,soft:lidded,cyl:post,rod:new T.CylinderGeometry(.5,.5,1,3,1,true),
  spire:new T.CylinderGeometry(.22,.46,1,3,1,true),cone:new T.CylinderGeometry(.01,.5,1,5,1,true),
  ball:new T.OctahedronGeometry(.52),leaf:new T.OctahedronGeometry(.55),bulb:new T.OctahedronGeometry(.5),
  clump:boulder(0),ring:new T.TorusGeometry(.48,.026,3,12),hoop:new T.TorusGeometry(.48,.012,3,16)}
// How far one unit of width keeps its round edge before the plain twin is
// within a pixel of it. Small pieces switch sooner, wide ones at 62.
const reach={soft:24,ring:24,hoop:24,cyl:44,cone:44,hull:9,leaf:44,crown:24,blossom:24,frond:20,grass:24,sprig:24,posy:24}
const upright=new Set(['cyl','rod','cone','spire','peak','drum','prism'])
export function setDetail(root,distance){
  // Once per few metres is enough, and leaves room for the switch to settle.
  if(Math.abs((root.userData.seen??-99)-distance)<2)return
  root.userData.seen=distance
  root.userData.far=distance>(root.userData.far?62:68)
  root.traverse(mesh=>{
    if(!mesh.userData.form)return
    mesh.userData.managed=true
    refine(mesh,distance)
  })
}
// Which of the three shapes a batch has at a distance.
const shapeOf=(key,wide)=>distance=>{
  const limit=Math.max(9,Math.min(key==='soft'?38:62,(reach[key]??62)*wide)),edge=horizonPlants[key]||key==='spire'?106:125
  return [forms,distant,horizon][distance>edge?2:distance>limit?1:0][key]
}
// Two batches that share one shape also share the card's notes on where to
// read each batch's places, and rewrite them at every draw. So each batch
// gets a cover of its own round the same points, and hands it on when it goes.
const covers=new WeakMap(),loans=new WeakMap()
export function lend(mesh,g){
  if(!loans.has(mesh))loans.set(mesh,new Map())
  const lent=loans.get(mesh)
  if(lent.has(g))return lent.get(g)
  if(!lent.size)mesh.addEventListener('dispose',()=>{for(const [g,c] of lent)covers.get(g).push(c);lent.clear()})
  if(!covers.has(g))covers.set(g,[])
  let c=covers.get(g).pop()
  if(!c){
    c=new T.BufferGeometry()
    for(const [name,a] of Object.entries(g.attributes))c.setAttribute(name,a)
    c.setIndex(g.index)
    if(!g.boundingSphere)g.computeBoundingSphere()
    c.boundingSphere=g.boundingSphere;c.boundingBox=g.boundingBox
  }
  lent.set(g,c)
  return c
}
function refine(mesh,distance){
  if(mesh.userData.refine)return mesh.userData.refine(distance)
  const {form:key,wide,level=0}=mesh.userData
  const limit=Math.max(9,Math.min(key==='soft'?38:62,(reach[key]??62)*wide)),edge=horizonPlants[key]||key==='spire'?106:125
  const next=distance>(level>1?edge*.9:edge)?2:distance>(level?limit:limit*1.1)?1:0
  if(next===level)return
  mesh.userData.level=next
  mesh.geometry=lend(mesh,[forms,distant,horizon][next][key])
}
// Fleets and loose pieces nobody calls setDetail for go by their nearest
// member. Looking every twentieth frame is plenty.
const spot=new T.Vector3()
function watch(renderer,scene,camera){
  const mark=this.userData
  if(mark.managed||(mark.wait=(mark.wait??1)-1)>0)return
  mark.wait=20
  let near=Infinity
  const e=this.instanceMatrix.array
  for(let i=0;i<this.count;i++){
    spot.set(e[i*16+12],e[i*16+13],e[i*16+14]).applyMatrix4(this.matrixWorld)
    near=Math.min(near,spot.distanceToSquared(camera.position))
  }
  // On the move, a rounded corner is lost sooner.
  refine(this,Math.sqrt(near)*(this.instanceMatrix.usage===T.DynamicDrawUsage?1.6:1))
}
// The width most pieces of a batch stay under.
function width(form,items){
  const all=items.map(([{elements:e}])=>{
    const [x,y,z]=[0,4,8].map(i=>Math.hypot(e[i],e[i+1],e[i+2]))
    return upright.has(form)?Math.max(x,z):Math.max(x,y,z)
  }).sort((a,b)=>a-b)
  return all[Math.floor((all.length-1)*.85)]
}
// Upholstery, moulded shells and pillows. Rounded a little more along the
// short sides once it is stretched, which is how foam behaves too.
function cushion(){
  const g=new T.BoxGeometry(1,1,1,3,3,3),at=g.attributes.position,normal=g.attributes.normal
  const v=new T.Vector3(),u=new T.Vector3()
  for(let i=0;i<at.count;i++){
    v.fromBufferAttribute(at,i)
    for(const k of ['x','y','z'])if(Math.abs(v[k])<.4)v[k]=Math.sign(v[k])*.44
    u.copy(v).clampScalar(-.44,.44);v.sub(u).normalize()
    normal.setXYZ(i,v.x,v.y,v.z)
    u.addScaledVector(v,.06);at.setXYZ(i,u.x,u.y,u.z)
  }
  return g
}
const thin=daylight('paint'),hull=daylight('hull')
thin.side=T.DoubleSide
const finishesByName=new Map()
function finish(name){
  if(!finishesByName.has(name))finishesByName.set(name,daylight(name))
  return finishesByName.get(name)
}
// Leaves are photographs cut out by their own outline. They arrive before the
// first frame, so no shadow is ever drawn from an empty picture.
let picture=new T.Texture()
if(typeof Image!=='undefined')try{
  picture=await new T.TextureLoader().loadAsync(new URL('./art/real/leaves.webp',import.meta.url).href)
  picture.colorSpace=T.SRGBColorSpace;picture.anisotropy=4
}catch{console.warn('The leaf picture did not load.')}
function cutout(kind,round){
  const material=daylight(kind),light=material.onBeforeCompile
  Object.assign(material,{map:picture,alphaTest:.42,vertexColors:true})
  material.customProgramCacheKey=()=>'plant '+round
  material.onBeforeCompile=shader=>{
    light(shader)
    // The picture has its own veins, so the shared surface pictures stay out.
    shader.uniforms.pages={value:0}
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      // Petals take the tint. The leaves between them stay green.
      if(vMapUv.x>.3125&&vMapUv.x<.656&&vMapUv.y<.5&&vMapUv.y>.157){
        float green=smoothstep(.01,.06,diffuseColor.g-diffuseColor.b)*(1.-smoothstep(.3,.5,diffuseColor.g));
        diffuseColor.rgb=mix(diffuseColor.rgb*1.7,vec3(.07,.15,.035)/max(vColor,vec3(.04)),green);
      }else diffuseColor.rgb*=2.78;
      // Small copies of the picture lose their thin parts. Give them back.
      float copy=log2(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*1024.);
      diffuseColor.a*=1.+max(0.,copy)*.1;`)
    // A crown is lit as one round thing, whichever way each card is turned.
    if(round)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
  }
  return material
}
const twigs=cutout('leaf',true),fronds=cutout('palm',false)
const leafShadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:picture,alphaTest:.42,side:T.DoubleSide})
// Builders ask for a leaf in a color. What grows depends on both: hills and
// rocks when it is huge or bare, blossom when it is pink, fruit when orange.
function grow(col,w,h,d){
  if(col[0]==='!')return 'leaf'
  tint.set(col).getHSL(hue,T.SRGBColorSpace)
  const least=Math.min(w,h,d),green=hue.h>.17&&hue.h<.5&&hue.s>.1
  const pink=(hue.h>.7||hue.h<.02)&&hue.s>.25
  if(least>9)return green?'clump:grass':'clump:rock'
  if(green)return least>.55?'crown':'sprig'
  if(pink)return least>.55?'blossom':'posy'
  return least>.55?'clump:rock':'leaf'
}
// Painted greens are brighter than any leaf outdoors.
function natural(color){
  color.getHSL(hue,T.SRGBColorSpace)
  if(hue.h>.17&&hue.h<.5)color.setHSL(hue.h*.6+.27*.4,hue.s*.74,hue.l*1.02,T.SRGBColorSpace)
  return color
}
const glow=new T.MeshBasicMaterial()
const temp=new T.Object3D()
const tint=new T.Color(),hue={}
export function model(fn,cutHeight=0) {
  const data={}
  function put(type,col,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    // Moving models match pieces by type, so theirs must not be leafy.
    if(type==='leaf')type=grow(col,w,h,d)
    if(type==='crown'&&Math.max(w,h,d)>8)type='grove'
    temp.position.set(x,y,z)
    temp.scale.set(w,h,d)
    temp.rotation.set(rx,ry,rz,'YXZ')
    temp.updateMatrix()
    const key=type+(typeof col==='string' && col[0]==='!'?'!':'')
    ;(data[key]??=[]).push([temp.matrix.clone(),key.endsWith('!')?col.slice(1):col])
  }
  function beam(col,a,b,r) {
    const delta=new T.Vector3(...b).sub(new T.Vector3(...a))
    const dist=delta.length()
    const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()),'YXZ')
    put('cyl',col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,dist,r,rot.x,rot.y,rot.z)
  }
  fn(put,beam)
  const group=new T.Group()
  for(const [key,items] of Object.entries(data)){
    const lit=key.endsWith('!')
    const overlay=key==='shade'?shadowMaterial:key==='spill'?spillMaterial:null
    // 'box:teak' is a box made of teak. Without a kind it is painted.
    const [form,kind]=key.replace('!','').split(':')
    const plant=!lit&&plants[form]&&(!kind||kind==='leaf'||kind==='palm')
    const material=overlay??(plant?form==='frond'?fronds:twigs:lit?glow:kind?surface(kind):form==='hull'?hull:form==='sails'?surface('canvas'):coastForms[form]?thin:finishes[form]?finish(finishes[form]):surface('paint'))
    // Nobody sees the outline of a small light through its own glare.
    const shape=lit&&form==='ball'?'bulb':form
    const mesh=new T.InstancedMesh(forms[shape],material,items.length)
    mesh.geometry=lend(mesh,forms[shape])
    mesh.userData.batchId=key
    if(distant[shape]){mesh.userData.form=shape;mesh.userData.wide=width(shape,items);mesh.onBeforeRender=watch}
    // What gather() needs to pour small batches together.
    if(!overlay){
      const cloth=!plant&&!lit&&(kind==='canvas'||form==='sails')
      mesh.userData.kind=lit?'glow':plant?form==='frond'?'fronds':'twigs':cloth?'cloth':kind??(form==='hull'?'hull':finishes[form]??'paint')
      if(plant||cloth)mesh.userData.again=cloth?()=>daylight('canvas'):form==='frond'?()=>cutout('palm',false):()=>cutout('leaf',true)
      mesh.userData.shapeAt=distant[shape]?shapeOf(shape,mesh.userData.wide):()=>forms[shape]
    }
    mesh.matrixAutoUpdate=false
    // Putting the low pieces first lets the camera cut away a building
    // by changing only the instance count. No extra meshes or draw calls.
    let ground=0,upper=items.length
    for(const [matrix,color] of items){
      const e=matrix.elements
      const high=cutHeight&&e[13]+.5*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))>cutHeight
      const i=high?--upper:ground++
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,plant?natural(tint.set(color)):tint.set(color))
    }
    if(cutHeight)mesh.userData.ground=ground
    mesh.castShadow=mesh.receiveShadow=!lit&&!overlay
    if(plant)mesh.customDepthMaterial=leafShadow
    group.add(mesh)
  }
  return group
}
export function cutAway(root,cut){
  if(!!root.userData.cut===cut)return
  root.userData.cut=cut
  for(const mesh of root.children){
    const ground=mesh.userData.ground
    if(mesh.userData.gathered){mesh.visible=!cut||!!mesh.userData.open;mesh.userData.open?.(cut);continue}
    // Non-instanced details, such as lettering, go with the upper floors.
    mesh.visible=!cut||!!ground
    if(ground===undefined)continue
    // Cache the bounds of the full block even if it opens in cutaway.
    if(cut&&!mesh.boundingSphere)mesh.computeBoundingSphere()
    mesh.count=cut?ground:mesh.instanceMatrix.count
  }
}
export function discard(obj){
  obj.traverse(m=>{
    if(m.isInstancedMesh)m.dispose()
    m.userData.drop?.()
    if(m.userData.disposeGeometry)m.geometry.dispose()
    if(m.userData.character||m.userData.disposeMaterial)m.material.dispose()
  })
  obj.removeFromParent()
}
export const cream='#fff2cf', ink='#263453', aqua='#32cec1', gold='#ffb831',berry='#f5555b',glass='#347597'
export function palm(p,b,x,z,h=6,y=0) {
  const s=Math.sin(x*14+z)*h*.09,at=t=>[x+s*t*t,y+h*t,z]
  p('shade','#fff',x,y+.04,z,2.19,1,2.19)
  // A slim leaning trunk, swollen at the foot, ringed where old fronds fell.
  const n=5
  for(let i=0;i<n;i++)put(at(i/n),at((i+1)/n),h*(.052-.014*i/n))
  function put(a,c,r){
    const lean=Math.atan2(c[0]-a[0],c[1]-a[1])
    p('cyl:bark','#8d7a66',(a[0]+c[0])/2,(a[1]+c[1])/2,z,r,Math.hypot(c[0]-a[0],c[1]-a[1])*1.03,r,0,0,-lean)
  }
  p('spire:bark','#7d6a58',x,y+h*.04,z,h*.095,h*.09,h*.095)
  for(let i=1;i<15;i++){
    const [u,v]=at(i/15),r=h*(.057-.014*i/15)
    p('cyl:bark',i%2?'#6f5f50':'#7d6c5a',u,v,z,r,h*.008,r,0,0,-2*s*i/15/h)
  }
  const [u,v]=at(1)
  // New fronds stand up in the middle, old ones hang, the last are straw.
  for(let i=0;i<22;i++){
    const t=i/21,a=i*2.399+x,long=h*(.36+.1*Math.sin(t*2.6))
    p('frond',t>.9?'#9c8a55':['#5b8a3a','#4d7d35','#6b9644'][i%3],u+Math.sin(a)*h*.01,v-t*h*.02,z+Math.cos(a)*h*.01,h*.14,h*(.13+.04*t),long,-.75+1.75*t**1.25,a)
  }
  p('spire:bark','#6f7a45',u,v-h*.03,z,h*.06,h*.1,h*.06)
}
export function bush(p,x,z,size=1,flowers=false,y=0){
  p('shade','#fff',x,y+.05,z,2.48*size,1,1.83*size)
  p('crown','#3f6f35',x-size*.26,y+size*.42,z,size*1.35,size*1.15,size*1.25,0,x)
  p('crown','#5c8a3c',x+size*.36,y+size*.44,z+size*.06,size*1.25,size*1.05,size*1.2,0,z)
  if(flowers)for(let i=0;i<7;i++){
    const a=i*2.4+x,r=i?.5:0
    p('posy',i%2?'#f08a9a':'#dc3f72',x+(.06+r*Math.cos(a))*size,
      y+size*(i?.82+.07*Math.cos(i*3):1),z+r*size*Math.sin(a),size*.42,size*.36,size*.42,r*.7*Math.sin(a),0,-r*.7*Math.cos(a))
  }
}
export function tree(p,x,z,size=1,blossom=false) {
  p('shade','#fff',x,.05,z,size*3.21,1,size*3.21)
  p('spire:bark','#7a6550',x,size*1.4,z,.5*size,size*2.8,.5*size)
  for(let i=0;i<4;i++){
    const a=i*1.7+x
    p('spire:bark','#7a6550',x+Math.sin(a)*size*.42,size*2.75,z+Math.cos(a)*size*.42,.2*size,size*1.5,.2*size,.6,a)
  }
  // Five loose heads with sky between them, the sunny ones lighter.
  for(let i=0;i<6;i++){
    const a=i*2.4+x,r=i===5?.1:1.02,w=size*(2.05+.35*Math.sin(i*2.1))
    p(blossom?'blossom':'crown',(blossom?['#a583cf','#b793da','#9a78c6','#c2a2e2','#ad8bd4','#c9aee6']:['#47743a','#5a8740','#3f6b36','#668f45','#527d3d','#73994a'])[i],
      x+Math.sin(a)*r*size,size*(i===5?4.45:3.25+.28*(i%3)),z+Math.cos(a)*r*size,w,w*.86,w,0,a)
  }
}
// A small electric hatchback: painted shell, one sweep of glass, thin lights.
export function vehicle(color,main=false) {
  return model(p=>{
    p('shade','#fff',0,.03,0,5.4,1,2.7)
    p('shell',color,0,0,0,1,1,1)
    p('windows','#26343d',0,0,0,1,1,1)
    // Roof skin, pillars and a dark sill break up the glass.
    p('box',color,-.24,1.515,0,.95,.025,1.06)
    p('box','#1c2126',-.1,.25,0,3.2,.12,1.78)
    p('box','#1c2126',2.13,.36,0,.1,.07,1.15)
    p('box:glass','#1b2a33',-.24,1.53,0,.8,.02,.92)
    for(const s of [-1,1]){
      p('box',color,-.42,1.2,s*.74,.07,.62,.05,s*-.32)
      // Lights sit flush: a white blade in front, a red one behind.
      p('box','!#fff6e2',2.13,.66,s*.55,.09,.045,.36,0,s*.32)
      p('box','!#e2342f',-2.18,.86,s*.45,.05,.05,.62,0,-s*.2)
      p('box:chrome','#e6eaec',.02,.82,s*.945,.17,.025,.03)
      p('soft',color,.92,1.02,s*1.0,.16,.13,.22)
      p('box','#30363b',.25,.62,s*.957,.012,.6,.012)
      for(const j of [-1,1]){
        const u=j*1.42-.02
        p('cyl','#14171a',u,.39,s*.885,.84,.15,.84,Math.PI/2)
        p('cyl','#1f2225',u,.36,s*.86,.72,.24,.72,Math.PI/2)
        p('cyl:steel','#b9bfc4',u,.36,s*.975,.47,.03,.47,Math.PI/2)
        for(let k=0;k<5;k++)p('box:steel','#d5d9dc',u+.12*Math.sin(k*1.257),.36+.12*Math.cos(k*1.257),s*.995,.055,.25,.02,0,0,-k*1.257)
        p('cyl:chrome','#eef1f2',u,.36,s*1.0,.11,.03,.11,Math.PI/2)
      }
    }
    p('box','#f3f1e8',-2.225,.6,0,.02,.13,.42)
    // The town's shared cars carry a slim lit sign.
    if(main){p('box','#20262b',-.24,1.58,0,.3,.1,.62);p('box','!'+gold,-.08,1.59,0,.02,.06,.5)}
  })
}
