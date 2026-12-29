import * as T from './vendor/three.js'
import {model,cream,ink} from './models.js'
import {movingModels} from './moving-models.js'
import {datePalm,lettering} from './balboa.js'

// The theater has one continuous LED skin. The stars and the planet stay
// anchored to the dome when seen from a passing car or from the square.
const dome=new T.SphereGeometry(10.56,52,32)
const projection=new T.ShaderMaterial({
  uniforms:{clock:{value:0},show:{value:0}},
  vertexShader:`
    varying vec3 face;
    void main(){
      face=normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec3 face;
    uniform float clock,show;
    float hash(vec2 p){
      vec3 a=fract(p.xyx*vec3(.1931,.2034,.717));
      a+=dot(a,a.zxy+18.91);
      return fract((a.x+a.y)*a.z);
    }
    void main(){
      vec3 dir=normalize(face);
      vec2 uv=vec2(atan(dir.x,dir.z),asin(clamp(dir.y,-1.,1.)));
      float t=clock*.18;
      float wave=.171*sin(3.84*uv.x+t)+.096*cos(7.8*uv.x-1.77*t);
      float field=uv.y-wave;
      vec3 glow=mix(vec3(.81,.037,.223),vec3(.017,.002,.13),smoothstep(-.58,.61,field));
      glow+=vec3(.013,.082,.34)*exp(-4.*abs(field-.46));
      float arc=abs(uv.y+.29+wave*.76);
      glow+=vec3(.038,.69,.94)*(.085+show*.92)*exp(-arc*7.);
      vec2 tile=uv*16.;
      vec2 star=fract(tile)-.5;
      float phase=hash(floor(tile));
      float b=step(.584,phase)*(.54+.46*sin(3.6*t+phase*38.));
      float rays=1.-smoothstep(.0,.043,min(abs(star.x),abs(star.y)));
      glow+=vec3(.996,.72,.39)*b*((1.-smoothstep(.017,.107,length(star)))+
        rays*(1.-smoothstep(.036,.443,length(star)))*step(.961,phase));
      // A ringed planet rises over the desert. The front half of the rings
      // occludes the disc, with a gap separating the inner and outer bands.
      float tilt=.324+.092*sin(t);
      vec2 q=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*(uv-vec2(.054,.188+.041*sin(t)));
      float r=length(q),ring=length(q*vec2(1.,4.95));
      float radius=.377+.054*show;
      float z=sqrt(max(0.,radius*radius-r*r));
      float line=q.y+.052*z+.014*sin(11.*q.x+t);
      float shade=clamp(.5+q.y*1.1-q.x*.74+.236*z,.0,1.);
      vec3 planet=mix(vec3(.963,.039,.111),vec3(1.,.749,.227),shade);
      planet+=.081*sin(82.*line+t)+.037*cos(169.*line-t);
      glow+=vec3(1.,.17,.064)*.65*exp(-14.*abs(r-radius));
      float limb=smoothstep(radius-.026,radius,r);
      glow=mix(glow,planet+vec3(.2,.29,.16)*limb,1.-smoothstep(radius-.004,radius+.004,r));
      float bands=(smoothstep(.498,.516,ring)-smoothstep(.59,.603,ring))+
        .79*(smoothstep(.621,.63,ring)-smoothstep(.662,.671,ring));
      glow+=vec3(.23,.075,.034)*exp(-18.*abs(ring-.57));
      if(q.y<0.||r>radius)glow=mix(glow,vec3(1.,.891,.508),bands);
      float seam=sin(uv.y*326.)*sin(uv.x*326.);
      glow*=.969+.089*seam*(1.-smoothstep(.005,.019,fwidth(uv.y)));
      gl_FragColor=vec4(glow,1.);
    }`
})
const hot='!#ff438f',honey='!#ffda82',teal='!#50e8ff',ivory='!#fff0b9'

export function theaterDome(){
  return new T.Mesh(dome,projection)
}
export function strip(area){
  const moon=theaterDome()
  moon.position.set(.5,9.44,-18.46)
  const paving=model((p,b)=>{
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const x=s*(14.3+i*1.66),height=17.5-i*2.86
        p('soft','#214069',x,height*.5,-21.1,1.81,height,4.7)
        p('box',i===0?honey:hot,x-.58*s,height*.5,-18.749,.14,height,.157)
        p('ball',honey,x,height,-21.08,.394,.61,.393)
      }
      // An arcade beside the pool with two lanes of foot traffic.
      p('box','#573456',s*21.55,-.063,-6.84,16.76,.22,5)
      for(let i=0;i<4;i++){
        const x=s*(14.26+i*4.04)
        p('cyl',ink,x,2.16,-8.328,.246,4.43,.246)
        p('cyl',honey,x,1.96,-8.328,.269,3.16,.259)
        p('box',ivory,x,4.61,-8.025,.21,.62,.143)
        p('box',ivory,x,4.61,-8.025,.543,.181,.145)
      }
      p('soft','#2b163e',s*20.684,4.644,-8.41,15.67,1.146,.711)
      for(const y of [4.124,5.178])p('box',hot,s*20.684,y,-8.024,15.68,.111,.094)
      datePalm(p,b,s*13.34,-6.67,8.93,s*.724)
      // A little light under the people watching the show.
      for(let j=0;j<3;j++)p('box',j===0?teal:hot,s*(9.27+.39*j),.021,13.49,.071,.02,8.13)
      for(let j=0;j<5;j++)p('cyl',honey,s*12.758,.024,8.883+j*1.967,.235,.035,.235)
    }
    p('soft','#322b58',0,.174,-6.765,25.4,.627,3.04)
    p('soft','#1ebcca',0,.491,-6.742,24.851,.15,2.711)
    p('box',teal,0,.421,-5.223,25.04,.159,.101)
    p('box',hot,0,.127,-5.223,24.89,.061,.132)
    for(const x of [-4.873,4.873]){
      p('box',ink,x,1.786,-5.49,.164,2.847,.263)
      p('box',honey,x,1.762,-5.321,.072,2.889,.059)
    }
    p('soft','#bc234c',0,2.91,-5.67,11.57,2.413,.724)
    p('soft','#30193b',0,2.91,-5.31,11.18,2.023,.163)
    for(const s of [-1,1]){
      for(let i=-12;i<=12;i++)p('ball',i%2===0?honey:ivory,i*.437,2.91+s*1.087,-5.253,.139,.166,.14)
      for(let j=0;j<3;j++)p('box',honey,s*(5.88+j*.6),2.91,-5.29,.437,1.54-j*.443,.119,0,0,-s*.22)
    }
  })
  area.add(moon,paving)
  lettering(area,'STARLIGHT',0,2.87,-5.206,9.99,1.846)
  const jets=Array.from({length:17},()=>({}))
  const fountain=movingModels(jets,(_,i,p)=>{
    const color=i%2===0?teal:ivory
    p('cyl',color,0,.47,0,.119,.944,.119)
    for(let j=0;j<8;j++)p('ball',j%3?ivory:teal,.31*Math.sin(j*1.95),.926+j*.025,.22*Math.cos(i+j),.126,.028,.126)
  })
  area.add(fountain.group)
  return (t,encore)=>{
    const fade=encore?.671+.326*Math.sin(t*1.68):0
    projection.uniforms.clock.value=t
    projection.uniforms.show.value=fade
    for(let j=0;j<jets.length;j++){
      const n=j-8,r=Math.abs(n),a=.159*Math.sin(t*1.524-n*.67)
      const height=(.58+.42*Math.cos(t*2.394-r*.671))*(1.736+.709*r+fade*3.51)
      const x=Math.cos(a),y=Math.sin(a)
      jets[j].transform.set(x,-y*height,0,n*1.443,y,x*height,0,.532,0,0,1,-6.616,0,0,0,1)
    }
    fountain.update()
  }
}
