import * as T from './vendor/three.js'
import {marineLife} from './reef-fish.js'
import {clayNoise,claySurface} from './clay.js'

const tau=Math.PI*2
const noise=i=>{const q=Math.sin(i*19.356+.41)*6711.812;return q-Math.floor(q)}
function ocean(clock,aspect){
  const mat=new T.ShaderMaterial({
    uniforms:{clock,aspect},depthWrite:false,depthTest:false,
    vertexShader:`
      varying vec2 tc;
      void main(){tc=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`
      varying vec2 tc;
      uniform float clock,aspect;
      void main(){
        float t=clock*.277;
        vec2 st=(tc-.5)*vec2(aspect,1.);
        float cloud=sin(2.5*st.x+tc.y)+.32*cos(st.x*5.217+1.24);
        float depth=smoothstep(-.13,1.08,tc.y+.061*cloud);
        vec3 color=mix(vec3(.002,.026,.098),vec3(.012,.45,.496),depth);
        vec2 local=st-vec2(.174,.611);
        float dist=length(local);
        color+=vec3(.117,.413,.247)*exp(-3.227*dist);
        color+=vec3(.37,.34,.292)*exp(-15.*dist);
        float theta=atan(local.x,-local.y);
        float ray=sin(theta*21.+t)+.46*sin(theta*47.-t*.63)+.24*sin(theta*105.+t*1.34);
        color+=vec3(.063,.153,.115)*max(0.,ray+.173)*depth*(1.-smoothstep(.159,1.413,dist));
        vec2 p=st*vec2(22.,10.)/(.61-st.y);
        float r=sin(p.x*.75+p.y*.62+t)+sin(p.y*.854+cos(p.x+t)-2.*t)+cos(p.y+p.x*.27);
        color+=vec3(.62,.931,.938)*smoothstep(1.56,2.28,r)*smoothstep(.801,1.03,tc.y);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  })
  const back=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  back.frustumCulled=false;back.renderOrder=-5
  return back
}

// The entire reef is static apart from the kelp weights. Each blade bends
// from its stem, and bends more in the crest of the current.
function garden(clock){
  const points=[],colors=[],bend=[],triangles=[],rgb=new T.Color(),pos=new T.Vector3()
  const vertex=(x,y,z,c,w=0,brightness=1)=>{
    points.push(x,y,z)
    rgb.set(c).multiplyScalar(brightness)
    colors.push(rgb.r,rgb.g,rgb.b);bend.push(w)
    return bend.length-1
  }
  function quad(a,b,c,d){triangles.push(a,b,c,b,d,c)}
  // Smooth balls of clay, squashed a little differently each time.
  function ball(detail){
    const raw=new T.IcosahedronGeometry(1,detail).getAttribute('position')
    const seen=new Map(),at=[],index=[]
    for(let j=0;j<raw.count;j++){
      pos.fromBufferAttribute(raw,j)
      const key=pos.toArray().map(q=>Math.round(q*1e3)).join()
      if(!seen.has(key)){seen.set(key,at.length);at.push(pos.clone())}
      index.push(seen.get(key))
    }
    return {at,index}
  }
  const boulder=ball(3),nub=ball(2)
  function stone(x,y,z,w,h,d,tint,angle,shape=boulder,lean=0){
    const c=Math.cos(angle),s=Math.sin(angle),start=bend.length
    for(const p of shape.at){
      const lump=1+.1*Math.sin(p.x*3.1+angle*7)+.09*Math.sin(p.y*3.7+p.z*2.9+angle*3)+.035*Math.sin(p.z*7.3+p.x*5.7+angle)
      const u=p.x*w*lump+lean*p.y*h,v=p.z*d*lump
      vertex(x+u*c-v*s,y+p.y*h*lump,z+v*c+u*s,tint,0,.85+.15*p.y)
    }
    for(const j of shape.index)triangles.push(start+j)
  }
  // A few rounded branches fanning out of one thumbed base.
  function coral(x,y,z,size,tint,k){
    for(let i=0;i<7;i++){
      const a=i*2.398+k,r=i?.5:0
      const h=size*(i?.46+.36*noise(k*3.7+i):1),w=size*(.2+.06*noise(i+k))
      const u=x+r*size*Math.sin(a),v=z+r*size*Math.cos(a)
      stone(u,y+h*.7,v,w,h,w,tint,Math.PI*.5-a,nub,i?.32:0)
      stone(u+.31*h*(i?Math.sin(a):0),y+h*1.58,v+.31*h*(i?Math.cos(a):0),w*1.17,w*1.05,w*1.17,tint,a,nub)
    }
  }
  function frond(x,y,z,h,i){
    const hue=['#23803d','#669b27','#548921','#237642','#90af39'][i%5]
    const count=Math.ceil(h*1.187)
    let stem=0
    for(let j=0;j<=count;j++){
      const v=j/count,a=i*4.817+v*5.191
      const u=x+(1.051-v*.25)*Math.sin(a)*v*1.96
      const w=z+.82*Math.cos(i+v*7.132)*v
      const r=.15-v*.085
      const y0=y+v*h
      // A rolled stem, five sides around.
      const ring=bend.length
      for(let l=0;l<5;l++){
        const f=l*tau/5
        vertex(u+r*Math.cos(f),y0,w+r*Math.sin(f),'#7c9a3a',v)
        if(j){const o=(l+1)%5;quad(stem+l,stem+o,ring+l,ring+o)}
      }
      stem=ring
      const a0=j*2.391+i*1.918
      const width=.255+noise(j*2.14+i)*.161
      const len=(1.276+noise(i*7.72+j)*1.491)*(.526+.511*Math.sin(v*2.71+.281))
      const dx=Math.sin(a0)*len,dz=Math.cos(a0)*len
      let k=0
      for(let l=0;l<=5;l++){
        const f=l*.2,rr=Math.sin(f*Math.PI)*width+.012
        const tx=u+dx*(f+.17*f*f),ty=y0+len*(1.14*f-.581*f*f+.039*Math.sin(l*2.72)),tz=w+dz*f
        const m=v+f*.186
        // Fat in the middle and rounded at both edges.
        const fat=.075*Math.sin(f*Math.PI)+.012,cx=Math.cos(a0)*rr,cz=-Math.sin(a0)*rr
        const shade=.86+.2*f
        const j0=vertex(tx+cx,ty+.22*rr,tz+cz,hue,m,shade)
        vertex(tx,ty+fat,tz,hue,m,shade)
        vertex(tx-cx,ty+.22*rr,tz-cz,hue,m,shade)
        vertex(tx,ty-fat*1.6,tz,hue,m,shade*.8)
        if(l)for(let e=0;e<4;e++)quad(k+(e+1)%4,k+e,j0+(e+1)%4,j0+e)
        k=j0
      }
    }
  }
  for(let i=0;i<=26;i++)for(let j=0;j<=15;j++){
    const a=vertex((i-13)*2.491,-5.533+.288*Math.sin(i*1.96+j)+.127*j,-3-j*2.381,'#d0b983',0,.84+.12*Math.cos(i*6.11-j))
    if(i&&j)quad(a-17,a-16,a-1,a)
  }
  for(let i=0;i<112;i++){
    const x=(noise(i+201)-.5)*49.631,z=-6.41-noise(i+335)*24.818
    const k=1+noise(i+101)*2.46
    const low=Math.abs(x)<4&&z>-16
    stone(x,-4.96,z,k,low?k*.346:k*1.19,k*.776,['#4f6358','#7e775e','#458064','#735f5a'][i%4],i*1.47)
    if(i%3===0&&!low)frond(x,-5,z,11.217+noise(i*2.173)*11.332,i)
  }
  for(const s of [-1,1]){
    for(let j=0;j<10;j++){
      const x=s*(5.7+noise(j*2.35+s)*4.4),z=-8.436-j*.763
      frond(x,-4.5,z,10.152+noise(j)*3.73,j+(s===1?301:417))
    }
    for(let j=0;j<16;j++){
      const x=s*(2.732+noise(26+j)*4.981),z=-6.32-noise(j+12)*5.09
      const y=-4.581+.626*Math.cos(j)
      stone(x,y-.719,z,2.35,1.872,1.791,'#3b6953',j)
      const tint=['#ec5b40','#ff9d75','#f0567a','#eda23f','#9b62cf'][j%5]
      if(j%4===3){
        // A brain coral: one big ball with smaller pads pushed into it.
        stone(x,y+.96,z,.86,.72,.8,tint,j)
        for(let i=0;i<6;i++)stone(x+.66*Math.sin(i*2.4),y+1.23+.13*Math.sin(i*5),z+.62*Math.cos(i*2.4),.31,.27,.31,tint,i,nub)
      }else coral(x,y+.72,z,.72+.5*noise(j+s*4),tint,j+(s>0?3:19))
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('bend',new T.Float32BufferAttribute(bend,1))
  g.setIndex(triangles)
  g.computeVertexNormals()
  return new T.Mesh(g,new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,uniforms:{clock},
    vertexShader:`
      attribute float bend;
      uniform float clock;
      varying vec3 albedo,place,n,rest,at;
      void main(){
        vec3 p=position;
        p.x+=bend*(.784*sin(.674*clock+.31*p.y+.76*p.z)+.28*sin(1.713*clock+.72*p.y));
        p.z+=bend*.41*sin(.836*clock+p.x);
        n=normalMatrix*normal;
        albedo=color;
        place=p;rest=position;
        at=(modelViewMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 albedo,place,n,rest,at;
      uniform float clock;
      ${clayNoise}${claySurface}
      void main(){
        vec3 N=normalize(n);
        if(!gl_FrontFacing)N*=-1.;
        // The relief belongs to the resting shape, so it sways along with it.
        vec3 clay=rest*2.7;
        float h=clayHeight(clay);
        N=clayNormal(at,N,h,.05);
        float sun=dot(N,normalize(vec3(.231,.804,.576)));
        float rim=1.-abs(dot(N,normalize(at)));
        float t=clock*.86;
        vec2 st=place.xz+vec2(.23,.46)*place.y;
        float wave=sin(st.y*2.63+t+cos(st.x*1.378+t))+cos(st.x*3.97-t+cos(st.y*2.68));
        float ray=pow(1.-smoothstep(.011,.29,abs(wave)),2.);
        vec3 result=clayColor(albedo,clay,h)*vec3(.639,1.079,1.098)*(.387+max(0.,sun)*.865+ray*.515);
        result+=vec3(.193,.24,.037)*max(0.,sun)*rim*rim;
        float depth=length(place);
        float light=smoothstep(-6.,14.,place.y);
        vec3 water=mix(vec3(.008,.091,.188),vec3(.017,.453,.483),light);
        gl_FragColor=vec4(mix(result,water,smoothstep(5.,36.,depth)*.968),1.);
        #include <colorspace_fragment>
      }`
  }))
}

function plankton(clock){
  const positions=[]
  for(let i=0;i<467;i++)positions.push(noise(i)*31-15,noise(i*3.8)*19-9.5,-2.41-25*noise(i*4.37))
  // Two scattered chains of rising bubbles join the suspended specks.
  for(let i=0;i<50;i++)positions.push((i%2?1:-1)*(.87+noise(i)*2.45),19*noise(i*3.56)-9.5,-5.2-4.67*noise(i*6.57))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock},blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock;
      varying float near,bubble;
      void main(){
        bubble=step(466.5,float(gl_VertexID));
        vec3 p=position;
        p.x+=sin(p.z+clock*.546)*.427;
        p.y=mod(p.y+12.+clock*(.14+.89*bubble+.043*cos(5.*position.x)),19.)-9.5;
        near=smoothstep(-22.,-3.,p.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=(1.37+near*(2.+1.22*sin(position.x*34.14)))*(1.+bubble*2.81);
      }`,
    fragmentShader:`
      varying float near,bubble;
      void main(){
        float d=length(gl_PointCoord-.5);
        float glint=1.-smoothstep(.032,.161,length(gl_PointCoord-vec2(.367,.219)));
        float rim=1.-smoothstep(.013,.082,abs(d-.394));
        float haze=(1.-smoothstep(.038,.5,d))*(.08+.417*near);
        gl_FragColor=vec4(.717,1.,.93,mix(haze,glint*.7+rim*.263,bubble));
      }`
  })
  return new T.Points(g,mat)
}
export function reefScene(renderer){
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(55,1,.32,120)
  const clock={value:0},aspect={value:1}
  const forest=garden(clock)
  scene.add(ocean(clock,aspect),forest,plankton(clock))
  const swim=marineLife(scene,clock)
  function paint(t,w,h){
    if(w/h!==eye.aspect){
      aspect.value=eye.aspect=w/h
      eye.updateProjectionMatrix()
    }
    forest.scale.x=Math.max(.367,Math.min(1,eye.aspect*.761))
    clock.value=t
    const fish=swim(t,eye,w,h)
    renderer.render(scene,eye)
    return fish
  }
  return {paint}
}
