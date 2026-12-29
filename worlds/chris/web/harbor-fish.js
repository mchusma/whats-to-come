import * as T from './vendor/three.js'
import {fishShape} from './reef-fish.js'
import {evening} from './daylight.js'

// The dock looks down onto two shoals. Flight and ripples share one clock
// and the same elliptical route, including where a fish left the water.
const route=`
  uniform float clock;
  const float tau=6.2831853;
  vec2 course(float t,float i,float offset){
    float a=.923*t+i*2.399+.095*sin(i*4.416);
    float r=1.+offset;
    return vec2(4.597*sin(a)*r,2.611*cos(a)*r+sin(i*3.73)*.792);
  }
  float info(float i){return mod(.49+i*.6493,1.);}
  float duration(float i){return .747+.317*info(i);}
  float phase(float i){return mod(clock+sin(i*7.6)*.297-i*.478,2.139+.438*floor(i*.064));}
`
const fragmentShader=`
  uniform float nightfall;
  varying vec3 tint;
  varying vec2 pattern;
  varying vec3 rest;
  varying float bead,gloss;
  void main(){
    vec3 color=tint;
    if(pattern.x<2.){
      float stripe=1.-smoothstep(.079,.129,abs(abs(pattern.x-.053)-.306));
      color=mix(color,vec3(1.,.974,.777),stripe);
      // Wet scales: fine rows that catch the light and fade with distance.
      vec2 q=rest.xy*vec2(26.,30.);q.x+=.5*mod(floor(q.y),2.);
      float fine=1.-smoothstep(.2,.7,max(fwidth(q.x),fwidth(q.y)));
      color*=1.+fine*.16*(length(fract(q)-.5)-.38);
      color+=.22*gloss*vec3(1.,.95,.84);
      color=mix(color,vec3(.007,.011,.031),step(.5,bead));
    }
    gl_FragColor=vec4(color*mix(1.,.43,nightfall),1.);
    #include <colorspace_fragment>
  }`
function release(parent){
  const clock={value:0}
  const school=new T.Group()
  school.position.set(.741,-.83,-46.275)
  parent.add(school)
  const count=32
  function batch(geometry,vertexShader){
    const shader=new T.ShaderMaterial({uniforms:{clock,nightfall:evening.nightfall},
      side:T.DoubleSide,vertexShader:route+'\nvarying vec3 tint,rest; varying vec2 pattern; varying float bead,gloss;\n'+vertexShader,fragmentShader})
    const mesh=new T.InstancedMesh(geometry,shader,count)
    mesh.boundingSphere=new T.Sphere(new T.Vector3(),9.603)
    school.add(mesh)
  }
  batch(fishShape(3),`
    attribute float part;
    void main(){
      float i=float(gl_InstanceID);
      float f=phase(i),span=duration(i);
      if(f>span+.081){gl_Position=vec4(2.,0.,0.,1.);return;}
      vec2 xz=course(clock,i,.109*sin(i*3.));
      vec2 direction=course(clock+.012,i,.109*sin(i*3.))-xz;
      float velocity=4.9*(.5*span-f);
      vec3 tangent=normalize(vec3(direction.x,.012*velocity,direction.y));
      vec3 side=normalize(cross(tangent,vec3(0.,1.,0.)));
      vec3 up=cross(side,tangent);
      vec3 point=position;
      point.z+=sin(clock*19.+i+.918*point.x)*.297*smoothstep(.05,1.34,-point.x);
      float size=.215+info(i)*.127;
      vec3 world=vec3(xz.x,2.45*f*(span-f)-.043,xz.y)+mat3(tangent,up,side)*point*size;
      vec3 sky=mix(vec3(.12,.26,.32),vec3(.86,.27,.04),step(.597,info(i)));
      pattern=position.xy;
      rest=position;
      bead=step(4.5,part);
      tint=mix(vec3(1.,.962,.709),sky,smoothstep(-.343,-.011,position.y));
      float lit=(mat3(tangent,up,side)*normal).y;
      tint*=.8+.33*lit;gloss=pow(max(0.,lit),6.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
    }`)
  const ripple=new T.RingGeometry(.786,1,19)
  batch(ripple,`
    void main(){
      float i=float(gl_InstanceID);
      float f=phase(i);
      float age=f>=duration(i)?f-duration(i):f;
      if(age>.595){gl_Position=vec4(2.,0.,0.,1.);return;}
      vec2 point=course(clock-age,i,.109*sin(i*3.));
      float w=1.-age*1.673;
      point+=normalize(position.xy)*(1.-w*(1.-length(position.xy)))*(.096+age*.918);
      vec3 world=vec3(point.x,.011,point.y);
      pattern=vec2(3.);
      rest=vec3(0.);bead=0.;gloss=0.;
      tint=mix(vec3(.09,.58,.706),vec3(.891,1.,1.),w);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
    }`)
  return {school,clock}
}

export function harborFish(parent){
  let fish
  return (t,planted)=>{
    if(!planted&&!fish)return
    fish??=release(parent)
    fish.school.visible=!!planted
    fish.clock.value=t
  }
}
