import {weather,weatherUniforms} from './weather.js'
import * as T from './vendor/three.js'

// Falling rain and snow around the camera, splashes where drops land, and the
// small weather sign by the clock. Everything moves on the graphics card.
const small=typeof screen!=='undefined'&&Math.min(screen.width,screen.height)<700
const area=52,layer=6

// A picture of the heights around the player from straight above, so no drop
// falls through a roof and splashes land on whatever is really there.
function shelter(scene,renderer){
  const picture=new T.WebGLRenderTarget(256,256,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const eye=new T.OrthographicCamera(-area/2,area/2,area/2,-area/2,.1,90)
  eye.rotation.x=-Math.PI/2;eye.layers.set(layer)
  const probe=new T.ShaderMaterial({side:T.DoubleSide,
    vertexShader:`varying float up;
      #include <common>
      void main(){
        #include <begin_vertex>
        #include <project_vertex>
        up=(inverse(viewMatrix)*mvPosition).y;
      }`,
    fragmentShader:'varying float up;void main(){gl_FragColor=vec4(up,0.,0.,1.);}'})
  const middle=new T.Vector2(1e6,0),ink=new T.Color()
  let last=-99
  return {picture,middle,look(x,z,now){
    if(Math.hypot(x-middle.x,z-middle.y)<7&&now-last<25&&now>=last)return
    last=now;middle.set(x,z)
    const seen=[]
    scene.traverseVisible(o=>{
      const m=o.material
      if(!o.isMesh||o.isSkinnedMesh||!m||m.isShaderMaterial||m.transparent||o.instanceMatrix?.usage===T.DynamicDrawUsage)return
      o.layers.enable(layer);seen.push(o)
    })
    eye.position.set(x,60,z);eye.updateMatrixWorld()
    const {background,overrideMaterial}=scene,stale=renderer.shadowMap.needsUpdate,alpha=renderer.getClearAlpha(),before=renderer.getRenderTarget()
    renderer.getClearColor(ink)
    scene.background=null;scene.overrideMaterial=probe;renderer.shadowMap.needsUpdate=false
    renderer.setClearColor(0,1);renderer.setRenderTarget(picture)
    renderer.render(scene,eye)
    renderer.setRenderTarget(before);renderer.setClearColor(ink,alpha)
    scene.background=background;scene.overrideMaterial=overrideMaterial;renderer.shadowMap.needsUpdate=stale
    for(const o of seen)o.layers.disable(layer)
  }}
}

const roofGLSL=`
  uniform sampler2D roof;
  uniform vec2 middle;
  float roofAt(vec2 p){
    vec2 q=(p-middle)/${area}.*vec2(1.,-1.)+.5;
    if(abs(q.x-.5)>.49||abs(q.y-.5)>.49)return -.83;
    return max(textureLod(roof,q,0.).r,-.83);
  }
  float dice(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
`
function scatter(count,corners){
  const g=new T.InstancedBufferGeometry(),seed=new Float32Array(count*4)
  for(let i=0;i<seed.length;i++)seed[i]=Math.random()
  g.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3))
  const quads=corners.length/4
  g.setIndex(Array.from({length:quads},(_,i)=>[0,1,2,2,1,3].map(k=>k+i*4)).flat())
  g.setAttribute('seed',new T.InstancedBufferAttribute(seed,4))
  g.instanceCount=0
  return g
}
const square=z=>[[-.5,0,z],[.5,0,z],[-.5,1,z],[.5,1,z]]

export function rainfall(scene,renderer){
  let kit
  function build(){
    const roof=shelter(scene,renderer)
    const shared={roof:{value:roof.picture.texture},middle:{value:roof.middle},eye:{value:new T.Vector3()},home:{value:new T.Vector3()},
      blown:{value:new T.Vector3()},way:{value:new T.Vector3()},light:{value:new T.Color()},t:{value:0},rain:weatherUniforms.rain,snow:weatherUniforms.snow}
    const look=(vertexShader,fragmentShader)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:shared,vertexShader,fragmentShader})
    const add=(count,corners,material)=>{
      const mesh=new T.Mesh(scatter(count,corners),material)
      mesh.frustumCulled=false;mesh.renderOrder=112;mesh.visible=false
      mesh.userData.most=count
      scene.add(mesh)
      return mesh
    }
    const common=`attribute vec4 seed;varying vec2 at;varying float strong;
      uniform vec3 eye,home,blown,way;uniform float t,rain,snow;
      ${roofGLSL}`
    const streaks=add(small?620:2100,square(0),look(`${common}
      void main(){
        // A third of the drops fill the distance with longer, softer streaks.
        float wide=step(.66,seed.w);
        vec3 box=mix(vec3(17.,13.,17.),vec3(48.,24.,48.),wide);
        float pace=.86+.28*fract(seed.w*17.);
        vec3 p=seed.xyz*box+blown*vec3(1.,pace,1.);
        p=home+mod(p-home+box*.5,box)-box*.5;
        vec3 dir=normalize(way);
        float reach=mix(.42,1.15,wide)*(.7+.6*fract(seed.w*31.));
        float d=distance(p,eye);
        vec3 side=normalize(cross(dir,eye-p));
        vec3 q=p+dir*reach*(position.y-1.)+side*position.x*(.008+d*.0013);
        float open=step(roofAt(p.xz),p.y-.1);
        vec3 edge=abs(p-home)/(box*.5);
        strong=open*smoothstep(.7,2.4,d)*(1.-smoothstep(.75,1.,max(edge.x,max(edge.y,edge.z))))*mix(.42,.26,wide);
        at=vec2(position.x*2.,position.y);
        gl_Position=strong<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);
      }`,`varying vec2 at;varying float strong;uniform vec3 light;
      void main(){
        gl_FragColor=vec4(light,strong*(1.-at.x*at.x)*smoothstep(0.,.35,at.y)*(1.-smoothstep(.8,1.,at.y)));
        #include <colorspace_fragment>
      }`))
    // Each splash is a ring on the ground and a little crown standing in it.
    const splashes=add(small?110:380,[...square(0),...square(1)],look(`${common}
      varying float age,crown;
      void main(){
        float clock=t/(.3+.16*seed.w)+seed.z*7.;
        age=fract(clock);crown=position.z;
        vec2 p=vec2(dice(seed.xy*91.+floor(clock)),dice(seed.yx*77.+floor(clock)*1.7))*26.;
        p=home.xz+mod(p-home.xz+13.,26.)-13.;
        float y=roofAt(p),size=.7+.7*seed.w,d=distance(eye,vec3(p.x,y,p.y));
        vec3 q=vec3(p.x,y+.025,p.y);
        if(crown<.5)q.xz+=vec2(position.x,position.y-.5)*(.05+.26*age)*size;
        else{
          vec2 to=normalize(eye.xz-p);
          q.xz+=vec2(to.y,-to.x)*position.x*(.05+.12*age)*size;
          q.y+=position.y*.15*size*sin(3.14*min(1.,age*1.5));
        }
        strong=(1.-smoothstep(9.,14.,distance(p,home.xz)))*(1.-smoothstep(16.,34.,d))*(crown<.5?.42:.55);
        at=position.xy*vec2(2.,2.)-vec2(0.,1.);
        gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
      }`,`varying vec2 at;varying float strong,age,crown;uniform vec3 light;
      void main(){
        float r=length(at),ring=smoothstep(.55,.8,r)*(1.-smoothstep(.85,1.,r));
        float spray=(1.-smoothstep(.15,.9,abs(abs(at.x)-.3-.3*at.y)*3.))*(1.-smoothstep(.2,1.,at.y));
        gl_FragColor=vec4(light*1.15,strong*(crown<.5?ring:spray*step(age,.67))*(1.-age));
        #include <colorspace_fragment>
      }`))
    const flakes=add(small?700:2200,square(0),look(`${common}
      void main(){
        vec3 box=mix(vec3(14.,11.,14.),vec3(38.,20.,38.),step(.6,seed.w));
        vec3 p=seed.xyz*box+blown*vec3(1.,.07*(.7+.6*seed.w),1.);
        p.xz+=.35*vec2(sin(t*.9+seed.x*40.),cos(t*.7+seed.y*40.));
        p=home+mod(p-home+box*.5,box)-box*.5;
        float d=distance(p,eye);
        vec3 to=(eye-p)/d,side=normalize(cross(to,vec3(0.,1.,0.))),up=cross(side,to);
        vec3 q=p+(side*position.x+up*(position.y-.5))*(.05+.05*seed.z+d*.0022);
        vec3 edge=abs(p-home)/(box*.5);
        strong=step(roofAt(p.xz),p.y)*smoothstep(.8,2.4,d)*(1.-smoothstep(.75,1.,max(edge.x,max(edge.y,edge.z))));
        at=vec2(position.x,position.y-.5)*2.;
        gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
      }`,`varying vec2 at;varying float strong;uniform vec3 light;
      void main(){
        gl_FragColor=vec4(light*1.5,strong*.9*(1.-smoothstep(.25,1.,length(at))));
        #include <colorspace_fragment>
      }`))
    kit={roof,shared,streaks,splashes,flakes}
  }
  const aim=new T.Vector3()
  let last=0
  return (camera,light)=>{
    const {rain,snow,wind}=weather,now=performance.now()/1000,dt=Math.min(.1,now-last)
    last=now
    if(rain<.015&&snow<.015){
      if(kit)kit.streaks.visible=kit.splashes.visible=kit.flakes.visible=false
      return
    }
    if(!kit)build()
    const {roof,shared,streaks,splashes,flakes}=kit
    camera.getWorldDirection(aim)
    // The cloud of drops hangs in front of the lens, on level ground.
    const flat=Math.hypot(aim.x,aim.z)||1,high=camera.position.y>34
    shared.home.value.set(camera.position.x+aim.x/flat*7,camera.position.y-(high?6:1.5),camera.position.z+aim.z/flat*7)
    shared.eye.value.copy(camera.position)
    shared.way.value.set(wind*6.2,-15.5,-wind*1.9)
    shared.blown.value.addScaledVector(shared.way.value,dt)
    shared.t.value=now%3600
    shared.light.value.copy(light)
    if(!high)roof.look(shared.home.value.x,shared.home.value.z,now)
    for(const [mesh,amount] of [[streaks,rain],[splashes,high?0:rain],[flakes,snow]]){
      mesh.geometry.instanceCount=Math.round(mesh.userData.most*Math.min(1,amount*1.05))
      mesh.visible=amount>.015
    }
  }
}

const sun='<circle cx="12" cy="12" r="4.4" fill="#ffd36b" stroke="none"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M18.6 5.4l-1.5 1.5M6.9 17.1l-1.5 1.5" stroke="#ffd36b"/>'
const moon='<path d="M18.6 14.4A7.4 7.4 0 0 1 9.6 5.4a7.4 7.4 0 1 0 9 9z" fill="#ffe9b0" stroke="none"/>'
const cloud=(y=0)=>`<path transform="translate(0 ${y})" d="M7.4 17.4a3.9 3.9 0 0 1-.3-7.8 5.2 5.2 0 0 1 10-.6 4.2 4.2 0 0 1-.6 8.4z" fill="#eef4f8" stroke="none"/>`
const little=body=>`<g transform="translate(9.5 -1) scale(.58)">${body}</g>`
const signs={
  clear:['Clear',n=>n?moon:sun],fair:['A few clouds',n=>little(n?moon:sun)+cloud(2)],windy:['Windy',()=>'<path d="M3 9h10.5a2.6 2.6 0 1 0-2.6-2.6M3 13h15a2.6 2.6 0 1 1-2.6 2.6M3 17h7"/>'],
  overcast:['Cloudy',()=>cloud(1)],fog:['Sea fog',()=>'<path d="M4 7h16M6.5 11h13M4 15h13M7 19h12"/>'],
  drizzle:['Light rain',()=>cloud(-3)+'<path d="M9 17.4l-.8 2.4M15 17.4l-.8 2.4" stroke="#8fd3ff"/>'],
  rain:['Rain',()=>cloud(-3)+'<path d="M8 16.6L6.6 21M12.4 16.6L11 21M16.8 16.6L15.4 21" stroke="#8fd3ff"/>'],
  storm:['Thunderstorm',()=>cloud(-3)+'<path d="M13 13.4l-3.4 4.4h4l-2.4 4.4" stroke="#ffd36b"/>'],
  snow:['Snow',()=>cloud(-3)+'<path d="M8 17.6v.1M12.2 20v.1M16.4 17.6v.1" stroke-width="2.6"/>']
}
let sign,shown
export function weatherSign(night){
  const key=weather.name+(night>.5)
  if(key===shown)return
  shown=key
  const plate=document.getElementById('location')
  if(!plate)return
  if(!sign?.isConnected){
    sign=document.createElement('span')
    sign.style.cssText='flex:none;width:22px;height:22px;margin-left:-2px'
    plate.append(sign)
  }
  const [name,draw]=signs[weather.name]??signs.fair
  sign.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#eef4f8" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${name}">${draw(night>.5)}</svg>`
}
