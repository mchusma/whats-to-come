import * as T from './vendor/three.js'
import {smallWalks} from './island-stops.js'
import {places} from './island-places.js'
import {evening,sunlight} from './daylight.js'

// At this height even a close-up person is a few pixels across. One draw
// animates the whole island. The only value sent each frame is the clock.
// Balboa's piers and quays are listed here. The other lands list their own.
const paths=[
  [48,69.11,48,84.212,1.29,13],[5.13,83.12,5.13,87.64,.81,5],
  [4.461,64.43,19.421,64.43,1.52,13],[7.31,75.868,16.78,75.868,1.298,9],
  [9.1,79.252,20,79.252,.848,8],...smallWalks
]
// Solid bright lumps. Every creature shares one small mesh, and the shader
// pulls it into one of five shapes: ball, bean, cat, pear or mushroom.
const clay=['#e8331c','#1c86d8','#ffc21f','#8b3fc4','#3fa52b','#ff6f9c','#f57c16','#17b3a6','#f3e2b8']
  .map(c=>new T.Color(c))
// Parts: -1 and 1 legs, 2 body rows, 3 ears, 4 eyes, 5 arms.
const geometry=()=>{
  const positions=[],parts=[],triangles=[]
  const vertex=(part,x,y,z)=>{positions.push(x,y,z);parts.push(part);return parts.length-1}
  function stack(part,sides,rows,at){
    for(let j=0;j<rows;j++)for(let k=0;k<sides;k++){
      const angle=k*Math.PI*2/sides
      const i=vertex(part,...at(Math.cos(angle),j,Math.sin(angle)))
      if(!j)continue
      const a=i-sides,b=k===sides-1?a+1-sides:a+1
      triangles.push(a,i,b,b,i,b+sides)
    }
  }
  function spike(part,ring,tip){
    const base=ring.map(p=>vertex(part,...p)),top=vertex(part,...tip)
    base.forEach((a,k)=>triangles.push(a,base[(k+1)%base.length],top))
  }
  for(const s of [-1,1]){
    stack(s,4,2,(x,j,z)=>[s*.085+x*.062,j*.17,z*.062])
    spike(3,[[s*.3,0,.45],[s*1,0,0],[s*.3,0,-.45]],[s*.85,1,0])
    spike(4,[[1,0],[0,1],[-1,0],[0,-1]].map(([x,y])=>[s*1.12+x,y,0]),[s*1.12,0,1])
    spike(5,[[0,1],[-.9,-.5],[.9,-.5]].map(([z,y])=>[s*.8,y*.055,s*z*.055]),[s*1.55,.06,0])
  }
  stack(2,5,5,(x,j,z)=>[x,j,z])
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('part',new T.Float32BufferAttribute(parts,1))
  geo.setIndex(triangles)
  return geo
}
const fract=x=>x-Math.floor(x)
const noise=k=>fract(Math.sin(k*29.616+1.171)*6716.27)
export function islandCrowd(scene,roads){
  const geo=geometry(),starts=[],ends=[],dyes=[]
  let seed=1
  function path(x,y,z,a,b,c,n,gap=.263){
    const len=Math.hypot(a-x,c-z)
    if(len<1)return
    for(let i=0;i<n;i++){
      const u=noise(seed+311),v=noise(seed+199)
      const lane=gap*(i%2?1:-1)*(.73+u*.47)/len
      const dx=(c-z)*lane,dz=(x-a)*lane
      starts.push(x+dx,y,z+dz,(i+v*.649)/n)
      ends.push(a+dx,b,c+dz,(i%2?1:-1)*(.236+.236*u)/len)
      // Neighbors never match, and cream stays rare.
      const dye=clay[seed%13?seed*3%8:8]
      dyes.push(dye.r,dye.g,dye.b,noise(seed++))
    }
  }
  for(const [x,z,a,c,y,n] of paths)path(x,y,z,a,y,c,n)
  for(const {seat:[x,z]} of places())path(x-3.4,2.25,z+.7,x+3.4,2.25,z+.9,7)
  for(const [j,road] of roads.streets.entries())for(let i=1;i<road.length-6;i+=7){
    const a=road[i],b=road[i+6],mid=road[i+3]
    if(Math.abs(a.y-b.y)>.65||Math.abs(mid.y-(a.y+b.y)*.5)>.132)continue
    if(Math.hypot(b.x-a.x,b.z-a.z)<6.77)continue
    path(a.x,a.y+.07,a.z,b.x,b.y+.07,b.z,(i+j)%3?2:4,j?1.087:1.478)
  }
  for(const [name,values] of [['start',starts],['destination',ends],['dye',dyes]])
    geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),4))
  geo.instanceCount=starts.length/4
  const clock={value:0}
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{...evening,clock,coastSun:{value:sunlight}},
    vertexShader:`
      attribute vec4 start,destination,dye;
      attribute float part;
      uniform float clock,nightfall;
      uniform vec3 coastSun;
      varying vec3 tint;
      // Five rings from the seat to the crown: radius, then height.
      const float wide[25]=float[25](
        .1,.25,.3,.21,.01, .1,.16,.17,.14,.01, .17,.23,.21,.22,.1, .17,.28,.23,.14,.01, .12,.14,.33,.25,.01);
      const float tall[25]=float[25](
        .1,.23,.45,.66,.74, .1,.2,.52,.85,.96, .1,.18,.42,.68,.7, .09,.2,.38,.68,.79, .1,.34,.46,.63,.8);
      const float brow[5]=float[5](.57,.74,.55,.62,.57);
      const float face[5]=float[5](.25,.145,.19,.155,.27);
      const float ears[5]=float[5](0.,0.,.2,.13,0.);
      void main(){
        float seed=dye.w;
        int kind=int(mod(floor(seed*97.),5.));
        float f=fract(start.w+clock*destination.w);
        float u=1.-abs(2.*f-1.);
        vec3 origin=mix(start.xyz,destination.xyz,u);
        float stride=sin(floor(clock*12.)/12.*(6.4+seed*2.1)+seed*51.3);
        vec3 p=position,n=vec3(0.,1.,0.),tone=dye.xyz;
        if(part<1.5){
          n=normalize(vec3(p.x-part*.085,.01,p.z));
          p.z+=part*stride*.085*(1.-p.y/.17);
        }else if(part==2.){
          int row=int(p.y+.5),j=kind*5+row;
          n=normalize(vec3(p.x,-.6+.4*p.y,p.z));
          p=vec3(p.x*wide[j],tall[j],p.z*wide[j]*.88);
        }else if(part==3.){
          p=vec3(p.x*.21,tall[kind*5+3]-.05+p.y*(ears[kind]+.02),p.z*.21)*step(.01,ears[kind]);
          n=normalize(vec3(position.x,.7,position.z));
        }else if(part==4.){
          // One eye is always a little bigger.
          float r=.062+.011*sign(p.x);
          p=vec3(p.x*r,brow[kind]+p.y*r,face[kind]+p.z*r*.9);
          tone=vec3(1.);
        }else{
          float s=sign(p.x);
          float r=wide[kind*5+2];
          p=vec3(s*(r+abs(p.x)*.2-.19),.36+p.y+step(1.,abs(p.x))*.07*stride*s,p.z);
          n=vec3(s,0.,0.);
        }
        p.y*=.955+.09*stride*stride;
        p.xz*=1.045-.08*stride*stride;
        p*=.78+.36*seed;
        // Waddle along the path with the face turned partly to the viewer.
        vec2 way=normalize((destination.xz-start.xz)*(f<.5?1.:-1.)*sign(destination.w));
        way=normalize(way+1.15*normalize(cameraPosition.xz-origin.xz)+vec2(.001,0.));
        p.x+=stride*.06*p.y;
        p.xz=vec2(p.x*way.y+p.z*way.x,p.z*way.y-p.x*way.x);
        n.xz=vec2(n.x*way.y+n.z*way.x,n.z*way.y-n.x*way.x);
        tint=tone*(part==4.?1.:.74+.45*max(0.,dot(n,coastSun))+.12*n.y)*(1.-nightfall*.24);
        gl_Position=projectionMatrix*viewMatrix*vec4(origin+p,1.);
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geo,material)
  mesh.frustumCulled=false
  scene.add(mesh)
  return t=>clock.value=t
}
