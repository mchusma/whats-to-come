// Boats, things that fly, and the submarine. The bow or the nose is +z. A
// boat's waterline is y 0.
import * as T from './vendor/three.js'
import {TAU,oval} from './kit-vehicles-parts.js'

const dark='#17191b',silver='#d9dde0',brass='#d9a441'
const across=[0,0,Math.PI/2],ahead=[Math.PI/2,0,0]
const both=f=>{f(-1);f(1)}
// A hull section: half the beam, the keel's depth and the height of the side.
const hull=(w,keel,rail)=>{
  const half=[[0,keel],[w*.45,keel*.72],[w*.82,keel*.25],[w*.97,rail*.35],[w,rail]]
  return [...half.slice(1).reverse().map(([x,y])=>[-x,y]),...half]
}
function shipshape(p,color,rings,trim,deck,inside){
  p.loft('paint',color,rings.map(([z,w,k,r])=>[z,w,k,r]),hull,{angle:.7})
  // A rubbing strake along both sides, and the deck let in between.
  both(s=>p.tube('varnish',trim,rings.map(([z,w,,r])=>[s*w*1.005,r,z]),.045))
  if(deck)p.loft('teak',deck,rings.map(([z,w,,r])=>[z,w*.97,r-inside]),(w,y)=>[[-w,y],[-w,y-.03],[w,y-.03],[w,y]],{angle:.3})
}

function sailboat(p,{color,sail,stripe}){
  const rings=[[-2.7,.62,-.1,.52],[-2.1,.88,-.3,.5],[-1,1.06,-.42,.48],[.2,1.05,-.44,.52],[1.3,.8,-.36,.6],[2.2,.4,-.2,.7],[2.8,.05,.12,.8]]
  shipshape(p,color,rings,'#8a4422','#c39a6b',-.012)
  // A cockpit with benches, a cabin and its round windows.
  p.soft('paint','#efe9da',[0,.72,.62],[1.24,.42,1.5],.1).soft('teak','#b08358',[0,.95,.6],[.7,.05,.8],.02)
  both(s=>{
    for(const z of [.25,.95])p.rod('glass','#2d4450',[s*.625,.76,z],.1,.02,across).hoop('brass',brass,[s*.632,.76,z],.105,.016,[0,Math.PI/2,0])
    p.soft('teak','#b08358',[s*.66,.66,-1.2],[.42,.08,1.7],.03).soft('paint','#efe9da',[s*.86,.68,-1.2],[.07,.32,1.9],.03)
    p.bar('steel',silver,[s*.98,.55,.7],[0,6.5,.55],.009,4).bar('steel',silver,[s*.4,.7,2.2],[s*.4,1.1,2.2],.014)
  })
  p.box('teak','#8f6a43',[0,.52,-1.2],[.86,.02,1.8])
  p.bar('varnish','#a8582b',[0,.7,.55],[0,6.7,.55],.06,10).bar('steel',silver,[0,.8,2.72],[0,6.4,.58],.009,4).bar('steel',silver,[0,.55,-2.65],[0,6.6,.52],.009,4)
  p.bar('varnish','#a8582b',[0,.9,-2.1],[0,.62,-2.75],.03).box('paint',dark,[0,.1,-2.82],[.05,.95,.3])
  p.tube('steel',silver,[[-.05,.8,2.75],[-.3,1.1,2.35],[-.4,1.1,2.1]],.014).tube('steel',silver,[[.05,.8,2.75],[.3,1.1,2.35],[.4,1.1,2.1]],.014)
}
// Sails are cut full, so they belly out to one side.
function sheet(corners,full,nu=9,nv=12){
  const [a,b,c]=corners.map(q=>new T.Vector3(...q)),at=[],index=[],v=new T.Vector3()
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu,w=j/nv,e=new T.Vector3().lerpVectors(a,b,u)
    v.lerpVectors(e,c,w);v.x+=Math.sin(u*Math.PI)**.8*Math.sin(w*Math.PI*.8+.35)*full*(1-w*.6);at.push(v.x,v.y,v.z)
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*(nu+1)+i;index.push(k,k+1,k+nu+2,k,k+nu+2,k+nu+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals()
  return g
}
function mainsail(p,{sail,stripe}){
  p.add(sheet([[0,1.42,0],[0,1.42,-2.5],[0,6.35,-.02]],.42),'canvas',sail)
  p.bar('varnish','#a8582b',[0,1.34,0],[0,1.34,-2.62],.045)
  p.add(sheet([[.015,2.5,-.03],[.015,2.5,-1.96],[.015,3.3,-1.1]],.36,6,4),'canvas',stripe)
  for(const y of [2.4,3.5,4.6])p.bar('wood','#d8cdb6',[.3*(1-y/8),y,-.05],[.05,y-.05,-2.5*(6.35-y)/4.93],.012,4)
}
const jib=(p,{sail,stripe})=>p.add(sheet([[0,1.05,2.6],[.1,1.2,.75],[0,5.7,.72]],.38),'canvas',stripe)

function speedboat(p,{color,trim}){
  const rings=[[-2.6,.96,-.2,.62],[-1.6,1.04,-.32,.64],[-.3,1.06,-.38,.68],[.9,.94,-.34,.74],[1.8,.62,-.2,.82],[2.5,.26,.04,.9],[2.95,.03,.42,.95]]
  shipshape(p,color,rings,'#f1ece0')
  p.loft('varnish',trim,rings.slice(3).map(([z,w,,r])=>[z,w*.96,r+.01]),(w,y)=>[[-w,y],[-w,y-.04],[w,y-.04],[w,y+.0]],{angle:.3})
  p.loft('varnish',trim,rings.slice(0,2).map(([z,w,,r])=>[z,w*.96,r+.02]),(w,y)=>[[-w,y],[-w,y-.04],[w,y-.04],[w,y]],{angle:.3})
  p.box('teak','#b98a55',[0,.3,-.3],[1.7,.03,2.6])
  both(s=>{
    p.side('paint','#f1ece0',[[-1.6,.28],[.9,.28],[.9,.73],[-1.6,.65]],.08,{x:s*.93,soft:.02})
    for(const z of [-.05,-1.1])p.soft('paint','#efe4cc',[s*.42,.5,z],[.66,.16,.56],.06).soft('paint','#efe4cc',[s*.42,.8,z-.28],[.66,.56,.14],.06,[-.14,0,0]).box('paint','#b8402f',[s*.42,.84,z-.2],[.05,.46,.03],[-.14,0,0])
    p.bar('chrome',silver,[s*.72,.78,.95],[s*.6,1.18,.66],.02).bar('chrome',silver,[s*.36,.86,2.2],[s*.12,1,2.76],.018)
    p.soft('chrome',silver,[s*.7,.85,1.7],[.05,.05,.2],.02)
  })
  p.soft('varnish',trim,[0,.76,.72],[1.76,.2,.36],.05).box('glass','#6d8f9b',[0,1,.8],[1.26,.4,.02],[-.6,0,0]).bar('chrome',silver,[-.6,1.18,.66],[.6,1.18,.66],.018)
  p.hoop('paint',dark,[.42,.92,.42],.18,.022,[.5,0,0]);for(const x of [-.4,-.15])p.rod('chrome',silver,[x,.87,.53],.07,.03,[1.1,0,0])
  // The engine on the back.
  p.soft('paint','#23282c',[0,.95,-2.75],[.42,.5,.5],.12).box('paint','#23282c',[0,.35,-2.8],[.16,.9,.26]).rod('steel',silver,[0,-.16,-2.92],.17,.05,ahead).box('paint',color,[0,1.03,-2.75],[.435,.07,.51])
  p.bar('chrome',silver,[0,.92,-2.3],[0,1.5,-2.3],.014).ball('lamp','#fff1cf',[0,1.52,-2.3],.045)
}

function balloon(p,{color,second,third}){
  // Sixteen gores, each bulging between its seams.
  const shades=[color,second,third,second],n=16,h=8.6,low=3.5,rows=14
  // A narrow mouth, straight flanks and a round crown.
  const out=t=>t>.58?3.55*Math.sqrt(Math.max(0,1-((t-.58)/.42)**2)):.62+2.93*Math.sin(t/.58*Math.PI/2)**1.05
  for(let i=0;i<(p.fine?n:8);i++){
    const m=p.fine?n:8,steps=p.fine?4:1,at=[],index=[]
    for(let j=0;j<=rows;j++)for(let k=0;k<=steps;k++){
      const t=1-(1-j/rows)**1.6,u=k/steps,a=(i+u)/m*TAU,r=Math.max(.02,out(t))*(1+.045*Math.sin(u*Math.PI)*Math.sin(t*Math.PI))
      at.push(Math.cos(a)*r,low+t*h,Math.sin(a)*r)
    }
    for(let j=0;j<rows;j++)for(let k=0;k<steps;k++){const q=j*(steps+1)+k;index.push(q,q+steps+1,q+1,q+1,q+steps+1,q+steps+2)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals()
    p.add(g,'canvas',shades[i%4])
  }
  // The basket: woven sides, a leather rim, ropes up to the hoop and the burner.
  for(let i=0;i<9;i++){const y=.12+i*.115;for(const s of [-1,1])p.soft('rope',i%2?'#b88a55':'#a97a48',[s*.72,y,0],[.07,.112,1.46],.03).soft('rope',i%2?'#a97a48':'#b88a55',[0,y,s*.72],[1.46,.112,.07],.03)}
  p.box('teak','#9c7147',[0,.06,0],[1.4,.06,1.4])
  both(s=>{p.soft('paint','#6b3f25',[s*.73,1.16,0],[.15,.12,1.6],.05).soft('paint','#6b3f25',[0,1.16,s*.73],[1.6,.12,.15],.05)
    both(d=>{p.bar('steel',silver,[s*.68,1.16,d*.68],[s*.5,2.5,d*.5],.025).bar('rope','#c9b286',[s*.5,2.5,d*.5],[s*.52,3.55,d*.52],.014,4).soft('canvas','#c9b286',[s*.8,.6,d*.46],[.12,.34,.24],.05)})})
  for(let i=0;i<8;i++){const a=i/8*TAU;p.bar('rope','#c9b286',[Math.cos(a)*.5,2.5,Math.sin(a)*.5],[Math.cos(a)*.62,3.55,Math.sin(a)*.62],.01,4)}
  p.hoop('steel',silver,[0,2.5,0],.62,.03,ahead).rod('steel','#8d9497',[0,2.56,0],.16,.26).hoop('brass',brass,[0,2.72,0],.13,.03,ahead)
}

function plane(p,{color,trim}){
  // A high-wing bush plane with fat tyres.
  p.loft('paint',color,[[-3.3,.07,.12,1.5],[-2.4,.2,.26,1.42],[-1.2,.42,.46,1.3],[-.2,.56,.62,1.24],[.8,.56,.6,1.2],[1.5,.5,.48,1.16],[2.05,.42,.4,1.14]],(w,h,y)=>oval(w,h,y,3,20))
  p.side('glass','#33464f',[[-.95,1.55],[1.32,1.5],[.72,2.06,.1],[-.5,2.08,.1]],1.02,{soft:.06,bend:v=>{v.x*=1-.18*Math.max(0,v.y-1.6)}})
  p.soft('paint',color,[0,2.12,.05],[1.04,.12,1.1],.05)
  both(s=>{
    p.box('paint',trim,[s*.572,1.2,.2],[.02,.12,2.4]).bar('paint',color,[s*.5,1.5,.5],[s*.46,2.08,.4],.03).bar('paint',color,[s*.51,1.5,-.5],[s*.44,2.08,-.4],.03)
    // Wing with a round tip, its strut and flap line.
    p.soft('paint',color,[s*2.5,2.2,.12],[4.9,.13,1.2],.06,[0,0,s*.03]).soft('paint',trim,[s*4.7,2.27,.12],[.55,.145,1.22],.065,[0,0,s*.03]).box('paint',dark,[s*2.9,2.285,-.24],[3.2,.004,.02],[0,0,s*.03])
    p.bar('paint',trim,[s*.54,.92,.3],[s*2.5,2.16,.24],.035)
    p.bar('steel',silver,[s*.4,.8,.8],[s*.98,.4,.9],.05).soft('paint',trim,[s*1.04,.58,.86],[.24,.2,.66],.09)
    p.soft('paint',trim,[s*.72,1.5,-3],[1.3,.07,.62],.03)
    p.ball('lamp',s>0?'#48c46a':'#d5342a',[s*4.96,2.29,.3],.05)
  })
  p.side('paint',trim,[[-3.5,1.46],[-2.35,1.5],[-3.05,2.42,.12],[-3.5,2.46,.1]],.09,{soft:.03})
  p.rod('paint',dark,[0,1.14,2.07],.36,.06,ahead).soft('paint',dark,[0,.9,1.95],[.4,.14,.2],.05).ball('lamp','#fff1cf',[0,.92,2.05],.08,[1,1,.5])
  p.bar('steel',silver,[0,1.36,-3.1],[0,.62,-3.3],.03)
  both(s=>p.bar('steel','#777d80',[s*.36,.92,1.5],[s*.42,.74,1.1],.035))
}
function propeller(p,{trim}){
  for(const a of [0,Math.PI])p.soft('varnish','#a8582b',[Math.sin(a)*.5,Math.cos(a)*.5,0],[.17,.98,.045],.02,[0,.35,-a])
  p.add(new T.ConeGeometry(.15,.32,18),'paint',trim,[0,0,.12],ahead)
}

function helicopter(p,{color,trim}){
  p.loft('paint',color,[[-1.5,.3,.34,1.42],[-.9,.68,.68,1.34],[-.1,.84,.82,1.28],[.7,.8,.76,1.22],[1.3,.58,.5,1.1],[1.7,.24,.2,1.02]],(w,h,y)=>oval(w,h,y,2.5,24))
  // One big bubble of glass at the front.
  p.loft('glass','#33464f',[[-.35,.845,.6,1.42],[.2,.86,.66,1.42],[.8,.8,.62,1.38],[1.35,.56,.44,1.3],[1.72,.2,.18,1.2]],(w,h,y)=>oval(w,h,y,2.4,24))
  both(s=>{
    p.bar('paint',color,[s*.02,2.08,.35],[s*.02,1.3,1.75],.028).bar('paint',color,[s*.88,1.1,.1],[s*.6,2.02,.05],.035)
    p.box('paint',trim,[s*.835,1.02,-.35],[.03,.12,1.3])
    p.tube('steel','#8d9497',[[s*.98,.08,-1.3],[s*.98,.06,-.4],[s*.98,.06,1],[s*.98,.24,1.4]],.045).bar('steel','#8d9497',[s*.5,.62,-.5],[s*.98,.07,-.6],.035).bar('steel','#8d9497',[s*.5,.6,.5],[s*.98,.07,.6],.035)
    p.soft('paint',trim,[s*.55,1.52,-3.7],[.75,.05,.36],.02)
  })
  p.loft('paint',color,[[-4.5,.07,.08,1.68],[-3,.13,.14,1.56],[-1.3,.3,.32,1.44]],(w,h,y)=>oval(w,h,y,2,14))
  p.side('paint',trim,[[-4.75,1.3,.05],[-4.4,1.3],[-4.2,1.75],[-4.5,2.5,.08],[-4.82,2.52,.08],[-4.62,1.76]],.08,{soft:.025})
  p.soft('paint',color,[0,2.08,-.4],[.72,.36,1.3],.14).rod('steel','#777d80',[0,2.42,-.25],.07,.44).ball('lamp','#fff1cf',[0,.5,1.15],.1).rod('paint',dark,[.3,2.1,-1.1],.09,.2,ahead)
}
const rotor=(p,{trim})=>{
  p.rod('steel','#8d9497',[0,0,0],.17,.12)
  for(let i=0;i<4;i++)p.at(0,0,0,i*Math.PI/2,()=>p.soft('paint','#3b4043',[0,.03,2],[.24,.035,3.8],.014,[0,0,.06]).box('paint',trim,[0,.035,3.72],[.245,.04,.34],[0,0,.06]))
}
const tail=(p,{trim})=>{for(let i=0;i<3;i++){const a=i/3*TAU;p.soft('paint',i?'#e8e4da':trim,[0,Math.cos(a)*.3,Math.sin(a)*.3],[.03,.6,.1],.012,[a,0,0])}p.rod('steel','#8d9497',[0,0,0],.06,.12,across)}

function rocket(p,{color,trim}){
  p.lathe('paint','#f3efe4',[[.62,1.1],[.94,1.5],[1.1,2.6],[1.12,4],[1.04,5.2]],[0,0,0],undefined,undefined,36)
  p.lathe('paint',color,[[1.045,5.15],[.9,6.1],[.6,7],[.26,7.7],[.02,8.1]],[0,0,0],undefined,undefined,36).rod('brass',brass,[0,8.2,0],.03,.4)
  p.lathe('steel','#8d9497',[[.44,1.24],[.5,.95],[.72,.6],[.68,.6],[.44,.95]],[0,0,0])
  for(const [y,r] of [[5.17,1.06],[1.52,.965],[4.3,1.115]])p.hoop('chrome',silver,[0,y,0],r,.035,ahead)
  p.lathe('paint',trim,[[1.108,2.5],[1.128,2.9]],[0,0,0],undefined,undefined,36)
  for(let i=0;i<4;i++)p.at(0,0,0,i*Math.PI/2+Math.PI/4,()=>{
    p.side('paint',color,[[.86,1.3],[1.02,2.9,.1],[1.5,2.3,.3],[2.05,1,.2],[2.1,.1,.08],[1.86,.1,.08],[1.5,.95,.3]],.16,{soft:.05})
  })
  // Portholes, and the hatch with its ladder at the front.
  for(const a of [0,Math.PI/2,-Math.PI/2])p.at(0,0,0,a,()=>p.rod('glass','#2d5666',[0,4.75,1.06],.3,.06,[Math.PI/2+.08,0,0]).hoop('brass',brass,[0,4.75,1.085],.31,.05,[.08,0,0]))
  p.soft('paint',color,[0,3.45,1.08],[.72,1.2,.1],.05).rod('chrome',silver,[.24,3.45,1.15],.025,.2)
  both(s=>p.bar('chrome',silver,[s*.24,.05,1.75],[s*.24,2.9,1.14],.03));for(let i=0;i<9;i++)p.bar('chrome',silver,[-.24,.3+i*.3,1.7-i*.064],[.24,.3+i*.3,1.7-i*.064],.022,5)
  p.rod('concrete','#b5b0a6',[0,.03,0],2.6,.06,undefined,2.6,40).lathe('paint','#e9b52f',[[2.36,.066],[2.5,.066]],[0,0,0],undefined,undefined,40)
}
function submarine(p,{color,trim}){
  p.loft('paint',color,[[-3.2,.08,.08,.1],[-2.6,.42,.42,.08],[-1.6,.86,.84,.04],[-.2,1.06,1.02,0],[1.2,1.04,1,0],[2.05,.86,.82,0],[2.25,.78,.74,0]],(w,h,y)=>oval(w,h,y,2,28))
  for(const z of [-1.6,-.2,1.2])p.hoop('brass',brass,[0,z===-1.6?.04:0,z],z===-1.6?.87:z>1?1.045:1.065,.035)
  // A round window at the bow and a row down each side.
  p.ball('glass','#2d5666',[0,0,2.2],.92,[.8,.76,.8]).hoop('brass',brass,[0,0,2.27],.75,.07)
  both(s=>{
    for(const z of [-.9,.0,.9])p.rod('glass','#2d5666',[s*.98,.32,z],.2,.08,[0,0,Math.PI/2-s*.3]).hoop('brass',brass,[s*1.01,.33,z],.21,.04,[-s*0,Math.PI/2,0])
    p.soft('paint',trim,[s*1.1,-.1,1.5],[.7,.08,.5],.03).soft('paint',trim,[s*.62,.08,-2.7],[.8,.07,.45],.03)
    p.bar('brass',brass,[s*.36,1.06,-1.2],[s*.36,1.3,-1.2],.018)
  })
  p.side('paint',color,[[-.85,.85],[.75,.85],[.6,1.75,.16],[-.6,1.8,.16]],.74,{soft:.16}).rod('brass',brass,[0,1.8,0],.27,.08).rod('glass','#2d5666',[0,1.4,.72],.13,.05,[1.35,0,0]).hoop('brass',brass,[0,1.4,.74],.14,.03,[-.2,0,0])
  p.tube('brass',brass,[[.2,1.7,-.3],[.2,2.4,-.3],[.2,2.62,-.26],[.2,2.68,-.06]],.055).rod('glass','#2d5666',[.2,2.69,-.02],.075,.06,ahead)
  p.soft('paint',trim,[0,.75,-2.75],[.08,.8,.5],.03).soft('paint',trim,[0,-.6,-2.75],[.08,.7,.5],.03).soft('teak','#a8794c',[0,1.02,-1.2],[.62,.05,1.3],.02)
}
const screw=(p,_)=>{for(let i=0;i<4;i++){const a=i/4*TAU;p.soft('brass',brass,[Math.sin(a)*.24,Math.cos(a)*.24,0],[.17,.4,.04],.015,[0,.5,-a])}p.ball('brass',brass,[0,0,0],.1)}
export const water={sailboat,mainsail,jib,speedboat,submarine,screw}
export const sky={balloon,plane,propeller,helicopter,rotor,tail,rocket}
