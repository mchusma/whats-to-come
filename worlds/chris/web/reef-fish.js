import * as T from './vendor/three.js'
import {clayNoise,claySurface} from './clay.js'
import {clayRolls} from './moving-models.js'

// A plump body rolled from tail to nose, with fat fins thumbed on. Fins
// share their root with the body and bend more toward the flexible tips.
// Parts: 0 body, 1 tail, 2 back and belly, 3 side fins, 4 face, 5 bead eyes.
export function fishShape(species){
  const {roll,bud,geometry}=clayRolls()
  const deep=species===2,slim=species===1,tiny=species===3
  const sides=tiny?12:20
  const body=['#ff771d','#16bfa8','#3247a0','#76c9e2'][species]
  const dark=['#e2431c','#0a7f98','#8a58d0','#2b86b4'][species]
  const light=['#ffcc3d','#b9ffee','#53e2fe','#bcf6ff'][species]
  const h=deep?.79:slim?.44:tiny?.43:.63
  const w=deep?.37:slim?.34:tiny?.33:.46
  const profile=tiny?[[-1,.004],[-.94,.2],[-.62,.52],[-.25,.86],[.2,1],[.58,.89],[.85,.6],[.97,.28],[1,.004]]:
    [[-1.02,.004],[-.98,.17],[-.8,.27],[-.5,.62],[-.25,.87],[.04,1],[.36,.99],[.62,.86],[.82,.64],[.95,.39],[1.02,.18],[1.035,.004]]
  roll(profile.map(([x,f])=>[x,h*(.089*Math.cos(3*x)-.029),0,w*f,h*f,body]),0,sides)
  const fin=(from,to,thick,wide,tone,piece,options={})=>
    bud(from,to,thick,wide,tone,{piece,sides:tiny?8:14,rings:tiny?6:10,...options})
  const edge=deep?.68:slim?.54:.6
  for(const s of [-1,1]){
    fin([-.8,.02*s,0],[-1.56,edge*s,0],.1,slim?.17:.215,dark,1,{taper:.42,bow:[-.07,-.1*s,0],tip:light})
    if(tiny){
      bud([.51,.1,s*.245],[.71,.1,s*.225],.085,.1,'#11131c',{piece:5,sides:8,rings:5})
      continue
    }
    // Overlapping pads run down the back and belly like a pinched seam.
    const crest=deep?.5:slim?.2:.32
    for(let j=0;j<4;j++){
      const x=.46-j*.31,f=[.86,.95,.83,.55][j]*(s>0?1:.96)
      const tall=crest*[.72,1,.96,.7][j]*(s>0?1:.74)
      fin([x,s*h*f*.8,0],[x-.17-.13*j*crest,s*(h*f+tall),0],.105,.205,j%2?dark:body,2,
        {taper:.12,tip:s>0?light:j%2?dark:body})
    }
    fin([.29,-.07,s*w*.8],[-.32,-.25,s*(w+.33)],.17,.075,dark,3,
      {taper:.38,wide:[0,1,0],tip:light,bow:[0,.05,s*.06]})
    // Lips, a pressed cheek, and a shiny bead with a dab of white.
    fin([.93,-.075+.052*s,0],[1.115,-.075+.047*s,0],.12,.062,s>0?dark:light,4)
    const z=w*.8
    fin([.36,-.13,s*(w*.9)],[.55,-.15,s*(w*.87)],.045,.1,light,4)
    fin([.45,.1,s*z],[.73,.1,s*(z-.035)],.07,.148,'#fff6df',4)
    fin([.5,.1,s*(z+.055)],[.71,.105,s*(z+.035)],.087,.108,'#11131c',5)
    fin([.622,.15,s*(z+.125)],[.672,.15,s*(z+.115)],.022,.026,'#ffffff',4)
  }
  return geometry()
}

function scales(clock,kind=3){
  return new T.ShaderMaterial({
    uniforms:{clock,kind:{value:kind}},
    vertexShader:`
      attribute vec3 dye;
      attribute float part;
      varying vec3 base,N,local,at;
      varying float trim,dist,species;
      uniform float clock,kind;
      void main(){
        vec3 p=position,n=normal;
        #ifdef USE_INSTANCING
          float seed=float(gl_InstanceID)*.938;
          species=3.;
        #else
          float seed=kind;
          species=seed;
        #endif
        // The body is posed on twos. Its path through the water stays smooth.
        float t=floor(clock*12.)/12.*(species>2.5?7.:4.813)+seed*4.;
        float flex=smoothstep(.42,2.017,.687-p.x);
        float beat=sin(t+1.73*p.x);
        p.z+=flex*flex*beat*.351;
        n.x-=n.z*flex*beat*.447;
        if(part==3.)p.z+=sign(p.z)*smoothstep(.004,.699,.494-p.x)*.089*sin(t);
        vec4 world=vec4(p,1.);
        #ifdef USE_INSTANCING
          world=instanceMatrix*world;
          n=mat3(instanceMatrix)*n;
        #endif
        vec4 eye=modelViewMatrix*world;
        N=normalize(normalMatrix*n);
        local=position;
        base=dye;
        trim=part;
        dist=-eye.z;
        at=eye.xyz;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 base,N,local,at;
      varying float trim,dist,species;
      uniform float clock;
      ${clayNoise}${claySurface}
      void main(){
        vec3 p=local;
        vec3 n=normalize(N);
        vec3 c=base;
        vec3 clay=p*4.6+species*13.;
        float h=clayHeight(clay);
        if(trim==0.){
          // Markings are flat strips pressed on, so each one has an edge.
          float wobble=.035*sin(9.*p.y+4.*p.x)+.02*sin(23.*p.y);
          float strip=0.;
          vec3 mark=c;
          if(species<.5){
            float x=p.x+wobble;
            strip=max(smoothstep(.115,.075,abs(x-.24)),smoothstep(.105,.065,abs(x+.42)));
            mark=vec3(1.,.87,.62);
          }else if(species<1.5){
            strip=smoothstep(.074,.04,abs(p.y-.02+wobble-.05*cos(p.x*2.8)));
            strip=max(strip,smoothstep(.05,.02,abs(p.y-.23+wobble)));
            strip*=smoothstep(.45,.4,p.x);
            mark=vec3(.89,.94,.23);
          }else if(species<2.5){
            float x=p.x+wobble+.12*p.y;
            strip=max(smoothstep(.085,.05,abs(x-.29)),max(smoothstep(.1,.065,abs(x+.03)),smoothstep(.085,.05,abs(x+.36))));
            mark=vec3(.56,.8,.97);
          }else mark=c;
          float belly=smoothstep(.12,.17,-p.y+.03*sin(p.x*7.))*(species>2.5?1.:.0);
          c=mix(c,mark,strip);
          c=mix(c,vec3(.95,.9,.74),belly);
          c=mix(c,c*vec3(1.1,1.12,1.02)+.03,smoothstep(.1,.55,-p.y));
          h+=strip*.9;
        }
        float shiny=step(4.5,trim);
        n=clayNormal(at,n,h,.026*(1.-shiny));
        c=mix(clayColor(c,clay,h),c,shiny);
        float key=dot(n,normalize(vec3(.279,.786,.61)));
        float rim=pow(1.-clamp(n.z,0.,1.),2.);
        vec3 paint=c*mix(vec3(.4,.45,.67),vec3(1.33,1.25,1.14),smoothstep(-.75,.8,key));
        paint+=rim*vec3(.09,.25,.26)*smoothstep(-.71,.763,key);
        paint+=vec3(.7,.91,.93)*(pow(max(key,0.),9.)*.075+shiny*pow(max(key,0.),40.)*.6);
        paint=mix(paint,vec3(.024,.314,.419),smoothstep(9.,46.,dist));
        gl_FragColor=vec4(paint,1.);
        #include <colorspace_fragment>
      }`
  })
}

export function marineLife(scene,clock){
  const targets=[0,1,2].map(i=>{
    const fish=new T.Mesh(fishShape(i),scales(clock,i))
    scene.add(fish)
    return {fish,x:0,y:0,size:0}
  })
  const shoal=new T.InstancedMesh(fishShape(3),scales(clock),124)
  shoal.frustumCulled=false
  shoal.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(shoal)
  const probe=new T.Vector3(),temp=new T.Object3D()
  const seed=Array.from({length:shoal.count},(_,i)=>{
    const a=i*2.399,r=.847+.725*Math.cos(i*1.727)
    return [5*Math.sin(i*7.71),1.21*r*Math.sin(a),1.412*r*Math.cos(a),.251+.077*Math.sin(i*3.928)]
  })
  return function swim(t,eye,w,h){
    const aspect=w/h
    const scale=Math.min(1,aspect*.881+.12)
    const frame=Math.tan(eye.fov*Math.PI/360)
    for(let i=0;i<targets.length;i++){
      const q=targets[i],fish=q.fish
      const a=[-.53,1.996,3.884][i]+t*(.223+i*.039)
      const z=7.614+1.087*Math.cos(a)+.486*i
      const x=(.686-.269*Math.max(0,1-aspect))*Math.sin(a)
      const y=.439-i*.384+.056*Math.sin(a*2.253+i)
      fish.position.set(x*frame*z*aspect,y*frame*z,-z)
      fish.scale.setScalar((i===2?.976:1.119)*scale)
      const turn=Math.atan2(-.288*Math.sin(a),Math.cos(a))
      fish.rotation.set(-.116*Math.sin(t*1.733+i),turn,.086*Math.cos(t*1.472+i),'YXZ')
      probe.set(-.153,0,0)
      fish.localToWorld(probe).project(eye)
      q.x=(probe.x+1)*w*.5
      q.y=(1-probe.y)*h*.5
      q.size=fish.scale.x*1.492*h/(frame*z)
    }
    for(let i=0;i<shoal.count;i++){
      const [x,y,z,k]=seed[i],j=Math.floor(i/31)
      const a=t*(.157+j*.0294)+j*5.098+.041*x
      temp.position.set(12*Math.sin(a)+x,5.533-j*3.417+y+.846*Math.sin(a*2.17+x*.36),-18.741-5.714*Math.cos(a)+z-j)
      temp.scale.setScalar(k)
      temp.rotation.set(.027*Math.cos(i+t),Math.atan2(-.491*Math.sin(a),Math.cos(a)),.179*Math.cos(t*2+i),'YXZ')
      temp.updateMatrix();shoal.setMatrixAt(i,temp.matrix)
    }
    shoal.instanceMatrix.needsUpdate=true
    return targets
  }
}
