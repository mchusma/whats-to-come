import {sunPhase} from './sun.js'
import {weather,weatherUniforms} from './weather.js'
import * as T from './vendor/three.js'

// A real sky. Sunlight is scattered through air, haze and ozone once per sun
// height, into a small table. Clouds are a volume of noise, lit through their
// own thickness and painted into a panorama a few tiles per frame. The dome,
// the water and the glass only look those pictures up.

const half={type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false}
const v3=(...a)=>new T.Vector3(...a)

// Spread these into a shader and add skyGLSL to call skySeen(direction).
export const skyUniforms={
  skyAir:{value:null},skyFrom:{value:null},skyTo:{value:null},skyBlend:{value:0},
  skySun:{value:v3(-.8,.56,.1)},skyMoon:{value:v3(-.8,.3,.1)},
  skySunColor:{value:new T.Color(1,.9,.8)},skyNight:{value:0},skyExposure:{value:1},
  skyGloom:weatherUniforms.gloom,skyFlash:weatherUniforms.flash
}
// The minute of the game. The renderer sets it before a scene is drawn.
export const skyClock={minutes:960}
// Where the sun stands: up in the east, high in the south, down in the west.
// `lamp` is the light that casts shadows. It never gets too low to be useful
// and wanders back overnight as the moon, so nothing ever jumps.
export function sunPath(minutes,lamp){
  const hour=minutes%1440/60,a=Math.PI*(hour-5.35)/13.3,sun=v3(Math.cos(a),.9*Math.sin(a),.28+.2*Math.sin(a)).normalize()
  if(!lamp)return sun
  const day=hour>5.35&&hour<18.65
  if(day)lamp.set(Math.cos(a),Math.max(.37,.9*Math.sin(a)),.28+.2*Math.sin(a)).normalize()
  else{
    const k=Math.PI*(hour<12?hour+5.35:hour-18.65)/10.7
    lamp.set(-Math.cos(k),.37+.4*Math.sin(k),.28+.3*Math.sin(k)).normalize()
  }
  return sun
}
const mapping=`
  // Rows crowd toward the horizon, where the eye is.
  vec2 cloudSpot(vec3 d){return vec2(atan(d.z,d.x)/6.2831853+.5,pow(asin(clamp(d.y,0.,1.))/1.5707963,.588));}
`
export const skyGLSL=`
  uniform sampler2D skyAir,skyFrom,skyTo;
  uniform float skyBlend,skyNight,skyExposure,skyGloom,skyFlash;
  uniform vec3 skySun,skyMoon,skySunColor;
  ${mapping}
  vec3 airSeen(vec3 d){
    float turn=acos(clamp(dot(normalize(d.xz+1e-5),normalize(skySun.xz)),-1.,1.))/3.1415927;
    float el=asin(clamp(d.y,0.,1.))/1.5707963;
    vec3 c=texture2D(skyAir,vec2(.0026+turn*.9948,.0052+sqrt(el)*.9896)).rgb;
    // Behind rain clouds the blue is gone.
    return mix(c,vec3(.92,.98,1.05)*dot(c,vec3(.3,.5,.2))*.62,skyGloom*.9);
  }
  vec3 nightSeen(vec3 d){
    float y=max(d.y,0.);
    vec3 c=mix(vec3(.034,.042,.088),vec3(.0035,.0075,.025),pow(y,.42));
    float m=max(dot(d,skyMoon),0.);
    return c+vec3(.03,.041,.066)*(.4*pow(m,6.)+pow(m,60.));
  }
  vec4 cloudSeen(vec3 d){
    vec2 uv=cloudSpot(d);
    vec4 c=mix(texture2D(skyFrom,uv),texture2D(skyTo,uv),skyBlend);
    return c*smoothstep(-.004,.02,d.y);
  }
  vec3 skyTone(vec3 c){
    // Linear light. The lens does the curve; only a wild highlight is held.
    c*=skyExposure;
    return min(max(vec3(0.),mix(vec3(dot(c,vec3(.25,.65,.1))),c,1.18)),vec3(24.));
  }
  // Linear color of the sky with its clouds, without the disc of the sun.
  vec3 skySeen(vec3 d){
    vec4 cloud=cloudSeen(d);
    return skyTone(airSeen(d)*(1.-cloud.a)+cloud.rgb)+nightSeen(d)*skyNight*(1.-cloud.a)+vec3(.34,.38,.5)*skyFlash*cloud.a;
  }
`
const full='varying vec2 uv2;void main(){uv2=uv;gl_Position=vec4(position.xy,0.,1.);}'

const airShader=`
  varying vec2 uv2;
  uniform vec3 sun;
  uniform float mie,purple;
  const vec3 ray=vec3(.0058,.0135,.0331);
  #define ozone (vec3(.00065,.00188,.00009)*purple)
  const float ground=6360.,top=6460.;
  float exitAt(vec3 o,vec3 d,float r){float b=dot(o,d),h=b*b-dot(o,o)+r*r;return h<0.?-1.:-b+sqrt(h);}
  vec3 air(vec3 p){
    float h=max(length(p)-ground,0.);
    return vec3(exp(-h/8.),exp(-h/1.2),max(0.,1.-abs(h-25.)/15.));
  }
  vec3 through(vec3 depth){return exp(-(ray*depth.x+mie*1.1*depth.y+ozone*depth.z));}
  void main(){
    float turn=(uv2.x-.0026)/.9948*3.1415927,el=max((uv2.y-.0052)/.9896,0.);
    el*=el*1.5707963;
    vec3 d=vec3(cos(el)*cos(turn),sin(el)+.0015,cos(el)*sin(turn)),o=vec3(0.,ground+.02,0.);
    vec3 s=vec3(length(sun.xz),sun.y,0.);
    float far=exitAt(o,d,top),m=dot(d,s);
    vec3 depth=vec3(0.),R=vec3(0.),M=vec3(0.),again=vec3(0.);
    float last=0.;
    for(int i=0;i<30;i++){
      // Steps grow with distance, so thin haze near the eye is not skipped.
      float k=(float(i)+1.)/30.,at=far*k*k,step=at-last;
      vec3 p=o+d*(at+last)*.5;last=at;
      vec3 a=air(p)*step;
      depth+=a;
      vec3 path=vec3(0.);
      float reach=exitAt(p,s,top)/8.;
      for(int j=0;j<8;j++)path+=air(p+s*reach*(float(j)+.5))*reach;
      // The ground hides the sun softly, which draws the shadow of the earth.
      float b=dot(p,s),low=sqrt(max(dot(p,p)-b*b,0.))-ground;
      float lit=b>0.?1.:smoothstep(-9.,5.,low);
      vec3 view=through(depth),got=view*through(path)*lit;
      R+=got*a.x;M+=got*a.y;
      // Light that has bounced about before it reached this spot.
      again+=view*(ray*a.x+mie*a.y)*through(path*.45)*smoothstep(-.16,.2,s.y);
    }
    float g=.78,rayPhase=.0597*(1.+m*m);
    float miePhase=.1194*(1.-g*g)*(1.+m*m)/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5));
    vec3 c=21.*(R*ray*rayPhase+M*mie*miePhase+again*.031);
    gl_FragColor=vec4(c,1.);
  }`

// Billows (r) and fine crumbs (g) that repeat in all three directions.
const noiseShader=`
  varying vec2 uv2;
  uniform float slice;
  vec3 pick(vec3 p,float n){
    p=mod(p,n);
    p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);
    return fract((p.xxy+p.yxx)*p.zyx);
  }
  float cells(vec3 p,float n){
    p*=n;
    vec3 i=floor(p),f=p-i;float best=1.;
    for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){
      vec3 c=vec3(x,y,z),d=c+pick(i+c,n)-f;
      best=min(best,dot(d,d));
    }
    return 1.-sqrt(best);
  }
  float soft(vec3 p,float n){
    p*=n;
    vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
    vec2 e=vec2(0.,1.);
    return mix(mix(mix(pick(i,n).x,pick(i+e.yxx,n).x,f.x),mix(pick(i+e.xyx,n).x,pick(i+e.yyx,n).x,f.x),f.y),
      mix(mix(pick(i+e.xxy,n).x,pick(i+e.yxy,n).x,f.x),mix(pick(i+e.xyy,n).x,pick(i+e.yyy,n).x,f.x),f.y),f.z);
  }
  void main(){
    vec3 p=vec3(uv2,slice);
    float s=soft(p,4.)*.52+soft(p,8.)*.27+soft(p,16.)*.14+soft(p,32.)*.07;
    float w=cells(p,4.)*.6+cells(p,8.)*.28+cells(p,16.)*.12;
    float fine=cells(p,6.)*.55+cells(p,12.)*.3+cells(p,24.)*.15;
    gl_FragColor=vec4(clamp(mix(s,w,.55),0.,1.),fine,s,1.);
  }`

const cloudShader=`
  precision highp sampler3D;
  varying vec2 uv2;
  uniform sampler3D puffs;
  uniform vec3 key,keyColor,skyLight;
  uniform float drift,cloudiness;
  ${skyGLSL}
  const float base=1.15,top=2.75,ground=6360.;
  float density(vec3 p,float h,bool fine){
    vec2 w=p.xz-vec2(drift,-drift*.31);
    // Weather decides where clouds gather, billows decide their shape.
    float where=texture(puffs,vec3(w*.033,.37)).b*.62+texture(puffs,vec3(w*.071,.81)).r*.38;
    float lean=cloudiness<.4?mix(.6,.435,cloudiness*2.5):mix(.435,.24,(cloudiness-.4)/.6);
    float cover=smoothstep(lean,lean+.205,where);
    // Toward overcast the gaps close into one low lumpy sheet.
    float sheet=smoothstep(.6,.95,cloudiness);
    cover=max(cover,sheet*(.2+1.25*where));
    if(cover<=0.)return 0.;
    float body=texture(puffs,vec3(w.x,p.y*1.15,w.y)*.2).r;
    // Flat floors, tops that rise higher where the cloud is strong.
    float shape=smoothstep(0.,.07,h)*(1.-smoothstep(.22+.3*cover,.42+.58*cover,h));
    float d=(body+sheet*.2)*shape-1.+cover*.66+.02;
    d=max(0.,d+.12*shape);
    if(d<=0.||!fine)return d;
    float crumb=texture(puffs,vec3(w.x,p.y,w.y)*.83+vec3(0.,drift*.02,0.)).g;
    return max(0.,d-.17*crumb*(1.-smoothstep(0.,.36,d)));
  }
  float shell(vec3 d,float h){float b=ground*d.y;return -b+sqrt(b*b+2.*ground*h+h*h);}
  float lobe(float m,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
  void main(){
    float a=(uv2.x-.5)*6.2831853,el=pow(uv2.y,1.7)*1.5707963;
    vec3 d=vec3(cos(el)*cos(a),sin(el),cos(el)*sin(a));
    float m=dot(d,key);
    vec3 behind=airSeen(d),sum=vec3(0.);
    float open=1.;
    float near=shell(d,base),far=min(shell(d,top),near+11.);
    // Fixed speckle. It must not crawl between two paintings.
    float shake=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float haze=exp(-near/34.);
    if(haze>.02){
      const int N=STEPS;
      float step=(far-near)/float(N);
      float phase=mix(lobe(m,.76),lobe(m,-.18),.45)+.035;
      for(int i=0;i<N&&open>.015;i++){
        float at=near+step*(float(i)+shake);
        vec3 p=d*at;
        // Height above the curve of the earth.
        float h=(p.y+dot(p.xz,p.xz)/(2.*ground)-base)/(top-base);
        p.y=base+h*(top-base);
        if(h<0.||h>1.)continue;
        float q=density(p,h,true);
        if(q<=.002)continue;
        float shade=0.,go=.045;
        vec3 l=p;
        for(int j=0;j<5;j++){
          l+=key*go;
          float lh=(l.y-base)/(top-base);
          if(lh<1.&&lh>0.)shade+=density(l,lh,false)*go;
          go*=1.75;
        }
        float beer=exp(-shade*34.)+.36*exp(-shade*8.)+.13*exp(-shade*2.2);
        float powder=1.-.55*exp(-q*22.);
        vec3 light=keyColor*beer*powder*phase*25.+skyLight*(1.+.8*h)*(.5+.5*exp(-shade*2.6));
        float block=exp(-q*step*46.);
        sum+=open*(1.-block)*light;
        open*=block;
      }
      sum=mix(behind*(1.-open),sum,haze);
    }
    // High ice, combed by the wind, behind the billows.
    float high=shell(d,8.5);
    vec2 w=(d*high).xz-vec2(drift*2.2,-drift*.6);
    vec2 comb=vec2(w.x*.9+w.y*.42,w.y*.9-w.x*.42);
    comb+=2.4*texture(puffs,vec3(comb*.013,.2)).b;
    float veil=(1.-.6*smoothstep(.6,.9,cloudiness))*smoothstep(.43,.78,texture(puffs,vec3(comb*.017,.63)).b);
    float hair=texture(puffs,vec3(comb*vec2(.034,.155),.15)).b*.6+texture(puffs,vec3(comb*vec2(.09,.47),.55)).b*.4;
    float ice=veil*smoothstep(.34,.72,hair)*.62*exp(-high/90.);
    vec3 thin=mix(behind,keyColor*(.5+5.*lobe(m,.6))+skyLight*.7,.8)*ice;
    sum+=open*thin;open*=1.-ice;
    gl_FragColor=vec4(sum,1.-open);
  }`

const domeShader=`
  varying vec3 dir;
  uniform float t,rainbow,fog;
  uniform vec4 bolt;
  uniform vec3 haze;
  ${skyGLSL}
  float speck(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float mist(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(speck(i),speck(i+vec2(1,0)),f.x),mix(speck(i+vec2(0,1)),speck(i+1.),f.x),f.y);
  }
  // The same in space, so the Milky Way has no seams where star tiles meet.
  float mist3(vec3 p){
    float z=floor(p.z),f=p.z-z;f=f*f*(3.-2.*f);
    return mix(mist(p.xy+z*vec2(37.,17.)),mist(p.xy+(z+1.)*vec2(37.,17.)),f);
  }
  vec3 stars(vec3 d){
    // The sky turns slowly about a tilted pole.
    float a=t*.0007;
    d=vec3(d.x,d.y*.83-d.z*.558,d.y*.558+d.z*.83);
    d.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*d.xy;
    vec3 f=abs(d);
    vec2 q=f.x>f.y&&f.x>f.z?d.yz/d.x+7.*sign(d.x):f.y>f.z?d.xz/d.y+17.*sign(d.y):d.xy/d.z+31.*sign(d.z);
    vec3 c=vec3(0.);
    for(int k=0;k<2;k++){
      vec2 p=q*(k==0?26.:61.)+float(k)*9.;
      vec2 cell=floor(p);
      float pick=speck(cell),size=speck(cell+5.1);
      vec2 at=.2+.6*vec2(speck(cell+1.7),speck(cell+3.3));
      float r=length(fract(p)-at)/(k==0?26.:61.);
      float bright=pow(size,k==0?7.:5.)*(k==0?1.6:.5);
      float wide=max(.0011,length(fwidth(d))*.62);
      float blink=.82+.18*sin(t*(2.+3.*pick)+pick*90.);
      c+=step(.55,pick)*bright*blink*(1.-smoothstep(0.,wide,r))*mix(vec3(1.,.8,.6),vec3(.72,.84,1.),speck(cell+8.));
    }
    float lane=dot(d,vec3(.8,.36,.48));
    // Dark lanes of dust split the bright band.
    float bend=lane+.16*(mist3(d*2.3+2.)-.5)+.07*(mist3(d*6.+5.)-.5)+.03*(mist3(d*17.)-.5);
    float dust=smoothstep(.075,.0,abs(bend))*smoothstep(.2,.65,mist3(d*3.1+8.));
    float band=exp(-lane*lane*26.)*(.35+.9*mist3(d*5.)*mist3(d*13.+4.))*(1.-.62*dust);
    return c*(1.+.8*band)+2.4*mix(vec3(.05,.058,.1),vec3(.12,.088,.075),exp(-lane*lane*150.))*band;
  }
  // The bow stands opposite the sun, red on the outside, with a faint second one.
  vec3 bow(vec3 d){
    float a=degrees(acos(clamp(dot(d,-skySun),-1.,1.)));
    vec3 at=vec3(42.3,41.35,40.5),one=exp(-pow((vec3(a)-at)/vec3(.62,.55,.6),vec3(2.)));
    vec3 two=exp(-pow((vec3(a)-vec3(50.4,51.7,53.)),vec3(2.))*.9);
    return one*vec3(.62,.42,.6)+two*.1+.035*smoothstep(41.,30.,a);
  }
  float crack(vec3 d){
    // One jagged channel from the cloud down to the sea, with a side branch.
    float turn=atan(d.z,d.x)-bolt.x;turn-=6.2831853*floor(turn/6.2831853+.5);
    float y=d.y,x=0.;
    if(y<0.||y>.34||abs(turn)>.5)return 0.;
    for(int i=0;i<4;i++){float k=9.*exp2(float(i));x+=(mist(vec2(y*k+bolt.y,bolt.y+float(i)*7.))-.5)*.16/exp2(float(i));}
    float main1=abs(turn-x),fork=abs(turn-x-(.2-y)*.75*step(y,.2)*(.6+.8*mist(vec2(y*60.,bolt.y))));
    float w=max(.0011,fwidth(d.y)*.7);
    return smoothstep(w*2.,0.,main1)+.35*exp(-main1*90.)+.5*smoothstep(w*1.4,0.,fork)*step(.07,y);
  }
  void main(){
    vec3 d=normalize(dir);
    #ifdef ROOM
      // For reflections. Sand and sea light the scene from below.
      vec3 up=skySeen(vec3(d.x,abs(d.y),d.z));
      vec3 under=skySeen(vec3(0.,1.,0.))*vec3(.3,.31,.27)+skyTone(skySunColor*max(skySun.y,0.))*vec3(.34,.29,.22);
      gl_FragColor=vec4(mix(under,up,smoothstep(-.04,.03,d.y)),1.);
    #else
      vec4 cloud=cloudSeen(d);
      vec3 c=airSeen(d);
      float m=dot(d,skySun);
      // The disc is wider than life by a little, to survive a small screen.
      float disc=smoothstep(.99996,.99999,m)*smoothstep(-.01,.01,d.y);
      c+=skySunColor*(60.*disc+.8*pow(max(m,0.),900.));
      c=skyTone(c*(1.-cloud.a)+cloud.rgb);
      if(skyNight>.003){
        vec3 n=nightSeen(d);
        vec3 side=normalize(cross(skyMoon,vec3(0.,1.,0.))),above=cross(side,skyMoon);
        vec2 q=vec2(dot(d,side),dot(d,above))/.016;
        float r=length(q),face=step(0.,dot(d,skyMoon))*(1.-smoothstep(.94,1.02,r));
        float air=smoothstep(.0,.22,d.y);
        n+=stars(d)*air*(1.-face)*smoothstep(.3,1.,skyNight);
        if(r<1.1){
          vec3 bump=vec3(q,sqrt(max(0.,1.-r*r)));
          float lit=smoothstep(-.12,.35,dot(bump,normalize(vec3(-.62,.2,.72))));
          float seas=.62+.38*smoothstep(.34,.62,mist(q*2.1+3.)*.65+mist(q*5.7)*.35);
          n=mix(n,vec3(.98,.95,.85)*seas*(lit*.97+.03),face);
        }
        n+=vec3(.16,.19,.25)*exp(-max(r-1.,0.)*.9);
        c+=n*skyNight*(1.-cloud.a);
      }
      if(rainbow>.01)c+=bow(d)*skyTone(skySunColor)*rainbow*.85*smoothstep(-.01,.05,d.y);
      if(skyFlash>.004){
        vec2 to=normalize(d.xz+1e-5);
        float near=pow(max(0.,dot(to,vec2(cos(bolt.x),sin(bolt.x)))),6.)*exp(-d.y*2.2);
        c+=(.03+cloud.a*(.05+.62*near)+.5*dot(cloud.rgb,vec3(.8)))*skyFlash*vec3(.62,.7,1.);
        if(bolt.z>.5)c+=crack(d)*skyFlash*vec3(7.,7.8,10.);
      }
      c=mix(c,haze,max(.4*(1.-smoothstep(-.012,.062,d.y)),fog*(1.-smoothstep(.1,.75,d.y)*.55)));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    #endif
  }`

const eyePlane=new T.OrthographicCamera(-1,1,1,-1,0,1),sheet=new T.PlaneGeometry(2,2)
function painter(renderer,fragmentShader,uniforms,defines={}){
  const material=new T.ShaderMaterial({vertexShader:full,fragmentShader,uniforms,defines,depthTest:false,depthWrite:false,blending:T.NoBlending})
  const pass=new T.Scene();pass.add(new T.Mesh(sheet,material))
  return (target,layer=0)=>{
    const before=renderer.getRenderTarget(),stale=renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate=false
    renderer.setRenderTarget(target,layer)
    renderer.render(pass,eyePlane)
    renderer.setRenderTarget(before)
    renderer.shadowMap.needsUpdate=stale
  }
}
// Used by the water for its own table of waves.
export {painter as skyPainter}

// How much sunlight survives its way through the air at this height.
function sunColor(y,out){
  const angle=Math.acos(Math.min(1,Math.max(0,y)))*180/Math.PI
  const mass=1/(Math.max(0,y)+.15*(93.885-angle)**-1.253),up=T.MathUtils.smoothstep(y,-.1,.02)
  return out.setRGB(...[.046,.142,.33].map(k=>up*Math.exp(-k*mass)))
}

// One sky per renderer, however many scenes look at it.
const engines=new WeakMap()
function engine(renderer){
  if(engines.has(renderer))return engines.get(renderer)
  const u=skyUniforms,small=Math.min(screen.width,screen.height)<700
  const W=small?1024:2048,H=small?384:640,columns=8,rows=8,tiles=columns*rows
  const air=new T.WebGLRenderTarget(192,96,half)
  const puffs=new T.WebGL3DRenderTarget(64,64,64,{depthBuffer:false})
  Object.assign(puffs.texture,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,wrapR:T.RepeatWrapping})
  let panoramas=Array.from({length:3},()=>{
    const r=new T.WebGLRenderTarget(W,H,half)
    r.texture.wrapS=T.RepeatWrapping
    return r
  })
  const slice={value:0},paintNoise=painter(renderer,noiseShader,{slice})
  for(let i=0;i<64;i++){slice.value=(i+.5)/64;paintNoise(puffs,i)}
  const key=v3(0,1,0),keyColor=new T.Color(),skyLight=new T.Color(),drift={value:0}
  const mie={value:.0052},purple={value:1},cloudiness=weatherUniforms.cloud,bolt={value:new T.Vector4()}
  const paintAir=painter(renderer,airShader,{sun:u.skySun,mie,purple})
  const paintCloud=painter(renderer,cloudShader,{...u,puffs:{value:puffs.texture},key:{value:key},
    keyColor:{value:keyColor},skyLight:{value:skyLight},drift,cloudiness},{STEPS:small?48:84})
  u.skyAir.value=air.texture
  const t={value:0},scenes=new Set()
  const look=(defines,haze={value:new T.Color()})=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:!defines.ROOM,
    defines,uniforms:{...u,t,haze,bolt,rainbow:weatherUniforms.rainbow,fog:weatherUniforms.fog},fragmentShader:domeShader,
    vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'})
  const room=new T.Scene();room.add(new T.Mesh(new T.SphereGeometry(10,24,16),look({ROOM:1})))
  const baker=new T.PMREMGenerator(renderer)
  const around=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:false}),turn=new T.CubeCamera(.1,50,around)
  // The same picture is painted over each time. Making a new one held the
  // whole game up for 70 ms on a busy computer.
  let bright
  function reflections(){
    turn.update(renderer,room)
    bright=baker.fromCubemap(around.texture,bright)
    for(const scene of scenes)scene.environment=bright.texture
  }
  // Clouds drift at an honest twenty metres a second, more in a storm. Every
  // painting is a little further along than the one before.
  const period=1.4,speed=()=>.012+.05*weather.wind
  let blown=0
  function strip(target,ahead,from,to){
    drift.value=blown+ahead*period*speed()
    target.scissorTest=true
    for(let i=from;i<to;i++){
      const x=i%columns*W/columns,y=Math.floor(i/columns)*H/rows
      target.scissor.set(x,y,W/columns,H/rows)
      paintCloud(target)
    }
    target.scissorTest=false
  }
  let began,done=0,height=9,cast=[],lookedAt=-9,wasBright=[]
  const far=(a,b)=>a.reduce((n,x,i)=>n+Math.abs(x-(b[i]??9)),0)
  function restart(now){
    began=now;done=0
    strip(panoramas[0],0,0,tiles)
    strip(panoramas[1],1,0,tiles)
    show()
  }
  function show(){u.skyFrom.value=panoramas[0].texture;u.skyTo.value=panoramas[1].texture}
  const lamp=v3(0,1,0),rose=new T.Color(1,.43,.5),ember=new T.Color(1,.3,.07),tint=new T.Color()
  // Dawn is clean air, rose and lavender. Evening is dust, gold and fire.
  function light(){
    const {minutes}=skyClock,sun=sunPath(minutes,lamp),n=sunPhase(minutes).night,y=sun.y,gloom=weather.gloom
    const morning=minutes%1440<720,low=1-T.MathUtils.smoothstep(y,.04,.36)
    u.skyNight.value=n
    u.skySun.value.copy(sun)
    const y2=T.MathUtils.clamp(lamp.y*.62,.2,.46),r2=Math.sqrt(1-y2*y2)/Math.hypot(lamp.x,lamp.z)
    u.skyMoon.value.set(lamp.x*r2,y2,lamp.z*r2)
    u.skyExposure.value=.66+low*(1-n)*(morning?.16:.05)
    mie.value=.0052*(1+low*(morning?-.45:.5))
    purple.value=1+low*(morning?2.2:.7)
    sunColor(y,u.skySunColor.value).multiplyScalar(1-.96*gloom)
    if(n<.5){
      key.copy(sun);key.y=Math.max(key.y,.03);key.normalize()
      sunColor(y+.05,keyColor)
      // Low light keeps its strength in the clouds and takes the hour's color.
      const strength=Math.max(keyColor.r,.2*low)
      keyColor.lerp(tint.copy(morning?rose:ember).multiplyScalar(strength),(morning?.68:.4)*low).multiplyScalar(1-2*n)
    }else{
      key.copy(u.skyMoon.value)
      keyColor.setRGB(.035,.045,.07).multiplyScalar((n-.5)*2)
    }
    keyColor.multiplyScalar(1-.93*gloom)
    // Soft light on the shaded side of a cloud, a little of it off the sea.
    skyLight.setRGB(.2,.27,.37).multiplyScalar(Math.max(0,y+.13)*1.35)
    const warm=low*(1-n)
    if(morning){skyLight.r+=.05*warm;skyLight.g+=.028*warm;skyLight.b+=.06*warm}
    else{skyLight.r+=.045*warm;skyLight.g+=.01*warm;skyLight.b+=.024*warm}
    skyLight.r+=.011*n;skyLight.g+=.013*n;skyLight.b+=.025*n
    const grey=(skyLight.r+skyLight.g+skyLight.b)/3*(1-.25*gloom)
    skyLight.lerp(tint.setRGB(grey*.93,grey,grey*1.07),gloom*.85)
    return [y,n,gloom*.5,weather.cloud*.4,morning?.4*low*(1-n):0]
  }
  function update(){
    // Its own clock, as the island map and the walk count time differently.
    const now=performance.now()/1000
    t.value=now
    const look=light(),jump=far(look,cast)
    cast=look
    const b=weather.bolt
    if(b)bolt.value.set(b.angle,b.seed,b.seen?1:0,b.far)
    // The low sun changes the sky fastest, so it is repainted in finer steps.
    if(Math.abs(look[0]-height)>(Math.abs(look[0])<.25?.0015:.006)||jump>.09){paintAir(air);height=look[0]}
    if(began===undefined||jump>.09||now<began||now>began+period*3)restart(now)
    else{
      if(now>=began+period){
        strip(panoramas[2],2,done,tiles)
        panoramas=[panoramas[1],panoramas[2],panoramas[0]]
        blown+=period*speed()
        began+=period;done=0
        show()
      }
      const due=Math.min(tiles,Math.ceil((now-began)/period*tiles))
      if(due>done){strip(panoramas[2],2,done,due);done=due}
    }
    u.skyBlend.value=T.MathUtils.clamp((now-began)/period,0,1)
    if(far(look,wasBright)>.03&&(now-lookedAt>1.5||jump>.09)){
      reflections();wasBright=look;lookedAt=now
    }
  }
  function join(scene){scenes.add(scene);if(bright)scene.environment=bright.texture}
  const made={update,look,join}
  engines.set(renderer,made)
  return made
}

export function skyDome(scene,renderer){
  const sky=engine(renderer)
  const dome=new T.Mesh(new T.SphereGeometry(400,40,24),sky.look({},{value:scene.fog?.color??new T.Color('#bfd9e6')}))
  dome.renderOrder=101
  dome.frustumCulled=false
  scene.add(dome)
  sky.join(scene)
  return camera=>{
    dome.position.copy(camera.position)
    sky.update()
  }
}
// The same light without the dome, for a scene seen from above. Call the
// result once a frame, after setting sunlight and evening.
export function environmentFor(scene,renderer){
  const sky=engine(renderer)
  sky.join(scene)
  return sky.update
}
