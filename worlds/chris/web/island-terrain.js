import * as T from './vendor/three.js'
import {surface} from './daylight.js'
import {blank,cityScale,clearing,lake,lakeLevel,lakeSize,sandy,seat} from './island-guide.js'
import {places} from './island-places.js'
import {cell,deep,fbm,gridX,gridZ,height,survey,wide} from './island-height.js'

const tau=Math.PI*2
const {smoothstep,clamp}=T.MathUtils
export const altitude=(x,z)=>Math.max(.13,height(x,z))
// How steep the ground is: 0 is level.
export const steepness=(x,z)=>Math.hypot(height(x+1,z)-height(x-1,z),height(x,z+1)-height(x,z-1))*.5

// Photographs of real ground from the air. Each channel is the light and dark
// of one photo, so the same picture can be a meadow, a moor or a red cliff.
const picture=name=>{
  const t=new T.TextureLoader().load(new URL('art/real/'+name,import.meta.url).href)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
  return t
}
export const photos={},drift={value:0}
function photograph(){
  if(!photos.grain)Object.assign(photos,{grain:{value:picture('map-detail.jpg')},patches:{value:picture('map-patches.jpg')},drift})
  return photos
}
// Cloud shadows slide over land, trees and sea alike.
export const cloudShade=`
  uniform sampler2D grain,patches;
  uniform float drift;
  float cloudShade(vec2 p){
    vec2 q=p*.0021+vec2(drift*.0011,drift*.0006);
    float a=texture2D(patches,q,3.).r*.62+texture2D(patches,q*2.7+.31,2.5).g*.38;
    return 1.-.46*smoothstep(.55,.72,a);
  }`
export const useClouds=shader=>Object.assign(shader.uniforms,photograph())

// What grows, the bare soil, the rock beneath and the flowers of each land,
// then how thickly it grows.
const dye=(...c)=>c.map(c=>new T.Color(c))
const covers={
  meadow:[...dye('#7f9a4e','#a3916c','#9a9184','#f0dc8c'),1,.62],
  chris:[...dye('#748a50','#a3916c','#9a9184','#dfe3a0'),.93,0],
  brooke:[...dye('#7f8c52','#bda580','#a8967a','#e8dc8c'),.8,.1],
  harrison:[...dye('#87835c','#b67f5c','#a5654a','#cfae6a'),.2,.05],
  vivian:[...dye('#74904a','#95825c','#938a7c','#dd96b4'),.97,.55],
  holden:[...dye('#737a4c','#8a7858','#8b8a86','#8d6b95'),.86,.62],
  cole:[...dye('#c0a566','#b3946a','#a98d70','#dcc78a'),.72,.12]
}
const pine=new T.Color('#4c5c3d'),turned=new T.Color('#b08a3e')
// How much autumn there is around the neighborhoods that keep it.
const autumn=(x,z)=>places().reduce((m,q)=>q.weather==='autumn'?Math.max(m,1-smoothstep(Math.hypot(x-q.seat[0],z-q.seat[1])/q.r,1.2,1.9)):m,0)
export function relief(){
  const {h,share,inland,cliffs}=survey(),index=[],slot=new Int32Array(wide*deep).fill(-1)
  const pos=[],norm=[],coats=[[],[],[],[]],list=Object.entries(covers),c=new T.Color(),mix=new Float32Array(list.length)
  const byte=v=>Math.round(clamp(v,0,1)*255)
  function vertex(k){
    if(slot[k]>=0)return slot[k]
    const i=k%wide,j=Math.floor(k/wide),x=gridX(i),z=gridZ(j),y=h[k]
    const dx=(h[k+1]-h[k-1])/(2*cell),dz=(h[k+wide]-h[k-wide])/(2*cell),l=1/Math.hypot(dx,1,dz)
    pos.push(x,y,z);norm.push(-dx*l,l,-dz*l)
    let density=0,flowers=0
    list.forEach(([id,cover],n)=>{const w=mix[n]=share[id][k];density+=w*cover[4];flowers+=w*cover[5]})
    const fall=autumn(x,z),high=smoothstep(y,5.5,10)*(1-share.harrison[k])
    // Packed earth where a land is still waiting to be built.
    let bare=0
    for(const l of blank){const [a,b]=seat(l);bare=Math.max(bare,.7*smoothstep(clearing-4+1.6*fbm(x*.16,z*.16,3)*3-Math.hypot(x-a,z-b),-1,2.4))}
    const strand=sandy(x,z),beach=(1-smoothstep(y,.75+.45*strand,1.35+.3*strand))*(1-cliffs[k]*.7)*smoothstep(cityScale(x,z),1.06,1.14)*(1-smoothstep(inland[k],7+4*strand,13+5*strand)*(z>70?0:1))
    const snow=smoothstep(y+fbm(x*.2,z*.2,3)*4-Math.hypot(dx,dz)*.8,15.5,18)*(1-share.harrison[k])
    const weights=[density*(1-bare*.62)*(1-smoothstep(y,12,16)),z>69&&Math.abs(x-10)<24?Math.max(beach,y<1.1?1:0):beach,snow,flowers*(1-high)*(1-bare)]
    for(let n=0;n<4;n++){
      c.setRGB(0,0,0)
      list.forEach(([,cover],m)=>{const q=cover[n],w=mix[m];c.r+=q.r*w;c.g+=q.g*w;c.b+=q.b*w})
      if(!n)c.lerp(pine,high*.85).lerp(turned,fall*.3)
      coats[n].push(byte(Math.sqrt(c.r)),byte(Math.sqrt(c.g)),byte(Math.sqrt(c.b)),byte(weights[n]))
    }
    return slot[k]=pos.length/3-1
  }
  // Skip the sea floor. The water draws that from the same heights.
  for(let j=1;j<deep-2;j++)for(let i=1;i<wide-2;i++){
    const k=j*wide+i
    if(Math.max(h[k],h[k+1],h[k+wide],h[k+wide+1])<-.12)continue
    const a=vertex(k),b=vertex(k+wide),c=vertex(k+1),d=vertex(k+wide+1)
    if(Math.abs(h[k]-h[k+wide+1])<Math.abs(h[k+1]-h[k+wide]))index.push(a,b,d,a,d,c)
    else index.push(a,b,c,c,b,d)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  for(const [n,name] of ['growth','soil','stone','bloom'].entries())g.setAttribute(name,new T.Uint8BufferAttribute(coats[n],4,true))
  g.setIndex(index)
  const m=new T.Mesh(g,land())
  m.receiveShadow=m.castShadow=true
  return m
}
function land(){
  const material=new T.MeshLambertMaterial()
  material.customProgramCacheKey=()=>'island-land'
  material.onBeforeCompile=shader=>{
    useClouds(shader)
    shader.vertexShader=`attribute vec4 growth,soil,stone,bloom;
      varying vec4 vGrowth,vSoil,vStone,vBloom;varying vec3 spot,upright;
    `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vGrowth=growth;vSoil=soil;vStone=stone;vBloom=bloom;spot=position;upright=normal;`)
    shader.fragmentShader=`varying vec4 vGrowth,vSoil,vStone,vBloom;varying vec3 spot,upright;
      ${cloudShade}
      vec2 turned(vec2 p){return vec2(p.x*.83-p.y*.56,p.x*.56+p.y*.83);}
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 q=turned(spot.xz);
      vec3 wide1=texture2D(patches,q*.013).rgb,near1=texture2D(patches,spot.xz*.061).rgb;
      vec3 broad=texture2D(grain,spot.zx*.031).rgb,fine=texture2D(grain,q*.127).rgb;
      float steep=1.-upright.y;
      // Growth is patchy: thick in the hollows, thin on slopes and paths.
      float thick=vGrowth.a+(near1.r-.5)*.55+(wide1.g-.5)*.5-steep*1.15;
      float green=smoothstep(.36,.6,thick);
      vec3 plant=vGrowth.rgb*vGrowth.rgb*(.52+.62*fine.r+.38*broad.g);
      plant*=mix(vec3(1.16,1.04,.72),vec3(.8,.98,.98),smoothstep(.25,.75,wide1.r*.6+near1.g*.4));
      // Flowers grow in drifts, never as an even coat.
      float drifts=smoothstep(.98-vBloom.a*.7,1.18-vBloom.a*.62,wide1.b*.5+near1.g*.55+(fine.g-.5)*.35);
      plant=mix(plant,vBloom.rgb*vBloom.rgb*(.55+.8*fine.g),drifts*step(.02,vBloom.a)*.72);
      vec3 earth=vSoil.rgb*vSoil.rgb*(.58+.5*fine.r+.42*near1.b);
      vec3 col=mix(earth,plant,green);
      // Rock shows wherever the slope is too steep to hold soil. The layers
      // run level right around a cliff.
      vec3 band=texture2D(grain,vec2((spot.x+spot.z)*.05,spot.y*.13)).rgb;
      float face=smoothstep(.35,.65,abs(upright.x)/(abs(upright.x)+abs(upright.z)+.001));
      float ledge=mix(texture2D(grain,vec2(spot.x,spot.y*1.5)*.11).b,texture2D(grain,vec2(spot.z,spot.y*1.5)*.11).b,face);
      float crag=mix(texture2D(grain,spot.xy*.09).g,texture2D(grain,spot.zy*.09).g,face);
      vec3 cliff=vStone.rgb*vStone.rgb*(.3+.35*band.b+.75*ledge+.32*crag);
      cliff*=mix(vec3(1.),mix(vec3(1.2,.98,.82),vec3(.82,.84,.92),texture2D(grain,vec2(.37,spot.y*.031)).b),.7);
      float rock=smoothstep(.17,.33,steep+(broad.g-.5)*.26+(fine.g-.5)*.12);
      col=mix(col,cliff,rock);
      float snow=smoothstep(.35,.62,vStone.a+(broad.g-.5)*.7-steep*.35);
      col=mix(col,vec3(.8,.85,.92)*(.86+.24*fine.r),snow);
      float sand=smoothstep(.36,.66,vSoil.a+(near1.b-.5)*.45+(fine.r-.5)*.25)*(1.-rock);
      vec3 beach=vec3(.71,.57,.385)*(.8+.22*fine.r+.18*near1.b);
      // Wet sand by the water is darker, with a line of weed above it.
      beach*=mix(vec3(.5,.47,.45),vec3(1.),smoothstep(.02,.34,spot.y+(near1.g-.5)*.16));
      beach*=1.-.3*smoothstep(.055,0.,abs(spot.y-.46+(near1.r-.5)*.22))*smoothstep(.45,.7,fine.g);
      col=mix(col,beach,sand);
      col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.92);
      col*=mix(.55,1.,smoothstep(-.1,.16,spot.y));
      diffuseColor.rgb=col;`)
    .replace('#include <normal_fragment_maps>',`
      vec2 e=vec2(.0035,0.);
      vec2 bump=vec2(texture2D(grain,q*.127+e.xy).g-fine.g,texture2D(grain,q*.127+e.yx).g-fine.g)*(.5+rock*1.1)
        +vec2(texture2D(grain,spot.zx*.031+e.xy).g-broad.g,texture2D(grain,spot.zx*.031+e.yx).g-broad.g).yx*(.5+rock);
      bump*=(1.-sand*.85)*(1.-rock*.55);
      normal=normalize((viewMatrix*vec4(normalize(upright-vec3(bump.x*1.7,0.,bump.y*1.7)),0.)).xyz);`)
    .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=cloudShade(spot.xz);')
  }
  return material
}

// Flat paved ground: a thin slab with a crisp edge. Each is
// [x, y, z, width, depth, color].
export function discs(list,kind='paving'){
  const pos=[],tints=[],index=[],rgb=new T.Color(),n=72
  for(const [x,y,z,w,d,color] of list){
    rgb.set(color)
    const from=pos.length/3
    for(const [r,h] of [[.5,-.3],[.5,0],[.5,0],[0,0]])for(let i=0;i<n;i++){
      const a=i*tau/n
      pos.push(x+Math.cos(a)*w*r,y+h,z+Math.sin(a)*d*r);tints.push(rgb.r,rgb.g,rgb.b)
    }
    for(const j of [0,2])for(let i=0;i<n;i++){
      const a=from+j*n+i,b=from+j*n+(i+1)%n
      index.push(a,a+n,b,b,a+n,b+n)
    }
  }
  const m=new T.Mesh(shape(pos,tints,index),surface(kind,true))
  m.receiveShadow=true
  return m
}
function shape(pos,colors,index){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(index);g.computeVertexNormals()
  return g
}
// One long mesh for every strip: [path, half width, color, lift].
function strips(list){
  const pos=[],colors=[],index=[],tint=new T.Color()
  for(const [points,width,col,lift] of list){
    tint.set(col)
    for(const [i,p] of points.entries()){
      const before=points[Math.max(i-1,0)],after=points[Math.min(i+1,points.length-1)]
      const dir=Math.atan2(after.z-before.z,after.x-before.x)
      for(const k of [-1,1]){
        pos.push(p.x+k*Math.sin(dir)*width,p.y+lift,p.z-k*Math.cos(dir)*width)
        colors.push(tint.r,tint.g,tint.b)
      }
      if(i){const k=pos.length/3-2;index.push(k-2,k,k-1,k,k+1,k-1)}
    }
  }
  return shape(pos,colors,index)
}
// Keep planting out of traffic lanes and leave room for the banks.
// Bucket the sampled curves so the rule is cheap even in a dense grove.
function clearance(paths,wide){
  const bins=new Map()
  const key=(x,z)=>x*256+z
  for(const [j,path] of paths.entries())for(const {x,z} of path){
    const k=key(Math.floor(x/7),Math.floor(z/7))
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push([x,z,wide(j)])
  }
  return (x,z,r)=>{
    const a=Math.floor(x/7),b=Math.floor(z/7)
    for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
      const sample=bins.get(key(i,j))
      if(sample)for(const [u,v,d] of sample)if((x-u)**2+(z-v)**2<(r+d)**2)return false
    }
    return true
  }
}
export function ribbons(p){
  const {streets,streams}=survey(),geometry=[],shoulders=[]
  for(const [j,path] of streets.entries()){
    const width=j?.72:1
    shoulders.push([path,width+.2,'#b9ab92',.02]);geometry.push([path,width,'#4b4c4e',.06])
    // Edge lines, then a dashed line down the middle.
    for(let i=1;i<path.length-2;i+=2){
      const f=path[i],a=path[i-1],b=path[i+1]
      const yaw=-Math.atan2(b.z-a.z,b.x-a.x),grade=Math.atan((b.y-a.y)/2.44)
      p('box:paint','#e6e2d4',f.x,f.y+.075,f.z,1.2,.03,.055,0,yaw,grade)
      if(!j)for(const s of [-1,1])p('box:paint','#d9d5c8',f.x+s*Math.sin(yaw)*.9,f.y+.072,f.z+s*Math.cos(yaw)*.9,2.5,.03,.04,0,yaw,grade)
    }
    let best
    for(let i=1;i<path.length-1;i++){
      let d=9
      for(const w of streams)for(const q of w)d=Math.min(d,Math.hypot(q.x-path[i].x,q.z-path[i].z))
      if(d<1.3){if(!best||d<best.d)best={d,i}}
      else if(best&&i>best.i+3){bridge(p,path,best.i,width);best=null}
    }
  }
  const mesh=new T.Group()
  for(const [list,kind] of [[shoulders,'concrete'],[geometry,'asphalt']]){
    const m=new T.Mesh(strips(list),surface(kind,true))
    m.receiveShadow=true;mesh.add(m)
  }
  return {mesh,streets,canal:streams[0],brooks:streams.slice(1),
    clear:clearance([...streets,...streams],j=>j<streets.length?1.25:j===streets.length?3.5:2),
    offRoad:clearance(streets,()=>1.25)}
}
// A low concrete bridge with a thin steel rail.
function bridge(p,path,i,width){
  const {x,y,z}=path[i],a=path[i-1],b=path[i+1],yaw=-Math.atan2(b.z-a.z,b.x-a.x)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  p('box:concrete','#c9c1b2',x,y-.16,z,8.2,.34,width*2+.7,0,yaw)
  for(const side of [-1,1]){
    const w=side*(width+.26)
    p('box:concrete','#d8d0c0',x+w*s,y+.13,z+w*c,8.2,.2,.14,0,yaw)
    p('box:steel','#c3c9cc',x+w*s,y+.42,z+w*c,8.2,.05,.05,0,yaw)
    for(let k=-3;k<=3;k++)p('box:steel','#c3c9cc',x+w*s+k*1.3*c,y+.3,z+w*c-k*1.3*s,.06,.28,.06,0,yaw)
  }
}

// Sea, lake, canal and brooks. The color comes from how deep the water really
// is, so sand glows through the shallows and reefs darken the shelf.
export function blueWater(roads){
  const {h}=survey(),floor=new Uint16Array(h.length)
  for(let i=0;i<h.length;i++)floor[i]=T.DataUtils.toHalfFloat(h[i])
  const bed=new T.DataTexture(floor,wide,deep,T.RedFormat,T.HalfFloatType)
  bed.minFilter=bed.magFilter=T.LinearFilter;bed.needsUpdate=true
  const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),...photograph(),
    blueHour:{value:0},sunset:{value:0},clock:{value:0},bed:{value:bed},sun:{value:new T.Vector3(0,1,0)},stern:{value:new T.Vector4()}}
  const make=still=>new T.ShaderMaterial({uniforms,fog:true,side:T.DoubleSide,defines:still?{STILL:1}:{},
    vertexShader:`varying vec3 p;varying float vFogDepth;
      void main(){p=position;vec4 e=modelViewMatrix*vec4(position,1.);vFogDepth=-e.z;gl_Position=projectionMatrix*e;}`,
    fragmentShader:`
      uniform sampler2D bed;
      uniform float clock,blueHour,sunset,fogNear,fogFar;
      uniform vec3 sun,fogColor;
      uniform vec4 stern;
      varying vec3 p;varying float vFogDepth;
      ${cloudShade}
      void main(){
        const vec2 span=vec2(${(wide*cell).toFixed(1)},${(deep*cell).toFixed(1)});
        vec2 uv=p.xz/span+.5,rim=smoothstep(vec2(0.),vec2(.05),min(uv,1.-uv));
        float d=mix(14.,p.y-texture2D(bed,uv).r,rim.x*rim.y);
        vec2 w=p.xz;
        float t=clock;
        // Two trains of small waves crossing, over a long slow swell.
        vec2 q=vec2(w.x*.82-w.y*.57,w.x*.57+w.y*.82);
        float far=smoothstep(.05,.5,length(fwidth(w)));
        #ifdef STILL
          float calm=.3;
        #else
          float calm=1.;
        #endif
        vec4 a=texture2D(patches,q*vec2(.05,.115)+vec2(.004,.021)*t),b=texture2D(patches,w*vec2(.17,.072)+vec2(-.017,.012)*t);
        vec4 c=texture2D(grain,q*vec2(.21,.33)+vec2(.03,.045)*t);
        vec2 tilt=(vec2(a.r+b.g,a.b+b.r)-1.)*.2*calm+(vec2(c.r,c.g)-.5)*.17*calm*(1.-far*.6);
        vec3 n=normalize(vec3(tilt.x,1.,tilt.y)),eye=normalize(cameraPosition-p);
        // The floor: pale sand, rippled, with coral heads and beds of weed.
        vec2 bent=w+tilt*min(d,3.)*1.4;
        vec3 patchy=texture2D(patches,bent*.0125).rgb,coral=texture2D(grain,bent*.083).rgb;
        #ifdef STILL
          vec3 under=mix(vec3(.21,.2,.12),vec3(.1,.13,.07),patchy.g);
          vec3 clear=exp(-max(d,0.)*vec3(1.9,.75,.95)),deepTone=vec3(.02,.17,.165);
          // Brooks turn clear and sandy where they meet the tide.
          float mouth=smoothstep(.75,.02,p.y);
          under=mix(under,vec3(.72,.62,.45),mouth);clear=mix(clear,exp(-max(d,0.)*vec3(.86,.17,.125)),mouth);deepTone=mix(deepTone,vec3(.02,.3,.32),mouth);
        #else
          vec3 under=vec3(.74,.62,.43)*(.82+.3*coral.r);
          float reef=smoothstep(.56,.74,patchy.r*.62+patchy.g*.3+coral.g*.14)*smoothstep(.7,1.5,d);
          under=mix(under,mix(vec3(.075,.125,.075),vec3(.2,.16,.09),coral.g),reef*.8);
          vec3 clear=exp(-max(d,0.)*vec3(.86,.17,.125));
          vec3 deepTone=mix(vec3(.02,.3,.32),vec3(.008,.085,.165),smoothstep(.8,7.,d+(patchy.b-.5)*2.));
        #endif
        vec3 col=mix(deepTone,under,clear);
        col*=.93+.22*(a.r+b.g-1.);
        float shade=cloudShade(w);
        float bright=1.-.55*blueHour;
        col*=shade*mix(1.,.62,sunset);
        // Sky in the surface, stronger toward the horizon.
        float glance=.02+.98*pow(1.-max(0.,dot(n,eye)),5.);
        vec3 sky=mix(mix(vec3(.42,.6,.78),vec3(.86,.5,.36),sunset),vec3(.035,.055,.13),blueHour);
        col=mix(col*mix(vec3(1.),vec3(.1,.13,.26),blueHour),sky,clamp(glance*1.25,0.,.85));
        float glint=pow(max(0.,dot(normalize(sun+eye),n)),mix(240.,70.,far));
        col+=mix(mix(vec3(1.,.93,.8),vec3(1.,.55,.25),sunset),vec3(.3,.36,.6),blueHour)*glint*(1.3-blueHour)*shade;
        #ifndef STILL
          // Swell stands up on the shelf and breaks in broken lines.
          float set=texture2D(patches,w*.012+t*.002).b;
          float phase=d*5.2+t*.75+patchy.r*5.+set*4.;
          float curl=pow(.5+.5*sin(phase),7.)*smoothstep(.1,.24,d)*(1.-smoothstep(.55,1.15+set*.5,d));
          float lace=smoothstep(.44,.74,coral.g*.6+c.r*.5);
          float wash=smoothstep(.15,.03,d+.05*sin(t*.9+patchy.g*22.)-.02);
          float foam=clamp(curl*lace*smoothstep(.46,.66,set)*.75+wash*(.2+.6*lace),0.,1.);
          // A few whitecaps out at sea.
          foam+=.5*smoothstep(.71,.8,a.g*.62+c.g*.38)*smoothstep(4.,9.,d)*(1.-far*.5);
          vec2 off=w-stern.xy;
          float side=abs(dot(off,vec2(-stern.w,stern.z))),tail=-dot(off,stern.zw);
          float spray=1.-smoothstep(0.,.32,abs(side-1.02-.236*tail+.3*(c.r-.5)));
          foam+=(1.-smoothstep(3.,19.,tail))*smoothstep(0.,3.,tail)*(.5*spray+.42*(1.-smoothstep(.3,1.69,side)))*(.5+c.g);
          col=mix(col,vec3(.86,.9,.9)*mix(mix(1.,.8,sunset),.17,blueHour)*(.45+.55*shade),clamp(foam,0.,.92));
        #endif
        col=mix(col,fogColor,smoothstep(fogNear,fogFar,vFogDepth));
        gl_FragColor=vec4(max(col,vec3(0.)),1.);
      }`})
  const sea=new T.Mesh(new T.PlaneGeometry(1200,1200).rotateX(-Math.PI/2).translate(0,0,0),make(false))
  sea.renderOrder=50
  // The banks cut these flat sheets into natural shorelines.
  const list=[[roads.canal,3.6,'#fff',0],...roads.brooks.map(b=>[b,2.1,'#fff',0])]
  const g=strips(list),round=new T.CircleGeometry(1,48).rotateX(-Math.PI/2).scale(lakeSize[0]*1.3,1,lakeSize[1]*1.38).translate(lake[0],lakeLevel,lake[1])
  g.deleteAttribute('color')
  const inland=new T.Group(),still=make(true)
  for(const geo of [g,round]){const m=new T.Mesh(geo,still);m.renderOrder=49;inland.add(m)}
  sea.add(inland)
  return sea
}
