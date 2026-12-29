import {wheel} from './ferris.js'
import * as T from './vendor/three.js'
import {gather} from './gather.js'
import {model} from './duffy.js'
import {datePalm,district,flowers,lettering,sailboat,villa,gable,newport,piling,awning} from './balboa.js'
import {islands} from './bay-route.js'
import {reflectable} from './reflection.js'
import {surface} from './daylight.js'
import {islandFront} from './island-front.js'

const cream='#eee7d6',aqua='#3f8f8c',berry='#b8453a',glass='#2c4a58',ink='#2f3b40',gold='#d39a3a',teak='#a97c52',steel='#dfe4e6'
const turquoise='#3a8784',blue='#2b5d74',red='#b04a36',wood='#8f6340'
const tau=Math.PI*2
// Sand slopes, a stone wall at the waterline, then turf.
const ground=[surface('sand',true),surface('rock',true),surface('grass',true)]
const groundCache=new Map()
function coast(name,outline,layers){
  if(!groundCache.has(name)){
    const cx=outline.reduce((a,v)=>a+v[0],0)/outline.length,cz=outline.reduce((a,v)=>a+v[1],0)/outline.length
    // Cut each side short enough for the shoreline to bend.
    const edge=outline.flatMap((a,k)=>{
      const b=outline[(k+1)%outline.length],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/3))
      return Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])
    })
    const at=([x,z],[scale,y])=>[cx+(x-cx)*scale,y,cz+(z-cz)*scale]
    const banks=[[],[],[]],dye=[[],[],[]],tint=new T.Color()
    for(let j=1;j<layers.length;j++){
      const [,,color,kind=0]=layers[j],q=banks[kind]
      tint.set(color)
      for(let k=0;k<edge.length;k++){
        const a=edge[k],b=edge[(k+1)%edge.length]
        const p=at(a,layers[j-1]),o=at(b,layers[j-1]),r=at(a,layers[j]),s=at(b,layers[j])
        q.push(...p,...r,...o,...o,...r,...s)
        for(let i=0;i<6;i++)dye[kind].push(tint.r,tint.g,tint.b)
      }
    }
    groundCache.set(name,banks.map((at,i)=>{
      if(!at.length)return null
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(at,3))
      g.setAttribute('color',new T.Float32BufferAttribute(dye[i],3))
      g.computeVertexNormals()
      return g
    }))
  }
  const group=new T.Group()
  for(const [i,g] of groundCache.get(name).entries())if(g){
    const mesh=new T.Mesh(g,ground[i])
    mesh.receiveShadow=true;group.add(mesh)
  }
  return group
}

function hedge(p,x,z,r,y=.3){
  p('shade','#fff',x,y+.068,z,r*2.6,1,r*2.1)
  p('leaf','#4a7337',x,y+r*.55,z,r*1.8,1.4*r,r*1.65)
  p('leaf','#64904a',x-.35*r,y+r*.95,z+.2*r,1.2*r,r*.95,1.2*r)
}
const mooring=(p,x,z)=>piling(p,x,z)
export function pier(p,x,z,len,w,axis=0){
  // Planks on stringers, open underneath, with a kick rail down each side.
  p('box:teak',teak,x,.24,z,w,.1,len,0,axis)
  for(const s of [-1,1]){
    const v=s*(w/2-.08),u=v*Math.cos(axis),k=-v*Math.sin(axis)
    p('box:wood','#6f5641',x+u,.08,z+k,.14,.24,len,0,axis)
    p('box:wood',wood,x+u,.34,z+k,.1,.09,len-.4,0,axis)
  }
  for(const s of [-1,1])for(const d of [-1,1]){
    const u=s*(len/2-.22),v=d*(w/2-.15)
    mooring(p,x+u*Math.sin(axis)+v*Math.cos(axis),z+u*Math.cos(axis)-v*Math.sin(axis))
  }
}
function landing(p,b,x,z,width=10){
  for(const s of [-1,1]){
    const u=x+s*width*.46
    p('box:stucco',cream,u,.95,z,.86,1.35,.86);p('box:concrete','#c4baa8',u,1.66,z,1,.1,1)
    p('box:wood','#7d5236',u,3.6,z,.3,3.9,.3);p('box',ink,u,1.85,z,.36,.3,.36)
    p('box',ink,u,5.72,z,.3,.05,.3);p('box','!#ffe2a0',u,5.92,z,.2,.34,.2);p('cone',ink,u,6.2,z,.42,.2,.42)
    b(wood,[u,4.0,z],[u-s*.8,5.1,z],.14)
  }
  p('spill','#ffb34d',x,.303,z+1.174,4.928,1,3.926)
  // A carved board hangs from the crossbeam on iron straps.
  p('box:wood','#7d5236',x,5.42,z,width+.5,.3,.34)
  p('box',cream,x,4.42,z,width-.9,1.5,.12);p('box','#28536a',x,4.42,z+.04,width-1.06,1.34,.12)
  for(const s of [-1,1])p('box',ink,x+s*width*.34,5.22,z+.02,.09,.24,.2)
  for(let j=0;j<=14;j++){
    const u=width*(j/14-.5)
    p('ball','!#fff0aa',x+u,5.2,z+.2,.09,.11,.09)
    if(j%2)p('spill','#ffbe54',x+u,5.2,z+.281,.692,1,.692,Math.PI/2)
  }
}
function cabana(p,x,z,col,k=1){
  // A canvas umbrella, tilted to the sun, over a chair and a towel.
  p('cyl:wood','#c39a6b',x,1.27*k,z,.06,2.82*k,.06)
  p('cone:canvas',col,x,2.62*k,z,3.1*k,.72*k,3.1*k,.09)
  p('ball',cream,x,3.02*k,z,.1,.1,.1)
  p('shade','#fff',x,.173,z,3.6*k,1,3.4*k)
  p('box:canvas',col,x+.83,.176,z+1.26,.8*k,.02,1.8*k,0,.294)
  p('box:canvas',cream,x-.6,.42,z+.8,.62*k,.03,.7*k,.12);p('box:canvas',cream,x-.6,.75,z+.42,.62*k,.7*k,.03,-.45)
  for(const s of [-1,1])p('box:wood','#c39a6b',x-.6+s*.34*k,.42,z+.65,.05,.05,1.1*k,.35)
}
// Taffy is made on the east corner and wrapped across the street. Both
// windows face the arriving Duffy. The next shop rents surfboards.
function windowDisplay(p,x,z,s,sign,marine){
  const u=x+s*1.662,v=z+3.407
  p('apartment',marine?'#0b4660':'#5c3036',u,1.924,v,1.436,2.75,.116)
  p('box',sign,u,.758,v+.102,1.48,.61,.194)
  p('box',cream,u,1.094,v+.207,1.526,.123,.402)
  p('lamp','#ffd082',u,3.101,v+.074,1.413,.073,.133)
  if(marine){
    for(let i=-1;i<=1;i++){
      const color=i===-1?'#c9683f':i===0?cream:'#4a9c96'
      p('ball',color,u+i*.418,2.103,v+.152,.394,1.914,.1,0,0,(i-.721)*.092)
      p('box',i?cream:blue,u+i*.423,2.118,v+.229,.064,1.397,.036,0,0,(i-.721)*.092)
    }
    return
  }
  for(let j=0;j<2;j++){
    const y=1.209+j*.821
    p('box',wood,u,y+.69,v+.144,1.44,.093,.349)
    p('lamp','#ffcc86',u,y+.641,v+.229,1.379,.041,.091)
    for(let i=-1;i<=1;i++){
      const a=u+i*.427,jar=y+.19
      const flavor=[gold,berry,aqua,'#d99aa6','#9dbb7c','#cf7434'][(i+1+j*3+(s+1))%6]
      p('cyl',flavor,a,jar,v+.192,.317,.47,.317)
      p('cyl',cream,a,jar+.123,v+.192,.321,.061,.321)
      p('ball',flavor,a,jar-.053,v+.343,.178,.169,.039)
      p('cyl',gold,a,jar+.25,v+.192,.342,.076,.345)
      p('box','!#ffecca',a-.072,jar,v+.334,.033,.261,.025)
    }
  }
}
function storefront(p,x,z,col,roof,h,sign,full){
  const marine=sign===blue
  p('box:siding',col,x,h/2+.31,z,5.349,h,6.54);p('box:brick','#9d5f49',x,.62,z,5.45,.6,6.64)
  gable(p,x,h+.34,z,5.745,1.38,6.91,roof,marine?'metalroof':'rooftile',col)
  for(const s of [-1,1])p('box',cream,x+s*2.62,h/2+.4,z+3.24,.17,h-.2,.13)
  p('pane',glass,x,2.03,z+3.29,4.9,3.1,.05);p('box',cream,x,3.62,z+3.34,5.1,.16,.2)
  for(const s of [-1,1]){
    const u=x+s*1.84,v=h-.86
    p('apartment',glass,u,v,z+3.3,1.05,1.44,.06)
    for(const k of [-1,1])p('box',cream,u+k*.57,v,z+3.34,.11,1.55,.12)
    p('box',cream,u,v+.79,z+3.35,1.36,.13,.17);p('box',cream,u,v-.77,z+3.38,1.4,.08,.24)
    p('box',cream,u,v,z+3.33,.04,1.44,.05);p('box',cream,u,v+.2,z+3.33,1.05,.05,.05)
    p('box',cream,x+s*.86,1.9,z+3.4,.12,3.2,.16)
  }
  awning(p,x,3.95,z+3.3,5.1,1.35,sign,1,13)
  p('box',cream,x,4.75,z+3.34,5.0,1.14,.1);p('box',sign,x,4.75,z+3.4,4.86,1.0,.08)
  for(const s of [-1,0,1]){p('box',ink,x+s*1.7,5.4,z+3.6,.035,.035,.5);p('cone',ink,x+s*1.7,5.34,z+3.86,.26,.16,.26);p('ball','!#ffe6a8',x+s*1.7,5.27,z+3.86,.1,.1,.1)}
  if(!full)return
  for(const s of [-1,1]){
    const u=x+s*1.84
    windowDisplay(p,x,z,s,sign,marine)
    p('box:wood',wood,u,h-1.566,z+3.618,1.457,.221,.355)
    for(let j=-1;j<=1;j++){
      p('leaf','#4d7a3a',u+j*.422,h-1.42,z+3.653,.573,.332,.409)
      p('leaf',marine?gold:'#c4506c',u+j*.422,h-1.281,z+3.732,.256,.229,.239)
    }
  }
  p('box:wood',sign,x,1.857,z+3.45,1.5,2.829,.08)
  p('pane','#1d3440',x,2.219,z+3.46,1.134,1.632,.095)
  p('box',cream,x,2.46,z+3.52,1.154,.05,.04)
  p('box',cream,x,2.219,z+3.52,.04,1.632,.04)
  p('cyl:brass',gold,x+.61,1.543,z+3.56,.045,.42,.045)
  for(const s of [-1,1]){
    p('box',ink,x+s*.895,3.08,z+3.6,.2,.05,.22);p('box','!#ffe6a2',x+s*.895,2.883,z+3.6,.14,.32,.14)
    p('spill','#ffba57',x+s*.895,2.883,z+3.82,1.378,1,1.463,Math.PI/2)
    p('spill','#ff9b46',x+s*1.351,.456,z+4.694,3.958,1,3.826)
  }
}
export function balboaIsland(full=false){
  const group=new T.Group()
  // The two bevelled beaches leave the Grand Canal open between them.
  islands.forEach((outline,i)=>group.add(coast('island'+i,outline,[
    [1.04,-1.26],[1.026,-.72,'#cbb58a'],[.978,.02,'#dcc79a'],[.974,.33,'#94897a',1],
    [.946,.37,'#a79c8b',1],[.903,.365,'#dcc79a'],[.897,.385,'#a79c8b',1],[0,.33,'#6f9148',2]
  ])))
  const homes=model((p,b)=>{
    // Small park by the ferry landing.
    for(let i=0;i<3;i++){
      const x=-13.12+3.06*i
      for(const z of [-11.71,4.17]){
        p('box',cream,x,.483,z,1.043,.046,1.827)
        p('box',cream,x,.483,z+.32,1.433,.046,.573)
      }
    }
    // The cross streets connect Marine Avenue to the candy shop and
    // the canal steps. Match the brick footpaths on both sides.
    p('box:brick','#a8705a',-12.661,.407,10.275,36.926,.076,2.41)
    p('box:concrete','#c9beac',-12.661,.431,11.447,36.972,.112,.156)
    for(let i=0;i<4;i++){
      p('box:wood',wood,-27.719+i*7.679,.589,11.941,1.061,.441,.541)
      flowers(p,-27.719+i*7.679,11.948,.745,1.062)
    }
    // Ferry landing and the row of shop fronts on Marine Avenue.
    p('box:paving','#c9b899',-10,.395,-4.46,8.19,.093,34)
    p('box:paving','#bda98a',-12.55,.404,-5.58,52.354,.184,4.207)
    for(const s of [-1,1])p('box',cream,-12.55,.499,-5.58+s*2.063,52.389,.109,.151)
    if(full)canalWalk(p,b)
    for(let i=0;i<8;i++)p('box',cream,-10,.464,-20+i*4,.172,.025,1.96)
    for(const x of [-14,-6])p('box',cream,x,.449,-3.8,.23,.062,31)
    pier(p,-10,14.27,5.234,4.37)
    landing(p,b,-10,12.81,8.726)
    storefront(p,-2.83,5.043,'#e3c08c',red,7.139,red,full)
    storefront(p,3.1,5.043,'#9db9ae',blue,7.373,blue,full)
    storefront(p,-18.35,4.924,'#e0c3b6','#4d757a',7.215,'#a94f55',full)
    for(const [x,z,k] of [[-27.17,5.385,4],[-35,1.407,1],[40.32,1.553,0],[47.51,1.69,5],...(full?[]:[[-22,-12.347,2],[-31,-12.255,5],[-2,-12.17,3],[6,-12.17,1],[41,-11.441,3]])]){
      villa(p,b,x,z,k,.39)
    }
    // The canal walls are low, with rails, little slips and kayaks.
    for(const x of [13.23,31.68]){
      for(let j=0;j<=8;j++)p('cyl',cream,x,.63,-13+2.19*j,.132,1.302,.132)
      p('box',wood,x,1.213,-4.27,.147,.161,17.68)
    }
    for(let i=0;i<4;i++){
      const x=35.14+i*1.08
      p('ball',[berry,aqua,gold,blue][i],x,.5,7.02,.72,.42,3.491,0,.39);p('ball',ink,x,.66,7.02,.42,.16,.9,0,.39)
    }
    for(const [x,z] of [[-38,-8],[-29,10],[-17,-16],[7,7.89],[10,-2.16],[35.4,-7.42],[47,-8.53]]){
      datePalm(p,b,x,z,7.83+2.14*Math.cos(x),1.11,.41)
    }
    for(let i=0;i<9;i++){
      if(!full)hedge(p,-30+i*4.72,-19.5,1.28+i%3*.173)
      if(i!==4)hedge(p,-32+i*4.85,-.868,1.081+i%3*.136)
    }
    for(let i=0;i<5;i++){
      hedge(p,35+i*3.31,-3.47,1.42,.29)
      flowers(p,-21.36+i*1.76,11.83,.33,.82)
      flowers(p,-2.68+i*1.83,11.87,.33,.82)
    }
    for(const x of [-27,4,44]){
      pier(p,x,x===44?10.28:14.13,4.41,1.585)
      mooring(p,x+3.52,x===44?11.56:15.91,berry)
    }
    for(let i=0;i<3;i++)cabana(p,-39.92+i*2.052,-2+i*2.45,[red,blue,aqua][i],.843)
  })
  group.add(homes)
  if(full)group.add(islandFront())
  lettering(group,'BALBOA ISLAND',-10,4.525,13.106,8.13,1.409)
  for(const [x,z,text] of [[-18.35,4.924,'SALTWATER'],[-2.83,5.043,'TAFFY'],[3.1,5.043,'MARINE AVE']]){
    lettering(group,text,x,4.75,z+3.666,4.35,1.031)
  }
  gather(group)
  reflectable(group)
  return group
}

function pierHouse(p,b){
  const x=5.543,z=103.047
  p('box:siding','#a9c0bd',x,2.114,z,6.49,3.576,4.463)
  gable(p,x,3.95,z,7.183,1.814,5.216,red)
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++){
      p('pane',blue,x+1.169*j,2.18,z+2.268*s,.993,1.861,.164)
      p('box',cream,x+1.169*j,2.417,z+2.449*s,1.162,.107,.15)
    }
    p('box',cream,x,1.067,z+2.324*s,6.161,.192,.371)
    p('box',blue,x,3.422,z+2.311*s,6.586,.331,.27)
    p('box',cream,x-3.243,2.274,z+s*2.171,.212,3.901,.21)
    for(let i=0;i<11;i++)p('box:canvas',i%2?cream:red,x-3.876,3.376,z+i*.43-2.15,1.7,.03,.43,0,0,.186)
    p('box',blue,x-3.341,2.35,z+.81*s,.132,1.511,1.462)
  }
  p('box',wood,1.914,1.436,z,.967,.224,3.912)
  p('ring','#d0552f',2.211,.932,z,.8,.8,3.4,0,Math.PI/2)
  for(const u of [-4.85,-2.78,.69]){
    mooring(p,u,105.262)
    b(ink,[u,.871,105.19],[u-1.24,3.37,108.415],.064)
    b(cream,[u-1.24,3.37,108.415],[u-1.789,-.667,108.445],.022)
  }
  for(const s of [-1,1]){
    b(wood,[s*1.984+1.71,.266,93.455],[s*1.984+1.71,6.267,93.455],.205)
    p('box',s>0?turquoise:red,s*1.984+1.71,4.617,93.449,.178,2.713,1.622,0,.544)
  }
  for(let j=-5;j<=5;j++){
    const x=1.71+.394*j,h=5.032+.976*(j/5)**2
    p('ball','!#fff5c9',x,h-.06,93.453,.12,.15,.12)
    if(j<5)b(wood,[x,h,93.455],[x+.394,5.032+.976*((j+1)/5)**2,93.455],.03)
  }
}

function canalWalk(p,b){
  // Facing windows on the two banks, with room for people under the awnings.
  for(const x of [3.358,5.227,7.113]){
    p('box',cream,x,3.14,-10.904,1.784,4.875,.264)
    p('pane',blue,x,3.14,-10.709,1.545,4.619,.138)
    for(const y of [2.862,4.261])p('box',cream,x,y,-10.601,1.703,.146,.215)
    p('box',wood,x,1.21,-10.293,1.672,.413,.428)
    flowers(p,x,-10.169,1.414,.727)
    p('box',cream,x,2.444,-10.589,.108,3.692,.171)
  }
  awning(p,5.23,3.3,-10.75,6.1,1.35,blue,1,14)
  for(const y of [1.936,4.771]){
    for(const z of [-.145,1.605,3.347]){
      p('box',cream,36.542,y,z,.264,2.603,1.677)
      p('pane',blue,36.446,y,z,.193,2.287,1.446)
      p('box',cream,36.302,y+.427,z,.135,.082,1.387)
      p('box',red,36.144,y-.925,z,.766,.407,1.624)
      flowers(p,36.083,z,y-.794,.734)
    }
    p('box:canvas',turquoise,36.232,y+1.3,1.545,1.406,.04,5.89,0,0,.2)
  }
  p('box:brick','#a8705a',33.181,.39,-3.422,2.584,.104,17.923)
  for(let j=-2;j<=1;j++){
    const z=j*4.618
    for(const x of [12.754,31.686]){
      p('cyl',ink,x,1.35,z,.09,2,.09);p('cyl',ink,x,.45,z,.24,.2,.24);p('ball','!#fff3b8',x,2.5,z,.32,.36,.32);p('cone',ink,x,2.74,z,.3,.16,.3)
    }
  }
  for(let j=0;j<5;j++){
    const x=1.461+j*2.741
    p('box:wood',wood,x,.621,-3.012,2.493,.523,.587)
    flowers(p,x,-3.091,.857,.967)
  }
  p('box:concrete','#cfc6b6',5,.85,-8.553,5.397,.13,.8)
  for(const x of [3,7])p('box',wood,x,.589,-8.553,.393,.479,.671)
}

export function lighthouse(p,x,z){
  p('cyl:rock','#8f8577',x,-.31,z,8.84,1.46,8.34)
  for(let i=0;i<8;i++){
    const w=3.9-i*.24
    p('cyl:stucco',i%2?cream:'#ad4436',x,1.0+i*1.13,z,w,1.14,w)
  }
  p('box:wood','#2b5d74',x,1.2,z-1.93,.8,1.7,.12)
  for(const y of [4.2,7])p('apartment',glass,x,y,z-1.98+y*.106,.5,.8,.2)
  p('cyl:steel','#4a565b',x,9.66,z,3.5,.16,3.5);p('cyl',cream,x,9.5,z,2.9,.2,2.9)
  p('drum','#35525e',x,10.6,z,1.75,1.7,1.75);p('cyl','!#fff0c0',x,10.55,z,.6,1.0,.6)
  p('cone:metalroof','#8d3c30',x,11.95,z,2.5,1.1,2.5);p('ball:brass',gold,x,12.55,z,.24,.24,.24)
  for(let j=0;j<12;j++){
    const a=j*tau/12
    p('box',ink,x+.89*Math.sin(a),10.6,z+.89*Math.cos(a),.06,1.7,.06,0,a)
    p('cyl',cream,x+1.62*Math.sin(a),10.14,z+1.62*Math.cos(a),.05,.85,.05)
  }
  for(const y of [10.15,10.55])p('hoop',cream,x,y,z,3.38,3.38,6,Math.PI/2)
}

export function miniature(cityShore){
  const group=new T.Group()
  const point=district(cityShore?wheel('bay'):undefined)
  point.group.rotation.y=Math.PI
  point.group.position.set(0,0,50.2)
  const strip=[[-177,40.9],[63,40.9],[77,44],[87,52],[89,58],[80,65],[59,68],[-177,72]]
  const island=balboaIsland(!!cityShore)
  const sand=coast('peninsula',strip,[
    [1.046,-1.67],[1.036,-.795,'#cdb88d'],[1,.132,'#dcc79a'],[0,.132,'#e0cb9f']
  ])
  group.add(point.group,island,sand)
  const peninsula=model((p,b)=>{
    p('box:teak',teak,8.89,.197,42.538,40.616,.143,2.209)
    p('box:teak',teak,19.31,.254,53.319,15.364,.104,2.441)
    for(const x of [12.356,25.82])p('box:teak',teak,x,.204,50.51,1.677,.161,14.339)
    // Oceanfront bike lane, striped beach huts and Balboa Pier.
    p('box:concrete','#c4baa8',-34,.156,55.11,187,.195,7.13)
    p('box:asphalt','#5c6668',-34,.279,58.41,187,.072,2.32)
    for(const z of [57.31,59.52])p('box',cream,-34,.326,z,186,.04,.138)
    for(let i=0;i<32;i++)p('box',cream,-101+i*5.03,.343,58.4,1.841,.042,.101)
    for(let i=0;i<17;i++){
      const x=-95+i*9.74
      datePalm(p,b,x,56.218,6.851+i%3,.814,.27,true)
      if(i!==10)cabana(p,x+1.124,62.516+Math.cos(i*2)*1.7,[red,aqua,gold,cream][i%4],1.24)
    }
    pier(p,1.71,81.4,44.16,4.62)
    pier(p,1.71,103,15.6,5,Math.PI/2)
    pierHouse(p,b)
    for(let j=0;j<10;j++)for(const s of [-1,1])mooring(p,1.71+s*2.182,64+j*4.02)
    for(const x of [-52,-17,26,48]){
      // Lifeguard towers on stilts, with a ramp down to the sand.
      for(const u of [-1,1])for(const v of [-1,1])b(wood,[x+u*1.25,.1,66+v*1.2],[x+u*1.05,1.6,66+v],.16)
      p('box:teak',teak,x,1.66,66,3.3,.12,3.2)
      p('box:siding','#7fa9b3',x,2.85,65.8,2.1,2.3,1.9);p('apartment',glass,x,3.1,66.77,1.7,1.1,.06)
      for(const u of [-1,1])p('apartment',glass,x+u*1.06,3.1,65.8,.06,1.1,1.4)
      p('box:metalroof',cream,x,4.08,66,2.9,.1,3,.1)
      p('box:teak',teak,x+2.9,.9,66,3.1,.08,1,0,0,-.5)
      for(const u of [-1,1])for(const v of [-1,1])p('box',cream,x+u*1.6,2.2,66+v*1.55,.07,1,.07)
      p('box',cream,x,2.68,67.55,3.2,.06,.08)
      p('cyl',cream,x+1,5,66,.06,2.1,.06);p('box:canvas',red,x+1.5,5.75,66,1,.6,.02)
    }
    // The Duffy launch, Fun Zone and picnic cove all open on the bay side.
    for(const x of [-27,21,-66]){
      pier(p,x,40.4,4.86,3.327)
      pier(p,x,38.14,8.74,1.83,Math.PI/2)
    }
    for(let i=0;i<6;i++){
      const x=-85+i*5.89
      cabana(p,x,45.13,[turquoise,red,gold][i%3],1.31)
      datePalm(p,b,x,51.63,6.8+i%3,1.241,.12,true)
    }
    // A running path, little palms, kiosks, and picnic tables on the spit.
    for(let i=0;i<17;i++){
      const x=60+i*1.55
      hedge(p,x,48.8+Math.sin(i)*1.546,1.161+i%3*.421)
      if(i%5===0)datePalm(p,b,x,56.41,6.44+i%3,.74,.18,true)
    }
    for(let i=0;i<9;i++){
      const x=-79+i*16.681
      for(let j=0;j<4;j++)p('box:wood',wood,x,.76,53.98+j*.24,3.26,.06,.2)
      for(const s of [-1,1])p('box:concrete','#b9b0a0',x+s*1.2,.45,54.374,.3,.56,.7)
      p('box:wood',wood,x,.394,56.381,4.65,.531,1.41)
      flowers(p,x+1.14,56.381,.618,.736)
      flowers(p,x-1.14,56.381,.618,.836)
    }
    for(let j=0;j<6;j++){
      const x=9+j*6.734
      p('box:teak',teak,x,.3,49.52,4.4,.2,2.86);p('cyl:wood',wood,x,1.1,49.52,1.4,.07,1.4);p('cyl',ink,x,.72,49.52,.1,.8,.1)
      p('cyl:wood','#c39a6b',x,1.8,49.52,.07,3.1,.07);p('cone:canvas',j%2?cream:gold,x,3.2,49.52,3.7,.8,3.7)
      for(const s of [-1,1])p('box:wood',wood,x+s*1.2,.75,49.52,.5,.07,1.3)
    }
    lighthouse(p,78.42,52.62)
  })
  const west=[[-146,-82],[-91,-77],[-82,-48],[-94,-25],[-97,19],[-74,30],[-70,48],[-149,46]]
  const east=[[80,-72],[194,-93],[196,43],[145,34],[123,39],[108,25],[101,12],[100,-21],[88,-40]]
  for(const [name,outline] of [['cove',west],['jetty',east]]){
    group.add(coast(name,outline,[[1.05,-1.47],[1.022,-.36,'#cdb88d'],[.977,.204,'#dcc79a'],[.935,.32,'#cbb587'],[0,.321,'#6f9148',2]]))
  }
  const coastSide=cityShore||mainland()
  gather(peninsula)
  reflectable(coastSide);reflectable(peninsula)
  group.add(peninsula,coastSide)
  return {group,ferris:point.ferris,facade:point.group,peninsula,sand,island,coastSide}
}

function mainland(){
  // Simplified backdrop for the coast road.
  return model((p,b)=>{
    // Mainland bluff, breakwater, east jetty and mooring field.
    p('box:sand','#cbb587',0,-1.092,-78.65,360,2.61,40)
    for(let i=0;i<14;i++){
      const z=-55+6.59*i
      const west=-105+11*Math.cos(i*.414)
      const east=104+9*Math.sin(i*.329)
      for(const x of [west,east]){
        hedge(p,x,z,2.31+i%3)
        p('leaf',i%2?'#5c7f4c':'#76934f',x*1.14,.42,z,19,13+6*Math.sin(i*2.4),16,0,i*.8)
        p('box',i%3?cream:'#d6b096',x*1.062,2.85,z,6.43,5,5.49)
        gable(p,x*1.062,5.49,z,6.87,1.19,6.24,i%2?blue:red)
      }
    }
    for(let i=0;i<7;i++){
      const x=136+i*7.58
      p('leaf','#587a50',x,3.34,7+Math.cos(i)*6,27,18+i%3*3,25,0,i)
      hedge(p,x,21+Math.cos(i)*4,3.55)
      datePalm(p,b,x,26.6,9.32,1,.47,true)
    }
    for(let i=0;i<19;i++){
      const a=i*.379
      p('ball:rock',i%2?'#8d8679':'#756f66',101+6*Math.cos(a),-.64,12+i*.64,5.46,2.74,4.47,0,a)
    }
    for(let i=0;i<8;i++){
      datePalm(p,b,104+1.741*i,-11+i*5.67,5.42+i%4,.75,.37,true)
      cabana(p,-90.95+2.43*i,33.8+Math.sin(i),[gold,aqua,cream][i%3])
    }
    for(let i=0;i<16;i++){
      const x=-146+i*20
      p('leaf','#6f8794',x,4,-115,59,36+i%4*4,44,0,i)
      p('ball',i%2?'#74895c':'#6b8574',x,-2,-91,52,25+i%3*7,36)
      for(let j=0;j<4;j++){
        const px=x+4.51*j,py=6+Math.sin(j+i)*3
        p('box',j%2?'#d3b68e':cream,px,py*.5,-77,4.472,py+4.12,3.76)
        p('box',j%3?red:blue,px,py+2.07,-77,4.671,.35,4.121)
        p('box',glass,px,py+.431,-75,2.621,.92,.187)
      }
    }
    for(let i=0;i<43;i++){
      const x=-113+i*5.22
      hedge(p,x,-73,1.63+Math.cos(i)*.77,.27)
      p('box:concrete','#c4baa8',x,.372,-70.22,5.26,.126,2.741)
    }
    for(let i=0;i<19;i++){
      const x=i*10-89
      villa(p,b,x,-66.7,i)
      if(i%3===0)hedge(p,x-4.16,-60.38,1.28)
      if(i%3===1)pier(p,x,-57,6.85,1.335)
    }
    for(let i=0;i<11;i++){
      const z=-42+i*7.83
      datePalm(p,b,-99,z,8+i%4,-.92,.53,true)
      hedge(p,-102,z+1.62,2.311)
    }
    for(let i=0;i<8;i++){
      const x=-86+i*22.85
      sailboat(p,b,x,-54.18,.68+i%3*.155,[red,blue,gold][i%3])
    }
    pier(p,79.7,-46.74,23.51,3.59,Math.PI/2)
    pier(p,69.71,-42.32,11.98,3.42)
    for(let i=0;i<16;i++)p('ball:rock',i%2?'#8d8679':'#756f66',97-i*1.26,-.61,-45+i*.33,4.51,2.86,4.34,0,i)
    lighthouse(p,87.1,-44.73)
    for(let i=0;i<4;i++){
      pier(p,97.72,i*9.15-25.41,12.24,1.37,Math.PI/2)
      sailboat(p,b,93.23,i*9.15-22.11,.771,[blue,red,aqua][i%3])
    }
    for(let i=0;i<6;i++){
      pier(p,-92.04,i*6.71-24,13.1,1.48,Math.PI/2)
      sailboat(p,b,-86.31,i*6.71-21,.796,[gold,blue,berry][i%3])
    }
  })
}

// Keep Marine Avenue, the channel and the houses on the mainland in the
// same order in the on-foot and sailing views. The walking camera faces +Z.
export function boardwalkScene(area){
  const waterline=new T.Group(),north=mainland()
  reflectable(north)
  waterline.add(balboaIsland(),north)
  waterline.position.set(-6.3,0,58)
  waterline.rotation.y=Math.PI
  waterline.scale.setScalar(.862)
  area.add(waterline)
  return newport(area)
}
