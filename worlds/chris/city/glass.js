// The surfaces only this city has: curved curtain walls with rooms behind them,
// solar cells, canals, waterfalls, hanging plants and lights that wake at dusk.
// Everything ordinary (stone, wood, steel, grass) comes from the game's daylight.js.
import * as T from '../web/vendor/three.js'
import {evening,sunlight} from '../web/daylight.js'

export const seconds={value:0}

const noise=`
  float hash1(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
  float cloudy(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash1(i),hash1(i+vec2(1,0)),f.x),mix(hash1(i+vec2(0,1)),hash1(i+1.),f.x),f.y);}
`
// What a mirror sees: the same sky as overhead, with a line of trees and towers under it.
const mirror=noise+`
  vec3 skyIn(vec3 r){
    float y=max(r.y,0.);
    vec3 day=mix(vec3(.6,.76,.86),vec3(.06,.23,.56),smoothstep(0.,.62,y));
    float puff=smoothstep(.5,.78,.6*cloudy(r.xz/(.16+y)*1.3)+.4*cloudy(r.xz/(.16+y)*3.7+9.));
    day=mix(day,vec3(1.,.97,.92),puff*smoothstep(.02,.16,y)*.85);
    float toSun=max(0.,dot(normalize(vec3(coastSun.x,coastSun.y*.5,coastSun.z)),r));
    vec3 gold=mix(vec3(1.,.56,.27),vec3(.26,.17,.36),smoothstep(0.,.5,y))+vec3(.5,.22,.08)*puff+vec3(1.,.6,.25)*pow(toSun,14.);
    vec3 night=mix(vec3(.075,.075,.19),vec3(.006,.012,.05),smoothstep(-.05,.4,y));
    vec3 c=mix(mix(day,gold,afterglow),night,nightfall);
    float az=atan(r.z,r.x)*9.;
    float line=.035+.09*cloudy(vec2(az,2.))+.2*step(.62,hash1(vec2(floor(az*.8),5.)))*hash1(vec2(floor(az*.8),8.));
    vec3 town=mix(vec3(.19,.23,.15),vec3(.42,.38,.31),step(.5,hash1(vec2(floor(az*.8),3.))));
    town=mix(town,vec3(.34,.18,.12),afterglow);
    // Lit windows, small enough to read as a far street in a pane close by.
    vec2 win=vec2(az*16.,r.y*110.),pane=abs(fract(win)-.5);
    float shine=mix(step(.78,hash1(floor(win)))*step(pane.x,.28)*step(pane.y,.33),.09,smoothstep(.25,.8,max(fwidth(win.x),fwidth(win.y))));
    town=mix(town,vec3(.02,.025,.05)+vec3(.9,.5,.18)*shine,nightfall);
    c=mix(town,c,smoothstep(line-.012,line+.012,r.y));
    return mix(c,mix(vec3(.3,.27,.2),mix(vec3(.3,.16,.1),vec3(.03,.03,.06),nightfall),max(afterglow,nightfall)),smoothstep(0.,-.18,r.y));
  }
`
export function special({key,vertex='',head='',body='',tint='',more={},uniforms={}}){
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...more})
  m.customProgramCacheKey=()=>'chris '+key
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,evening,{seconds,coastSun:{value:sunlight}},uniforms)
    shader.vertexShader='attribute vec4 pane;attribute float glow;varying vec4 vPane;varying float vGlow;varying vec3 vSpot,vFace;uniform float seconds;\n'+
      shader.vertexShader.replace('#include <project_vertex>',`
        vec4 stood=vec4(transformed,1.);vec3 faced=objectNormal;
        #ifdef USE_INSTANCING
          stood=instanceMatrix*stood;faced=mat3(instanceMatrix)*faced;
        #endif
        vSpot=(modelMatrix*stood).xyz;vFace=normalize(mat3(modelMatrix)*faced);vPane=pane;vGlow=glow;
        ${vertex}
        #include <project_vertex>`)
    shader.fragmentShader=`varying vec4 vPane;varying float vGlow;varying vec3 vSpot,vFace;
      uniform float seconds,afterglow,nightfall;uniform vec3 coastSun;\n${mirror}${head}\n`+
      shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+tint)
      .replace('#include <opaque_fragment>',`
        vec3 eye=normalize(cameraPosition-vSpot),n=normalize(vFace);
        if(dot(n,eye)<0.)n=-n;
        float dark=clamp(nightfall+afterglow*.5,0.,1.),lit=smoothstep(0.,.2,length(reflectedLight.directDiffuse));
        ${body}
        #include <opaque_fragment>`)
  }
  return m
}

// pane is (bays along, floors up, metres per bay, metres per floor). A negative
// floor height means solar cells, with the first two numbers in metres.
// The vertex colour is the metal frame, or the colour of the cells.
export const glass=special({key:'glass',head:`
  float bar(float x,float wide,float aa){return 1.-smoothstep(wide-aa,wide+aa,abs(x));}
  vec3 room(vec3 n,vec3 eye,float dark,out float warm){
    vec3 across=normalize(cross(vec3(0,1,0),n)+vec3(1e-4,0,0));
    vec3 d=-eye,ray=vec3(dot(d,across),d.y,max(.06,-dot(d,n)));
    vec2 id=vec2(floor(vPane.x/3.),floor(vPane.y));
    float a=hash1(id+vGlow*17.),b=hash1(id+vGlow*31.+4.);
    vec3 size=vec3(3.*vPane.z,vPane.w,4.6),from=vec3(fract(vPane.x/3.)*size.x,fract(vPane.y)*size.y,0.);
    vec3 far=(step(0.,ray)*size-from)/(ray+vec3(1e-4)*sign(ray));
    float k=min(far.x,min(far.y,far.z));
    vec3 hit=from+ray*k,uvw=hit/size;
    vec3 wall=mix(vec3(.62,.55,.45),mix(vec3(.5,.29,.15),vec3(.3,.42,.36),step(.6,b)),step(.45,a));
    vec3 c=wall;
    if(k==far.y)c=ray.y>0.?vec3(.8,.76,.7):vec3(.36,.22,.12)*(.8+.2*step(.5,fract(hit.x*2.4)));
    else if(k==far.z){
      // The back wall has a door, shelves or a picture.
      vec2 q=vec2(hit.x-size.x*.5,hit.y);
      float shelf=step(abs(q.x),1.1)*step(.5,q.y)*step(q.y,2.2);
      c=mix(c,mix(vec3(.2,.11,.06),.75*vec3(hash1(floor(q*vec2(9.,2.6))),hash1(floor(q*vec2(9.,2.6))+3.),.35),step(.18,fract(q.y*2.6))),shelf*step(.3,b));
    }
    warm=step(.34,a);
    float lamp=mix(.55,1.,b);
    // Daylight fades into the room. After dark the lamp near the ceiling takes over.
    vec3 sun=c*(.62*exp(-hit.z*.42)+.12);
    vec3 glow=c*vec3(1.55,.94,.47)*lamp*(.35+.9*exp(-1.1*length((uvw-vec3(.5,.93,.45))*vec3(1.2,1.,1.5))));
    c=mix(sun,mix(vec3(.012,.018,.035),glow,warm),dark);
    // Plants, tables and chairs just inside, then curtains at the sides.
    vec3 p=from+ray*(1.1/ray.z);
    if(p.x>0.&&p.x<size.x&&p.y>0.&&p.y<size.y){
      float leafy=length((p.xy-vec2(size.x*(.2+.6*a),.95))*vec2(1.,.8))+.35*cloudy(p.xy*7.+id*3.);
      float table=step(abs(p.x-size.x*(.75-.5*a)),.75)*step(.68,p.y)*step(p.y,.78);
      c=mix(c,mix(vec3(.05,.12,.04),vec3(.1,.13,.04),warm*dark)*(.6+.8*cloudy(p.xy*13.)),1.-smoothstep(.55,.62,leafy));
      c=mix(c,vec3(.24,.13,.07),table);
    }
    float side=min(fract(vPane.x/3.),1.-fract(vPane.x/3.))*size.x,drape=step(side,.75*step(.55,b));
    c=mix(c,mix(vec3(.6,.55,.47),vec3(.95,.62,.3)*lamp*warm,dark)*(.72+.28*sin(vPane.x*vPane.z*34.)),drape*.88);
    return c;
  }`,body:`
  vec3 back=reflect(-eye,n);
  float facing=clamp(dot(n,eye),0.,1.),fresnel=pow(1.-facing,5.);
  vec3 c;
  if(vPane.w<0.){
    // Cells with cut corners, silver fingers, and a frame round every module.
    vec2 cell=vPane.xy/.46,f=abs(fract(cell)-.5),w=fwidth(cell);
    float far=smoothstep(.25,.9,max(w.x,w.y));
    float gap=max(smoothstep(.462-w.x,.478,f.x),smoothstep(.462-w.y,.478,f.y));
    gap=max(gap,smoothstep(.86,.9,f.x+f.y));
    vec2 m=abs(fract(vPane.xy/vec2(.92,1.84))-.5)*vec2(.92,1.84),mw=fwidth(vPane.xy);
    float frame=max(smoothstep(.435-mw.x,.445,m.x),smoothstep(.895-mw.y,.905,m.y))*(1.-smoothstep(.2,.7,max(mw.x,mw.y)));
    float finger=bar(abs(fract(cell.x*3.)-.5),.03,w.x*3.)*(1.-smoothstep(.1,.35,w.x));
    vec3 blue=diffuseColor.rgb*(.75+.5*hash1(floor(cell)));
    // Much deeper than any sky, or the panels look like empty frames at noon.
    blue*=vec3(.3,.42,.62);
    c=mix(blue,diffuseColor.rgb*1.3+.02,mix(max(gap*.55,finger*.3),.1,far));
    c=mix(c,vec3(.24,.28,.34),frame*.6);
    c=c*(.55+.8*lit)*(1.-.94*nightfall)+skyIn(vec3(back.x,abs(back.y),back.z))*vec3(.6,.75,1.)*(.035+.4*fresnel);
  }else{
    vec2 w=fwidth(vPane.xy);
    float warm;
    vec3 inside=room(n,eye,dark,warm);
    vec3 seen=skyIn(normalize(back+.012*(hash1(floor(vPane.xy))-.5)*vec3(1.,1.,-1.)));
    // Coated glass: a clear sheet of sky over a tinted view inside.
    float sheet=clamp(mix(.2,.12,dark)+.8*fresnel+.1*(1.-facing),0.,1.);
    c=mix(inside*mix(vec3(.8,.93,.9),vec3(1.),dark),seen,sheet);
    float up=abs(fract(vPane.x)-.5),post=smoothstep(.5-.035/vPane.z-w.x,.5-.03/vPane.z,up);
    float level=fract(vPane.y),rail=max(1.-smoothstep(.05,.05+w.y,level),bar(level-.8,.012,w.y));
    float frame=max(post,rail)*(1.-.55*smoothstep(.15,.6,max(w.x,w.y)));
    vec3 light=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
    c=mix(c,light+skyIn(back)*.12,frame);
  }
  c+=mix(vec3(1.,.86,.62),vec3(1.,.5,.2),afterglow)*pow(max(0.,dot(back,coastSun)),420.)*5.*lit*(1.-nightfall);
  outgoingLight=c;`})

// Clear panes: only the reflection shows, so the plants behind stay visible.
export const clear=special({key:'clear',more:{transparent:true,depthWrite:false},body:`
  float f=pow(1.-clamp(dot(n,eye),0.,1.),4.);
  outgoingLight=skyIn(reflect(-eye,n));
  diffuseColor.a=clamp(.1+.6*f,0.,.72);
  outgoingLight+=vec3(1.,.86,.62)*pow(max(0.,dot(reflect(-eye,n),coastSun)),300.)*4.*(1.-nightfall);`})

// Small lights. White by day, their own colour after dark.
export const led=special({key:'led',body:`
  vec3 c=diffuseColor.rgb;float pulse=.9+.1*sin(seconds*1.2+vSpot.x*.6+vSpot.z*.4);
  outgoingLight=mix(outgoingLight*.5+.4*mix(vec3(.8),c,.35),c*2.1*pulse,dark);`})

export const water=special({key:'water',head:`
  float swell(vec2 p){return cloudy(p*1.1+vec2(seconds*.35,seconds*.2))+.5*cloudy(p*2.7-vec2(seconds*.5,-seconds*.3))+.22*cloudy(p*7.1+seconds*.9);}`,body:`
  vec2 q=vSpot.xz;float e=.06,h=swell(q);
  float calm=1.-smoothstep(30.,90.,length(cameraPosition-vSpot));
  vec3 up=normalize(vec3((h-swell(q+vec2(e,0.)))*.9*calm,1.4*e/.06*1.,(h-swell(q+vec2(0.,e)))*.9*calm)*vec3(1.,.6,1.));
  float f=.03+.97*pow(1.-max(0.,dot(up,eye)),5.);
  // Pale stone bed with caustics, seen through a metre of green water.
  float web=pow(1.-abs(cloudy(q*1.7+h*.5+seconds*.25)*2.-1.),9.);
  vec3 bed=mix(vec3(.035,.17,.16),vec3(.1,.33,.28),.4+.6*cloudy(q*.4))*(.45+.7*lit)+vec3(.35,.5,.38)*web*.35*lit;
  bed=mix(bed,vec3(.004,.05,.07)+vec3(.0,.5,.42)*pow(h*.6,3.)*(.6+.4*sin(seconds*.8+q.x*.3)),dark);
  // White water where the falls land. The glow attribute marks it.
  float foam=vGlow*smoothstep(.75,1.25,h+vGlow*.5);
  outgoingLight=mix(bed,skyIn(reflect(-eye,up)),clamp(f+.06,0.,1.));
  outgoingLight+=vec3(1.,.8,.55)*pow(max(0.,dot(reflect(-eye,up),coastSun)),180.)*3.*lit*(1.-nightfall);
  outgoingLight=mix(outgoingLight,mix(mix(vec3(.86,.93,.93),vec3(.8,.6,.48),afterglow),vec3(.08,.2,.24),nightfall),foam*.8);`})

// Falling water: strands that stretch as they speed up, thin at the edges.
export const falls=special({key:'falls',more:{transparent:true,depthWrite:false},body:`
  vec2 q=vPane.xy;float run=q.y*(1.+.02*q.y)-seconds*5.2;
  float strand=.55*cloudy(vec2(q.x*5.,run*.35))+.45*cloudy(vec2(q.x*15.,run*.8+4.));
  float edge=smoothstep(0.,.22,vPane.z)*smoothstep(1.,.78,vPane.z);
  float white=smoothstep(.3,.75,strand);
  // White water takes the colour of the sun and sky, and lets some sun through from behind.
  vec3 light=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
  light+=mix(vec3(.2,.22,.23),vec3(.3,.17,.11),afterglow)*(1.-nightfall);
  outgoingLight=light*mix(vec3(.62,.78,.8),vec3(1.12),white);
  outgoingLight+=vec3(.03,.13,.16)*(.35+.65*white)*nightfall;
  diffuseColor.a=clamp((.25+.8*white)*edge,0.,.95);`})
// Spray at the foot of a fall, and fireflies over the canals at night.
function dot(){
  const n=32,d=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){const r=Math.hypot(i%n-15.5,Math.floor(i/n)-15.5)/16;d[i*4]=d[i*4+1]=d[i*4+2]=255;d[i*4+3]=255*Math.max(0,1-r)**2}
  const t=new T.DataTexture(d,n,n);t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
}
export function drops(at,{size=1.5,color='#eaf6f6',opacity=.16,rise=1.5,additive=false,nightOnly=false}={}){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at.flat(),3))
  const m=new T.PointsMaterial({map:dot(),size,color,opacity,transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending})
  m.customProgramCacheKey=()=>'drops '+rise+nightOnly
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,evening,{seconds})
    s.vertexShader='uniform float seconds,nightfall,afterglow;varying float life;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float seed=fract(dot(position,vec3(12.99,7.23,3.71))),go=fract(seconds*${nightOnly?'.05':'.22'}+seed);
      life=sin(go*3.1416)${nightOnly?'*(.3+.7*step(.5,fract(seconds*.4+seed*9.)))*clamp(nightfall+afterglow*.4,0.,1.)':'*(1.-.55*nightfall)'};
      transformed+=vec3(sin(seconds*.4+seed*40.)*.5,go*${rise.toFixed(1)},cos(seconds*.33+seed*50.)*.5);`)
    s.fragmentShader='varying float life;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=life;\n#include <opaque_fragment>')
  }
  const p=new T.Points(g,m);p.frustumCulled=false;return p
}

// ---- Hanging plants, cut from the game's photographs of real leaves ----

// Loaded before the first frame, so no shadow is drawn from an empty picture.
let picture=new T.Texture()
if(typeof Image!=='undefined')try{
  picture=await new T.TextureLoader().loadAsync(new URL('../web/art/real/leaf-atlas.webp',import.meta.url).href)
  picture.colorSpace=T.SRGBColorSpace;picture.anisotropy=8
}catch{console.warn('The leaf picture did not load.')}
let greenery
const hanging=()=>greenery??=special({key:'greenery',more:{map:picture,alphaTest:.4,alphaToCoverage:true},
  vertex:'float sway=.06*sin(seconds*1.4+vSpot.x*.9+vSpot.z*1.3)*glow;transformed.x+=sway;transformed.z+=sway*.6;',
  // Pale ivy and bright fern meet in the middle, then patches lean gold or blue.
  tint:`diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,vMapUv.x<.5?.95:.62)*(vMapUv.x<.5?3.1:3.4);
    diffuseColor.rgb*=mix(vec3(.72,.86,.92),vec3(1.22,1.12,.74),cloudy(vSpot.xz*.5+vSpot.y*.37));
    diffuseColor.a*=1.+.1*max(0.,log2(max(length(fwidth(vMapUv))*1024.,1.)));`,
  // Shade gathers where the plant is rooted and under its outer leaves.
  body:`float behind=pow(max(0.,dot(-eye,coastSun)),3.);
    outgoingLight*=.5+.62*vGlow;
    outgoingLight+=diffuseColor.rgb*vec3(1.,.95,.45)*behind*lit*.8*(1.-nightfall)+diffuseColor.rgb*vec3(.9,.45,.18)*.12*dark;`})
// Where the ivy and the fern sit in the picture: left, right, bottom, top.
const cut=[[.035,.44,.518,1],[.588,.918,.503,.99]]
// A card bent once across the middle, or flat when it is far away. light runs from its root to its tip.
function cards(list,rows=[0,.5,1]){
  const at=[],no=[],uv=[],gl=[],ix=[],dye=[]
  for(const [x,y,z,turn,w,h,cell,lean,from=0,to=1,flip=1] of list){
    const c=Math.cos(turn),s=Math.sin(turn),k=at.length/3,[l,r,b,t]=cut[cell]
    for(const v of rows)for(const u of [-1,1]){
      const up=cell?v:1-v,off=lean*(cell?v*v:Math.sin(v*2.2)),e=u*flip/2+.5
      at.push(x+c*u*w/2+s*off,y+up*h,z-s*u*w/2+c*off)
      no.push(s*.8+c*u*.45,.35+.3*v,c*.8-s*u*.45);uv.push(l+(r-l)*e,b+(t-b)*up);gl.push(from+(to-from)*v);dye.push(1,1,1)
    }
    for(let i=k;i<k+rows.length*2-2;i+=2)ix.push(i,i+1,i+3,i,i+3,i+2)
  }
  const g=new T.BufferGeometry()
  for(const [name,a,n] of [['position',at,3],['normal',no,3],['uv',uv,2],['glow',gl,1],['color',dye,3]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
  g.setAttribute('pane',new T.Float32BufferAttribute(new Float32Array(at.length/3*4),4))
  g.setIndex(ix);return g
}
// vine: hangs one unit down from its spot. fern: a rosette one unit wide.
const forms={}
// A shrub far away: a handful of the same cards.
export const clump=()=>[forms.clump??=cards(Array.from({length:4},(_,i)=>{const a=i*.8+.2;return [Math.sin(a)*.1,-.04,Math.cos(a)*.1,a,1.15,.92,0,.12,.45,.95,i%2?1:-1]})),hanging()]
export function plants(list){
  // list: [form, colour, x, y, z, wide, tall, turn]
  // A dark layer against the wall, then sprays that stand further out.
  forms.vine??=cards([[-.05,-.62,.02,.1,1.05,.66,0,.05,0,.5],[.12,-1,.05,-.25,.72,.62,0,.06,.25,.8,-1],
    [-.24,-.5,.12,.55,.75,.54,0,.13,.35,1,-1],[.26,-.58,.13,-.6,.7,.6,0,.14,.3,.95],[-.1,-.86,.12,.2,.6,.5,0,.1,.5,1]])
  forms.fern??=cards(Array.from({length:8},(_,i)=>{const a=i*2.4;return [Math.sin(a)*.07,0,Math.cos(a)*.07,a,.36+.08*(i%3),.95-.07*(i%4),1,.42+.1*(i%2),.1,1]}))
  // Across the city half the cards, each half as wide again, look the same.
  forms.vineFar??=cards([[0,-.68,.03,.1,1.2,.72,0,.05,0,.6],[.14,-1,.09,-.25,.85,.7,0,.09,.3,.9,-1],[-.2,-.56,.13,.5,.95,.6,0,.13,.35,1,-1]],[0,1])
  forms.fernFar??=cards(Array.from({length:4},(_,i)=>{const a=i*1.57+.3;return [Math.sin(a)*.07,0,Math.cos(a)*.07,a,.62,.95-.09*(i%3),1,.45+.1*(i%2),.1,1]}),[0,1])
  const all=[],o=new T.Object3D(),tint=new T.Color()
  for(const form of ['vine','fern']){
    const mine=list.filter(l=>l[0]===form)
    if(!mine.length)continue
    const m=new T.InstancedMesh(forms[form],hanging(),mine.length)
    mine.forEach(([,col,x,y,z,w,h,turn=0],i)=>{o.position.set(x,y,z);o.rotation.set(0,turn,0);o.scale.set(w,h,w);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,tint.set(col))})
    m.userData.spots=mine.map(([,,x,y,z],i)=>{const a=new T.Matrix4(),c=new T.Color();m.getMatrixAt(i,a);m.getColorAt(i,c);return [a,c,x,y,z]})
    m.castShadow=form==='vine';m.receiveShadow=true;m.frustumCulled=false;all.push(m)
    const far=m.userData.far=new T.InstancedMesh(forms[form+'Far'],hanging(),mine.length)
    far.setColorAt(0,tint);far.castShadow=m.castShadow;far.receiveShadow=true;far.frustumCulled=false
  }
  return all
}
