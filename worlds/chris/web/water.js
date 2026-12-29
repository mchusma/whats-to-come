import {evening} from './sun.js'
import {skyUniforms,skyGLSL,skyPainter} from './sky.js'
import {weatherUniforms} from './weather.js'
import * as T from './vendor/three.js'

// Water for the harbor, the open sea, canals, ponds and fountains.
// One tiling table holds wind waves as slopes, plus how rough they are, so
// distant water turns into a soft sheen by itself instead of flickering.
const shared={waves:{value:null},froth:{value:null},rain:weatherUniforms.rain,wind:weatherUniforms.wind,fogginess:weatherUniforms.fog,t:{value:0}}

const waveShader=`
  varying vec2 uv2;
  uniform vec4 train[44];
  void main(){
    vec2 s=vec2(0.);float h=0.;
    for(int i=0;i<44;i++){
      vec4 w=train[i];
      float a=6.2831853*dot(uv2,w.xy)+w.w,k=length(w.xy);
      s+=w.xy/k*w.z*cos(a);
      h+=w.z*sin(a)*4./k;
    }
    gl_FragColor=vec4(s,dot(s,s),h);
  }`
// Torn lace: thin walls between bubbles of three sizes, bent by soft noise.
const frothShader=`
  varying vec2 uv2;
  vec2 dot2(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);
    return fract((a.xx+a.yz)*a.zy);
  }
  float walls(vec2 p,float n){
    p*=n;
    vec2 i=floor(p),f=p-i;float a=2.,b=2.;
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
      vec2 c=vec2(x,y),d=c+.1+.8*dot2(mod(i+c,n)+n)-f;
      float r=length(d);
      if(r<a){b=a;a=r;}else b=min(b,r);
    }
    return 1.-smoothstep(0.,.42,b-a);
  }
  float soft(vec2 p,float n){
    p*=n;
    vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
    vec2 e=vec2(0.,1.);
    return mix(mix(dot2(mod(i,n)+n).x,dot2(mod(i+e.yx,n)+n).x,f.x),
      mix(dot2(mod(i+e.xy,n)+n).x,dot2(mod(i+e.yy,n)+n).x,f.x),f.y);
  }
  void main(){
    vec2 p=uv2+.035*vec2(soft(uv2,6.)-.5,soft(uv2+.37,6.)-.5)+.012*vec2(soft(uv2,19.)-.5,soft(uv2+.61,19.)-.5);
    float patches=soft(uv2,3.)*.5+soft(uv2,7.)*.3+soft(uv2,15.)*.2;
    float web=walls(p,9.)*.45+walls(p+.21,20.)*.33+walls(p+.43,43.)*.22;
    gl_FragColor=vec4(clamp(web*.62+patches*.62-.12,0.,1.));
  }`
function makeWaves(renderer){
  // Whole numbers of waves, so the square repeats without a seam.
  const train=[]
  let seed=7
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  let power=0
  for(let i=0;i<44;i++){
    const k=2*13**(i/43),a=.5+(random()+random()-1)*1.9
    const x=Math.round(k*Math.cos(a)),y=Math.round(k*Math.sin(a))||1
    const slope=(.6+.8*random())*(k/3)**-.22
    power+=slope*slope/2
    train.push(new T.Vector4(x,y,slope,random()*6.283))
  }
  for(const w of train)w.z/=Math.sqrt(power)
  const target=new T.WebGLRenderTarget(256,256,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:4})
  skyPainter(renderer,waveShader,{train:{value:train}})(target)
  shared.waves.value=target.texture
  const lace=new T.WebGLRenderTarget(512,512,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,
    wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:4})
  skyPainter(renderer,frothShader,{})(lace)
  shared.froth.value=lace.texture
}

const optics=`
  uniform sampler2D waves,froth;
  uniform float t,afterglow,rain,wind,fogginess;
  ${skyGLSL}
  // Mean slope in xy, leftover roughness in z, height in w.
  vec4 chop(vec2 p,float size){
    p/=size;
    vec4 a=texture2D(waves,p*.071+t*vec2(.011,.006));
    vec4 b=texture2D(waves,mat2(.8,-.6,.6,.8)*p*.19-t*vec2(.013,.021));
    vec4 c=texture2D(waves,mat2(.28,.96,-.96,.28)*p*.53+t*vec2(-.031,.043));
    vec2 s=a.xy*.5+mat2(.8,.6,-.6,.8)*b.xy*.62+mat2(.28,-.96,.96,.28)*c.xy*.55;
    float rough=.25*(a.z-dot(a.xy,a.xy))+.38*(b.z-dot(b.xy,b.xy))+.3*(c.z-dot(c.xy,c.xy));
    return vec4(s,max(rough,0.),a.w*.5+b.w*.5+c.w*.3);
  }
  // Slopes of the rings that raindrops leave, each spot in its own time.
  vec2 rings(vec2 p){
    vec2 s=vec2(0.);
    for(int k=0;k<3;k++){
      p=mat2(.8,.6,-.6,.8)*p*(k==0?1.7:1.13)+3.7;
      vec2 cell=floor(p);
      vec3 h=fract(cell.xyx*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);h=fract((h.xxy+h.yzz)*h.zyx);
      float life=t*(1.1+.5*h.z)+h.x*9.,age=fract(life);
      vec2 d=p-cell-.5-(fract(h.yz*9.7+floor(life)*.618)-.5)*.5;
      float r=length(d),ring=r-age*.42;
      s+=d/max(r,.02)*sin(ring*52.)*exp(-ring*ring*420.)*(1.-age)*step(h.y,.25+.75*rain);
    }
    return s;
  }
  float mirrorShare(float nv,float rough){
    return .02+.98*pow(1.-nv,5.*exp(-2.69*rough))/(1.+22.7*pow(rough,1.5));
  }
  // The sun, broken up by all the little slopes inside one pixel.
  vec3 glitter(vec3 V,vec2 slope,float rough){
    vec3 L=skyNight>.5?skyMoon:skySun,H=normalize(V+L);
    vec2 miss=-H.xz/max(H.y,.02)-slope;
    float var=2.*rough*rough+.0011;
    float spot=exp(-dot(miss,miss)/var)/(var*3.1416);
    float f=.02+.98*pow(1.-max(dot(V,H),0.),5.);
    vec3 color=skyNight>.5?vec3(.3,.36,.45)*(skyNight-.5)*2.:skySunColor*4.;
    return min(color*f*spot*.25/max(V.y,.12),vec3(18.))*smoothstep(-.02,.04,L.y);
  }
  // All light arriving on flat water. It colors foam and what is below.
  vec3 daylit(){
    return skySeen(vec3(0.,1.,0.))*.75+skySunColor*max(skySun.y,0.)*1.05+vec3(.012,.016,.03)*skyNight;
  }
`

// A boat drags a V of short steep waves and a boiling lane behind it.
// Gives slope in xy, foam in z and the churned lane in w.
const wakeGLSL=`
  vec4 wakeAt(vec2 from,float heading,float wobble){
    vec2 axis=vec2(cos(heading),sin(heading)),side=vec2(-axis.y,axis.x);
    float aft=-dot(from,axis),off=dot(from,side),cross=abs(off);
    float along=smoothstep(-3.6,.5,aft)*exp(-max(aft,0.)*.052);
    float line=cross-1.25-.31*max(aft+2.5,0.)-.12*wobble;
    float arm=exp(-line*line*1.1)*along;
    float ridge=cos(line*3.9+aft*.55);
    float between=smoothstep(.4,-1.5,line)*along*smoothstep(0.,4.,aft);
    float lane=exp(-off*off/(1.3+.09*max(aft,0.)))*smoothstep(1.5,3.6,aft)*exp(-max(aft-3.,0.)*.11);
    vec2 slope=side*sign(off)*arm*ridge*.24-axis*between*.075*sin(aft*2.1-.35*cross*cross/(max(aft,0.)+2.));
    return vec4(slope,lane*1.05+arm*(.35+.65*smoothstep(.2,.9,ridge))*exp(-max(aft,0.)*.12)*.95,lane);
  }
`

// Other boats draw their wakes into one picture of the harbor from above, and
// the water reads that. The cost stays the same however many boats there are.
let fleet
export function boatWakes(count){
  const boats=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
  const geometry=new T.InstancedBufferGeometry()
  const strip=new T.PlaneGeometry()
  geometry.index=strip.index;geometry.setAttribute('position',strip.attributes.position)
  geometry.setAttribute('boat',boats)
  geometry.instanceCount=count
  fleet={geometry,boats}
  // Where a boat is, its heading as an angle about y, and 1 for a Duffy's size.
  return {set(i,x,z,yaw,size){boats.setXYZW(i,x,z,-yaw,size)},done(){boats.needsUpdate=true}}
}
function wakePicture(renderer,area){
  const target=new T.WebGLRenderTarget(1024,1024,{type:T.HalfFloatType,depthBuffer:false})
  const material=new T.ShaderMaterial({side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true,
    blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{...shared,area},
    vertexShader:`attribute vec4 boat;uniform vec4 area;varying vec2 local;varying float reach,turn,size;
      void main(){
        // Four units ahead of the middle to forty behind, wide enough for the V.
        float aft=mix(-4.,40.,position.x+.5),off=position.y*33.;
        vec2 axis=vec2(cos(boat.z),sin(boat.z));
        local=-axis*aft+vec2(-axis.y,axis.x)*off;reach=aft;
        turn=boat.z;size=boat.w;
        vec2 at=boat.xy+local*size;
        gl_Position=vec4((at-area.xy)/area.zw*2.,0.,1.);
      }`,
    fragmentShader:`varying vec2 local;varying float reach,turn,size;uniform sampler2D waves;uniform float t;
      ${wakeGLSL}
      void main(){
        float wobble=texture2D(waves,local*size*.09+t*.02).w;
        gl_FragColor=wakeAt(local,turn,wobble)*(1.-smoothstep(26.,39.,reach))*min(1.,.45+.55*size);
      }`})
  const pass=new T.Scene(),eye=new T.Camera(),ink=new T.Color()
  let mesh
  return ()=>{
    if(mesh?.geometry!==fleet.geometry){
      if(mesh)pass.remove(mesh)
      mesh=new T.Mesh(fleet.geometry,material);mesh.frustumCulled=false
      pass.add(mesh)
    }
    const alpha=renderer.getClearAlpha(),stale=renderer.shadowMap.needsUpdate;renderer.getClearColor(ink)
    renderer.shadowMap.needsUpdate=false
    renderer.setClearColor(0,0)
    renderer.setRenderTarget(target)
    renderer.render(pass,eye)
    renderer.setRenderTarget(null)
    renderer.setClearColor(ink,alpha)
    renderer.shadowMap.needsUpdate=stale
    return target.texture
  }
}

const seaShader=`
  varying vec3 pos;
  uniform float harbor,reflecting,surveyed,busy;
  uniform vec4 wake;
  uniform vec3 haze;
  uniform vec2 range;
  uniform mat4 mirrorVP;
  uniform sampler2D shoreline,survey,traffic;
  uniform vec4 area;
  ${optics}
  ${wakeGLSL}
  // The key color marks empty sky in the mirror picture.
  vec4 mirrored(vec2 q){
    vec4 c=texture2D(shoreline,clamp(q,.002,.998));
    float solid=min(smoothstep(.015,.09,distance(c.rgb,vec3(.4125,.624,.783))),step(.5,c.a));
    // At night a glow is added on top of the key color, so take that off again.
    vec3 glow=c.rgb-vec3(.4125,.624,.783);
    if(skyNight>.3&&min(glow.r,min(glow.g,glow.b))>-.03)return vec4(max(glow,0.),0.);
    return vec4(c.rgb*solid,solid);
  }
  void main(){
    vec2 uv=pos.xz;
    vec3 delta=cameraPosition-pos;
    float dist=length(delta);
    vec3 V=delta/dist;
    float above=smoothstep(38.,100.,cameraPosition.y);
    // Gusts darken some patches and leave others like glass.
    float gust=texture2D(waves,uv*.0043+t*.0011).w*.5+texture2D(waves,uv*.0117-t*.0017).w*.3;
    float chopped=mix(.06,.125,smoothstep(-.8,.8,gust))*(.72+1.35*wind);

    // Wide view: islands, the spit and the beach on its ocean side.
    float shore=99.,point=99.;
    if(harbor>1.5){
      vec2 outer=abs(uv-vec2(-15.,-5.))-vec2(22.,13.);
      vec2 east=abs(uv-vec2(42.,-5.))-vec2(4.,9.);
      shore=min(length(max(outer,0.))-7.,length(max(east,0.))-6.);
      point=length(vec2(max(uv.x-65.,0.),(uv.y-55.)*1.6))-24.;
      shore=min(shore,min(point,58.+uv.y));
      shore=min(shore,min(90.+uv.x,98.-uv.x));
    }
    float open=smoothstep(63.,80.,uv.y)*step(1.5,harbor);
    chopped=mix(chopped,.15+.1*wind,open);
    vec4 w=chop(uv,mix(1.,1.7,open));
    vec2 slope=w.xy*chopped;
    float churn=0.;

    // Close view: every post, wall and hull that really meets the water.
    float touch=0.,shelf=0.;
    if(surveyed>.5){
      vec2 q=(uv-area.xy)/area.zw*vec2(1.,-1.)+.5;
      vec2 inside=step(abs(q-.5),vec2(.497));
      vec2 near=texture2D(survey,q+slope*vec2(.004,-.004)).rg*inside.x*inside.y;
      touch=near.r;shelf=near.g;
    }

    vec4 boats=vec4(0.);
    if(wake.w>.01)boats=wakeAt(uv-wake.xy,wake.z,w.w)*wake.w;
    if(busy>.5){
      vec2 q=(uv-area.xy)/area.zw+.5;
      if(abs(q.x-.5)<.5&&abs(q.y-.5)<.5)boats+=texture2D(traffic,q);
    }
    boats.zw=min(boats.zw,vec2(1.6,1.));
    slope=(slope+boats.xy)*(1.-boats.w*.3);
    churn=boats.z;
    w.z+=boats.w*1.1;

    if(rain>.02)slope+=rings(uv)*.34*sqrt(rain)*(1.-smoothstep(16.,46.,dist));
    vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
    float rough=sqrt(w.z)*chopped+.004+.05*rain;
    float nv=max(dot(N,V),.012);
    float share=mirrorShare(nv,rough);
    vec3 R=reflect(-V,N);
    // Waves facing away are hidden behind others, so nothing reflects down.
    R.y=abs(R.y)+rough*.6*(1.-V.y);
    R=normalize(R);
    vec3 above3=skySeen(R);

    if(reflecting>.5){
      vec4 image=vec4(0.);
      float sway=min(dist*.22,7.);
      for(int i=0;i<5;i++){
        // Stretched toward the eye, as rough water always does.
        float k=(float(i)-2.)*.5;
        vec2 lean=slope*sway+normalize(V.xz)*(k*(rough*sway*1.6+.05));
        vec4 at=mirrorVP*vec4(pos+vec3(lean.x,0.,lean.y),1.);
        image+=mirrored(.5+.5*at.xy/at.w);
      }
      image*=.2;
      above3=above3*(1.-image.a)+image.rgb*(1.+.5*skyNight);
    }

    // Below the surface: light fades red first, then sand gives way to blue.
    vec3 lit=daylit();
    float deep=mix(3.2,1.4,shelf);
    if(harbor>1.5){
      deep=mix(.35,4.6,smoothstep(-.5,17.,shore+.5*w.w));
      deep=min(deep,mix(5.,1.,shelf));
      deep=mix(deep,mix(.12,9.,smoothstep(-1.,34.,point)),open);
    }
    vec3 keep=exp(-deep*vec3(1.05,.33,.3)*(1.+1./max(V.y+.35,.4))*.62);
    vec3 sand=vec3(.46,.385,.255)*(.9+.12*w.w);
    vec3 body=mix(mix(vec3(.012,.088,.096),vec3(.006,.056,.106),smoothstep(3.,8.,deep)),vec3(.008,.075,.1),above*.5);
    // Light glows through the crest of a wave that faces the eye.
    body*=1.+.35*clamp(w.w,-1.,1.)-clamp(dot(w.xy,normalize(skySun.xz)),-1.2,1.2)*.3+.5*max(dot(slope,V.xz),0.)/chopped*.2;
    vec3 c=lit*(sand*keep+body*(1.-keep));
    c*=1.-.45*touch;
    c=mix(c,above3,share)+glitter(V,slope,rough);

    // Foam: lace that tears open as it thins.
    float lace=texture2D(froth,uv*.17+slope*.12+t*vec2(.006,.004)).r*.55+texture2D(froth,uv.yx*.37-slope*.1-t*vec2(.005,.009)).r*.45;
    lace=smoothstep(.16,.74,lace);
    float edge=touch*(.55+.45*sin(t*1.1+uv.x*.6+uv.y*.4+w.w));
    float foam=smoothstep(.62,1.05,lace*.7+edge*.62)*smoothstep(.12,.5,touch)*.6*(1.-above);
    if(open>0.){
      // Breakers roll in along the beach and slide back as a thin sheet.
      float beach=point-.8*w.w,beat=t*.42+.25*sin(uv.x*.06)+.3*texture2D(waves,uv*.006).w;
      float roll=fract(beach*.075+beat);
      float crest=smoothstep(.72,.97,roll)*smoothstep(1.,.985,roll);
      float tail=smoothstep(.1,.72,roll)*.45;
      float surf=(crest+tail)*(1.-smoothstep(7.,19.,beach))*smoothstep(-3.,1.,beach);
      foam=max(foam,open*smoothstep(.62,1.,surf+lace*.42)*.95);
    }
    // From far off the holes in the lace blur together into plain pale water.
    float veil=mix(smoothstep(.62,1.,churn*.74+lace*.5)*clamp(churn*2.,0.,1.),
      smoothstep(.1,1.1,churn)*.8,smoothstep(.03,.14,dist*.0011));
    foam=max(foam,veil);
    if(wind>.45){
      // White horses, out where the gusts run.
      float cap=smoothstep(.95,1.5,w.w+.5*gust+.7*(wind-.45))*(wind-.45)*1.7;
      foam=max(foam,cap*smoothstep(.25,.7,lace)*(1.-.6*above));
    }
    vec3 white=vec3(.86,.9,.9)*(lit+vec3(.035,.043,.062)*skyNight)*(.8+.25*lace);
    c=mix(c,white,clamp(foam,0.,.94));

    // The hull under way or at rest shades the water it sits in.
    if(harbor>1.5&&wake.w>=0.&&dot(wake.xy,wake.xy)>0.){
      vec2 right=vec2(-sin(wake.z),cos(wake.z)),off=uv-wake.xy;
      float hull=length(vec2(dot(off,right)/1.89,dot(off,right.yx*vec2(1.,-1.))/4.33));
      c*=.45+.55*smoothstep(.8,1.3,hull);
    }
    if(harbor>1.5&&skyNight+afterglow>.01){
      // Lamps along the promenade and the bridge lay long broken trails.
      float glint=smoothstep(-.4,1.6,w.x+w.w*.6);
      float row=pow(max(0.,1.-abs(uv.y+56.)/17.),2.)*smoothstep(.86,.99,sin(uv.x*.653+2.19+slope.x*3.));
      float bridge=(1.-smoothstep(3.,9.,abs(uv.x-47.94+slope.x*6.)))*(1.-smoothstep(7.,19.,abs(uv.y+37.)));
      c+=(vec3(.85,.4,.1)*row+vec3(.4,.13,.04)*bridge)*glint*(skyNight+.25*afterglow)*.8;
    }
    // Melt into the same mix of sky and fog that the sky has at the horizon.
    vec3 far=normalize(vec3(-V.x,.03,-V.z));
    c=mix(c,mix(skyTone(airSeen(far))+nightSeen(far)*skyNight,haze,max(.4,fogginess)),smoothstep(range.x,range.y,dist));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`

// Look down from the surface once in a while and note what stands in the
// water. Boats that rock or drive are left out, so no foam is left behind.
function surveyor(renderer,scene){
  const size=1024,layer=5
  const flat={type:T.UnsignedByteType,depthBuffer:false}
  const raw=new T.WebGLRenderTarget(size,size),half=new T.WebGLRenderTarget(size,size,flat),done=new T.WebGLRenderTarget(size,size,flat)
  const eye=new T.OrthographicCamera(-1,1,1,-1,0,3.6)
  eye.layers.set(layer)
  eye.rotation.x=-Math.PI/2
  // Seen from inside, a solid shows its back faces: that spot is not water.
  // A floor further down only makes the water shallow, with no foam on it.
  const probe=new T.ShaderMaterial({side:T.DoubleSide,
    vertexShader:`varying float down;
      #include <common>
      void main(){
        #include <begin_vertex>
        #include <project_vertex>
        down=-mvPosition.z;
      }`,
    fragmentShader:'varying float down;void main(){gl_FragColor=vec4(gl_FrontFacing?1.-smoothstep(.04,.2,down):1.,gl_FrontFacing?1.-down/3.6:1.,0.,1.);}'})
  const blur=`varying vec2 uv2;uniform sampler2D from;uniform vec2 way;void main(){
    vec4 s=vec4(0.);float n=0.;
    for(int i=-6;i<7;i++){float k=exp(-float(i*i)/14.);s+=k*texture2D(from,uv2+way*float(i));n+=k;}
    gl_FragColor=s/n;}`
  const from={value:raw.texture},way={value:new T.Vector2()},smear=skyPainter(renderer,blur,{from,way})
  const poses=new WeakMap(),ground=new T.Color()
  return area=>{
    const steady=[]
    scene.traverseVisible(o=>{
      if(!o.isMesh||o.isSkinnedMesh||o.material.isShaderMaterial||o.material.transparent)return
      const now=o.matrixWorld.elements.join(),moving=poses.get(o)!==now
      poses.set(o,now)
      if(moving||o.instanceMatrix?.usage===T.DynamicDrawUsage)return
      steady.push(o)
    })
    if(!steady.length)return false
    for(const o of steady)o.layers.enable(layer)
    eye.left=-area.z/2;eye.right=area.z/2;eye.top=area.w/2;eye.bottom=-area.w/2
    eye.position.set(area.x,-.86,area.y)
    eye.updateProjectionMatrix();eye.updateMatrixWorld()
    const {background,environment}=scene,stale=renderer.shadowMap.needsUpdate
    const alpha=renderer.getClearAlpha();renderer.getClearColor(ground)
    scene.background=null;scene.overrideMaterial=probe
    renderer.shadowMap.needsUpdate=false
    renderer.setClearColor(0,1)
    renderer.setRenderTarget(raw)
    renderer.render(scene,eye)
    renderer.setRenderTarget(null)
    renderer.setClearColor(ground,alpha)
    scene.background=background;scene.overrideMaterial=null
    renderer.shadowMap.needsUpdate=stale
    for(const o of steady)o.layers.disable(layer)
    from.value=raw.texture;way.value.set(1/size,0);smear(half)
    from.value=half.texture;way.value.set(0,1/size);smear(done)
    return done.texture
  }
}

export function openWater(scene,renderer){
  makeWaves(renderer)
  const uniforms={...skyUniforms,...shared,afterglow:evening.afterglow,harbor:{value:0},wake:{value:new T.Vector4()},
    reflecting:{value:0},surveyed:{value:0},survey:{value:null},busy:{value:0},traffic:{value:null},area:{value:new T.Vector4(4,0,250,250)},
    shoreline:{value:null},mirrorVP:{value:new T.Matrix4()},
    haze:{value:scene.fog.color},range:{value:new T.Vector2(30,200)}}
  const mesh=new T.Mesh(new T.PlaneGeometry(960,960),new T.ShaderMaterial({uniforms,fragmentShader:seaShader,
    vertexShader:'varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}'}))
  mesh.renderOrder=100
  mesh.rotation.x=-Math.PI/2
  mesh.position.y=-.84
  scene.add(mesh)
  const look=surveyor(renderer,scene),others=wakePicture(renderer,uniforms.area)
  let last=-9,where,looks=0
  function update(camera,t,marina,wake){
    shared.t.value=t
    uniforms.harbor.value=marina==='harbor'?2:marina?1:0
    uniforms.reflecting.value=marina==='harbor'&&uniforms.shoreline.value?1:0
    if(wake)uniforms.wake.value.copy(wake)
    else uniforms.wake.value.set(0,0,0,-1)
    uniforms.range.value.set(scene.fog.near,scene.fog.far)
    mesh.position.x=camera.position.x
    uniforms.busy.value=marina==='harbor'&&fleet?1:0
    if(uniforms.busy.value)uniforms.traffic.value=others()
    // Two looks a second apart tell rocking boats from walls. Afterwards
    // only now and then, for things that were built or taken away.
    if(marina!==where){where=marina;looks=0;last=t;uniforms.surveyed.value=0}
    if(t<last)last=t
    if(t-last>(looks<2?.9:24)){
      last=t
      const found=look(uniforms.area.value)
      if(looks++&&found){uniforms.survey.value=found;uniforms.surveyed.value=1}
    }
  }
  return {mesh,uniforms,update}
}

const pondShader=`
  varying vec3 pos;
  varying vec2 spot;
  uniform vec4 basin;
  uniform vec3 floorColor,tint;
  uniform vec2 flow;
  uniform float depth,calm;
  uniform vec4 splash;
  #include <common>
  #include <fog_pars_fragment>
  ${optics}
  float edgeAt(vec2 p){
    if(basin.z<0.)return -9.;
    vec2 q=abs(p)-basin.xy+basin.z;
    return length(max(q,0.))+min(max(q.x,q.y),0.)-basin.z;
  }
  float web(vec2 p){
    // Thin bright lines where ripples focus the sun on the floor.
    float a=texture2D(waves,p*.21+t*vec2(.019,.007)).w,b=texture2D(waves,p*.27-t*vec2(.009,.021)+.4).w;
    return pow(1.-min(1.,abs(a+b)*.75),5.);
  }
  void main(){
    vec3 V=normalize(cameraPosition-pos);
    float chopped=.05*calm*(.7+1.2*wind);
    vec4 w=chop(spot*2.2-flow*t*2.2,1.);
    vec2 slope=w.xy*chopped;
    if(rain>.02)slope+=rings(spot)*.34*sqrt(rain);
    float jet=0.;
    if(splash.z>0.){
      // Rings that run outward from a jet, and the white patch below it.
      vec2 d=spot-splash.xy;float r=length(d);
      slope+=d/max(r,.01)*splash.z*.17*sin(r*13.-t*7.5)*exp(-r*1.1)*smoothstep(0.,.15,r);
      jet=splash.z*exp(-r*r/(splash.w*splash.w));
    }
    vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
    float rough=sqrt(w.z)*chopped+.003,nv=max(dot(N,V),.02);
    vec3 R=reflect(-V,N);R.y=abs(R.y)+.02;
    vec3 lit=daylit();
    // Bend the line of sight on its way to the floor.
    vec3 into=refract(-V,N,.75);
    vec2 below=spot+into.xz/max(-into.y,.3)*depth;
    float edge=edgeAt(spot),wall=edgeAt(below);
    float reach=depth/max(-into.y,.35);
    vec3 stone=floorColor*(.86+.2*texture2D(waves,below*.12).w*.5+.1*texture2D(waves,below*.9).w*.5);
    stone*=1.+1.15*web(below)*smoothstep(.02,.3,skySun.y)*(1.-skyNight);
    if(basin.z>=0.)stone*=.62+.38*smoothstep(.0,-.5*depth-.05,wall);
    vec3 keep=exp(-reach*vec3(1.1,.34,.3)*mix(.6,2.4,clamp(tint.r*4.,0.,1.)));
    vec3 c=lit*(stone*keep+tint*(1.-keep));
    c=mix(c,skySeen(normalize(R)),mirrorShare(nv,rough))+glitter(V,slope,rough);
    if(basin.z>=0.){
      // The meniscus: a thin bright lip where water climbs the rim.
      float lip=1.-smoothstep(0.,.05+fwidth(edge),-edge-.012*w.w);
      c=mix(c,lit*.75,lip*.3);
    }
    float lace=smoothstep(.16,.74,texture2D(froth,spot*.6+t*.02).r*.5+texture2D(froth,spot.yx*1.3-t*.03).r*.5);
    c=mix(c,vec3(.88,.93,.95)*lit,smoothstep(.55,1.05,jet*.85+lace*.5)*min(1.,jet*2.5));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`

// Small water anywhere: pond({round:2}), pond({w:6,d:2}), or pond({geometry}).
// Lies flat at y 0 of the mesh. See MATERIALS.md for the options.
export function pond({round,w=round*2,d=round*2,corner=round??.05,geometry,depth=.5,floor='#8fae9f',
  tint='#0b4a49',calm=1,flow=[0,0],splash=null}={}){
  const shape=geometry??(round?new T.CircleGeometry(round,48):new T.PlaneGeometry(w,d)).rotateX(-Math.PI/2)
  const material=new T.ShaderMaterial({fog:true,fragmentShader:pondShader,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...skyUniforms,...shared,afterglow:evening.afterglow,
      basin:{value:new T.Vector4(w/2||0,d/2||0,geometry?-1:corner,0)},floorColor:{value:new T.Color(floor)},tint:{value:new T.Color(tint)},
      flow:{value:new T.Vector2(...flow)},depth:{value:depth},calm:{value:calm},
      splash:{value:splash?new T.Vector4(splash.x??0,splash.z??0,splash.power??1,splash.wide??.4):new T.Vector4()}},
    vertexShader:`varying vec3 pos;varying vec2 spot;
      #include <fog_pars_vertex>
      void main(){
        spot=position.xz;
        vec4 at=vec4(position,1.);
        #ifdef USE_INSTANCING
          at=instanceMatrix*at;
        #endif
        pos=(modelMatrix*at).xyz;
        vec4 mvPosition=viewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`})
  return new T.Mesh(shape,material)
}
