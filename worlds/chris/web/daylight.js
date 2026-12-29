import {windowVertex,windowFragment,paneVertex,paneLight} from './windows.js'
import {harborReflection} from './reflection.js'
import {kinds,older,solidUniforms,solidPars,solidColor} from './surfaces.js'
import {sunlight,evening,sunPhase} from './sun.js'
import {weatherUniforms} from './weather.js'
import {skyDome} from './sky.js'
import {openWater} from './water.js'
import * as T from './vendor/three.js'

const roomTime={value:0}
const {wet:wetness,rain:rainfall,snow:snowfall,wind,breeze:windClock}=weatherUniforms
export {sunlight,evening,sunPhase}

// Where a point sits on its own piece, in world units. Marks stay with a boat
// or a gondola because nothing here depends on the world position.
const pieceVertex=`
  pieceSize=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
  pieceShift=vec4(0.);
  #ifdef USE_INSTANCING
    pieceSize*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    // The instance number is steady even while its matrix moves.
    pieceShift.xyz=fract(float(gl_InstanceID+1)*vec3(.618,.755,.5698))*31.;
  #endif
  pieceSpot=position*pieceSize;
  pieceFace=vec4(abs(normalize(normal/max(pieceSize,vec3(1e-4)))),0.);
`
const pieceVaryings='varying vec3 pieceSpot,pieceSize; varying vec4 pieceShift,pieceFace;\n'
const noise=`
  float fleck(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
  }
  float wash(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(fleck(i),fleck(i+vec2(1,0)),f.x),
               mix(fleck(i+vec2(0,1)),fleck(i+1.),f.x),f.y);
  }
`
const shared=new Map()
// One shared instance per kind. Use daylight(kind) only to change its settings.
export function surface(kind='paint',dyed=false){
  const key=kind+dyed
  if(!shared.has(key)){
    const material=daylight(kind)
    if(dyed)material.vertexColors=true
    shared.set(key,material)
  }
  return shared.get(key)
}

// Everything a place is built of. The solids share one program and differ
// only in their numbers; glass and lit facades have their own.
export function daylight(kind='model') {
  kind=older[kind]??kind
  const apartment=kind==='apartment',curved=kind==='curved'
  const glass=kind==='glass'||curved||apartment
  const facade=kind==='frontage',base=facade?'stucco':kind
  const foliage=['leaf','palm','needles'].includes(kind)
  const thin=foliage||kind==='canvas'
  const material=new T.MeshStandardMaterial({
    vertexColors:!!kinds[base]?.dyed||kind==='needles',side:thin||kinds[base]?.dyed?T.DoubleSide:T.FrontSide})
  const program=glass?kind:facade?'facade':thin?'thin':'solid'
  const numbers=glass?null:solidUniforms(kinds[base]?base:kind==='needles'?'leaf':'paint')
  material.customProgramCacheKey=()=>'place '+program
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,evening,{coastSun:{value:sunlight},roomTime,wetness,rainfall,snowfall,wind,windClock},numbers)
    shader.vertexShader=(glass?'varying vec4 flatInfo; varying float roomWidth;\n':'')+pieceVaryings+
      'varying vec3 beachWorld; varying float localHeight; uniform float roomTime;'+(thin?'uniform float breeze,wind,windClock;':'')+'\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
      vec4 localPoint = vec4(transformed,1.);
      #ifdef USE_INSTANCING
        localPoint = instanceMatrix * localPoint;
        ${apartment?windowVertex:glass?paneVertex(curved):''}
      #elif ${glass?1:0}
        ${glass?'flatInfo=vec4(.5,.5,1.,1.);roomWidth=1.;':''}
      #endif
      beachWorld = (modelMatrix*localPoint).xyz;
      localHeight=clamp(position.y+.5,0.,1.);
      ${pieceVertex}
      ${thin?`
        // The wind's own clock, so a gust never jumps. Long gusts cross the town, tips flutter within them.
        float gust=.55+.45*sin(windClock*.7+beachWorld.x*.09+beachWorld.z*.13);
        float reach=breeze*(.4+2.2*wind)*gust*dot(position,position)*2.;
        vec3 sway=reach*vec3(sin(windClock*1.9+beachWorld.x*.8+beachWorld.y),.6*sin(windClock*2.7+beachWorld.z*1.3),cos(windClock*1.6+beachWorld.z*.7));
        transformed+=sway;
      `:''}
      #include <project_vertex>
      `)
    let shading=shader.fragmentShader
    if(!glass)shading=shading
      .replace('#include <color_fragment>','#include <color_fragment>\n'+solidColor+(facade?facadeWindows:''))
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=coarse;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=body.y;')
      .replace('#include <normal_fragment_maps>','normal=normalize(normal+tilt);')
    else shading=shading
      .replace('#include <color_fragment>','#include <color_fragment>\nvec3 tintedGlass=diffuseColor.rgb;diffuseColor.rgb*=.16;')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=.045;')
      // No sheet of glass is perfectly flat.
      .replace('#include <normal_fragment_maps>',`
        vec2 bow=vec2(wash(pieceSpot.xy*.8+pieceSpot.zz*.8+pieceShift.xy),wash(pieceSpot.zy*.8+pieceSpot.xx*.8+pieceShift.yz))-.5;
        normal=normalize(normal+vec3(bow*.022,0.));`)
    shader.fragmentShader=(glass?'varying vec4 flatInfo;\n':'')+pieceVaryings+`
      uniform vec3 coastSun;
      uniform float afterglow,nightfall;
      varying vec3 beachWorld;
      varying float localHeight;
      ${noise}
      ${glass?windowFragment:solidPars}
    `+shading.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
      ${glass?'material.specularColor=vec3(.11);material.specularF90=1.;':'material.specularColor=mix(material.specularColor,vec3(.13),max(bead,pool));'}
    `).replace('#include <lights_fragment_maps>',`
      #if defined(RE_IndirectDiffuse)&&defined(USE_ENVMAP)
        // The two sky lights already fill the shade. This adds its color.
        iblIrradiance+=.3*getIBLIrradiance(geometryNormal);
      #endif
      #if defined(RE_IndirectSpecular)&&defined(USE_ENVMAP)
        radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);
      #endif
    `).replace('#include <lights_fragment_end>',`
      // Hard low sun, deep open shade. The fill light is pinkish, so shade is
      // pulled back to a sky grey.
      irradiance*=vec3(.81,.85,.87);
      #include <lights_fragment_end>
      reflectedLight.directDiffuse*=1.16;
    `).replace('#include <opaque_fragment>',`
      vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
      vec3 eyeDir=normalize(cameraPosition-beachWorld);
      float rim=pow(1.-max(0.,dot(eyeDir,nWorld)),3.);
      float lamps=afterglow*.48+nightfall;
      ${glass?`
        ${curved?'':'outgoingLight=inside(outgoingLight,eyeDir,nWorld,tintedGlass);'}
        ${curved?paneLight:''}
      `:`
        #if NUM_DIR_LIGHTS > 0
          // Sun behind a leaf or a sail glows through it.
          float behind=max(0.,-dot(normal,directionalLights[0].direction));
          outgoingLight+=nature.x*behind*diffuseColor.rgb*directionalLights[0].color*vec3(.3,.34,.13)${kind==='canvas'?'.xxx':''};
        #endif
        outgoingLight+=trade.w*diffuseColor.rgb*vec3(1.6,1.05,.55)*(.12+.5*afterglow+nightfall*1.7);
        ${facade?'outgoingLight+=facadeGlow;':''}
        if(lamps*street>.001){
          vec2 st=mod(beachWorld.xz+vec2(12.,98.),24.)-12.;
          float pool=length(vec2(abs(st.x)-3.181,st.y-3.362));
          vec2 plaza=vec2(mod(beachWorld.x+4.845,9.69)-4.845,beachWorld.z+58.58);
          float lamplight=exp(-.122*pool*pool)+exp(-.138*dot(plaza,plaza))+.32*exp(-.039*dot(st,st));
          outgoingLight+=(diffuseColor.rgb*1.1+.06)*vec3(1.,.56,.2)*lamplight*lamps;
        }
      `}
      outgoingLight=max(vec3(0.),outgoingLight);
      #include <opaque_fragment>
      `)
  }
  return material
}
// One large block can hold a whole street of windows. Cut them into the wall.
const facadeWindows=`
  vec3 facadeGlow=vec3(0.);
  {
    vec2 pane=vec2(beachWorld.x+beachWorld.z,beachWorld.y*1.073);
    vec2 room=fract(pane),edge=fwidth(pane)*.577+.002;
    vec2 q=abs(room-vec2(.5,.515));
    float wall=1.-smoothstep(.49,.71,pieceFace.y);
    float seen=wall*(1.-smoothstep(.92,1.57,max(edge.x,edge.y)));
    vec2 open=1.-smoothstep(vec2(.34,.295)-edge,vec2(.34,.295)+edge,q);
    vec2 frame=1.-smoothstep(vec2(.385,.34)-edge,vec2(.385,.34)+edge,q);
    float hole=open.x*open.y*seen,trim=frame.x*frame.y*seen-hole;
    float bar=1.-smoothstep(.012-edge.x,.012+edge.x,q.x);
    float lit=fleck(floor(pane));
    // The reveal throws a shadow over the top of each pane.
    float reveal=smoothstep(.29,.17,room.y-.515);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.77,.71),max(trim,0.)*.8);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.02,.04,.055),vec3(.14,.13,.12),lit*lit)*(.4+.6*reveal),hole*(1.-bar));
    coarse=mix(coarse,.07,hole*(1.-bar));tilt*=1.-hole;
    facadeGlow=vec3(1.05,.56,.2)*step(.462,lit)*(nightfall+.42*afterglow)*(.55+.45*room.y)*hole*(1.-bar);
  }
`

// Feathered contact beneath feet, wheels and stationary scenery.
function shadowTexture(){
  const n=48,texels=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const r=Math.hypot((x+.5)/n-.5,(y+.5)/n-.5)*2
    const i=(x+y*n)*4
    texels[i]=texels[i+1]=texels[i+2]=255
    texels[i+3]=Math.round(255*Math.max(0,1-r*r)**2)
  }
  const tex=new T.DataTexture(texels,n,n)
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
export const shadowMaterial=new T.MeshBasicMaterial({
  map:shadowTexture(),transparent:true,opacity:.44,color:'#25282c',
  depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
})
// Reuse the soft footprint for the warm spill under individual windows.
// The material is skipped in daylight. No point lights or screen blur.
export const spillMaterial=new T.MeshBasicMaterial({
  map:shadowMaterial.map,transparent:true,depthWrite:false,fog:false,
  blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
})
spillMaterial.visible=false
export const patch=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)

export function atmosphere(scene,renderer){
  const sky=skyDome(scene,renderer),water=openWater(scene,renderer),seen=water.uniforms
  const reflect=harborReflection(renderer,scene,seen)
  return (camera,t,dusk,marina,wake,lake)=>{
    spillMaterial.opacity=evening.nightfall.value*.47+evening.afterglow.value*.154
    spillMaterial.visible=spillMaterial.opacity>.005
    roomTime.value=t
    sky(camera,t)
    water.update(camera,t,marina,wake)
    reflect(camera,t,marina==='hills'?null:marina)
    if(lake){
      lake.clock.value=t
      lake.shoreline.value=seen.shoreline.value
      lake.mirrorVP.value.copy(seen.mirrorVP.value)
    }
  }
}
