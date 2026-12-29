// The ground of a built land: one mesh from the middle to the far hills, the
// grass growing on it, and the water around it. Colors come from the shared
// photographs in surfaces.js; this only decides where each one goes.
import * as T from './vendor/three.js'
import {solidUniforms} from './surfaces.js'
import {daylight} from './daylight.js'
import {tuft} from './land-plants.js'
import {weatherUniforms} from './weather.js'
import {coast,beyond} from './land-ground.js'

const tau=2*Math.PI,step=T.MathUtils.smoothstep
export const lite=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches
export const clock={value:0}

// photo: the picture on the ground. earth and mud: what shows through where it is worn.
// blade: grass color, tall: its height in metres. wild: what grows on the hills.
export const grounds={
  meadow:{photo:'meadow',mud:'path',color:'#74834c',earth:'#8d7150',rock:'#8b8274',blade:'#93a45c',tall:.34,bare:.35,wild:['oak','oak','pine','birch'],woods:1},
  autumn:{photo:'meadow',mud:'path',color:'#8a8347',earth:'#7d5f42',rock:'#8b8274',blade:'#a89a55',tall:.22,bare:.4,petals:'#c9702f',wild:['maple','maple','maple','birch','oak','pine'],leaves:['#c8562a','#d9792b','#e0a236','#a83a26','#c8662c'],hills:'#e6cf9c',woods:2.4},
  savanna:{photo:'meadow',mud:'soil',color:'#b79a58',earth:'#a5784d',rock:'#a08565',blade:'#cdae66',tall:.6,bare:.55,wild:['acacia','acacia','bush'],woods:.45},
  heath:{photo:'meadow',mud:'soil',color:'#7c7550',earth:'#5d4b3d',rock:'#7f7c80',bloom:'#80618c',blade:'#8d8a55',tall:.3,bare:.5,wild:['pine','birch','heather','heather'],woods:.9},
  sand:{photo:'sand',mud:'gravel',color:'#e2cda2',earth:'#cdb285',rock:'#b9a282',blade:'#a8a860',tall:0,bare:.3,wild:['palm','palm','bush'],woods:.4},
  desert:{photo:'desert',mud:'redsoil',color:'#c98a5c',earth:'#b06f4b',rock:'#b06a4a',blade:'#b59a62',tall:0,bare:.7,wild:['cactus','dead','bush','cactus'],woods:.45,bands:1},
  snow:{photo:'snow',mud:'path',color:'#e9eef4',earth:'#c9d0d8',rock:'#7f848c',blade:'#cfd5cf',tall:0,bare:.2,wild:['pine'],woods:1.1,soft:.35},
  stone:{photo:'rock',mud:'gravel',color:'#9c958a',earth:'#857a6a',rock:'#8c857b',blade:'#87954f',tall:0,bare:.4,wild:['pine','bush'],woods:.5},
  soil:{photo:'soil',mud:'path',color:'#6b4c36',earth:'#543a29',rock:'#7d7064',blade:'#7f9a4c',tall:0,bare:.4,wild:['oak','bush','birch'],woods:.8}
}
const same={grass:'meadow',lawn:'meadow',field:'meadow',beach:'sand','dark soil':'soil',dirt:'soil',earth:'soil',mud:'soil',rock:'stone',rocks:'stone',ice:'snow',fall:'autumn',october:'autumn',heather:'heath',prairie:'savanna',plain:'savanna'}
export const groundKind=name=>{const k=String(name??'').toLowerCase();return grounds[k]?k:same[k]??'meadow'}
const paint=(value,or)=>{try{return new T.Color(value??or)}catch{return new T.Color(or)}}

const noise=`
  float landHash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
  float landWash(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(landHash(i),landHash(i+vec2(1,0)),f.x),mix(landHash(i+vec2(0,1)),landHash(i+1.),f.x),f.y);
  }
`
// The same line as coast() in land-ground.js.
const shoreline='float landCoast(float x){float far=max(0.,abs(x)-90.);return 60.+2.*sin(x*.043+.6)+.9*sin(x*.117+2.)-.0022*far*far;}'
const books=new Map()
const book=kind=>{if(!books.has(kind))books.set(kind,solidUniforms(kind));return books.get(kind)}
let earth
// One material for every land. A land sets the numbers when you arrive.
function earthMaterial(){
  if(earth)return earth
  const u={wetness:weatherUniforms.wet,snowfall:weatherUniforms.snow,ways:{value:Array.from({length:6},()=>new T.Vector2())},wayCount:{value:0},
    turf:{value:new T.Color()},soil:{value:new T.Color()},stone:{value:new T.Color()},hills:{value:new T.Color()},fallen:{value:new T.Color()},seaside:{value:1},
    // how bare, rock bands, fallen petals, how strongly the picture shows
    land:{value:new T.Vector4()},bloom:{value:new T.Vector4()}}
  for(const n of ['A','B','C','D'])Object.assign(u,{['page'+n]:{value:new T.Vector2(0,1)},['mean'+n]:{value:new T.Vector3(1,1,1)}})
  const any=book('grass')
  u.pigment=any.pigment;u.relief=any.relief
  const material=new T.MeshStandardMaterial({roughness:.94})
  material.userData.shared=true
  material.customProgramCacheKey=()=>'land ground '+lite
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,u)
    shader.vertexShader='varying vec3 landSpot,landUp;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlandSpot=position;landUp=normal;')
    shader.fragmentShader=`
      precision highp sampler2DArray;
      varying vec3 landSpot,landUp;
      uniform sampler2DArray pigment,relief;
      uniform vec2 pageA,pageB,pageC,pageD,ways[6];
      uniform int wayCount;
      uniform vec3 meanA,meanB,meanC,meanD,turf,soil,stone,hills,fallen;
      uniform vec4 land,bloom;
      uniform float wetness,snowfall,seaside;
      ${noise}
      ${shoreline}
      vec3 seen(vec2 page,vec3 mean,vec2 p,out vec3 r){
        vec3 c=texture(pigment,vec3(p*page.y,page.x)).rgb/mean;
        r=texture(relief,vec3(p*page.y,page.x)).rgb;r.xy=r.xy*2.-1.;
        ${lite?'':`// A second look, turned and larger, hides the repeat.
        c*=mix(vec3(1.),texture(pigment,vec3(mat2(.8,-.6,.6,.8)*p*page.y*.23+.4,page.x)).rgb/mean,.5);`}
        return c;
      }
    `+shader.fragmentShader
      .replace('#include <color_fragment>',`
      vec3 lean;float coarse=.94;
      {
        vec2 p=landSpot.xz;
        float r=length(p),y=landSpot.y;
        float n1=landWash(p*.055+3.),n2=landWash(p*.21+7.),n3=landWash(p*.83),n4=landWash(p*3.7),n5=landWash(p*13.);
        float way=0.,rut=0.;
        for(int i=0;i<6;i++){
          if(i>=wayCount)break;
          vec2 d=ways[i];
          float along=dot(p,d),across=dot(p,vec2(-d.y,d.x));
          float edge=abs(across)+(n3-.5)*1.3+(n4-.5)*.5;
          float on=(1.-smoothstep(2.1,3.2,edge))*smoothstep(18.,23.,along+(n3-.5)*4.);
          float wheel=exp(-pow((abs(across)-1.1+.2*(n3-.5))*2.1,2.));
          // Grass comes up between the wheels.
          way=max(way,on*(1.-.62*exp(-across*across*4.)*smoothstep(.3,.7,n4)));
          rut=max(rut,on*wheel);
        }
        vec3 ra,rb,rc;
        vec3 a=seen(pageA,meanA,p,ra),b=seen(pageB,meanB,p*1.13+4.,rb);
        float slope=1.-normalize(landUp).y;
        vec2 cliff=abs(landUp.x)>abs(landUp.z)?vec2(p.y,y):vec2(p.x,y);
        vec3 c=seen(pageC,meanC,mix(p,cliff,step(.3,slope)),rc);
        a=mix(vec3(1.),a,land.w);
        vec3 top=turf*a*mix(vec3(.66,.74,.7),vec3(1.12,1.03,.86),smoothstep(.12,.88,n1*.5+n2*.32+n3*.18))*(.8+.36*n4)*(.9+.2*n5);
        // Dry stalks and seed heads, seen from far away as a paler bloom.
        top=mix(top,bloom.rgb*(.75+.5*n4)*a,bloom.a*(.3+.7*smoothstep(.42,.74,landWash(p*vec2(.13,.19)+n2)*.75+n3*.25)));
        top=mix(top,top*hills,smoothstep(1.5,13.,y));
        vec3 low=soil*b*(.82+.3*n3)*(.9+.2*n5);
        // Worn where people gather, along the roads, and here and there.
        float worn=(1.-smoothstep(8.,14.,r+(n2-.5)*7.))*(.3+.65*smoothstep(.35,.65,n3*.6+n4*.4));
        float bald=land.x*smoothstep(.56,.84,n2*.62+n3*.38);
        float show=clamp(max(max(way,worn),bald),0.,1.);
        // The taller parts of each picture win at the seam.
        show=smoothstep(.28,.72,show+(dot(b,vec3(.33))-dot(a,vec3(.33)))*.22*step(.02,show));
        vec3 gravel=mix(low,low*vec3(1.35,1.33,1.28),way*(.55+.45*n5));
        vec3 all=mix(top,gravel*(1.-.2*rut),show);
        lean=mix(ra,rb,show);
        // Rock breaks through on the steep parts, in layers where it is a desert.
        float crag=smoothstep(.2,.42,slope+(n3-.5)*.18)*step(80.,r);
        vec3 cut=stone*c*(.8+.4*n2);
        float band=landWash(vec2(y*1.5+n2*1.3,3.));
        cut*=mix(vec3(1.),mix(vec3(.72,.66,.66),vec3(1.32,1.24,1.1),band),land.y);
        all=mix(all,cut,crag);lean=mix(lean,rc,crag);
        // The beach: dry sand, then darker and shining where the waves have been.
        float sea=p.y-landCoast(p.x),wet=0.;
        float shore=seaside*smoothstep(-19.,-14.5,sea+(n3-.5)*5.+(n2-.5)*4.);
        if(shore>0.){
          vec3 rd,sand=vec3(.78,.6,.39)*seen(pageD,meanD,p,rd)*(.86+.2*n3)*(.95+.1*n5);
          wet=smoothstep(-5.2,-2.6,sea+(n2-.5)*2.6+(n3-.5)*.6);
          // A line of weed and shells where the last tide stopped.
          sand*=1.-.42*exp(-pow((sea+6.4+(n2-.5)*3.)*1.6,2.))*smoothstep(.45,.75,n4);
          sand=mix(sand,sand*vec3(.5,.49,.5),wet);
          all=mix(all,sand,shore);lean=mix(lean,rd*mix(1.,.25,wet),shore);
        }
        float petal=(1.-smoothstep(.3,1.1,fwidth(p.x*21.)+fwidth(p.y*21.)))*step(1.-land.z*(.25+.75*smoothstep(.3,.75,n2)),landHash(floor(p*21.+n4*2.)));
        all=mix(all,fallen*(.8+.3*n5),petal*(1.-crag)*(1.-shore)*.9);
        diffuseColor.rgb*=all;
        coarse=mix(clamp(.94+(lean.b-.62)*.4,.5,1.),.24,wet);
        // Rain soaks in, and stands in the ruts and hollows.
        if(wetness>.002){
          float dip=.68*landWash(p*.37+3.1)+.32*landWash(p*1.35)+.12*rut;
          float puddle=smoothstep(0.,.07,dip-1.+.42*wetness*(.45+.55*show))*(1.-smoothstep(.02,.1,slope))*smoothstep(.08,.3,wetness)*(1.-shore);
          diffuseColor.rgb*=(1.-.38*wetness*(1.-wet))*(1.-.45*puddle);
          coarse=mix(mix(coarse,min(coarse,.42),.7*wetness),.05,puddle);lean*=1.-.95*puddle;
        }
        if(snowfall>.002){
          float drift=smoothstep(.75,.35,landWash(p*.9)+1.-1.5*snowfall)*(1.-smoothstep(.28,.6,slope))*(1.-wet);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),drift);coarse=mix(coarse,.8,drift);
        }
      }`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=coarse;')
      .replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(lean.x,0.,lean.y,0.)).xyz*.9);')
  }
  earth={material,u,pages:['grass','soil','rock']}
  return earth
}

// Height, and where grass may grow, one texel per metre. Shared by the blades.
const span=256
const cover={value:null}
let blades
function bladeMaterial(){
  if(blades)return blades
  const u={field:{value:new T.Vector4()},cover,tall:{value:.3}}
  const material=daylight('leaf')
  material.vertexColors=true;material.userData.shared=true
  const base=material.onBeforeCompile
  material.customProgramCacheKey=()=>'land blades'
  material.onBeforeCompile=shader=>{
    base(shader)
    Object.assign(shader.uniforms,u,{breeze:{value:.05}})
    shader.vertexShader=('attribute vec4 seat;uniform vec4 field;uniform sampler2D cover;uniform float tall;\n'+noise+shader.vertexShader)
      .replace('#include <begin_vertex>',`
      vec3 transformed=position;
      {
        // Every tuft lives on a tile that repeats, and shows up on the copy
        // nearest to you. Walking never runs out of grass.
        float tile=field.z*seat.w;
        vec2 home=seat.xy*tile,here=home+tile*floor((field.xy-home)/tile+.5);
        vec4 spot=texture2D(cover,here/${span}.+.5);
        float n=landWash(here*.21+7.),m=landWash(here*.83);
        float grow=spot.r*(.55+.75*m)*(.75+.5*fract(seat.z*7.13));
        grow*=1.-smoothstep(.36,.5,length(here-field.xy)/tile);
        grow*=smoothstep(.12,.3,spot.r+(fract(seat.z*3.7)-.5)*.35);
        float a=seat.z*6.2831853,c=cos(a),s=sin(a);
        float wide=(seat.w>1.5?2.1:1.)*(.5+.5*min(1.,grow*1.6));
        transformed.xz=mat2(c,s,-s,c)*position.xz*tall*vec2(2.4)*wide*.62;
        transformed.y=position.y*tall*grow;
        transformed+=vec3(here.x,spot.g-.015,here.y);
        if(grow<.09)transformed=vec3(here.x,-30.,here.y);
        vColor.rgb*=mix(vec3(.86,.94,.8),vec3(1.34,1.16,.9),n*.6+.4*fract(seat.z*5.7));
      }`)
  }
  return blades={material,u}
}
function bladeField(count,wide,geometry){
  const g=new T.InstancedBufferGeometry(),seat=new Float32Array(count*4)
  g.index=geometry.index
  for(const name in geometry.attributes)g.setAttribute(name,geometry.attributes[name])
  // An even scatter without rows.
  for(let i=0;i<count;i++)seat.set([(i*.7548776662)%1,(i*.5698402910)%1,(i*.6180339887)%1,wide],i*4)
  g.setAttribute('seat',new T.InstancedBufferAttribute(seat,4));g.instanceCount=count
  const mesh=new T.Mesh(g,bladeMaterial().material)
  mesh.frustumCulled=false;mesh.receiveShadow=true
  return mesh
}

// Rows of waves: how high, which one it is, and how much of it there is here.
const surf=`
  vec3 landSurf(float x,float s){
    float row=s/15.+clock*.13+landWash(vec2(x*.018,3.))*1.5+.12*landWash(vec2(x*.12,9.));
    float k=(fract(row)-.5)*6.5;
    return vec3(exp(-k*k*(k<0.?2.6:.7)),row,smoothstep(.5,8.,s)*(1.-.75*smoothstep(26.,75.,s)));
  }
  float landTide(float x){return .035*sin(clock*.55+landWash(vec2(x*.03,1.))*5.)+.012;}
`
let sheet
// Water you can see into at the edge. depth, 0 to 1, comes with each corner.
export function waterMaterial(){
  if(sheet)return sheet
  sheet=new T.MeshStandardMaterial({roughness:.09,transparent:true})
  sheet.userData.shared=true
  sheet.customProgramCacheKey=()=>'land water'
  sheet.onBeforeCompile=shader=>{
    shader.uniforms.clock=clock
    shader.vertexShader='uniform float clock;attribute vec2 depth;varying vec2 deep;varying vec3 sea;\n'+noise+surf+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      deep=depth;sea=(modelMatrix*vec4(position,1.)).xyz;
      if(depth.y>1.){
        // The edge runs up the sand and back, and waves roll in behind it.
        float wash=landTide(sea.x);
        vec3 wave=landSurf(sea.x,depth.y-20.);
        deep.x+=wash/2.6;transformed.y+=wash+wave.x*wave.z*.26;sea.y=transformed.y;
      }`)
    shader.fragmentShader='uniform float clock;varying vec2 deep;varying vec3 sea;\n'+noise+surf+shader.fragmentShader
      .replace('#include <color_fragment>',`
        float open=min(deep.y,1.),out_=deep.y-20.,d=deep.x,chop=landWash(sea.xz*1.3+clock*.25);
        diffuseColor.rgb=mix(mix(vec3(.12,.15,.08),vec3(.09,.29,.27),open),mix(vec3(.018,.04,.032),vec3(.008,.07,.12),open),smoothstep(.05,.8,d));
        float foam=open*(1.-smoothstep(.03,.16,d+.05*sin(clock*.8+chop*5.+d*40.)))*smoothstep(.35,.7,landWash(sea.xz*3.+vec2(clock*.4,0.)));
        if(open>.5){
          vec3 wave=landSurf(sea.x,out_);
          float lace=landWash(sea.xz*vec2(1.6,1.9)+clock*.12)*.6+landWash(sea.xz*4.6-clock*.2)*.4;
          // White along the crest, then torn lace behind it, thinner farther out.
          float broken=1.-smoothstep(15.,27.,out_+(landWash(vec2(sea.x*.07,floor(wave.y)))-.5)*16.);
          float behind=smoothstep(.47,.5,fract(wave.y))*(1.-smoothstep(.5,.98,fract(wave.y)));
          foam=max(foam*.8,broken*wave.z*max(smoothstep(.55,.9,wave.x)*(.55+.45*lace),behind*smoothstep(.46,.66,lace)*.85));
          foam=max(foam,(1.-smoothstep(.012,.05,d))*smoothstep(.3,.62,lace)*step(0.,d));
          diffuseColor.rgb+=vec3(.01,.05,.045)*wave.x*wave.z;
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.88,.86),foam);
        diffuseColor.a=max(smoothstep(0.,mix(.1,.05,open),d)*mix(mix(.72,.42,open),.97,smoothstep(.05,mix(.6,.38,open),d)),foam*step(0.,d));`)
      .replace('#include <normal_fragment_maps>',`
        {
          vec2 q=sea.xz,w=vec2(0.);
          float away=length(vViewPosition),open=min(deep.y,1.),size=mix(.35,1.,open);
          for(int i=0;i<5;i++){
            float k=float(i),f=(.55+k*k*.75)/size,a=k*2.1+.6;
            vec2 dir=vec2(cos(a),sin(a));
            w+=dir*cos(dot(q,dir)*f+clock*(.8+.5*k)+3.*landWash(q*.35/size+k))*(.034/(1.+k*.25));
          }
          w+=(vec2(landWash(q*5./size+clock*.9),landWash(q*5./size+31.-clock*.8))-.5)*.09;
          w*=mix(.45,1.,open)*(1.-.94*smoothstep(12.,120.,away));
          normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);
        }`)
  }
  return sheet
}
// A round sheet of water with a wandering edge.
export function pool(radius,edge=0){
  const at=[],depth=[],index=[],around=40,rings=[0,.4,.7,.86,.94,1]
  for(const [j,t] of rings.entries())for(let i=0;i<=around;i++){
    const a=i/around*tau,r=radius*t*(1+.1*Math.sin(a*2+edge)+.06*Math.sin(a*5+edge*2))
    at.push(Math.cos(a)*r,0,Math.sin(a)*r);depth.push(step(1-t,0,.5),0)
    if(j&&i<around){const p=(j-1)*(around+1)+i,q=p+around+1;index.push(p,p+1,q,q,p+1,q+1)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('depth',new T.Float32BufferAttribute(depth,2))
  g.setAttribute('normal',new T.Float32BufferAttribute(at.map((_,i)=>i%3===1?1:0),3));g.setIndex(index)
  return new T.Mesh(g,waterMaterial())
}
function polar(rings,around,corner){
  const index=[]
  for(let j=0;j<rings.length;j++)for(let i=0;i<=around;i++){
    const a=i/around*tau
    corner(Math.cos(a)*rings[j],Math.sin(a)*rings[j],rings[j])
    if(j&&i<around){const p=(j-1)*(around+1)+i,q=p+around+1;index.push(p,p+1,q,q,p+1,q+1)}
  }
  return index
}
// Low enough that a crest stays under a pier at ground height.
const level=-.32
export function landscape(where){
  const {material,u}=earthMaterial(),group=new T.Group()
  const rings=[0,24,40,44,48,51,54,57,60,63,66,69,72,75,78,81,84,87,90,94,98,103,109,115,122,130,138,147,157,168,180,193,207,222,240,262,290],at=[]
  const index=polar(rings,168,(x,z)=>at.push(x,where.height(x,z),z))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals()
  // The first and last corner of a ring are the same place.
  const n=g.attributes.normal
  for(let i=0;i<169;i++)n.setXYZ(i,0,1,0)
  for(let j=1;j<rings.length;j++){const a=j*169,b=a+168;n.setXYZ(b,n.getX(a),n.getY(a),n.getZ(a))}
  const ground=new T.Mesh(g,material),shore=where.shore!==false
  ground.receiveShadow=true;ground.frustumCulled=false
  group.add(ground)
  if(shore){
    // Rows run along the waterline, close together where the waves break.
    const at=[],depth=[],up=[],index=[],xs=[],rows=[]
    for(let x=0;x<=440;x+=x<120?3:x<200?8:24)xs.push(x,...x?[-x]:[])
    xs.sort((a,b)=>a-b)
    for(let s=-4;s<480;s+=s<44?lite?2:1.25:s<80?6:s<160?20:80)rows.push(s)
    for(const [j,s] of rows.entries())for(const [i,x] of xs.entries()){
      const z=coast(x)+s
      at.push(x,level,z);up.push(0,1,0);depth.push(Math.min(1,s>0?.045*s/2.6:.0123*s),s+20)
      if(j&&i){const q=j*xs.length+i,p=q-xs.length;index.push(p-1,q-1,p,p,q-1,q)}
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(up,3));g.setAttribute('depth',new T.Float32BufferAttribute(depth,2));g.setIndex(index)
    const sea=new T.Mesh(g,waterMaterial())
    sea.frustumCulled=false;group.add(sea)
  }
  const near=tuft(1,8,2),far=tuft(2,5,1)
  const fields=[bladeField(lite?4200:12500,1,near),bladeField(lite?3200:10000,2.4,far)]
  group.add(...fields)
  const half=new Uint16Array(span*span*4),map=new T.DataTexture(half,span,span,T.RGBAFormat,T.HalfFloatType)
  map.minFilter=map.magFilter=T.LinearFilter
  const to=T.DataUtils.toHalfFloat,open=new Float32Array(span*span)
  for(let j=0;j<span;j++)for(let i=0;i<span;i++){
    const x=i+.5-span/2,z=j+.5-span/2,r=Math.hypot(x,z),y=where.height(x,z),n=j*span+i
    let grow=1-.72*(1-step(r,9,14))
    for(const {d} of where.gates)if(x*d[0]+z*d[1]>19)grow*=step(Math.abs(x*d[1]-z*d[0]),1.9,3.5)*.92+.08
    if((shore?beyond(x,z):r-80)>4)grow*=step(y,.35,1)
    if(shore)grow*=1-step(z-coast(x)+1.5*Math.sin(x*.7)*Math.sin(x*.23),-19,-14)
    open[n]=grow;half[n*4+1]=to(y)
  }
  let boxes=[]
  // No blades through floors and walls.
  function settle(next=boxes){
    boxes=next
    const grow=open.slice()
    for(const b of boxes){
      if(b.w<1.1||b.d<1.1)continue
      const c=Math.cos(b.turn??0),s=Math.sin(b.turn??0),r=Math.hypot(b.w,b.d)/2+1
      for(let z=Math.floor(b.z-r);z<=b.z+r;z++)for(let x=Math.floor(b.x-r);x<=b.x+r;x++){
        const i=x+span/2,j=z+span/2
        if(i<0||j<0||i>=span||j>=span)continue
        const u=x+.5-b.x,v=z+.5-b.z
        if(Math.abs(u*c+v*s)<b.w/2+.3&&Math.abs(v*c-u*s)<b.d/2+.3)grow[j*span+i]=0
      }
    }
    for(let i=0;i<grow.length;i++)half[i*4]=to(grow[i])
    map.needsUpdate=true
  }
  function set({kind,color,grass,petals,trees}={}){
    const k=grounds[groundKind(kind)],main=paint(color,k.color)
    u.turf.value.copy(main);u.soil.value.set(k.earth);u.stone.value.set(k.rock)
    // A color of your own tints the soil and the blades too.
    if(color){u.soil.value.lerp(main,.25);u.stone.value.lerp(main,.2)}
    u.hills.value.set(k.hills??(k.photo==='meadow'?'#c3d0c0':'#e2dedc'))
    const seed=paint(k.bloom,'#a39a62');u.bloom.value.set(seed.r,seed.g,seed.b,k.photo==='meadow'?k.bloom?.72:.4:0)
    petals??=k.petals
    u.fallen.value.copy(paint(petals,'#f4c6d6'))
    u.land.value.set(k.bare,k.bands??0,petals?.12:0,k.soft??1)
    earth.pages=[k.photo,k.mud,'rock']
    const blade=bladeMaterial()
    blade.material.color.set(k.blade);if(color)blade.material.color.lerp(main,.75).multiplyScalar(1.12)
    const tall=grass===false?0:Number.isFinite(+grass)&&typeof grass!=='boolean'&&grass!=null?Math.min(1.4,Math.max(0,+grass)):grass===true&&!k.tall?.32:k.tall
    blade.u.tall.value=tall
    for(const f of fields)f.visible=tall>.02
    return {...k,tall,wild:trees?[trees].flat():k.wild}
  }
  u.seaside.value=+shore
  u.wayCount.value=Math.min(6,where.gates.length)
  where.gates.slice(0,6).forEach(({d},i)=>u.ways.value[i].set(...d))
  settle([])
  return {group,set,settle,
    // Grass gathers a little ahead of the camera, where it is seen.
    tick(camera){
      cover.value=map
      for(const [i,n] of ['A','B','C','D'].entries()){
        const from=book(earth.pages[i]??'sand')
        u['page'+n].value.set(from.layer.value,from.scale.value);u['mean'+n].value.copy(from.meanTint.value)
      }
      const e=camera.matrixWorld.elements,size=lite?15:25,flat=Math.hypot(e[8],e[10])||1
      bladeMaterial().u.field.value.set(e[12]-e[8]/flat*size*.4,e[14]+62-e[10]/flat*size*.4,size,0)
    },
    close(){
      group.traverse(m=>m.geometry?.dispose());map.dispose()
      if(cover.value===map)cover.value=null
      group.removeFromParent()
    }}
}
