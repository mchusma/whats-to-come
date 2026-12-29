import * as T from './vendor/three.js'
import {buoys,surfX,halfGate} from './surf-course.js'
import {evening} from './daylight.js'
import {movingModels} from './moving-models.js'
import {waterTaxiCrew} from './street-life.js'

// Three swells cross the shelf together. The boards ride the same analytic
// wave as the vertex shader, so a change in frame rate can't separate them.
const length=17, speed=2.575, end=82.7, span=length*3
const tau=Math.PI*2
const clamp=T.MathUtils.smoothstep
const bend=(x,t)=>1.548*Math.sin(x*.098+t*.644)+.44*Math.cos(x*.234-t*.396)
const breakers=new T.PlaneGeometry(135,59,116,104).rotateX(-Math.PI/2).translate(0,0,56.5)
function waveField(clock){
  const material=new T.ShaderMaterial({
    uniforms:{...evening,clock},transparent:true,
    vertexShader:`
      varying vec3 surf;
      varying float wash;
      uniform float clock;
      void main(){
        vec3 p=position;
        float warp=1.548*sin(.098*p.x+.644*clock)+.44*cos(.234*p.x-.396*clock);
        float phase=(p.z-${end}+${speed}*clock+warp)*${tau/length};
        float ridge=exp(2.05*(cos(phase)-1.));
        float ripple=.113*sin(2.341*p.x+.97*p.z-clock*2.16)+.031*cos(p.x*4.131+clock*3.84);
        float envelope=smoothstep(28.,39.,p.z)*(1.-smoothstep(66.,84.,p.z))*(1.-smoothstep(52.,67.5,abs(p.x)));
        p.y=-.916+envelope*(.219+ridge*(2.137+ripple*1.871)+ripple*.58);
        surf=vec3(p.x,p.z,ridge);
        wash=envelope;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 surf;
      varying float wash;
      uniform float clock,afterglow,nightfall;
      void main(){
        vec2 p=surf.xy;
        float f=sin(1.31*p.x+clock*1.94+cos(p.y*2.2))*.33+
            .27*cos(p.x*2.52-p.y*4.39-clock*3.92)+.2*sin(p.y*4.73+clock*2.77);
        float drift=sin(p.y*3.8-clock*1.67+sin(p.x*3.1+p.y*2.6)+f);
        float crest=smoothstep(.735,.985,surf.z+f*.396+drift*.042);
        float spray=smoothstep(.872,1.07,drift+.38*f);
        vec3 deep=mix(vec3(.018,.182,.351),vec3(.003,.209,.341),wash);
        vec3 color=mix(deep,vec3(.049,.548,.477),.856*surf.z+.17*f);
        color=mix(color,vec3(.824,.958,.956),clamp(.716*crest+spray*(.141+.511*surf.z),0.,1.));
        color=mix(color,color*vec3(1.22,.63,.67)+vec3(.26,.086,.035)*spray,afterglow);
        color=mix(color,color*vec3(.083,.132,.238),nightfall);
        gl_FragColor=vec4(color,smoothstep(.21,.92,wash));
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(breakers,material)
  mesh.userData.disposeMaterial=true
  mesh.frustumCulled=false
  return mesh
}

const palette=['#ff5c3e','#ffc038','#0e677e','#ee3d72','#15bbc1','#f7d652']
function longboard(rider,i,p){
  // Fat slabs pressed together. The deck stays at the height of the feet.
  p('ball','#fffaf0',0,-.09,0,1.56,.5,5.3)
  p('ball',palette[i],0,-.035,0,1.24,.41,5.12)
  p('ball','#fff2c7',0,.03,0,.23,.31,4.3)
  p('ball',palette[(i+2)%6],0,.02,1.72,.74,.29,.78)
  for(const s of [-1,1]){
    p('ball','#a9fffb',s*.68,-.09,-1.71,.25,.2,3.8,0,-s*.238)
  }
}
function elevation(x,z,t){
  const envelope=clamp(z,28,39)*(1-clamp(z,66,84))*(1-clamp(Math.abs(x),52,67.5))
  const angle=(z-end+speed*t+bend(x,t))*tau/length
  const ridge=Math.exp(2.05*(Math.cos(angle)-1))
  const ripple=.113*Math.sin(x*2.341+z*.97-t*2.16)+.031*Math.cos(x*4.131+t*3.84)
  return Math.max(-.742,-.849+envelope*(.219+ridge*(2.137+ripple*1.87)+ripple*.58))
}
const crest=(x,t)=>end-8-speed*t-bend(x,t)-.763
function slalom(area){
  const markers=buoys.map(({time,lane})=>{
    const x=surfX(time)
    return {x,z:crest(x,time)+lane}
  })
  const flags=movingModels(markers,(_,i,p)=>{
    for(const s of [-1,1]){
      const z=s*(halfGate+.32)
      p('ball','#ff6933',0,.231,z,1.293,1.377,1.293)
      p('cyl','#fffada',0,.392,z,1.284,.27,1.284)
      p('cyl','#79543c',0,1.967,z,.17,3.543,.17)
      p('ball','!#ffe489',0,3.931,z,.42,.42,.42)
      p('sails',s>0?'#ff5a45':'#ffc929',0,3.841,z,1.238,1.264,1.22,0,-s*Math.PI*.5,-Math.PI*.5)
    }
    p('ring','!#ffdf5a',0,2.061,0,3.356,3.356,3.356,0,Math.PI*.5)
    p('ring','!#fffef7',0,2.061,0,3.156,3.156,3.156,0,Math.PI*.5)
  })
  area.add(flags.group)
  const temp=new T.Object3D()
  return function gates(t,run){
    flags.group.visible=!!run
    if(!run)return
    for(const [i,q] of markers.entries()){
      const y=elevation(q.x,q.z,t)
      const elapsed=t-buoys[i].time
      const size=run.passed[i]?Math.max(.001,1-Math.max(0,elapsed)*3.46):1
      temp.scale.setScalar(size)
      temp.position.set(q.x,y+(1-size)*2,q.z)
      temp.rotation.z=.044*Math.sin(2*t+i)
      temp.updateMatrix();q.transform.copy(temp.matrix)
    }
    flags.update()
  }
}

// Lightweight spray in board space. A tighter turn throws a higher fan
// outside the rail without keeping a list of particles on the CPU.
const droplets=new T.BufferGeometry()
const seeds=[]
for(let i=0;i<222;i++)seeds.push(i%2?1:-1,(i*.61803399)%1,Math.sin(i*77.322)*.5+.5)
droplets.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
function spray(area,clock){
  const tilt={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{...evening,clock,tilt},transparent:true,depthWrite:false,
    vertexShader:`
      uniform float clock,tilt;
      varying float alpha;
      void main(){
        float u=fract(position.y+clock*(.973+position.z*.677));
        float side=position.x, r=position.z;
        float bank=1.+max(0.,-side*tilt)*1.414;
        float y=3.6*u*(1.-u)*r*bank-.68*u-.052;
        float x=side*(.612+u*(1.152+r*1.164)*bank);
        float z=-1.216-u*(3.463+position.y*1.884)-position.y*.617;
        vec4 eye=modelViewMatrix*vec4(x,y,z,1.);
        gl_Position=projectionMatrix*eye;
        alpha=(1.-smoothstep(.18,.853,u))*(.36+.47*r);
        gl_PointSize=(2.3+6.94*position.y)*13./max(8.,-eye.z);
      }`,
    fragmentShader:`
      uniform float nightfall;
      varying float alpha;
      void main(){
        float radial=1.-smoothstep(.12,.51,length(gl_PointCoord-.5));
        gl_FragColor=vec4(vec3(.85,1.,1.)*(1.-.557*nightfall),radial*alpha);
      }`
  })
  const mist=new T.Points(droplets,material)
  mist.matrixAutoUpdate=false;mist.frustumCulled=false
  mist.renderOrder=2
  mist.userData.disposeMaterial=true
  area.add(mist)
  return function trail(run,rider){
    mist.visible=!!run
    if(!run)return
    tilt.value=run.lean
    mist.matrix.copy(rider.transform);mist.matrixWorldNeedsUpdate=true
  }
}

export function surfBreak(area){
  const clock={value:0}
  const riders=waterTaxiCrew('point',palette.map(()=>[0,0,0,'carve']))
  const boards=movingModels(riders,longboard)
  const active=[...riders]
  const robin={...riders[2],profile:6,stature:1,width:1,shade:0,section:'ride'}
  area.add(waveField(clock),boards.group)
  const temp=new T.Object3D()
  let gates,trail
  function update(t,run){
    clock.value=t
    if(run&&!gates){gates=slalom(area);trail=spray(area,clock)}
    gates?.(t,run)
    for(let i=0;i<riders.length;i++){
      const pilot=run&&i===2
      const p=active[i]=pilot?robin:riders[i],s=i%2?1:-1
      const progress=(speed*t+8+Math.floor(i/2)*length)%span
      const x=pilot?surfX(t):-54.386+progress*1.783+Math.sin(t*1.717+i)*1.763+s*14.813
      const z=pilot?crest(x,t)+run.lane:end-progress-bend(x,t)-.763
      const roll=pilot?run.lean:Math.sin(t*2.217+i*3.732)
      const y=elevation(x,z,t)+.078
      const yaw=pilot?2.081-roll*.623:2.086+roll*.366
      p.x=x;p.z=z;p.y=y+.156;p.angle=yaw;p.pace=.782
      temp.position.set(x,y,z)
      temp.rotation.set(-.059+.032*roll,yaw,roll*.212,'YXZ')
      temp.updateMatrix();p.transform.copy(temp.matrix)
    }
    boards.update()
    trail?.(run,robin)
  }
  function populate(extras,n,z0,a){
    const c=Math.cos(a),s=Math.sin(a)
    for(const p of active)extras.show(p,n+p.x*c+p.z*s,p.y,z0+p.z*c-p.x*s,p.angle+a)
  }
  const eye=new T.Vector3(),target=new T.Vector3()
  function view(run,phone){
    const t=run.t,x=surfX(t),z=crest(x,t)
    const back=phone?15.88:13.67
    const lateral=run.lane*(phone?.681:.392)
    eye.set(x-back,phone?8.686:7.638,z+back*.674+lateral)
    target.set(x+3.31,1.392,z-2.157+lateral)
    return [eye,target]
  }
  update(0)
  return {update,populate,view}
}
