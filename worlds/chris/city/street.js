// Everything at eye level: shops, stalls, glasshouses, cottages and trees.
// Lamps, benches, bicycles and cafe tables are the shared street kit's.
import {colors,blooms,mix,tau,chance,frame,inward,polar,grow,vine,fern,put} from './kit.js'
import {pieces} from '../web/street-kit.js'
import {roadGap,canal,lanes,bloom,laneEnd,beach,ringRoad} from './ground.js'
import {door,sites,groves} from './towers.js'

export const words=[]
// Made once and used many times.
const made=new Map()
export const own=(name,options)=>{const id=name+JSON.stringify(options);if(!made.has(id))made.set(id,pieces[name](options));return made.get(id)}

export const lamp=(x,z,turn,kind='lampModern')=>put(own(kind,kind==='lampModern'?{height:4}:{height:3.4}),x,.03,z,turn)
export const bench=(x,z,turn)=>put(own('bench',{length:1.9}),x,.05,z,turn)
// A stone trough with a shrub, flowers and leaves that spill over.
export function planter(p,x,z,w=1.5,seed=0){
  p('cyl:concrete',colors.pale,x,.36,z,w,.72,w);p('cyl:soil','#5a4330',x,.725,z,w*.9,.02,w*.9)
  grow('bush',x,.7,z,w*.42)
  for(let i=0;i<4;i++){const a=i*1.6+seed;if(i%2)fern(x+Math.sin(a)*w*.3,.7,z+Math.cos(a)*w*.3,w*.8,.7);else grow('flower',x+Math.sin(a)*w*.34,.7,z+Math.cos(a)*w*.34,1.5,blooms[(i+Math.floor(seed*3)+15)%5])}
}
// A raised bed: timber sides, dark soil, rows of leaves and fruit.
export function crops(p,x,y,z,w,d,turn,seed){
  const [q,,at]=frame(p,()=>{},x,z,turn,y),rows=Math.max(2,Math.round(d/.85))
  q('box:soil','#54402f',0,.2,0,w,.36,d)
  for(const k of [-1,1]){q('box:wood','#9b6b43',k*(w/2+.04),.22,0,.08,.46,d+.16);q('box:wood','#9b6b43',0,.22,k*(d/2+.04),w+.16,.46,.08)}
  for(let j=0;j<rows;j++){
    const v=(j+.5)/rows*d-d/2,n=Math.round(w/.55),kind=(j+seed)%4
    for(let i=0;i<n;i++){
      const u=(i+.5)/n*w-w/2,k=.85+.3*chance(i+j*7+seed),[a,b]=at(u,v)
      fern(a,y+.37,b,(kind===1?.75:.85)*k,(kind===1?1:.5)*k,['#8cab4e','#527d3a','#a3b85e','#5d8b4d'][kind])
      if(kind===1){q('box:wood','#a97b50',u,.95,v,.03,1.2,.03);q('ball:paint','#c8452f',u+.13,.75,v+.1,.13,.13,.13);q('ball:paint','#d9622f',u-.1,.95,v+.08,.11,.11,.11)}
    }
  }
}
const shopKinds=[
  ['SUN BAKERY',colors.coral,'bread'],['SEED LIBRARY','#3f6b4f','pots'],['NOODLE GARDEN',colors.teal,'bowls'],
  ['REPAIR CAFE','#c98a2e','tools'],['ROBOT CLINIC',colors.plum,'tools'],['CLAY STUDIO',colors.deep,'pots']
]
// Two floors of timber and glass with a farm on the roof.
export function shop(s,p,b,x,z,i,solid){
  const turn=inward(x,z),[title,trim,goods]=shopKinds[i%6],[q,l,at]=frame(p,b,x,z,turn),h=7.1+i%3*.6,front=2.95,up=3.7,wood=['#a8713f','#8f6238','#b98350'][i%3]
  solid(x,z,7,6.6)
  q('box:concrete',colors.pale,0,.12,0,7.5,.24,6.2);q('box:wood','#b07a48',-.2,.26,0,6.9,.04,5.6)
  // Back and side walls, floors and posts. The front is all glass.
  q('box:siding',wood,0,h/2,-2.9,7.4,h,.2)
  for(const k of [-1,1]){q('box:siding',wood,k*3.62,h/2,-.9,.18,h,4.1);q('box:glass',colors.deep,k*3.62,1.9,2,.06,3,1.6);for(const v of [1.2,front-.08])q('box:wood','#8d5c35',k*3.6,h/2,v,.24,h,.24)}
  q('box:concrete',colors.white,0,up,.35,7.8,.26,6.4);q('box:concrete',colors.white,0,h,.15,7.9,.28,6.7);q('box:wood','#b98a5a',0,up-.15,1.6,7.6,.04,3.7)
  // The back looks at the sea or the gardens: tall windows, a timber canopy and a wall of ivy.
  for(const u of [-2.3,-.1])for(const y of [1.95,up+1.6]){q('box:wood','#ead9bd',u,y,-3.02,1.75,2.35,.12);q('box:glass',colors.deep,u,y,-3.09,1.55,2.15,.04);q('box:wood','#ead9bd',u,y,-3.12,.07,2.15,.05)}
  q('box:concrete',colors.white,-1.2,3.35,-3.45,4.6,.12,1.1);q('box:lamp','#ffd79a',-1.2,3.27,-3.5,4,.03,.1)
  for(let k=0;k<7;k++){const [a,c]=at(1.5+k%4*.62,-3.12);vine(a,h-.1-(k>3?2.6:0),c,1.3,2.6+1.3*chance(k+i),turn+Math.PI)}
  for(let k=0;k<6;k++){const [a,c]=at(-3+k*1.2,-3.6);if(k%2)grow('bush',a,.02,c,.7+.3*chance(k+i));else fern(a,.02,c,1.6,1.3)}
  // Inside: shelves at the back, a counter and warm lights.
  q('box:stucco','#d9c7a6',0,1.95,-2.75,7,3.3,.06)
  for(let k=0;k<3;k++){q('box:wood','#9b6b43',-1,1+k*.8,-2.5,4.4,.06,.45);for(let j=0;j<9;j++)q(j%3?'cyl:paint':'box:paint',[trim,colors.cream,colors.sun,colors.teal,'#8d5c35'][(j*3+k)%5],-2.9+j*.48,1.2+k*.8,-2.5,.24,.34,.24)}
  q('box:wood','#8d5c35',-1.3,.75,.6,3.2,1,.8);q('box:paving','#ded6c6',-1.3,1.28,.6,3.4,.07,.95)
  for(const u of [-2.4,-1.2,0,2.2]){l('#3a4144',[u,up-.15,.9],[u,2.75,.9],.02);q('ball:lamp','#ffd79a',u,2.6,.9,.34,.34,.34)}
  // The shopfront: tall panes in timber, a door, an awning.
  for(const u of [-3.45,-1.9,-.35,1.3,2.9])q('box:wood','#8d5c35',u,1.85,front,.12,3.2,.2)
  q('box:wood','#8d5c35',0,.35,front,7.1,.24,.24);q('box:wood','#8d5c35',0,2.75,front,7.1,.1,.18)
  s.place(x,0,z,turn).on('clear').sheet(1,1,(u,v)=>[mix(-3.4,1.25,v),mix(.45,3.5,u),front],'#fff').sheet(1,1,(u,v)=>[mix(1.35,2.85,v),mix(2.8,3.5,u),front],'#fff')
  q('box:paint',trim,2.1,1.45,front+.03,1.46,2.5,.09);q('box:glass',colors.deep,2.1,1.65,front+.09,1,1.8,.04);q('box:brass',colors.brass,2.68,1.3,front+.16,.05,.5,.05)
  const [ax,az]=at(-1.1,front+.12);put(own('awning',{length:4.1,out:1.15,drop:.5,color:trim,stripe:colors.cream}),ax,3.42,az,turn)
  q('box:wood','#6f4a2d',0,4.08,front+.28,5.7,.62,.1);const [sx,sz]=at(0,front+.36);words.push([title,sx,4.08,sz,turn,4.9,.66])
  q('box:lamp','#ffe0a0',0,4.46,front+.4,5,.04,.08)
  // Upstairs: a glass room behind timber fins and a balcony of plants.
  s.on('glass').sheet(1,1,(u,v)=>[mix(-3.5,3.5,v),mix(up+.1,h-.1,u),2.05],'#8d6a45',i*.17+.4,(u,v)=>[v*6,u*1.25,1.16,2.7])
  for(let k=0;k<13;k++)if(k%4<2)q('box:wood',wood,-3.4+k*.567,(up+h)/2,front-.1,.09,h-up-.2,.3)
  q('box:concrete',colors.white,0,up+.36,front+.12,7.6,.5,.12)
  for(let k=0;k<8;k++){const u=-3.3+k*.94,[a,c]=at(u,front-.15);if(k%3===1)grow('heather',a,up+.35,c,.85,blooms[(i+k)%5]);else grow('bush',a,up+.3,c,.5);const [e,f]=at(u,front+.2);if(k%7===0)vine(e,up+.66,f,1.2,.9+.5*chance(k+i),turn)}
  // Goods in the window and out on the step.
  q('box:wood','#a97b50',-1.6,.72,front-.45,3.2,.08,.7)
  for(let k=0;k<7;k++){
    const u=-2.95+k*.45,c=[colors.sun,colors.coral,colors.teal,colors.cream,colors.rose][(k+i)%5]
    if(goods==='bread')q('soft:paint',k%2?'#b87434':'#cf9350',u,.86,front-.45,.38,.2,.26)
    else if(goods==='pots'){q('cyl:concrete',['#b5653f','#d8cfbf','#5d7f7a'][k%3],u,.93,front-.45,.26,.32,.26);const [a,e]=at(u,front-.45);fern(a,1.05,e,.7,.6)}
    else if(goods==='bowls')q('cone:paint',c,u,.86,front-.45,.34,.2,.34,Math.PI)
    else {q('box:paint',c,u,.92,front-.45,.3,.32,.24);q('box:lamp','#bff0e4',u,.95,front-.32,.16,.12,.02)}
  }
  const [cx,cz]=at(-2.2,front+2.1);put(own('cafeSet',{chairs:2,shade:i%2===0,color:['#c9553a','#2c7a72','#c98a2e'][i%3]}),cx,.05,cz,turn+i)
  const [bx,bz]=at(3.5,front+1);put(own('chalkboard',{title:title.split(' ')[1],lines:['open till late','sit anywhere']}),bx,.05,bz,turn+.3)
  const [rx,rz]=at(-1.2,-.7);crops(p,rx,h+.1,rz,4.2,3.6,turn,i)
  // Cells on a light steel frame shade the rest of the roof.
  for(const u of [1.5,3.4])for(const v of [-2.3,1.6])q('box:steel',colors.steel,u,h+.9,v,.08,1.6,.08)
  q('box:steel',colors.steel,2.45,h+1.74,-.35,2.5,.07,4.6,.12);q('box:solar',colors.cells,2.45,h+1.8,-.35,2.4,.05,4.5,.12)
  const [e1,e2]=at(-3.9,3.7);planter(p,e1,e2,1.05,i)
}
// A market stall: a square of canvas on timber posts over a counter of crates.
export function stall(s,p,b,x,z,i,solid){
  const turn=inward(x,z),[q,l,at]=frame(p,b,x,z,turn),color=[colors.coral,colors.teal,colors.sun,colors.plum,colors.rose,'#5f8a4a'][i%6]
  s.place(x,0,z,turn)
  for(const u of [-1.75,1.75])for(const v of [-1,1.25])q('box:wood','#8d5c35',u,1.4,v,.12,2.8,.12)
  for(const v of [-1,1.25])q('box:wood','#8d5c35',0,2.72,v,3.7,.12,.1)
  // Tensioned canvas with a sagging edge.
  s.on('canvas').sheet(8,10,(u,v)=>{const a=mix(-2.1,2.1,v),d=mix(-1.4,1.75,u),e=Math.max(Math.abs(a)/2.1,Math.abs(d-.17)/1.6);return [a,3.55-.85*e**1.3,d]},(u,v)=>Math.floor(v*7)%2?colors.cream:color)
  s.sheet(1,28,(u,v)=>[mix(-2.1,2.1,v),2.7-(.2+.12*Math.abs(Math.sin(v*Math.PI*7)))*u,1.75],(u,v)=>Math.floor(v*7)%2?colors.cream:color)
  q('box:wood','#a97b50',0,.92,.6,3.4,.08,1.3);q('box:wood','#9b6b43',0,.48,1.12,3.3,.8,.06);for(const u of [-1.6,1.6])q('box:wood','#8d5c35',u,.45,.6,.1,.9,1.1)
  const fruit=[['#d99a3a','#c9612f','#b8402f'],['#7a9a4a','#a9b85e','#527d3a'],['#8d6ab0','#b84a66','#e3c4a8'],['#b87434','#e3d2b0','#96562c'],['#b8402f','#e3d2b0','#d99a3a']][i%5]
  for(let k=0;k<4;k++){
    const u=-1.23+k*.82
    q('box:wood','#c39a6b',u,1.06,.62,.72,.05,1);for(const m of [-1,1]){q('box:wood','#c39a6b',u+m*.35,1.13,.62,.03,.2,1);q('box:wood','#c39a6b',u,1.13,.62+m*.49,.72,.2,.03)}
    for(let j=0;j<16;j++)q('ball:paint',fruit[k%3],u-.25+j%4*.165+.03*chance(j+k),1.18+.05*chance(j*3+k),.24+Math.floor(j/4)*.25,.17,.16,.17)
  }
  for(const k of [-1,1]){l('#3a4144',[k*1.1,2.9,.6],[k*1.1,2.35,.6],.02);q('ball:lamp','#ffd79a',k*1.1,2.25,.6,.24,.24,.24)}
  for(let k=0;k<3;k++){const [a,c]=at(-1.3+k*1.3,1.8);p('cyl:concrete',colors.pale,a,.25,c,.5,.5,.5);grow(k%2?'heather':'bush',a,.45,c,k%2?.85:.45,k%2?blooms[(i+k)%5]:undefined)}
  solid(x,z,3.4,2.8)
}
// A glasshouse: a steel net of triangles, clear panes and a jungle inside.
export function dome(s,p,x,z,r,solid){
  const turn=inward(x,z),n=r>6?16:12,rows=r>6?5:4,base=.9
  const at=(i,j)=>{const e=i/rows*Math.PI/2,a=(j+(i%2)*.5)/n*tau;return [Math.sin(a)*Math.cos(e)*r,base+Math.sin(e)*r*.94,Math.cos(a)*Math.cos(e)*r]}
  s.place(x,0,z,turn).on('concrete').turned([[r+.12,0],[r+.12,base],[r-.2,base],[r-.2,.1]],colors.pale,{n:n*2})
  s.on('soil').turned([[r-.2,.35],[0,.5]],'#54402f',{n:24})
  s.on('clear').sheet(rows*2,n*2,(u,v)=>{const e=u*Math.PI/2,a=v*tau;return [Math.sin(a)*Math.cos(e)*r,base+Math.sin(e)*r*.94,Math.cos(a)*Math.cos(e)*r]},'#fff')
  s.on('paint')
  const out=(_,q)=>[q.x,q.y-base,q.z],thick=r>6?.13:.09
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
    const a=at(i,j),b=at(i,j+1),c=at(i+1,j+(i%2?1:0)),d=at(i+1,j+(i%2?1:0)-1)
    s.rail([a,b],thick,thick*1.5,colors.white,{out});s.rail([a,c],thick,thick*1.5,colors.white,{out});if(i<rows-1)s.rail([a,d],thick,thick*1.5,colors.white,{out})
  }
  s.on('led').turned([[r+.14,base-.08],[r+.14,base-.02]],'#ffd9a0',{n:36})
  for(let i=0;i<14;i++){
    const a=i*2.4,q=r*.78*Math.sqrt((i+.5)/14),X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q
    grow(i%4===3?'heather':'bush',X,.45,Z,.9+.5*chance(i),i%4===3?blooms[i%5]:undefined);fern(X+.5,.45,Z+.4,1.9,1.5)
  }
  grow('palm',x,.4,z,r*.115);if(r>6)for(let i=0;i<4;i++){const a=i*1.6+.5;grow(i%2?'palm':'olive',x+Math.sin(a)*r*.5,.4,z+Math.cos(a)*r*.5,i%2?.6:1.1)}
  for(let i=0;i<5;i++)p('ball:lamp','#ffd79a',x+Math.sin(i*1.3)*r*.5,r*.55+base,z+Math.cos(i*1.3)*r*.5,.3,.3,.3)
  door(p,x+Math.sin(turn)*(r+.1),z+Math.cos(turn)*(r+.1),turn,colors.teal,1.5)
  solid(x,z,r*1.7,r);solid(x,z,r,r*1.7)
}
// A timber house under a steep roof: metal and cells, or a meadow.
export function cottage(s,p,x,z,i,solid){
  const turn=inward(x,z)+(chance(i)-.5)*.6,[q,,at]=frame(p,()=>{},x,z,turn),wall=['#d8cdb8','#a8713f','#7f9a8c','#8f6238','#c98f6a','#e3d9c4'][i%6],w=5+i%2,h=3.2,rise=2.3,half=w/2+.35,len=Math.hypot(half,rise),tilt=Math.atan2(rise,half),green=i%3===1
  q('box:concrete',colors.pale,0,.12,0,w+.3,.24,5.3)
  q('box:siding',wall,0,h/2+.2,0,w,h,5)
  // The gable ends close under the roof.
  s.place(x,0,z,turn).on('siding');for(const v of [-2.5,2.5])s.sheet(1,2,(u,k)=>[mix(-w/2,w/2,k)*(k===.5?0:1)*(1-u),h+.2+u*rise*.9,v],wall)
  for(const k of [-1,1]){
    q(green?'box:grass':'box:metalroof',green?'#6f9a45':['#5b6b6c','#7d4a3a','#41655f'][i%3],k*half/2,h+.18+rise/2,0,len,.14,5.9,0,0,-k*tilt)
    q('box:paint',colors.white,k*(half-.02),h+.12,0,.12,.16,6)
    if(green)for(let j=0;j<9;j++){const t=.15+.75*chance(j+k),[a,c]=at(k*half*t,-2.6+j*.65);grow(j%2?'tuft':'flower',a,h+.3+rise*(1-t),c,1.6,j%2?undefined:blooms[j%5])}
  }
  if(!green)q('box:solar',colors.cells,half*.5,h+.3+rise/2,-.3,len*.72,.05,4.2,0,0,-tilt)
  q('box:wood','#8d5c35',0,h+rise+.22,0,.22,.12,6)
  const [dx,dz]=at(-w*.2,2.5);door(p,dx,dz,turn,[colors.coral,colors.teal,colors.sun,colors.plum][i%4],1.25)
  // Windows sit in deep timber frames, with a box of flowers.
  const window=(u,y,v,a,l,t)=>{const c=Math.cos(a),n=Math.sin(a),off=(o,k)=>[u+c*o+n*k,v-n*o+c*k];const f=(o,yy,ww,hh)=>{const [m,g]=off(o,.05);q('box:wood','#ead9bd',m,yy,g,ww,hh,.16,0,a)};f(0,y+t/2,l+.2,.1);f(0,y-t/2,l+.2,.1);f(-l/2,y,.1,t);f(l/2,y,.1,t);f(0,y,.05,t);const [m,g]=off(0,.02);q('box:glass',colors.deep,m,y,g,l,t,.04,0,a);const [e,o]=off(0,.22);q('box:wood','#8d5c35',e,y-t/2-.12,o,l+.1,.24,.28,0,a);const [X,Z]=at(e,o);grow('heather',X,y-t/2-.02,Z,.62,blooms[(i+l*3|0)%5]);fern(X,y-t/2-.02,Z,1.1,.5)}
  window(w*.24,1.95,2.5,0,1.5,1.4);window(0,h+1.05,2.52,0,.9,.9);window(w/2,1.95,-.4,Math.PI/2,1.7,1.3);window(-w/2,1.95,-.4,-Math.PI/2,1.7,1.3)
  const [cx,cz]=at(w*.5+1.7,.4);crops(p,cx,.02,cz,1.8,3.6,turn,i)
  solid(x,z,w+.6,5.6)
}
// A steel stem that holds five leaves of solar cells.
export function solarTree(s,x,z,h,turn=0){
  s.place(x,0,z,turn).on('concrete').turned([[.62,0],[.62,.35],[0,.36]],colors.pale,{n:18})
  s.on('paint').rope([[0,.3,0],[.12,h*.4,0],[-.05,h*.75,.05],[0,h,0]],t=>mix(.2,.09,t),colors.white,{n:9,steps:14})
  for(let i=0;i<5;i++){const a=i*tau/5;s.leaf(0,h*(.86+.028*i),0,a,3.1,1.6,.9,.25)}
  s.on('led').rail([[.21,.5,0],[.32,h*.4,0],[.1,h*.75,.05]],.05,.03,'#ffd9a0',{out:()=>[1,0,0]})
}
export const tree=(x,z,k=1,kind=0)=>grow(['oak','blossom','birch','olive','maple'][kind],x,0,z,k)

export const shopSites=[[30,28.2],[60,28.2],[76,31.5],[107,31],[139.5,28.2],[154,28.2]].map(a=>polar(...a))
export const stallSites=[221,231,241,298,307,315.5].map(a=>polar(a,25.4))
export const domeSites=[[...polar(217.5,39),4.4],[...polar(319.5,39),4.4],[54,15.5,7.6]]
export const farmSite=polar(36,56),chimeSite=polar(126.5,34),padSite=polar(346,33),stationSite=polar(46,43.5)
export const cottageSites=[[160,74],[196,74],[213,73],[238,73],[250,74],[292,74],[336.5,73],[22,74]].map(([a,r])=>polar(a,r))
const taken=[...shopSites.map(([x,z])=>[x,z,6]),...stallSites.map(([x,z])=>[x,z,4]),...domeSites.map(([x,z,r])=>[x,z,r+3]),
  [...farmSite,8],[...chimeSite,8],[...padSite,6],[...stationSite,8],...cottageSites.map(([x,z])=>[x,z,6.5]),
  ...Object.entries(sites).map(([k,[x,z]])=>[x,z,k==='arch'?16:10]),...groves.map(([x,z])=>[x,z,8]),[...bloom,ringRoad+3.4],
  ...Array.from({length:14},(_,i)=>[...canal(i%2?1:-1,Math.floor(i/2)/6),4])]
export function free(x,z,room=1.6){
  const r=Math.hypot(x,z)
  if(z>beach-1-room||r>78.5||r<24.6+room||roadGap(x,z)<4+room||Math.abs(r-66)<1.6+room||(Math.abs(r-37)<1.8+room&&z>-Math.abs(x)*2))return false
  if(lanes.some(a=>{const [u,v]=polar(a,1);return x*u+z*v>0&&r<laneEnd(a)+2&&Math.abs(x*v-z*u)<2+room})||Math.abs(x)<4&&z<0&&z>-42)return false
  if(!taken.every(([u,v,d])=>Math.hypot(x-u,z-v)>d-1.5+room))return false
  return true
}
