// The city floor: a stone sunflower set into the plaza, paved lanes with small
// lights along them, lawns, and canals between stone banks.
import {T,sculpt,mix,smooth,tau,polar,colors} from './kit.js'
import {daylight} from '../web/daylight.js'
import {neighbors,toward} from '../../../shared/lands.js'

export const roads=neighbors('chris').map(id=>toward('chris',id))
// How far a spot is from the middle of the nearest road.
export const roadGap=(x,z)=>Math.min(...roads.map(([u,v])=>x*u+z*v>0?Math.abs(x*v-z*u):Math.hypot(x,z)))
export const bloom=[0,-46],pool=12
// Lanes from the plaza to the four gardens.
export const lanes=[46,90,125,207,346]
// South of this the ground is sand and sea, so lanes and lawns stop here.
export const beach=39.6
export const laneEnd=a=>{const s=Math.sin(a*Math.PI/180);return s>0?Math.min(66,beach/s):66}
// The road north parts round the tower and its pool. Two small bridges carry it over the canals.
export const ringRoad=17
// The canal runs in two arms from the pool. `t` is 0 at the pool, 1 at the end.
export const canal=(side,t)=>{
  const f=mix(9,51,t),r=37-5.6*smooth(12,27,f),a=f*Math.PI/180
  return [side*Math.sin(a)*r,-Math.cos(a)*r]
}

export const bridges=[-1,1].map(k=>{let best=0,near=9;for(let i=0;i<=200;i++){const [x,z]=canal(k,i/200),g=Math.abs(Math.hypot(x-bloom[0],z-bloom[1])-ringRoad);if(g<near){near=g;best=i/200}}return {side:k,t:best,at:canal(k,best)}})
const nearBridge=(x,z,d)=>bridges.some(({at:[u,v]})=>Math.hypot(x-u,z-v)<d)

// Cut stone in five colours with brass between, on top of the game's paving.
function inlay(){
  const m=daylight('paving'),was=m.onBeforeCompile
  m.customProgramCacheKey=()=>'chris plaza'
  m.onBeforeCompile=(s,r)=>{
    was.call(m,s,r)
    s.vertexShader='varying vec2 plazaSpot;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplazaSpot=position.xz;')
    s.fragmentShader='varying vec2 plazaSpot;\n'+s.fragmentShader.replace('float roughnessFactor=coarse;',`
      vec2 q=plazaSpot;
      float r=length(q),a=atan(q.y,q.x),e=max(.015,fwidth(r)*.8),grit=dot(diffuseColor.rgb,vec3(.33))/.46;
      #define NEAR(d,w) (1.-smoothstep(w-e,w+e,abs(d)))
      float w=.5+.5*cos(a*12.),w2=1.-w,leaf=9.+7.2*pow(w2,.62),pet=4.6+6.2*pow(w,.6);
      float inLeaf=1.-smoothstep(leaf-e,leaf+e,r),inPetal=1.-smoothstep(pet-e,pet+e,r),eyeOf=1.-smoothstep(3.7-e,3.7+e,r);
      // Each piece of stone is a little different from the next.
      float ring=floor(r/.9),piece=fleck(vec2(ring,floor(a*(3.+ring*2.)))+3.);
      vec3 stone=diffuseColor.rgb;
      stone=mix(stone,mix(vec3(.12,.21,.17),vec3(.2,.31,.24),smoothstep(6.,16.,r)+.4*piece-.2)*grit,inLeaf);
      stone=mix(stone,mix(vec3(.44,.17,.1),vec3(.62,.36,.19),smoothstep(3.5,10.5,r)+.4*piece-.2)*grit,inPetal);
      float seeds=smoothstep(.42,.58,.5+.5*sin(a*13.+r*7.)*sin(a*8.-r*9.));
      stone=mix(stone,mix(vec3(.6,.42,.2),vec3(.16,.09,.06),(1.-smoothstep(2.9,3.,r))*(.3+.7*seeds))*grit,eyeOf);
      float hem=NEAR(r-20.6,.62);
      stone=mix(stone,vec3(.1,.16,.16)*grit,hem);
      float pearl=1.-smoothstep(.17,.18+e,length(vec2(r-20.6,(fract(a*20.05)-.5)*r/20.05)));
      float line=max(NEAR(r-leaf,.045),max(NEAR(r-pet,.045),NEAR(r-3.7,.045)));
      line=max(line,max(inLeaf*(1.-inPetal)*NEAR(cos(a*6.)*r*.166,.03),inPetal*(1.-eyeOf)*NEAR(sin(a*6.)*r*.166,.03)));
      line=max(line,max(NEAR(r-20.,.03),NEAR(r-21.2,.03)));
      // Joints between the cut stones.
      float cut=fract(a*(3.+ring*2.)*.5),wide=r/((3.+ring*2.)*.5),joint=max(NEAR(fract(r/.9)*.9,.012),NEAR(min(cut,1.-cut)*wide,.012))*max(inLeaf,hem)*(1.-eyeOf);
      stone*=1.-.35*joint*(1.-smoothstep(.02,.09,e));
      float brassy=max(line,pearl);
      diffuseColor.rgb=mix(stone,vec3(.72,.48,.2),brassy);
      coarse=mix(mix(coarse,.42,inLeaf*.7),.3,brassy);tilt*=1.-brassy;
      float roughnessFactor=coarse;`)
      .replace('float metalnessFactor=body.y;','float metalnessFactor=brassy*.75;')
      .replace('#include <opaque_fragment>',`
      outgoingLight+=(line*vec3(1.,.55,.2)*.55+pearl*vec3(1.,.72,.38)*1.5+diffuseColor.rgb*vec3(1.,.6,.32)*(.14+.35*exp(-pow(r-21.,2.)*.08)))*clamp(nightfall+afterglow*.4,0.,1.);
      #include <opaque_fragment>`)
  }
  return m
}

// A flat strip along a line of [x,z] points, w wide.
function strip(s,line,w,y,color){
  const n=line.length-1,at=u=>{const f=Math.min(n-.0001,u*n),i=Math.floor(f);return [mix(line[i][0],line[i+1][0],f-i),mix(line[i][1],line[i+1][1],f-i)]}
  s.sheet(n,1,(u,v)=>{
    const [x,z]=at(u),[a,b]=at(Math.max(0,u-.5/n)),[c,d]=at(Math.min(1,u+.5/n)),l=Math.hypot(c-a,d-b)
    return [x-(d-b)/l*(v-.5)*w,y,z+(c-a)/l*(v-.5)*w]
  },color)
}
const arc=(r,from,to,n)=>Array.from({length:n+1},(_,i)=>polar(mix(from,to,i/n),r))

export function ground({scene,solid,beads}){
  const s=sculpt()
  const lawn=(x,z)=>{const n=.5+.25*Math.sin(x*.13+z*.09)+.25*Math.sin(z*.21-x*.17);return new T.Color('#5f8a3c').lerp(new T.Color('#86a64a'),n)}
  s.on('grass').sheet(20,96,(u,v)=>{const r=mix(21.5,80,u),a=v*tau;return [Math.cos(a)*r,.035,Math.min(beach,Math.sin(a)*r)]},(u,v)=>{const r=mix(21.5,80,u);return lawn(Math.cos(v*tau)*r,Math.sin(v*tau)*r)})
  s.on('paving')
  const stone='#c9b999',warm='#c2ab88'
  s.sheet(1,96,(u,v)=>{const r=mix(21.9,26.4,u),a=v*tau;return [Math.cos(a)*r,.05,Math.sin(a)*r]},stone)
  const paths=[[arc(37,-56,236,150),3.4],...[[7,33],[147,173],[187,263],[277,353]].map(([a,b])=>[arc(66,a,b,40),3])]
  for(const [line,w] of paths)strip(s,line,w,.06,warm)
  for(const a of lanes)strip(s,[polar(a,25),polar(a,laneEnd(a))],3.8,.072,stone)
  strip(s,[[0,-21],[0,-31]],5.4,.074,stone)
  const round=(r,n=72)=>Array.from({length:n+1},(_,i)=>[bloom[0]+Math.sin(i/n*tau)*r,bloom[1]+Math.cos(i/n*tau)*r])
  strip(s,round(ringRoad),4,.09,stone)
  for(const {side:k,at:[x,z]} of bridges){
    // A flat timber deck with a rail at both edges.
    const a=Math.atan2(x-bloom[0],z-bloom[1]),on=(d,out)=>[bloom[0]+Math.sin(a+d/ringRoad)*(ringRoad+out),bloom[1]+Math.cos(a+d/ringRoad)*(ringRoad+out)]
    s.on('wood').sheet(10,1,(u,v)=>{const [m,n]=on(mix(-3.1,3.1,u),mix(-2,2,v));return [m,.17,n]},'#b07a48')
    for(const o of [-2.05,2.05]){
      const line=[-3.1,-1,1,3.1].map(d=>{const [m,n]=on(d,o);return [m,0,n]})
      s.on('wood').rail(line.map(([m,,n])=>[m,.16,n]),.16,.24,'#8d5c35');s.on('steel').rail(line.map(([m,,n])=>[m,1.05,n]),.08,.06,colors.steel)
      for(const [m,,n] of line)s.rail([[m,.1,n],[m,1.05,n]],.06,.06,colors.steel,{out:()=>[1,0,0]})
      s.on('led').rail(line.map(([m,,n])=>[m,.3,n]),.06,.03,'#ffd9a0')
    }
  }
  s.on('paving')
  // Thin kerbs, broken where another path or a road crosses.
  const kerb=(line,w)=>{
    for(const k of [-1,1]){
      let run=[]
      const end=()=>{if(run.length>1)s.on('concrete').rail(run,.16,.12,colors.pale);run=[]}
      line.forEach(([x,z],i)=>{
        const [a,b]=line[Math.max(0,i-1)],[c,d]=line[Math.min(line.length-1,i+1)],l=Math.hypot(c-a,d-b),u=x-(d-b)/l*k*w/2,v=z+(c-a)/l*k*w/2,r=Math.hypot(u,v)
        const crossed=roadGap(u,v)<3.6||r<26.6||w<3.6&&lanes.some(q=>{const [m,n]=polar(q,1);return m*u+n*v>0&&Math.abs(u*n-v*m)<2.4})||w>3.6&&(Math.abs(r-37)<2.1||Math.abs(r-66)<2)
        if(crossed)return end()
        run.push([u,.1,v])
        if(i%2)beads.push([u*(1-.0),.17,v,.1,'#ffdca0'])
      });end()
    }
  }
  for(const [line,w] of paths)kerb(line,w)
  for(const a of lanes)kerb(Array.from({length:34},(_,i)=>polar(a,mix(25,laneEnd(a)-1,i/33))),3.8)

  const plaza=new T.Mesh(new T.CircleGeometry(22,128).rotateX(-Math.PI/2),inlay())
  plaza.geometry.attributes.position.needsUpdate=true;plaza.material.color.set(stone)
  plaza.position.y=.056;plaza.receiveShadow=true;plaza.userData.disposeGeometry=plaza.userData.disposeMaterial=true;scene.add(plaza)

  // Water stands a hand above the lawn, held by stone banks.
  const steps=40,side=(k,t,w)=>{
    const [x,z]=canal(k,t),[u,v]=canal(k,Math.min(1,t+.01)),[c,d]=canal(k,Math.max(0,t-.01)),l=Math.hypot(u-c,v-d)
    return [x-(v-d)/l*w,z+(u-c)/l*w]
  }
  // White water where the three falls land.
  const landing=[[-7.7,-38.4],[-3.5,-38.2],[11,-44.3]]
  s.on('water').sheet(20,64,(u,v)=>[bloom[0]+Math.sin(v*tau)*pool*u,.12,bloom[1]+Math.cos(v*tau)*pool*u],'#fff',(u,v)=>{
    const x=bloom[0]+Math.sin(v*tau)*pool*u,z=bloom[1]+Math.cos(v*tau)*pool*u
    return Math.max(...landing.map(([a,b])=>Math.max(0,1.2-Math.hypot(x-a,z-b)/2.6)))
  })
  for(const k of [-1,1]){
    s.on('water').sheet(steps,2,(u,v)=>{const [x,z]=side(k,u,(v-.5)*3.7);return [x,.11,z]},'#fff')
    const bank=[]
    for(let i=3;i<=32;i++)bank.push(side(k,i/32,-2.1))
    const [ex,ez]=canal(k,1),[bx,bz]=canal(k,.98),l=Math.hypot(ex-bx,ez-bz),dx=(ex-bx)/l,dz=(ez-bz)/l
    for(let i=1;i<8;i++){const a=i/8*Math.PI;bank.push([ex+dz*2.1*Math.cos(a)*1+dx*1.7*Math.sin(a),ez-dx*2.1*Math.cos(a)+dz*1.7*Math.sin(a)])}
    for(let i=32;i>=3;i--)bank.push(side(k,i/32,2.1))
    // The banks open where the ring road crosses.
    let run=[]
    const end=()=>{if(run.length>1){s.on('concrete').rail(run.map(([x,z])=>[x,.2,z]),.5,.44,colors.pale);s.on('led').rail(run.map(([x,z])=>[x,.33,z]),.56,.04,'#7fe6d2')}run=[]}
    for(const q of bank)nearBridge(...q,2.9)?end():run.push(q)
    end()
    for(let i=1;i<=18;i++){const [x,z]=canal(k,i/18);if(!nearBridge(x,z,3.7))solid(x,z,i<18?4:3,i<18?4:3)}
  }
  const rim=[]
  for(let i=0;i<=60;i++){const a=.26+(tau-.52)*i/60;rim.push([bloom[0]+Math.sin(a)*(pool+.1),.24,bloom[1]+Math.cos(a)*(pool+.1)])}
  // Leave the two mouths where the canals leave the pool.
  s.on('concrete').rail(rim.slice(8,54),.6,.52,colors.pale)
  // The causeway to the tower door, with glass at both sides.
  s.on('paving').sheet(12,1,(v,u)=>[mix(-2.7,2.7,u),.1*smooth(0,.25,v)+.06,mix(-30.5,-40,v)],stone)
  for(const k of [-1,1]){
    const rail=[-31.4,-34,-37,-39.6].map(z=>[k*2.75,.5,z])
    s.on('concrete').rail(rail,.24,.5,colors.pale)
    s.on('steel').rail(rail.map(([x,,z])=>[x,1.62,z]),.09,.06,colors.steel)
    for(const [x,,z] of rail)s.rail([[x,.6,z],[x,1.6,z]],.05,.1,colors.steel,{out:()=>[1,0,0]})
    s.on('clear').sheet(1,1,(u,v)=>[k*2.75,mix(.75,1.58,u),mix(-31.4,-39.6,v)],'#fff')
    solid(k*7.6,-38.5,9,7)
  }
  solid(0,-49,24,16);solid(0,-38.6,5.4,6.4);solid(0,-57.4,11,2)
  scene.add(s.mesh())
}
