import * as T from './vendor/three.js'
import {evening,sunlight} from './daylight.js'
import {clayNoise,claySurface} from './clay.js'
import {model} from './models.js'
import {datePalm,lettering,sailboat,flowers} from './balboa.js'
import {reflectable} from './reflection.js'
import {kiteField,leadKite} from './street-life.js'

const pi=Math.PI,tau=2*pi
const paper='#fff9d8',red='#ed3934',mint='#06ada0',gold='#ffad13',wood='#754934',ink='#184259'
const cloth=[red,mint,'#824bc6',gold,'#0082d1','#da267b',mint,red,gold,'#834eb3']

// Tether, clay panels and tails all get the same displacement at the knot.
// The loose ends have an additional travelling ripple, strongest at the tip.
function sails(area){
  const triangles=[],lines=[]
  const v=(x,y,z,u,seed,r,tail,c)=>[x,y,z,u,seed,r,tail,c]
  for(const [i,[x,z,dx,h,d,k]] of kiteField.entries()){
    const base=2.147-(z-18)*.054
    const end=[x+dx,h,z+d]
    const node=(a,b,c,color,tail=0)=>v(end[0]+a*k,h+b*k,end[2]+c*k,1,i,a,tail,color)
    const accent=cloth[i],edge=cloth[(i+3)%cloth.length]
    const cord=u=>v(x+dx*u,base+(h-base)*u-2.401*Math.sin(pi*u),z+d*u,u,i,0,0,paper)
    for(let j=0;j<14;j++)lines.push(cord(j/14),cord((j+1)/14))
    // Everything is thick, with rounded edges and its own normals.
    const solid=(points,index)=>{
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(q=>q.slice(0,3)),3))
      g.setIndex(index);g.computeVertexNormals()
      const n=g.attributes.normal
      for(const j of index){
        const [x,y,z,c,tail]=points[j]
        triangles.push([...node(x,y,z,c,tail),n.getX(j),n.getY(j),n.getZ(j)])
      }
    }
    // A pad follows an outline, bulges on both faces and overlaps its
    // neighbor a little, like pieces pressed together by hand.
    const pad=(outline,fat,color,tail=0)=>{
      const mid=[0,1,2].map(k=>outline.reduce((sum,q)=>sum+q[k],0)/outline.length)
      const [p,q,w]=outline.map(o=>new T.Vector3(...o))
      const up=q.clone().sub(p).cross(w.clone().sub(p)).normalize()
      const rim=[],n=outline.length*4
      for(const [j,from] of outline.entries())for(let l=0;l<4;l++){
        const to=outline[(j+1)%outline.length],f=l*.25
        const round=1.05-.09*Math.abs(f-.5)*2
        rim.push(from.map((o,k)=>mid[k]+(o+(to[k]-o)*f-mid[k])*round))
      }
      const points=[],index=[]
      for(const [scale,lift] of [[0,1],[.55,.94],[.88,.64],[1,0],[.88,-.64],[.55,-.94],[0,-1]])
        for(const o of rim)points.push([...o.map((c,k)=>mid[k]+(c-mid[k])*scale+up.getComponent(k)*fat*lift),color,tail])
      for(let j=0;j<6;j++)for(let k=0;k<n;k++){
        const a=j*n+k,b=j*n+(k+1)%n
        if(j)index.push(a,a+n,b)
        if(j<5)index.push(b,a+n,b+n)
      }
      solid(points,index)
    }
    for(const s of [-1,1]){
      const a=s*2.162
      pad([[0,2.169,.19],[a,.424,.525],[0,0,-.413]],.27,edge)
      pad([[0,0,-.413],[a,.424,.525],[a*.722,-.543,.421]],.24,paper)
      pad([[0,0,-.413],[a*.722,-.543,.421],[0,-3.052,.26]],.27,accent)
      for(const [size,fat,color] of [[.4,.26,paper],[.2,.34,ink]])
        pad(Array.from({length:8},(_,j)=>[s*.72+Math.cos(j*tau/8)*size,.68+Math.sin(j*tau/8)*size,-.09]),fat,color)
    }
    // The tail is rolled beads with a pinched bow between every few.
    for(let j=0;j<19;j++){
      const fat=.155-j*.0035,points=[],index=[],color=j%3<2?accent:paper
      for(let l=0;l<5;l++)for(let k=0;k<6;k++){
        const f=l/4,r=fat*(.35+.65*Math.sin(f*pi)),q=k*pi/3,at=j+f*1.06
        points.push([r*Math.cos(q),-3.05-at*.284,.26+.18*at+r*Math.sin(q),color,at*.284])
        if(l){
          const o=l*6+k,next=l*6+(k+1)%6
          index.push(o-6,next-6,o,next-6,next,o)
        }
      }
      solid(points,index)
      if(j%5===3)for(const s of [-1,1]){
        const y=-3.05-j*.284,z=.26+j*.18
        pad([[0,y,z],[s*.6,y+.27,z],[s*.56,y-.27,z]],.1,edge,j*.284)
      }
    }
  }
  const clock={value:0},bank={value:0},flying={value:0}
  const fleet=kiteField.map(()=>new T.Vector3())
  const knots=kiteField.map(([x,z,dx,h,d])=>new T.Vector3(x+dx,h,z+d))
  for(const data of [triangles,lines]){
    const cord=data===lines
    const xyz=[],moves=[],dye=[],normals=[],color=new T.Color()
    for(const [x,y,z,u,i,r,tail,tone,nx=0,ny=1,nz=0] of data){
      normals.push(nx,ny,nz)
      xyz.push(x,y,z);moves.push(u,i,r,tail)
      color.set(tone)
      dye.push(color.r,color.g,color.b)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geometry.setAttribute('moves',new T.Float32BufferAttribute(moves,4))
    geometry.setAttribute('dye',new T.Float32BufferAttribute(dye,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    const material=new T.ShaderMaterial({
      uniforms:{...evening,coastSun:{value:sunlight},clock,bank,flying,fleet:{value:fleet},knots:{value:knots}},transparent:cord,depthWrite:!cord,
      vertexShader:`
        attribute vec4 moves;
        attribute vec3 dye;
        varying vec3 tone,rest,N,at;
        uniform float clock,bank,flying;
        uniform vec3 fleet[${fleet.length}],knots[${fleet.length}];
        void main(){
          float f=moves.y*4.174;
          float u=moves.x,t=clock,r=moves.z,tail=moves.w;
          vec3 p=position;
          float w=sin(f+t*.748);
          p.x+=u*(2.869*w+1.024*sin(t*1.26))+.381*tail*sin(.417*tail-2.167*t+f);
          p.y+=u*(1.426*cos(f+.887*t)+.248*r*w)+.092*tail*sin(t*3.113-tail*1.587+f);
          p.z+=u*(.625*sin(.527*t)+.383*r*w)+.124*tail*cos(t*1.96-tail*.723+f);
          tone=dye;
          vec3 n=normal;
          rest=position-knots[int(moves.y)]+moves.y*7.;
          if(flying>0.){
            int j=int(moves.y);
            bool leader=j==${leadKite};
            vec3 offset=position-knots[j];
            float angle=leader?bank:bank*.553+.146*w;
            float c=cos(angle),s=sin(angle);
            vec3 move=fleet[j]-knots[j];
            if(u<1.){
              p=position+move*u;
            }else{
              offset.xy=mat2(c,s,-s,c)*offset.xy;
              n.xy=mat2(c,s,-s,c)*n.xy;
              offset.x+=tail*(.39*sin(.746*tail-2.81*t+f)+angle*.77);
              offset.z+=.271*r*w+.14*tail*sin(2.*t+r);
              p=fleet[j]+offset*(leader?.774:.627);
              if(max(dye.r,max(dye.g,dye.b))<.12){
                // The pupils stay dark on every kite.
              }else if(leader){
                tone=dye.g>.603?vec3(1.,.947,.753):dye.g>.126?vec3(1.,.36,.009):vec3(.918,.031,.012);
              }else if(dye.r>.7&&dye.g<.092&&dye.b<.12){
                tone=vec3(.826,.071,.511);
              }
            }
          }
          N=normalMatrix*n;
          vec4 eye=modelViewMatrix*vec4(p,1.);
          at=eye.xyz;
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:`
        varying vec3 tone,rest,N,at;
        uniform vec3 coastSun;
        uniform float afterglow,nightfall;
        ${clayNoise}${claySurface}
        void main(){
          vec3 c=tone;
          ${cord?'':`
            vec3 clay=rest*3.;
            float h=clayHeight(clay);
            vec3 n=clayNormal(at,normalize(N),h,.055);
            float sun=dot(n,(viewMatrix*vec4(coastSun,0.)).xyz);
            float up=dot(n,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);
            c=clayColor(c,clay,h)*(.72+.34*smoothstep(-.6,.9,sun)+.1*up);
            c+=vec3(1.,.9,.7)*.05*pow(max(0.,n.z),6.);
          `}
          gl_FragColor=vec4(c*mix(vec3(1.),vec3(1.276,.709,.512),afterglow)*(1.-.32*nightfall),${cord?'.571':'1.'});
          #include <colorspace_fragment>
        }`
    })
    const sheet=cord?new T.LineSegments(geometry,material):new T.Mesh(geometry,material)
    sheet.userData.disposeMaterial=sheet.userData.disposeGeometry=true
    sheet.frustumCulled=false
    area.add(sheet)
  }
  const pilot={profile:6,width:1,shade:0,seed:.494,pose:'reel',pace:0,gait:0,stature:1}
  function update(t,run){
    clock.value=t;pilot.active=!!run?.flight;flying.value=pilot.active?1:0
  }
  // Aim at the true center of the fabric. Intersect a screen ray with
  // each sail's depth, retaining a single draw call for the whole flock.
  function view(run,aspect){
    const [x,z]=kiteField[leadKite]
    const eye=new T.Vector3(x,3.27,z-15.28),target=new T.Vector3(x,10.64,z+22)
    const ahead=target.clone().sub(eye).normalize()
    const half=Math.tan(43*pi/360)
    const spread=Math.min(.082,.093/aspect)
    bank.value=run.bank
    pilot.angle=(.5-run.x)*1.408
    for(const [i,knot] of fleet.entries()){
      const j=i-leadKite,rank=Math.abs(j),side=Math.sign(j)
      const strength=j===0?1:T.MathUtils.smoothstep(run.formation,rank-.959,rank+.723)
      const phase=run.t*1.92+i*2.19
      const freeX=.5-j*.095+.016*Math.cos(phase*.553)
      const freeY=.283+.127*Math.sin(7.423*i)+.044*Math.cos(phase)
      const xx=T.MathUtils.lerp(freeX,run.x-side*(rank+(aspect<.71?.714:.506))*spread,strength)
      const yy=T.MathUtils.lerp(freeY,run.y+rank*.051+.014*Math.cos(phase),strength)
      const depth=36+rank*6.164
      const dy=(1-2*yy)*half
      const scale=depth/(ahead.z-dy*ahead.y)
      knot.set(x+(1-2*xx)*aspect*half*scale,eye.y+(ahead.y+dy*ahead.z)*scale,eye.z+depth)
    }
    return [eye,target]
  }
  return {update,view,pilot}
}

export function ventura(area){
  const club=sails(area)
  const hut=model((p,b)=>{
    const x=-12.893,z=21.436
    p('frontage',mint,x,1.758,z,7.92,3.91,4.629)
    p('pane',ink,x,1.86,z-2.322,6.94,2.807,.218)
    p('boards',wood,x,1.311,z-2.715,8.133,.217,1.245)
    p('hip',red,x,4.564,z,9.641,1.762,6.27)
    p('soft',ink,x,4.175,z-3.122,7.971,1.189,.276)
    for(let i=-5;i<=5;i++)p('box',i%2?red:paper,x+i*.754,3.296,z-3.379,.759,.172,2.337,-.295)
    for(let i=0;i<9;i++){
      const u=x+(i-4)*.651
      p('cyl',cloth[i],u,1.664,z-3.077,.362,.667,.371)
      p('cyl',paper,u,2,z-3.077,.438,.064,.421)
    }
    for(const s of [-1,1]){
      datePalm(p,b,s*17.762,19.413,9.884,2.57*s,-.078)
      datePalm(p,b,s*24.812,20.485,10.456,-s*2.889,-.14)
      for(let i=0;i<3;i++)flowers(p,s*(16.6+2.33*i),18.793,-.042,1.194)
    }
    for(let j=0;j<5;j++)sailboat(p,b,-39+18.487*j,91.81+8.816*Math.sin(j*4.651),.627+.43*Math.sin(j*.87),cloth[j])
    for(let j=0;j<16;j++)p('leaf','#5b9578',-124+j*14,1.213,122.135+5.14*Math.sin(j),31.293,7.13+Math.sin(j*.37)*7.227,29.916,0,j)
  })
  lettering(hut,'KITE CLUB',-12.893,4.177,18.16,6.202,1.332,true)
  reflectable(hut);area.add(hut)
  return club
}
