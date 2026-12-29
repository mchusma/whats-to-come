import * as T from './vendor/three.js'
import {cloudShade,useClouds} from './island-terrain.js'

// Real trees seen from a low aircraft: rough crowns, dark underneath, with
// leaves that break up the outline. A forest is one draw per kind of tree.
const up=new T.Vector3(0,1,0),tau=Math.PI*2
function builder(){
  const pos=[],norm=[],wood=[],v=new T.Vector3(),w=new T.Vector3(),n=new T.Vector3()
  function tri(a,b,c,bark=0,smooth){
    v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);w.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);n.crossVectors(v,w).normalize()
    for(const p of [a,b,c]){
      pos.push(...p);wood.push(bark)
      if(smooth){w.set(p[0]-smooth[0],(p[1]-smooth[1])*1.2,p[2]-smooth[2]).normalize().lerp(n,.12).normalize();norm.push(w.x,w.y,w.z)}
      else norm.push(n.x,n.y,n.z)
    }
  }
  function limb(a,b,r,s=r,sides=5){
    const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),q=new T.Quaternion().setFromUnitVectors(up,d),e=new T.Vector3()
    const at=(o,k,r)=>{e.set(Math.cos(k*tau/sides)*r,0,Math.sin(k*tau/sides)*r).applyQuaternion(q);return [o[0]+e.x,o[1]+e.y,o[2]+e.z]}
    for(let i=0;i<sides;i++){tri(at(a,i,r),at(b,i,s),at(a,i+1,r),1);tri(at(a,i+1,r),at(b,i,s),at(b,i+1,s),1)}
  }
  // A crown: a lumpy ball without the underside nobody can see.
  function mass(x,y,z,w,h,d,detail,seed,cut=-.32){
    const g=new T.IcosahedronGeometry(.5,detail),p=g.attributes.position
    const at=i=>{
      v.fromBufferAttribute(p,i)
      const k=1+.17*Math.sin(v.x*9+seed)*Math.cos(v.z*8.3-seed)+.12*Math.sin(v.y*11+v.x*13+seed*2)+.1*Math.cos(v.z*17+v.y*7)
      return [x+v.x*w*k,y+v.y*h*k,z+v.z*d*k]
    }
    for(let i=0;i<p.count;i+=3){
      if((p.getY(i)+p.getY(i+1)+p.getY(i+2))/3<cut)continue
      tri(at(i),at(i+1),at(i+2),0,[x,y-h*.1,z])
    }
    g.dispose()
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
    g.setAttribute('wood',new T.Float32BufferAttribute(wood,1))
    return g
  }
  return {tri,limb,mass,geometry}
}
// Every kind stands on the ground and is one unit tall and about one wide.
const kinds={
  oak(b){b.limb([0,0,0],[.02,.5,0],.045,.03);b.mass(0,.6,0,.98,.78,.96,2,1.3)},
  bush(b){b.mass(0,.42,0,1,1.1,1,1,2.1,-.2)},
  maple(b){b.limb([0,0,0],[0,.5,0],.04,.03);b.mass(-.14,.56,.06,.72,.66,.72,2,.4);b.mass(.2,.6,-.1,.66,.62,.64,2,2.2);b.mass(.02,.78,.02,.56,.5,.56,1,4)},
  pine(b){
    b.limb([0,0,0],[0,.5,0],.03,.02,4)
    for(const [y,h,r,t] of [[.12,.42,.27,0],[.33,.38,.215,.5],[.54,.46,.15,1]])for(let i=0;i<9;i++){
      const edge=k=>{const a=(k+t)*tau/9,q=r*(k%2?.74:1.04);return [Math.cos(a)*q,y-(k%2?0:.045),Math.sin(a)*q]}
      b.tri(edge(i),[0,y+h,0],edge((i+1)%9),0,[0,y-.1,0])
    }
  },
  acacia(b){
    for(const a of [.3,2.4,4.4])b.limb([0,0,0],[Math.cos(a)*.3,.74,Math.sin(a)*.3],.035,.018,4)
    b.mass(-.17,.82,.05,.84,.23,.8,1,1,-.2);b.mass(.27,.9,-.1,.72,.2,.7,1,3,-.2)
  },
  palm(b){
    const lean=t=>[.09*t*t,t*.86,.03*t*t]
    for(let i=0;i<3;i++)b.limb(lean(i/3),lean((i+1)/3),.028-.005*i,.023-.005*i,5)
    const [x,y,z]=lean(1)
    for(let i=0;i<13;i++){
      const a=i*2.39996,rise=.16-.022*i,len=.3+.05*(i%3),c=Math.cos(a),s=Math.sin(a)
      const at=(t,side)=>{
        const w=.062*Math.sin(Math.PI*Math.min(1,t*.86+.14))*side,u=len*t
        return [x+c*u-s*w,y+rise*2*t-.42*t*t*(1+i*.035)-Math.abs(side)*.022,z+s*u+c*w]
      }
      for(let k=0;k<3;k++)for(const side of [-1,1]){
        const f=k/3,g=(k+1)/3
        b.tri(at(f,0),at(g,0),at(f,side),0);b.tri(at(g,0),at(g,side),at(f,side),0)
      }
    }
  },
  cactus(b){
    b.limb([0,0,0],[0,1,0],.085,.07,7)
    for(const [s,y,t] of [[1,.36,.78],[-1,.5,.86]]){b.limb([0,y,0],[s*.24,y+.04,0],.05,.05,6);b.limb([s*.24,y,0],[s*.24,t,0],.055,.045,6)}
  },
  rock(b){b.mass(0,.3,0,1,1.1,1,1,5,-.3)}
}
const barkTone={cactus:'vec3(.13,.2,.08)',default:'vec3(.15,.105,.07)'}
function foliage(kind){
  const material=new T.MeshLambertMaterial({side:T.DoubleSide})
  const solid=kind==='rock'||kind==='cactus',tuft=kind==='pine'?1.9:kind==='palm'?0:1.25
  material.customProgramCacheKey=()=>'island-tree-'+kind
  material.onBeforeCompile=shader=>{
    useClouds(shader)
    shader.vertexShader=`attribute float wood;varying vec3 spot,local,facing;varying float bark;
    `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      local=position;bark=wood;spot=(instanceMatrix*vec4(position,1.)).xyz;facing=normalize(mat3(instanceMatrix)*normal);
      // The breeze only moves what is high up.
      transformed.x+=.012*sin(drift*1.7+instanceMatrix[3].x*.6+position.y*4.)*position.y*(1.-wood)*${solid?'0.':'1.'};`)
      .replace('void main() {','uniform float drift;\nvoid main() {')
    shader.fragmentShader=`varying vec3 spot,local,facing;varying float bark;
      ${cloudShade}
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 cut=vec3(spot.x+spot.y*.7,spot.z-spot.y*.6,0.);
      vec3 leafy=texture2D(grain,cut.xy*${kind==='rock'?'.19':'.47'}).rgb,clump=texture2D(patches,cut.yx*.13).rgb;
      ${solid?`diffuseColor.rgb*=.45+.55*leafy.b+.6*leafy.g;`:kind==='palm'?`
        // Fronds are split into leaflets along their length.
        diffuseColor.rgb*=.62+.7*clump.r;
      `:`
        // Leaves at the edge of a crown let the ground show between them.
        float turn=abs(dot(normalize(facing),normalize(cameraPosition-spot)));
        if(bark<.5&&turn<.72*leafy.g+.04)discard;
        diffuseColor.rgb*=.24+1.9*leafy.g*leafy.g+.36*clump.g;
        diffuseColor.rgb*=mix(vec3(.42,.5,.55),vec3(1.12,1.07,.92),smoothstep(.12,.92,local.y));
      `}
      diffuseColor.rgb=mix(diffuseColor.rgb,${barkTone[kind]??barkTone.default}*(.7+.6*leafy.b),bark);`)
    .replace('#include <normal_fragment_maps>',`
      vec3 leafN=normalize(facing);
      ${solid?'':'if(!gl_FrontFacing&&bark<.5)leafN=-leafN;leafN.y=abs(leafN.y)*.8+.2;'}
      vec2 lump=vec2(texture2D(grain,cut.xy*.47+vec2(.012,0.)).g,texture2D(grain,cut.xy*.47+vec2(0.,.012)).g)-leafy.g;
      normal=normalize((viewMatrix*vec4(normalize(leafN-vec3(lump.x,0.,lump.y)*${kind==='palm'?'.3':tuft.toFixed(2)}),0.)).xyz);`)
    .replace('#include <aomap_fragment>',`reflectedLight.directDiffuse*=cloudShade(spot.xz);
      ${solid?'':'reflectedLight.indirectDiffuse*=1.+vec3(.25,.3,.05)*(1.-bark);'}`)
  }
  return material
}
const stock=new Map()
export function grove(){
  const beds={},m=new T.Object3D(),c=new T.Color(),shift=new T.Color()
  let count=0
  // [kind, x, y, z, width, height, color]. Every tree is turned and dyed a
  // little differently, so no two stand alike.
  function plant(kind,x,y,z,w,h,color){
    const a=Math.sin(++count*12.9898+x)*43758.5453,f=a-Math.floor(a)
    ;(beds[kind]??=[]).push([x,y,z,w*(.9+.2*f),h*(.88+.26*((f*7.3)%1)),color,f])
  }
  function meshes(){
    const group=new T.Group()
    for(const [kind,list] of Object.entries(beds)){
      if(!stock.has(kind)){const b=builder();kinds[kind](b);stock.set(kind,[b.geometry(),foliage(kind)])}
      const [g,material]=stock.get(kind),mesh=new T.InstancedMesh(g,material,list.length)
      for(const [i,[x,y,z,w,h,color,f]] of list.entries()){
        m.position.set(x,y,z);m.rotation.set(0,f*tau*3,0);m.scale.set(w,h,w);m.updateMatrix()
        mesh.setMatrixAt(i,m.matrix)
        c.set(color).offsetHSL((f*5.7%1-.5)*.035,0,(f*3.1%1-.5)*.07);mesh.setColorAt(i,c)
      }
      mesh.castShadow=mesh.receiveShadow=true
      group.add(mesh)
    }
    return group
  }
  return {plant,meshes}
}
