import * as T from './vendor/three.js'

// Real materials, one shader. Each kind is a layer in a pair of texture
// arrays plus a few numbers. The texture is divided by its own average, so
// the tint a builder gives is the color the finished piece really has.
// size: metres the picture spans. lay: which way it runs.
//   grain follows the longest side, level stays upright, slope climbs a roof,
//   land is continuous across the ground.
const grain=1,level=0,slope=2,land=3
const wood=size=>({lay:grain,size,rough:.72,bump:.9})
export const kinds={
  paint:{rough:.46,worn:.5},
  teak:{lay:grain,grow:1.5,rough:.74,bump:1,wet:.4,street:1},
  wood:wood(1.6),
  varnish:{...wood(.5),rough:.17,bump:.12,depth:.75,gloss:1},
  siding:{lay:level,size:1.8,rough:.55,bump:1,worn:1},
  stucco:{lay:level,size:2.4,rough:.9,bump:.8,worn:1},
  brick:{lay:level,size:1.6,rough:.86,bump:1,worn:.8},
  paving:{lay:land,grow:1.35,rough:.72,bump:.9,wet:.5,street:1},
  concrete:{lay:land,size:2.6,rough:.86,bump:.6,street:1},
  asphalt:{lay:land,rough:.9,bump:.8,wet:.25,street:1},
  sand:{lay:land,size:2.4,rough:.95,bump:.8,street:1},
  grass:{lay:land,rough:.9,bump:1,street:1,patchy:1,through:.1},
  soil:{lay:land,size:2,rough:.96,bump:1,street:1},
  rock:{lay:land,size:2.6,rough:.88,bump:1.1},
  rooftile:{lay:slope,grow:1.4,rough:.78,bump:1.1},
  metalroof:{lay:slope,size:2.4,rough:.36,bump:1,metal:.35},
  bark:{lay:level,size:1.2,rough:.92,bump:1.1},
  shingle:{lay:level,rough:.86,bump:1},limestone:{lay:level,rough:.8,bump:.9,worn:.6},drystone:{lay:level,rough:.88,bump:1.1},
  palmbark:{lay:level,rough:.92,bump:1.1},
  redsoil:{lay:land,rough:.95,bump:1},gravel:{lay:land,rough:.92,bump:1,street:1},meadow:{lay:land,rough:.92,bump:1,patchy:.8},
  path:{lay:land,rough:.95,bump:1},desert:{lay:land,rough:.95,bump:1},dune:{lay:land,rough:.95,bump:1},snow:{lay:land,rough:.6,bump:.8},
  leaf:{lay:level,size:.9,rough:.52,bump:.6,through:.55,breeze:.016,patchy:.7},
  palm:{lay:level,size:.9,rough:.45,bump:.35,through:.6,breeze:.05,patchy:.4},
  canvas:{lay:level,size:.5,rough:.88,bump:.55,through:.4},
  rope:{lay:grain,grow:2,rough:.93,bump:1.1},
  brass:{rough:.24,metal:1,brushed:1},chrome:{rough:.07,metal:1},steel:{rough:.36,metal:1,brushed:1},
  solar:{rough:.12,cells:1},
  // Names from before the photographs.
  model:{rough:.5,worn:.5,beads:1},hull:{rough:.22,gloss:1,dyed:1},
  ground:{from:'concrete',lay:land,size:2.6,rough:.88,bump:.7,depth:.7,dyed:1,street:1},
  island:{from:'grass',lay:land,grow:2.6,rough:.93,bump:.8,depth:.6,dyed:1,patchy:1},
  metal:{rough:.3,metal:.55,dyed:1},lamp:{rough:.5,lamp:1}
}
// How far rain soaks in, and how readily it stands in puddles.
const soaks={paving:[.9,1],asphalt:[1,1],concrete:[.9,1],ground:[.9,.9],teak:[.9,.68],brick:[.7,.5],sand:[1,.3],soil:[1,.8],redsoil:[1,.6],path:[1,.7],gravel:[.8,.4],
  dune:[.8,0],desert:[.9,.3],grass:[.4,.12],meadow:[.4,.1],island:[.4,0],rock:[.8,0],limestone:[.6,0],drystone:[.7,0],rooftile:[.7,0],shingle:[.6,0],wood:[.6,0],bark:[.6,0],
  leaf:[.25,0],palm:[.25,0],canvas:[.4,0],rope:[.5,0]}
export const older={tile:'rooftile',leaves:'leaf',lawn:'grass',road:'asphalt',pavers:'paving',boards:'teak'}

// A person is two units tall in every scene, so a unit is about .87 m.
const metre=1/.87
const lite=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches
const blank=(...rgba)=>{
  const t=new T.DataArrayTexture(new Uint8Array(rgba),1,1,1)
  t.needsUpdate=true
  return t
}
const pigment={value:blank(255,255,255,255)},relief={value:blank(128,128,128,255)}
const waiting=[]
let book=null
function settle(kind,u){
  const k=kinds[kind],page=book?.[k.from??kind]
  u.layer.value=page?page.layer:0
  u.pages.value=page&&k.lay!==undefined?1:0
  u.meanTint.value.set(...(page?.average??[1,1,1]))
  u.middle.value=page?.rough??.6
  u.scale.value=1/((page?.metres??k.size??1)*metre*(k.grow??1))
}
export function solidUniforms(kind){
  const k=kinds[kind]
  const u={pigment,relief,layer:{value:0},pages:{value:0},scale:{value:1},meanTint:{value:new T.Vector3(1,1,1)},lay:{value:k.lay??0},middle:{value:.6},
    // roughness, metalness, relief, how strongly the picture shows
    body:{value:new T.Vector4(k.rough,k.metal??0,k.bump??0,k.depth??1)},
    // light through the leaf, wet patches, large patches, wear by the ground
    nature:{value:new T.Vector4(k.through??0,k.wet??0,k.patchy??0,k.worn??0)},
    // brushed, solar cells, dark glass beads, lit lamp
    trade:{value:new T.Vector4(k.brushed??0,k.cells??0,k.beads??0,k.lamp??0)},
    street:{value:k.street??0},breeze:{value:k.breeze??0},soak:{value:new T.Vector2(...(soaks[kind]??[.3,0]))}}
  settle(kind,u)
  if(!book)waiting.push([kind,u])
  return u
}
// Both files are one tall strip of tiles, and small screens read smaller ones: color, and normal, roughness and
// height. Read them back through WebGL, because a 2D canvas would multiply
// the first three by the fourth. Then swap both arrays in at once.
async function stock(){
  const root=new URL('./art/real/',import.meta.url),side=lite?256:512
  const get=async name=>{
    const reply=await fetch(new URL(name,root))
    if(!reply.ok)throw Error(name+' '+reply.status)
    return reply
  }
  const index=(await(await get('index.json')).json()).kinds
  const count=Math.max(...Object.values(index).map(k=>k.layer))+1
  const table=document.createElement('canvas'),gl=table.getContext('webgl2')
  const raw={premultiplyAlpha:'none',colorSpaceConversion:'none'}
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
  gl.bindFramebuffer(gl.FRAMEBUFFER,gl.createFramebuffer())
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  const made=[]
  for(const name of ['color','detail']){
    const strip=await createImageBitmap(await(await get(name+'-'+side+'.webp')).blob(),raw)
    const data=new Uint8Array(side*side*4*count),tile=new Uint8Array(side*side*4)
    for(let i=0;i<count;i++){
      const image=await createImageBitmap(strip,0,i*side,side,side,raw)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0)
      gl.readPixels(0,0,side,side,gl.RGBA,gl.UNSIGNED_BYTE,tile)
      data.set(tile,i*tile.length)
      image.close()
    }
    strip.close()
    const t=new T.DataArrayTexture(data,side,side,count)
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
    t.generateMipmaps=true;t.anisotropy=lite?2:6
    if(!made.length)t.colorSpace=T.SRGBColorSpace
    // The graphics card has its copy after the first upload.
    t.onUpdate=()=>{t.image={width:side,height:side,depth:count,data:null}}
    t.needsUpdate=true
    made.push(t)
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  ;[pigment.value,relief.value]=made
  book=index
  for(const [kind,u] of waiting)settle(kind,u)
  waiting.length=0
}
if(typeof document!=='undefined')stock().catch(e=>console.warn('Surface pictures did not load:',e.message))

export const solidPars=`
  ${lite?'#define LITE':''}
  precision mediump sampler2DArray;
  uniform sampler2DArray pigment,relief;
  uniform float middle,layer,pages,scale,lay,street;
  uniform vec3 meanTint;
  uniform vec4 body,nature,trade;
  uniform vec2 soak;
  uniform float wetness,rainfall,snowfall,roomTime;
  // Rings where drops land in standing water: one drop a cell, over and over.
  vec2 rings(vec2 p){
    vec2 i=floor(p),lean=vec2(0.);
    float t=roomTime*1.25+fleck(i+7.3)*9.,age=fract(t),n=floor(mod(t,61.));
    vec2 d=fract(p)-.28-.44*vec2(fleck(i+n*1.7),fleck(i.yx+n*2.3));
    float far=length(d),edge=far-age*.27;
    return d/max(far,.01)*sin(edge*52.)*exp(-edge*edge*330.)*(1.-age)*step(fleck(i+n*3.1),.25+.75*rainfall);
  }
  // Unfold a point on one face of the piece. Linear, so it also carries derivatives.
  vec2 unfold(vec3 s,int face){
    vec2 q=face==0?s.zy:face==1?s.xz:s.xy;
    vec2 size=face==0?pieceSize.zy:face==1?pieceSize.xz:pieceSize.xy;
    bool turn=lay<.5||lay>2.5?false:lay<1.5?size.y>size.x*1.05:face==1&&size.y>size.x*1.05;
    if(turn)q=q.yx;
    // A roof is measured along its slope, not straight up.
    if(lay>1.5&&lay<2.5&&face!=1)q.y/=max(.3,sqrt(max(0.,1.-pieceFace.y*pieceFace.y)));
    return vec2(q.x,-q.y)*scale;
  }
`
// After color_fragment. Leaves tilt (surface gradient), coarse and shine for the later stages.
export const solidColor=`
  vec3 outward=pieceFace.xyz,tilt=vec3(0.);
  float coarse=body.x;
  bool wild=lay>2.5;
  vec3 spot=pieceSpot;
  if(wild){spot=beachWorld;outward=abs(inverseTransformDirection(normalize(vNormal),viewMatrix));}
  else if(lay>.5&&lay<1.5)spot+=pieceShift.xyz;
  if(pages>.5){
    if(lay>1.5&&lay<2.5&&outward.y<.985)outward.y=0.;
    vec3 share=pow(outward,vec3(${lite?'24.':'9.'}));share/=share.x+share.y+share.z;
    vec3 sx=dFdx(spot),sy=dFdy(spot),px=dFdx(vViewPosition),py=dFdy(vViewPosition);
    vec3 facing=normalize(vNormal),r1=cross(py,facing),r2=cross(facing,px);
    float det=dot(px,r1);
    vec3 pictured=vec3(0.);
    float worn=0.;
    for(int i=0;i<3;i++){
      if(share[i]<.06)continue;
      vec2 q=unfold(spot,i),qx=unfold(sx,i),qy=unfold(sy,i);
      vec3 c=textureGrad(pigment,vec3(q,layer),qx,qy).rgb;
      vec4 r=textureGrad(relief,vec3(q,layer),qx,qy);
      #ifndef LITE
        // A second look at another size hides the repeat on open ground.
        if(wild)c*=mix(vec3(1.),textureGrad(pigment,vec3(q*.217+.37,layer),qx*.217,qy*.217).rgb/meanTint,.42);
      #endif
      // The low parts of the relief see less sky.
      pictured+=c*share[i]*mix(1.,.45+1.1*(r.a*2.-1.),.5*min(body.z,1.));
      worn+=r.b*share[i];
      if(abs(det)>1e-12){
        vec2 lean=(r.rg*2.-1.004)*vec2(1.,-1.)*share[i]*body.z/scale;
        tilt+=(lean.x*(qx.x*r1+qy.x*r2)+lean.y*(qx.y*r1+qy.y*r2))/det;
      }
    }
    diffuseColor.rgb*=mix(vec3(1.),pictured/meanTint,body.w);
    // Photographed gloss, centered on what the kind should be.
    coarse=clamp(body.x+(worn-middle)*.7*step(.3,body.x),.05,1.);
  }
  float sheltered=1.;
  if(nature.z>0.)diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.72,.8,.7),vec3(1.22,1.13,.94),wash(beachWorld.xz*.31+beachWorld.y*.4)),nature.z);
  // Splashes and dust collect at the foot of a wall.
  diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.76,.71),nature.w*(1.-smoothstep(-.1,.75,beachWorld.y+.3*wash(beachWorld.xz*1.7)))*(1.-pieceFace.y));
  // No two boards come from the same tree.
  if(lay>.5&&lay<1.5)diffuseColor.rgb*=.92+.16*fract(pieceShift.x*.713+pieceShift.y);
  if(trade.x>0.){
    vec2 q=pieceSize.y>max(pieceSize.x,pieceSize.z)?pieceSpot.xy+pieceSpot.zz:vec2(pieceSpot.y+pieceSpot.z,pieceSpot.x);
    coarse+=.13*(wash(q*vec2(90.,2.))-.4)*(1.-smoothstep(.004,.02,fwidth(q.x)));
  }
  if(trade.y>0.){
    vec2 q=(pieceFace.y>.5?pieceSpot.xz:pieceFace.x>.5?pieceSpot.zy:pieceSpot.xy)*5.6;
    vec2 blur=fwidth(q)+.001;
    vec2 cell=abs(fract(q)-.5),bus=abs(fract(q*vec2(1.,3.))-.5);
    float gap=max(smoothstep(.485-blur.x,.485+blur.x,cell.x),smoothstep(.485-blur.y,.485+blur.y,cell.y));
    float wire=smoothstep(.47-blur.y*3.,.49+blur.y*3.,bus.y)*.35;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.56,.6),max(gap,wire)*(1.-smoothstep(.25,.9,max(blur.x,blur.y)))*.3);
  }
  // Small dark blue pieces of older models are cab windows.
  float bead=trade.z*smoothstep(.02,.12,diffuseColor.b-diffuseColor.r)*smoothstep(.03,.19,diffuseColor.b)*(1.-smoothstep(.1,.22,diffuseColor.g));
  coarse=mix(coarse,.06,bead);
  // Rinsed patches near the water, where the low sun catches.
  if(nature.y>0.){
    float puddle=nature.y*smoothstep(.56,.78,wash(beachWorld.xz*.42)+.16*wash(beachWorld.xz*2.3))*smoothstep(.7,.95,outward.y);
    diffuseColor.rgb*=1.-.3*puddle;
    coarse=mix(coarse,.2,puddle);tilt*=1.-.7*puddle;
  }
  float pool=0.;
  if(wetness+snowfall>.002){
    float up=inverseTransformDirection(normalize(vNormal),viewMatrix).y;
    // Rain darkens what drinks it and leaves a shine on all of it.
    float damp=wetness*soak.x*(.55+.45*smoothstep(0.,.8,up))*(1.-body.y);
    diffuseColor.rgb*=1.-.42*damp;
    coarse=mix(coarse,min(coarse,.3),.8*damp);
    if(soak.y>0.&&up>.9){
      float dip=.68*wash(beachWorld.xz*.37+3.1)+.32*wash(beachWorld.xz*1.35);
      pool=smoothstep(0.,.07,dip-1.+.52*wetness*soak.y)*smoothstep(.9,.985,up)*smoothstep(.08,.3,wetness);
      diffuseColor.rgb*=1.-.5*pool;
      coarse=mix(coarse,.045,pool);tilt*=1.-.97*pool;
      if(rainfall>.05&&pool>.01){
        vec2 q=beachWorld.xz*1.7;
        float near=1.-smoothstep(.06,.2,max(fwidth(q.x),fwidth(q.y)));
        if(near>0.){
          vec2 ring=(rings(q)+rings(q.yx*1.37+4.7).yx)*pool*near;
          tilt+=(viewMatrix*vec4(ring.x,0.,ring.y,0.)).xyz*.45;
          // The far side of each ring catches the open sky.
          diffuseColor.rgb+=.16*max(0.,dot(ring,normalize(beachWorld.xz-cameraPosition.xz)));
        }
      }
    }
    if(snowfall>.002){
      float drift=smoothstep(.75,.35,wash(beachWorld.xz*.9+beachWorld.y)+1.-1.5*snowfall)*smoothstep(.3,.72,up);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),drift);
      coarse=mix(coarse,.8,drift);pool*=1.-drift;tilt*=1.-.75*drift;
    }
  }
`
