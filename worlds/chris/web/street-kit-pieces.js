import * as T from './vendor/three.js'

// Each piece is written in real metres, standing on y 0 and facing +z, and
// comes out in game units. A person is two units tall.
const METER=1.149,PI=Math.PI,{sin,cos}=Math,both=[-1,1]
const iron='#2b302f',steel='#b4babf',brass='#c79a4b',oak='#a67849',white='#ece8dd'
const up=new T.Vector3(0,1,0),A=new T.Vector3(),B=new T.Vector3(),turnTo=new T.Quaternion(),spin=new T.Euler()
const range=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}

function kit(){
  const k={parts:[],labels:[],lights:[],seats:[],ponds:[],solid:null,floats:false,landmark:false}
  let level=1,frame=null
  const keep=(what,color,matrix)=>{
    const [form,kind='paint']=what.split(':'),main=color[0]==='@'
    k.parts.push({form,kind,color:main?color.slice(1):color,main,level,matrix:frame?matrix.premultiply(frame):matrix})
  }
  // A color that starts with @ is the one a placement's tint replaces.
  const p=(what,color,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>
    keep(what,color,new T.Matrix4().compose(A.set(x,y,z),turnTo.setFromEuler(spin.set(rx,ry,rz,'YXZ')),B.set(w,h,d)))
  function bar(what,color,a,b,w,d=w){
    A.set(...a);const way=new T.Vector3(...b).sub(A),long=way.length()
    turnTo.setFromUnitVectors(up,way.normalize())
    keep(what,color,new T.Matrix4().compose(A.addScaledVector(way,long/2),turnTo,B.set(w,long,d)))
  }
  const rod=(kind,color,a,b,r)=>bar('rod:'+kind,color,a,b,r)
  const path=(kind,color,points,r)=>{for(let i=1;i<points.length;i++)rod(kind,color,points[i-1],points[i],r)}
  const at=n=>fn=>{const old=level;level=n;fn();level=old}
  Object.assign(k,{p,bar,rod,path,fine:at(0),far:at(2),all:at(3)})
  k.shade=(w,d,x=0,z=0)=>at(3)(()=>p('patch:shade','#ffffff',x,.012,z,w,1,d))
  k.light=(x,y,z,color='#ffbf73',big=false,pool=0)=>{
    A.set(x,y,z);if(frame)A.applyMatrix4(frame)
    k.lights.push({at:A.toArray(),color,big})
    if(pool)at(3)(()=>p('patch:spill',color,x,.03,z,pool,1,pool))
  }
  k.pond=o=>k.ponds.push(o)
  k.seat=(x,y,z,turn=0)=>k.seats.push({x,y,z,turn})
  k.label=(key,draw,x,y,z,w,h,rx=0,ry=0)=>{
    const matrix=new T.Matrix4().compose(A.set(x,y,z),turnTo.setFromEuler(spin.set(rx,ry,0,'YXZ')),B.set(w,h,1))
    k.labels.push({key:key+w+'/'+h,draw,w,h,matrix:frame?matrix.premultiply(frame):matrix})
  }
  // A finished piece as a part of another one.
  k.add=(other,x,y,z,turn=0,s=1)=>{
    const m=new T.Matrix4().makeScale(1/METER,1/METER,1/METER).premultiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(up,turn),new T.Vector3(s,s,s)))
    // Undo the unit change that was baked in when it was finished.
    const local=m.clone(),into=v=>new T.Vector3(...v).applyMatrix4(local)
    for(const q of other.parts)k.parts.push({...q,matrix:q.matrix.clone().premultiply(local)})
    for(const l of other.labels)k.labels.push({...l,matrix:l.matrix.clone().premultiply(local)})
    for(const l of other.lights)k.lights.push({...l,at:into(l.at).toArray()})
    for(const q of other.seats){const v=into([q.x,q.y,q.z]);k.seats.push({x:v.x,y:v.y,z:v.z,turn:q.turn+turn})}
  }
  return k
}
const pieces={}
// solid: [width, depth, x, z] of what a person bumps into, or null.
function make(name,build){
  return pieces[name]=(options={})=>{
    const k=kit(),info=build(k,options)??{}
    const grow=new T.Matrix4().makeScale(METER,METER,METER),box=new T.Box3(),unit=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5))
    for(const q of k.parts){
      q.matrix.premultiply(grow)
      if(q.form!=='patch')box.union(unit.clone().applyMatrix4(q.matrix))
    }
    for(const l of k.labels)l.matrix.premultiply(grow)
    for(const l of k.lights)l.at=l.at.map(v=>v*METER)
    for(const s of k.seats){s.x*=METER;s.y*=METER;s.z*=METER}
    const [w,d,x=0,z=0]=info.solid??[]
    return {name,parts:k.parts,labels:k.labels,lights:k.lights,ponds:k.ponds,seats:k.seats,floats:!!info.floats,landmark:!!info.landmark,
      size:{w:box.max.x-box.min.x,h:box.max.y,d:box.max.z-box.min.z},
      solid:w?{w:w*METER,d:d*METER,x:x*METER,z:z*METER}:null}
  }
}
export {pieces}

// ---- painted words
const serif='Georgia,"Times New Roman",serif',sans='Outfit,"Avenir Next","Helvetica Neue",sans-serif',hand='"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive'
function fit(g,text,x,y,w,size,font,weight=600){
  g.font=`${weight} ${size}px ${font}`
  const wide=g.measureText(text).width
  if(wide>w)g.font=`${weight} ${size*w/wide}px ${font}`
  g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y)
}
// A sign painter's board: a fine double line, big letters, a small line below.
const boardSign=({text,small='',back='#1f4a50',ink='#f3e3bd',font=serif})=>(g,w,h)=>{
  g.fillStyle=back;g.fillRect(0,0,w,h)
  g.strokeStyle=g.fillStyle=ink
  const u=Math.min(w,h)
  g.lineWidth=u*.018;g.strokeRect(u*.06,u*.06,w-u*.12,h-u*.12)
  g.lineWidth=u*.006;g.strokeRect(u*.092,u*.092,w-u*.184,h-u*.184)
  const lines=text.split('\n'),room=h*(small?.56:.7),top=h*(small?.42:.52)
  lines.forEach((s,i)=>fit(g,s,w/2,top+(i-(lines.length-1)/2)*room/lines.length,w-u*.34,room/lines.length*.86,font,700))
  if(small)fit(g,small,w/2,h*.79,w-u*.4,h*.13,sans,600)
}
const plainSign=(text,back,ink,font=sans)=>(g,w,h)=>{
  g.fillStyle=back;g.fillRect(0,0,w,h);g.fillStyle=ink
  const lines=text.split('\n')
  lines.forEach((s,i)=>fit(g,s,w/2,h*(.53+(i-(lines.length-1)/2)*.8/lines.length),w*.88,h*.68/lines.length,font,700))
}
const chalk=(title,lines)=>(g,w,h)=>{
  g.fillStyle='#262b2a';g.fillRect(0,0,w,h)
  // Wiped slate.
  g.globalAlpha=.035;g.fillStyle='#fff'
  for(let i=0;i<14;i++){g.save();g.translate(w*((i*.37)%1),h*((i*.61)%1));g.rotate(-.5+i*.07);g.fillRect(-w*.4,-h*.03,w*.8,h*.05);g.restore()}
  g.globalAlpha=1;g.fillStyle='#f6d98d';fit(g,title,w/2,h*.15,w*.84,h*.14,hand,700)
  g.strokeStyle='#e58f7b';g.lineWidth=h*.007;g.beginPath()
  for(let i=0;i<=30;i++)g.lineTo(w*(.16+.68*i/30),h*(.255+.01*sin(i*1.2)))
  g.stroke()
  lines.forEach((s,i)=>{g.fillStyle=['#f4f1e6','#bfe0dc','#f4f1e6','#f2c4b4'][i%4];fit(g,s,w/2,h*(.37+i*.56/Math.max(4,lines.length)),w*.86,h*.115,hand,600)})
}

// ---- sitting down
export const bench=make('bench',(k,{length=1.8,back=true,arms=true,color='#a97b50',frame=iron}={})=>{
  const {p,bar}=k,n=Math.max(2,Math.round(length/1.5)+1),legs=Array.from({length:n},(_,i)=>(i/(n-1)-.5)*(length-.24))
  k.shade(length*1.2,.95)
  for(const x of legs){
    bar('box:paint',frame,[x,0,.21],[x,.43,.19],.045,.05);bar('box:paint',frame,[x,0,-.25],[x,.43,-.17],.045,.05)
    p('box:paint',frame,x,.415,.01,.045,.035,.42);p('box:paint',frame,x,.012,.215,.07,.024,.1);p('box:paint',frame,x,.012,-.25,.07,.024,.1)
    if(back)bar('box:paint',frame,[x,.41,-.175],[x,.86,-.285],.045,.028)
    if(arms&&(x===legs[0]||x===legs[n-1])){
      bar('box:paint',frame,[x,.43,.2],[x,.64,.2],.035,.03);p('box:wood','@'+color,x,.655,-.015,.06,.028,.47)
    }
  }
  range(5,i=>{
    const z=.195-i*.0875
    p('box:wood','@'+color,0,.446+(i===0?-.004:0),z,length,.028,.074)
    k.fine(()=>{for(const x of legs)p('rod:steel',steel,x,.4612,z,.014,.004,.014)})
  })
  if(back)range(4,i=>p('box:wood','@'+color,0,.53+i*.0915,-.184-i*.0224,length,.076,.026,-.24))
  k.far(()=>{
    p('box:paint','@'+color,0,.445,.02,length,.03,.42);if(back)p('box:paint','@'+color,0,.67,-.22,length,.34,.03,-.24)
    for(const x of [legs[0],legs[n-1]])p('box:paint',frame,x,.21,0,.05,.42,.38)
  })
  range(Math.max(1,Math.round(length/.6)),i=>k.seat((i+.5)*length/Math.max(1,Math.round(length/.6))-length/2,.46,.03))
  return {solid:[length,.55]}
})
export const cafeTable=make('cafeTable',(k,{r=.34,top='#e9e4da',cups=true}={})=>{
  const {p}=k
  k.shade(r*3,r*3)
  p('cyl:paint',iron,0,.012,0,.4,.024,.4);p('taper:paint',iron,0,.05,0,.15,.06,.15);p('cyl:paint',iron,0,.38,0,.045,.68,.045)
  p('taper:paint',iron,0,.705,0,.14,.04,.14,PI)
  p('cyl:paint','@'+top,0,.739,0,r*2,.022,r*2);p('cyl:steel',brass,0,.7375,0,r*2+.008,.017,r*2+.008)
  if(cups)k.fine(()=>both.map(s=>{
    p('cyl:paint',white,s*.15,.754,s*.08,.13,.007,.13);p('cyl:paint',white,s*.15,.785,s*.08,.07,.056,.07)
    p('cyl:paint','#5b3622',s*.15,.8125,s*.08,.061,.003,.061);p('donut:paint',white,s*.15+.042,.786,s*.08,.038,.04,.014)
  }))
  k.far(()=>{p('rod:paint','@'+top,0,.735,0,r*2,.03,r*2);p('rod:paint',iron,0,.36,0,.06,.72,.06)})
  return {solid:[r*2,r*2]}
})
export const cafeChair=make('cafeChair',(k,{color='#2f6a66',seat='#b98a58'}={})=>{
  const {p,rod,path}=k
  k.shade(.7,.7)
  for(const s of both){
    path('paint','@'+color,[[s*.19,0,.21],[s*.175,.44,.165],[s*.165,.45,-.17]],.02)
    path('paint','@'+color,[[s*.185,0,-.25],[s*.17,.45,-.18],[s*.165,.82,-.25]],.02)
    k.fine(()=>rod('paint','@'+color,[s*.184,.2,.19],[s*.18,.2,-.22],.012))
  }
  path('paint','@'+color,[[-.165,.82,-.25],[-.1,.862,-.258],[0,.876,-.26],[.1,.862,-.258],[.165,.82,-.25]],.02)
  rod('paint','@'+color,[-.17,.44,.165],[.17,.44,.165],.018)
  range(6,i=>p('box:wood',seat,0,.458,.158-i*.064,.37,.014,.052));range(3,i=>p('box:wood',seat,0,.61+i*.075,-.214-i*.0137,.325,.055,.012,-.18))
  k.far(()=>{p('box:paint','@'+color,0,.44,0,.36,.04,.36);p('box:paint',seat,0,.7,-.23,.34,.24,.025,-.18);for(const x of both)for(const z of both)p('rod:paint','@'+color,x*.18,.22,z*.2,.025,.44,.025)})
  k.seat(0,.465,-.01)
  return {solid:[.42,.46]}
})
export const umbrella=make('umbrella',(k,{r=1.4,height=2.55,color='#e8dcc2',trim,pole='#a5764a',base=true,foot=0}={})=>{
  const {p,rod}=k,rim=height-.62,edge=trim??color
  if(base){k.shade(1.1,1.1);p('box:concrete','#a8a49a',0,.045,0,.5,.09,.5);p('cyl:steel','#8b9094',0,.17,0,.062,.2,.062)}
  p('cyl:wood',pole,0,(height+foot)/2+.06,0,.044,height-foot,.044);p('ball:wood',pole,0,height+.09,0,.06,.09,.06)
  p('canopy:canvas','@'+color,0,rim+.275,0,r*2,.55,r*2);p('valance:canvas',edge,0,rim-.085,0,r*2,.17,r*2)
  p('cyl:wood',pole,0,rim-.24,0,.1,.07,.1);p('cyl:wood',pole,0,height-.1,0,.1,.06,.1)
  range(8,i=>{
    const a=i*PI/4,s=sin(a),c=cos(a),y=v=>rim+.55*(1-v)+.0495*sin(PI*v)-.022
    for(const [u,v] of [[.04,.35],[.35,.68],[.68,.995]])rod('wood',pole,[s*r*u,y(u),c*r*u],[s*r*v,y(v),c*r*v],.017)
    rod('wood',pole,[s*.04,rim-.24,c*.04],[s*r*.53,y(.53),c*r*.53],.015)
  })
  k.far(()=>{p('cone:paint','@'+color,0,rim+.2,0,r*2,.68,r*2);p('rod:paint',pole,0,height/2,0,.05,height,.05)})
  return {solid:base?[.5,.5]:[.1,.1]}
})
export const cafeSet=make('cafeSet',(k,{chairs=2,shade=true,color='#2f6a66',canvas='#e8dcc2',trim}={})=>{
  k.add(cafeTable({r:chairs>2?.42:.34}),0,0,0)
  // Chairs are never pushed in quite the same.
  range(chairs,i=>{const a=i*2*PI/chairs+PI/2+.12*sin(i*5+1),r=.66+.07*sin(i*3+2);k.add(cafeChair({color}),sin(a)*r,0,cos(a)*r,a+PI+.16*sin(i*7))})
  if(shade)k.add(umbrella({color:canvas,trim}),0,0,0)
  return {solid:[.85,.85]}
})
export const picnicTable=make('picnicTable',(k,{length=1.85,color='#a27a50'}={})=>{
  const {p,bar}=k
  k.shade(length*1.25,2)
  range(5,i=>p('box:wood','@'+color,0,.745,(i-2)*.148,length,.038,.14))
  for(const s of both){
    range(2,i=>p('box:wood','@'+color,0,.445,s*(.62+i*.148),length,.038,.14))
    const x=s*(length/2-.27)
    for(const j of both)bar('box:wood','@'+color,[x,0,j*.62],[x,.726,j*.2],.038,.09)
    p('box:wood','@'+color,x+s*.038,.38,0,.038,.09,1.52);p('box:wood','@'+color,x+s*.038,.682,0,.038,.09,.7)
    bar('box:wood','@'+color,[x*.94,.39,0],[x*.3,.71,0],.038,.09)
    k.fine(()=>{for(const j of both)range(2,i=>p('rod:steel',steel,x+s*.0595,.38,j*(.385+i*.05),.022,.008,.022,0,0,PI/2))})
    range(3,i=>k.seat((i-1)*length*.32,.465,s*.69,s>0?PI:0))
  }
  k.far(()=>{p('box:paint','@'+color,0,.745,0,length,.04,.74);for(const s of both){p('box:paint','@'+color,0,.445,s*.69,length,.04,.29);bar('box:paint','@'+color,[s*.65,0,.6],[s*.65,.73,-.2],.05,.09)}})
  return {solid:[length,1.7]}
})

// ---- light
export const lampHarbor=make('lampHarbor',(k,{height=3.7,arms=1,color='#24423f'}={})=>{
  const {p,path}=k,c='@'+color,xs=arms>1?both:[1]
  k.shade(.95,.95)
  p('cyl:paint',c,0,.05,0,.4,.1,.4);p('taper:paint',c,0,.24,0,.34,.3,.34);p('cyl:paint',c,0,.41,0,.17,.05,.17)
  p('cyl:paint',c,0,.7,0,.115,.55,.115);p('cyl:paint',c,0,1,0,.15,.05,.15)
  range(8,i=>k.fine(()=>p('rod:paint',c,.058*sin(i*PI/4),.7,.058*cos(i*PI/4),.018,.53,.018)))
  p('cyl:paint',c,0,1+(height-1)/2,0,.075,height-1,.075);p('cyl:paint',c,0,height-.52,0,.11,.04,.11)
  if(arms>1)p('ball:paint',c,0,height+.03,0,.12,.14,.12)
  for(const s of xs){
    const q=t=>[s*(.42-.42*cos(t*PI)) ,height+(arms>1?-.3:0)+.33*sin(t*PI),0]
    path('paint',c,[...Array.from({length:11},(_,i)=>q(i/10*.93))],.042)
    const [x,y]=q(.93)
    p('cyl:paint',c,x,y-.05,0,.07,.1,.07);p('bell:paint',c,x,y-.17,0,.46,.2,.46);p('bell:paint','#f2ecdc',x,y-.176,0,.445,.19,.445)
    k.all(()=>p('ball:lamp','#fff0cf',x,y-.225,0,.13,.17,.13));k.light(x,y-.26,0,'#ffbd6b',true,5.2)
    k.fine(()=>path('paint',c,[[s*.04,height-.52,0],[s*.16,height-.42,0],[s*.2,height-.28,0],[s*.13,height-.17,0],[s*.05,height-.2,0]],.018))
    k.far(()=>{p('cone:paint',c,x,y-.17,0,.46,.2,.46);if(arms<2)p('box:paint',c,.4,height+.28,0,.5,.05,.05)})
  }
  k.far(()=>{p('rod:paint',c,0,height/2,0,.1,height,.1);p('rod:paint',c,0,.2,0,.32,.4,.32)})
  return {solid:[.36,.36],landmark:true}
})
export const lampModern=make('lampModern',(k,{height=5,color='#4c5356'}={})=>{
  const {p}=k,c='@'+color
  k.shade(.7,.7)
  p('box:steel','#8f969a',0,.012,0,.32,.024,.32);k.fine(()=>{for(const x of both)for(const z of both)p('rod:steel',steel,x*.12,.036,z*.12,.028,.03,.028)})
  k.all(()=>{
    p('box:paint',c,0,height/2,0,.095,height,.095);p('box:paint',c,.62,height-.03,0,1.34,.055,.11)
    p('box:lamp','#fff4de',.82,height-.062,0,.8,.012,.07)
  })
  k.fine(()=>{p('box:steel',steel,0,.75,.049,.07,.26,.004);p('box:paint',iron,0,3.1,.06,.13,.02,.03)})
  k.light(.82,height-.1,0,'#ffdcae',true,7)
  return {solid:[.32,.32],landmark:true}
})
export const lampSolar=make('lampSolar',(k,{height=3.4,color='#e9e6dc'}={})=>{
  const {p,rod}=k,c='@'+color
  k.shade(.7,.7)
  p('cyl:steel','#8f969a',0,.015,0,.3,.03,.3);p('cyl:paint',c,0,height/2,0,.085,height,.085);p('cyl:wood',oak,0,.62,0,.12,1.1,.12)
  // A ring of light under a tilted panel.
  k.all(()=>{p('donut:paint',c,0,height-.42,0,.72,.72,.2,PI/2);p('tyre:lamp','#fff1d2',0,height-.455,0,.69,.69,.75,PI/2)})
  for(const a of [0,PI/2])rod('paint',c,[-.3*cos(a),height-.42,-.3*sin(a)],[.3*cos(a),height-.42,.3*sin(a)],.022)
  p('box:paint',c,0,height+.08,0,.98,.035,.6,.42);p('box:solar','#1a2f52',0,height+.0995,.0075,.93,.012,.55,.42)
  rod('paint',c,[0,height-.05,-.16],[0,height+.06,-.02],.03);p('box:paint',iron,0,height-.16,-.07,.12,.2,.09)
  k.light(0,height-.5,0,'#ffcf8f',true,5.4)
  k.far(()=>{p('rod:paint',c,0,height/2,0,.1,height,.1);p('box:paint','#1a2f52',0,height+.09,0,.98,.04,.6,.42)})
  return {solid:[.3,.3],landmark:true}
})
// Hangs from the origin to `to` (metres). Place it at the height of the hook.
export const stringLights=make('stringLights',(k,{to=[6,0,0],sag=.55,spacing=.55,colors=['#ffdf9e'],poles=0}={})=>{
  const {p,rod}=k,long=Math.hypot(...to),n=Math.max(2,Math.round(long/spacing))
  // Close enough to a catenary at this sag.
  const at=t=>[to[0]*t,to[1]*t-4*sag*t*(1-t),to[2]*t]
  range(n,i=>{
    k.all(()=>rod('paint',iron,at(i/n),at((i+1)/n),.011))
    if(!i)return
    const [x,y,z]=at(i/n),c=colors[i%colors.length]
    p('rod:paint',iron,x,y-.045,z,.032,.075,.032);k.all(()=>p('bead:lamp',c,x,y-.115,z,.062,.085,.062));k.light(x,y-.115,z,c)
  })
  k.fine(()=>{for(const t of [0,1]){const [x,y,z]=at(t);p('hoop:steel',steel,x,y,z,.05,.05,.12)}})
  if(poles)for(const t of [0,1]){const [x,y,z]=at(t);k.all(()=>p('rod:wood','#8f6a45',x,y-poles/2+.05,z,.075,poles+.1,.075));p('cyl:steel','#8f969a',x,y-poles+.05,z,.11,.1,.11)}
  return {landmark:true}
})
export const firePit=make('firePit',(k,{r=.55,lit=true}={})=>{
  const {p,rod}=k,n=14
  k.shade(r*3.2,r*3.2)
  range(3,j=>range(n,i=>{
    const a=(i+(j%2)*.5)*2*PI/n,w=2*PI*r/n-.012
    p('box:rock',['#a79a88','#94887a','#b1a592','#9d8f7e'][(i*3+j)%4],sin(a)*r,.07+j*.137,cos(a)*r,w,.13,.17+.02*sin(i*5+j),0,a+.03*sin(i*3+j))
  }))
  p('cyl:soil','#3a322c',0,.13,0,r*1.8,.1,r*1.8);p('tyre:steel','#4a4642',0,.42,0,r*1.78,r*1.78,.8,PI/2)
  range(5,i=>{const a=i*PI*.4;rod('bark',i%2?'#4b392b':'#6a4c36',[sin(a)*r*.62,.2,cos(a)*r*.62],[-sin(a+.4)*.06,.44,-cos(a+.4)*.06],.085)})
  if(lit){
    k.all(()=>p('flame:flame','#ff8a2e',0,.63,0,.62,.7,.62));p('flame:flame','#ffd070',0,.52,0,.38,.46,.38)
    k.light(0,.55,0,'#ff9a45',true,5.5);p('bead:lamp','#e0561c',.05,.21,.05,.4,.07,.4)
  }
  k.far(()=>p('rod:paint','#9d8f7e',0,.21,0,r*2.2,.42,r*2.2))
  return {solid:[r*2.2,r*2.2]}
})

// ---- wheels and racks
export const bicycle=make('bicycle',(k,{color='#2f7d80',basket=true,rack=true,lean=0,saddle='#7a4a2c'}={})=>{
  const {p,rod,path}=k,c='@'+color,back=[-.52,.345,0],front=[.55,.345,0],crank=[-.07,.29,0],head=[.36,.86,0],neck=[.395,.72,0],post=[-.23,.74,0]
  k.shade(1.7,.5)
  for(const [x,y] of [back,front]){
    p('tyre:paint','#26282a',x,y,0,.69,.69,.75);p('hoop:steel','#d5d9dc',x,y,0,.635,.635,1.7);p('spokes:steel','#c5cace',x,y,0,.61,.61,.07)
    p('rod:steel',steel,x,y,0,.034,.11,.034,PI/2)
    // Mudguards.
    const f=x>0?[.35,2.5]:[.15,3];range(8,i=>{const a=f[0]+(f[1]-f[0])*i/8,b=f[0]+(f[1]-f[0])*(i+1)/8;k.bar('box:paint',c,[x+.372*cos(a),y+.372*sin(a),0],[x+.372*cos(b),y+.372*sin(b),0],.004,.05)})
  }
  path('paint',c,[neck,[.2,.52,0],[.05,.36,0],crank],.034);path('paint',c,[head,[.14,.71,0],[-.06,.6,0],[-.2,.57,0]],.028)
  rod('paint',c,crank,post,.032);rod('steel',steel,post,[-.262,.89,0],.026);rod('paint',c,head,neck,.042)
  rod('steel',steel,[.35,.92,0],[.325,1.0,0],.026)
  for(const s of both){
    rod('paint',c,[-.1,.3,s*.03],[back[0],back[1],s*.052],.018);rod('paint',c,[-.22,.7,s*.018],[back[0],back[1],s*.052],.015)
    path('paint',c,[[.4,.7,s*.02],[.425,.62,s*.045],[.5,.42,s*.05],[front[0],front[1],s*.052]],.02)
    path('steel','#dfe3e5',[[.325,1.0,0],[.33,1.03,s*.12],[.27,1.06,s*.24],[.13,1.045,s*.29]],.022);rod('paint',saddle,[.17,1.05,s*.278],[.05,1.03,s*.305],.032)
    k.fine(()=>{path('paint','#2c2c2c',[[.25,1.05,s*.24],[.4,.95,s*.1],[.41,.74,s*.03]],.006);p('box:paint','#2c2c2c',-.07+s*.13,.29-s*.1,s*.13,.09,.022,.075)})
    rod('steel',steel,[-.07,.29,s*.07],[-.07+s*.13,.29-s*.1,s*.085],.018)
  }
  p('taper:paint',saddle,-.29,.925,0,.2,.06,.17);p('box:paint',saddle,-.15,.935,0,.16,.035,.045)
  p('hoop:steel','#767b7e',-.07,.29,.055,.19,.19,.7);p('cyl:steel','#767b7e',-.07,.29,.055,.09,.006,.09,PI/2)
  k.fine(()=>{rod('paint','#3a3c3d',[-.07,.38,.055],[back[0],.385,.055],.009);rod('paint','#3a3c3d',[-.07,.2,.055],[back[0],.305,.055],.009)})
  rod('steel',steel,[-.12,.27,-.05],[-.2,.0,-.2],.016);k.fine(()=>p('ball:steel','#e6eaec',.29,1.075,.13,.045,.04,.045))
  k.all(()=>p('cyl:lamp','#fff3d8',.455,.9,0,.075,.05,.075,PI/2,PI/2));p('box:paint','#c22f28',-.862,.52,0,.012,.045,.045);k.light(.49,.9,0,'#ffe3b0')
  if(rack){p('box:steel','#5c6163',-.52,.76,0,.36,.012,.1);for(const s of both){rod('steel','#5c6163',[-.52,.345,s*.06],[-.6,.755,s*.055],.01);rod('steel','#5c6163',[-.7,.76,s*.06],[-.33,.76,s*.06],.012)}}
  if(basket){
    range(4,i=>{const w=.27+i*.022,d=.21+i*.018,y=.88+i*.068;for(const s of both){p('box:rope','#b58c58',.56,y,s*w/2,d,.02,.012);p('box:rope','#b58c58',.56+s*d/2,y,0,.012,.02,w)}})
    for(const s of both)range(6,i=>rod('rope','#a87d4a',[.56-.095+i*.038,.87,s*.135],[.56-.12+i*.047,1.09,s*.168],.01))
    range(6,i=>for2(s=>rod('rope','#a87d4a',[.56+s*.105,.87,-.12+i*.048],[.56+s*.132,1.09,-.15+i*.06],.01)))
    p('box:rope','#9d7443',.56,.865,0,.2,.012,.27)
  }
  k.far(()=>{for(const x of [-.52,.55]){p('tyre:paint','#26282a',x,.345,0,.69,.69,.75)};k.bar('box:paint',c,neck,crank,.04);k.bar('box:paint',c,crank,[-.262,.92,0],.035);k.bar('box:paint',c,back,crank,.03);k.bar('box:paint',c,front,[.34,1,0],.035);p('box:paint',c,.25,1.03,0,.05,.03,.55)})
  return {solid:[1.75,.45]}
})
const for2=fn=>both.forEach(fn)
export const bikeRack=make('bikeRack',(k,{hoops=4,gap=.75,bikes=0}={})=>{
  const {p,path}=k,long=(hoops-1)*gap
  k.shade(long+.8,1.1)
  range(hoops,i=>{
    const x=i*gap-long/2,arc=Array.from({length:9},(_,j)=>[x,.62+.2*sin(j*PI/8),-.33*cos(j*PI/8)])
    path('steel',steel,[[x,0,-.33],...arc,[x,0,.33]],.048);for2(s=>p('cyl:steel','#8f969a',x,.008,s*.33,.13,.016,.13))
    k.far(()=>{for2(s=>p('rod:paint',steel,x,.37,s*.33,.05,.74,.05));p('box:paint',steel,x,.8,0,.05,.05,.6)})
    if(i<bikes)k.add(bicycle({color:['#c4563f','#2f7d80','#d9a441','#5a6f95'][i%4],basket:i%2===0}),x+.13,0,.1,PI/2+.03*sin(i*4))
  })
  return {solid:[long+.3,bikes?1.7:.75]}
})
const surfboard=(k,x,y,z,long,color,stripe,rx=0,rz=0,form='board',wide=.52)=>{
  k.p(form+':paint',color,x,y,z,wide,long,.17,rx,0,rz)
  k.fine(()=>{
    const m=new T.Object3D();m.rotation.set(rx,0,rz,'YXZ');m.position.set(x,y,z)
    const out=(a,b,c)=>new T.Vector3(a,b,c).applyEuler(m.rotation).add(m.position).toArray()
    // Follows the rocker so the stringer lies on the deck.
    const deckAt=v=>.17*(.36*Math.pow(1-Math.pow(Math.abs(2*v),4),.6)*.6+.5*Math.pow(Math.abs(2*v),3)-.2)+.002
    for(let i=0;i<8;i++){const a=-.44+i*.11,b=a+.11;k.bar('box:paint',stripe,out(0,a*long,deckAt(a)),out(0,b*long,deckAt(b)),.02,.006)}
  })
}
export const surfRack=make('surfRack',(k,{boards=5,color='#a97b50'}={})=>{
  const {p,bar}=k,long=boards*.62+.2
  k.shade(long*1.15,1.3)
  for2(s=>{const x=s*long/2;bar('box:wood','@'+color,[x,0,.36],[x,1.35,-.16],.07,.09);bar('box:wood','@'+color,[x,0,-.42],[x,1.3,-.12],.07,.09);p('box:wood','@'+color,x,.24,.02,.07,.09,.66)})
  p('box:wood','@'+color,0,1.22,-.045,long+.24,.09,.05);p('box:wood','@'+color,0,.27,.27,long+.24,.05,.12);p('box:wood','@'+color,0,.27,.05,long+.24,.05,.12)
  range(boards+1,i=>{const x=(i-boards/2)*.62;p('rod:wood',oak,x,1.24,.1,.028,.3,.028,PI/2)})
  const dyes=[['#eadfc5','#7f4a2a'],['#5fa9ab','#f0e8d6'],['#e2a14a','#f0e8d6'],['#f0ece2','#cf5540'],['#c95742','#f0e4c8'],['#86a878','#efe8d8']]
  range(boards,i=>{const l=[2.05,2.35,1.85,2.7,2.2][i%5],[a,b]=dyes[i%6],t=-.2;surfboard(k,(i-(boards-1)/2)*.62,.31+l/2*cos(t),.25+l/2*sin(t)+.02,l,a,b,t)})
  k.far(()=>{range(boards,i=>{const l=[2.05,2.35,1.85,2.7,2.2][i%5];p('box:paint',dyes[i%6][0],(i-(boards-1)/2)*.62,.3+l/2,.25-l*.1,.46,l*.94,.05,-.2)});p('box:paint','@'+color,0,1.22,-.05,long,.1,.08)})
  return {solid:[long+.2,.95]}
})
export const paddleBoard=make('paddleBoard',(k,{color='#4f9fa6',upright=false}={})=>{
  const c='@'+color
  k.shade(upright?.9:1.1,upright?.6:3.2)
  const turn=upright?-.1:-PI/2,y=upright?1.62:.13,z=upright?-.12:0
  k.all(()=>k.p('paddle:paint',c,0,y,z,.8,3.2,.24,turn));
  if(!upright){
    k.p('box:paint','#2f3a3d',0,.166,.3,.5,.008,1.3);k.p('rod:paint',iron,0,.18,-.02,.03,.03,.16,0,0,PI/2)
    k.rod('varnish','#a8582b',[.18,.2,1.1],[.24,.2,-.7],.028);k.p('ball:varnish','#a8582b',.25,.2,-.86,.2,.022,.42);k.fine(()=>k.p('box:paint','#23282a',.18,.2,1.12,.1,.028,.04))
  }
  return {solid:upright?[.8,.3]:[.8,3.1]}
})
export const kiteRack=make('kiteRack',(k,{kites=4,color='#a97b50'}={})=>{
  const {p,bar}=k,long=kites*.72+.2,dye=['#d3513f','#2f8f94','#e0a13c','#6b5fa0','#5f9e5a','#e6e0d2']
  k.shade(long*1.2,1.2)
  for2(s=>{for2(j=>bar('box:wood','@'+color,[s*long/2,0,j*.42],[s*long/2,1.95,0],.06,.08));p('box:wood','@'+color,s*long/2,.6,0,.05,.08,.6)})
  p('box:wood','@'+color,0,1.93,0,long+.2,.09,.06);p('box:wood','@'+color,0,.6,0,long,.08,.05)
  range(kites,i=>{
    // Inflated bow kites, hung by the leading edge.
    const x=(i-(kites-1)/2)*.72,c=dye[i%6],o=dye[(i+3)%6],r=.52
    k.all(()=>p('kite:canvas',c,x,1.5,.1,.98,.62,.85,.2,0,0))
    k.path('paint',o,Array.from({length:9},(_,j)=>{const a=(j/8-.5)*2.5;return [x+r*sin(a),1.44+.35*cos(a),.12]}),.05)
    k.rod('steel',steel,[x,1.93,0],[x,1.8,.1],.01);p('box:paint',o,x,.72,.06,.46,.04,.04);p('coil:rope','#e2dccb',x,.7,.09,.2,.2,.7)
    range(2,j=>k.fine(()=>k.rod('paint','#d8d4c8',[x+(j-.5)*.4,.72,.06],[x+(j-.5)*.9,1.5,.1],.005)))
  })
  k.far(()=>p('box:paint','@'+color,0,1.0,0,long,.06,.5))
  return {solid:[long+.1,.9]}
})

// ---- the kerb
export const planter=make('planter',(k,{length=1.4,depth=.5,height=.5,color='#a97b50',plant='mixed',bloom='#d9547a'}={})=>{
  const {p}=k,n=Math.max(2,Math.round(height/.12)),h=height/n
  k.shade(length*1.25,depth*1.7)
  range(n,j=>{const y=.03+h*(j+.5);for2(s=>{p('box:wood','@'+color,0,y,s*depth/2,length,h-.008,.028);p('box:wood','@'+color,s*(length/2-.014),y,0,.028,h-.008,depth-.028)})})
  for2(s=>for2(j=>p('box:wood','@'+color,s*(length/2+.003),.03+height/2,j*(depth/2+.003),.07,height+.02,.07)))
  for2(s=>{p('box:wood','@'+color,0,height+.045,s*(depth/2-.02),length+.09,.026,.1);p('box:wood','@'+color,s*(length/2-.02),height+.0455,0,.1,.026,depth+.07)})
  p('box:soil','#54402f',0,height-.05,0,length-.06,.08,depth-.06)
  const m=Math.max(2,Math.round(length/.32))
  range(m,i=>{
    const x=(i-(m-1)/2)*(length-.2)/m,z=.05*sin(i*4+1),t=i*1.7,tall=plant==='grass'||plant==='mixed'&&i%3===1
    if(tall)p('blades:leaf',i%2?'#6f9150':'#7d9b58',x,height+.3,z-.03,.72,.66,.72,0,t)
    else{
      p('shrub:leaf',i%2?'#4f7f40':'#5e8d48',x,height+.17,z,.5,.42,.46,0,t)
      if(plant!=='green')p('blossom:paint',i%2?bloom:'#f0d9d2',x,height+.2,z,.46,.42,.44,0,t)
    }
    if(plant!=='grass')p('shrub:leaf','#78a053',x+.09,height+.03,depth*.42,.26,.24,.24,.5,t+1)
  })
  k.far(()=>{p('box:paint','@'+color,0,height/2+.03,0,length,height,depth);range(2,i=>p('rod:paint','#5a8646',(i-.5)*length*.45,height+.18,0,length*.45,.3,depth*.85))})
  return {solid:[length+.08,depth+.08]}
})
export const bollard=make('bollard',(k,{color='#2f4a4d',kind='iron',chain=0}={})=>{
  const {p}=k
  k.shade(.42,.42)
  if(kind==='light'){
    p('cyl:paint','@'+color,0,.4,0,.13,.8,.13);k.all(()=>p('cyl:lamp','#fff0d0',0,.86,0,.115,.12,.115));p('cyl:paint','@'+color,0,.94,0,.14,.04,.14);k.light(0,.86,0,'#ffcf8a',false,2.4)
  }else{
    p('cyl:paint','@'+color,0,.03,0,.25,.06,.25);p('taper:paint','@'+color,0,.14,0,.21,.16,.21);p('cyl:paint','@'+color,0,.46,0,.13,.72,.13)
    p('cyl:paint','@'+color,0,.8,0,.17,.035,.17);p('dome:paint','@'+color,0,.885,0,.15,.13,.15);p('cyl:paint','#d8cba4',0,.68,0,.134,.05,.134)
  }
  // A chain to the next one, `chain` metres along x.
  if(chain){const at=t=>[chain*t,.77-.22*4*t*(1-t),0];const n=Math.round(chain/.07);range(n,i=>{const a=at((i+.5)/n),b=at((i+1)/n),t=Math.atan2(b[1]-a[1],b[0]-a[0]);p('tyre:steel','#6f7679',...a,.085,.045,i%2?.05:.05,i%2?PI/2:0,0,t)})}
  k.far(()=>p('rod:paint','@'+color,0,.46,0,.15,.92,.15))
  return {solid:[.22,.22]}
})
export const bin=make('bin',(k,{color='#a97b50',text='LITTER'}={})=>{
  const {p}=k,r=.255
  k.shade(.95,.95)
  p('cyl:paint',iron,0,.03,0,.48,.06,.48);p('cyl:paint','#1d2121',0,.42,0,.44,.76,.44)
  range(18,i=>{const a=i*PI/9;p('box:wood','@'+color,sin(a)*r,.43,cos(a)*r,.074,.72,.022,0,a)})
  for(const y of [.14,.7])p('tyre:steel','#59605f',0,y,0,.55,.55,.6,PI/2)
  for2(s=>for2(j=>p('rod:paint',iron,s*.17,.91,j*.17,.024,.22,.024)));p('tyre:paint',iron,0,.81,0,.55,.55,1.1,PI/2)
  p('dome:paint',iron,0,1.07,0,.58,.14,.58);p('cyl:paint',iron,0,1.0,0,.58,.014,.58)
  p('box:paint','#e9dfc4',0,.47,r+.018,.27,.1,.006);k.label('bin'+text,plainSign(text,'#e9dfc4','#2d4442'),0,.47,r+.0225,.25,.08)
  k.far(()=>{p('rod:paint','@'+color,0,.42,0,.53,.84,.53);p('rod:paint',iron,0,1.03,0,.56,.1,.56)})
  return {solid:[.55,.55]}
})
export const mailbox=make('mailbox',(k,{color='#2d5f86',text='POST'}={})=>{
  const {p}=k,c='@'+color
  k.shade(.9,.85)
  for2(x=>for2(z=>{p('box:paint',c,x*.21,.12,z*.18,.05,.24,.05);p('box:paint',c,x*.21,.008,z*.18,.09,.016,.09)}))
  p('box:paint',c,0,.62,0,.52,.8,.48);p('cyl:paint',c,0,1.02,0,.48,.52,.52,0,0,PI/2)
  p('cyl:paint',c,0,1.02,0,.5,.535,.54,0,0,PI/2)
  p('box:paint',c,0,1.0,.01,.53,.02,.5);p('box:paint','#1b2a33',0,1.12,.21,.4,.05,.09,-.5);p('box:paint',c,0,1.135,.245,.42,.09,.016,-.6);p('rod:steel','#dfe3e5',0,1.115,.275,.018,.3,.018,0,0,PI/2)
  p('box:paint',c,0,.56,.243,.44,.5,.012);k.fine(()=>{p('cyl:steel',brass,.16,.62,.252,.03,.01,.03,PI/2);for2(s=>p('rod:steel',steel,-.225,.56+s*.17,.246,.018,.07,.018))})
  p('box:paint',white,0,.89,.2435,.36,.13,.006);k.label('mail'+text,plainSign(text,'#ece8dd','#2b4d6b',serif),0,.89,.248,.33,.1)
  k.label('mailtimes',(g,w,h)=>{g.fillStyle='#ece8dd';g.fillRect(0,0,w,h);g.fillStyle='#33434d';fit(g,'COLLECTIONS',w/2,h*.17,w*.8,h*.14,sans);['Mon to Fri   9  1  5','Saturday   10  2','Sunday   11'].forEach((s,i)=>fit(g,s,w/2,h*(.42+i*.2),w*.8,h*.13,sans,500))},0,.66,.2505,.2,.13)
  k.far(()=>{p('box:paint',c,0,.7,0,.52,.95,.48);p('rod:paint',c,0,1.05,0,.48,.52,.48,0,0,PI/2)})
  return {solid:[.54,.5]}
})
export const hydrant=make('hydrant',(k,{color='#c23a2b',cap='#e3b23f'}={})=>{
  const {p}=k,c='@'+color,bolts=(y,r,n)=>k.fine(()=>range(n,i=>p('rod:steel','#8d8f8c',sin(i*2*PI/n)*r,y,cos(i*2*PI/n)*r,.024,.035,.024)))
  k.shade(.6,.6)
  p('cyl:paint',c,0,.018,0,.31,.036,.31);bolts(.045,.13,8);p('cyl:paint',c,0,.1,0,.2,.14,.2);p('cyl:paint',c,0,.18,0,.28,.034,.28)
  p('cyl:paint',c,0,.36,0,.195,.34,.195);p('cyl:paint',c,0,.545,0,.27,.034,.27);bolts(.568,.113,6);p('dome:paint',c,0,.63,0,.225,.15,.225)
  p('cyl:paint',c,0,.715,0,.09,.03,.09);p('box:paint',cap,0,.75,0,.045,.05,.045,0,.6)
  p('rod:paint',c,0,.42,.13,.15,.09,.15,PI/2);p('cyl:paint',cap,0,.42,.185,.165,.045,.165,PI/2);p('box:paint',cap,0,.42,.218,.04,.04,.03)
  for2(s=>{p('rod:paint',c,s*.12,.45,0,.1,.08,.1,0,0,PI/2);p('cyl:paint',cap,s*.17,.45,0,.115,.045,.115,0,0,PI/2);p('box:paint',cap,s*.202,.45,0,.03,.032,.032)
    k.fine(()=>k.path('steel','#7d8285',[[s*.165,.4,.04],[s*.13,.33,.075],[s*.07,.36,.09]],.007))})
  k.far(()=>{p('rod:paint',c,0,.33,0,.22,.66,.22);p('box:paint',cap,0,.44,0,.38,.09,.09)})
  return {solid:[.32,.32]}
})
export const parkingMeter=make('parkingMeter',(k,{color='#7d878b',twin=false}={})=>{
  const {p}=k
  k.shade(.35,.35);p('cyl:steel','#8f969a',0,.02,0,.13,.04,.13);p('cyl:steel','#9aa1a5',0,.53,0,.06,1.06,.06)
  if(twin)p('box:steel','#8f969a',0,1.05,0,.34,.05,.07)
  for(const x of twin?[-.14,.14]:[0]){
    p('taper:paint','@'+color,x,1.1,0,.1,.08,.1);p('box:paint','@'+color,x,1.22,0,.17,.18,.11);p('cyl:paint','@'+color,x,1.31,0,.17,.11,.17,PI/2)
    p('cyl:pane','#dfeef0',x,1.325,.056,.125,.004,.125,PI/2);p('hoop:steel','#dfe3e5',x,1.325,.058,.14,.14,1)
    k.label('meter',(g,w,h)=>{g.fillStyle='#e8e4d4';g.fillRect(0,0,w,h);g.fillStyle='#b63e30';fit(g,'2 HR',w/2,h*.36,w*.8,h*.5,sans,800);g.fillStyle='#2e3a3d';fit(g,'25c  50c  $1',w/2,h*.78,w*.85,h*.24,sans)},x,1.225,.0562,.11,.06)
    k.fine(()=>{p('box:steel','#d5d9dc',x+.04,1.165,.057,.012,.03,.006);p('cyl:steel','#d5d9dc',x-.03,1.165,.06,.04,.016,.04,PI/2)})
  }
  k.far(()=>{p('rod:paint','#9aa1a5',0,.53,0,.07,1.06,.07);p('box:paint','@'+color,0,1.24,0,twin?.45:.17,.26,.11)})
  return {solid:[.16,.16]}
})
export const drinkingFountain=make('drinkingFountain',(k,{color='#3f7f86'}={})=>{
  const {p}=k,c='@'+color
  k.shade(.8,.8)
  p('box:paint',c,0,.03,0,.36,.06,.36);p('box:paint',c,0,.45,-.03,.26,.8,.24);k.fine(()=>{for2(s=>for2(j=>p('rod:steel',steel,s*.15,.068,j*.15,.022,.02,.022)))})
  for(const [x,y,z] of [[0,.86,.06],[.36,.7,0]]){
    p('bowl:steel','#c3c9cc',x,y,z,.37,.15,.37);p('tyre:steel','#d3d8da',x,y+.075,z,.385,.385,.6,PI/2)
    k.path('steel','#e6eaec',[[x,y,z-.13],[x,y+.12,z-.13],[x,y+.15,z-.1],[x,y+.145,z-.07]],.022);p('cyl:steel','#e6eaec',x+.09,y+.09,z-.13,.05,.02,.05);k.fine(()=>p('cyl:paint','#3c4346',x,y-.055,z,.05,.006,.05))
  }
  p('box:paint',c,.24,.62,-.02,.24,.07,.07);p('box:paint',c,0,1.06,-.11,.26,.42,.05);p('rod:steel','#dfe3e5',0,1.03,-.055,.03,.06,.03)
  k.label('refill',plainSign('REFILL\nYOUR BOTTLE','#eef0ea','#2b6c74'),0,1.17,-.084,.2,.13)
  k.far(()=>{p('box:paint',c,0,.45,0,.28,.9,.26);p('box:paint','#c3c9cc',.12,.84,.03,.62,.08,.34)})
  return {solid:[.7,.45,.12]}
})
export const newsStand=make('newsStand',(k,{colors=['#c9503c','#2d6f86','#dba43b'],titles=['Harbor News','Tide Table','Good Days']}={})=>{
  const {p}=k,n=colors.length
  k.shade(n*.5+.4,.8)
  colors.forEach((c,i)=>{
    const x=(i-(n-1)/2)*.47,col=i?c:'@'+c
    for2(s=>for2(j=>p('box:paint',iron,x+s*.18,.17,j*.15,.028,.34,.028)));p('box:paint',iron,x,.06,0,.36,.02,.3)
    // An open case with a tray of papers behind a window door.
    p('box:paint',col,x,.36,0,.43,.05,.4);p('box:paint',col,x,.72,-.19,.43,.7,.02);for2(s=>p('box:paint',col,x+s*.206,.72,0,.018,.7,.4))
    p('box:paint',col,x,1.03,-.03,.43,.12,.34);p('box:paint',col,x,.44,.19,.43,.13,.022);p('box:paint',col,x,.955,.19,.43,.04,.022);for2(s=>p('box:paint',col,x+s*.19,.72,.19,.05,.52,.022))
    range(7,j=>p('box:paint','#ded8c8',x+.004*sin(j*3),.392+j*.011,.0,.33,.0095,.3,0,.02*sin(j*5)))
    k.label('news'+titles[i%titles.length],(g,w,h)=>{
      g.fillStyle='#efeadd';g.fillRect(0,0,w,h);g.fillStyle='#26282a';fit(g,titles[i%titles.length],w/2,h*.09,w*.88,h*.11,serif,700)
      g.fillRect(w*.06,h*.165,w*.88,h*.006);fit(g,['Whale waves back','High tide at noon','Dog wins regatta'][i%3],w/2,h*.225,w*.86,h*.065,serif,700)
      g.fillStyle=['#7fb2bd','#e6b066','#8fae86'][i%3];g.fillRect(w*.06,h*.29,w*.88,h*.33);g.fillStyle='#f3e6c6';g.beginPath();g.arc(w*.68,h*.4,h*.06,0,7);g.fill();g.fillStyle='#3d6b78';g.fillRect(w*.06,h*.5,w*.88,h*.12)
      g.fillStyle='#8d8b85';for(let q=0;q<3;q++)for(let r=0;r<9;r++)g.fillRect(w*(.06+q*.305),h*(.66+r*.034),w*.27*(r===8?.6:1),h*.012)
    },x,.7,.172,.33,.46,-.04)
    p('box:pane','#dfeef0',x,.7,.187,.33,.5,.003)
    p('box:steel','#d9dde0',x,.972,.212,.2,.018,.022);p('box:paint',iron,x+.13,1.03,.145,.09,.08,.012);k.fine(()=>p('box:steel','#d9dde0',x+.13,1.045,.153,.006,.03,.004))
    k.label('newsband'+i+c,plainSign(titles[i%titles.length],c,'#f7efdd',serif),x-.045,1.03,.1405,.24,.08)
    k.far(()=>{p('box:paint',col,x,.72,0,.43,.76,.4);p('box:paint',iron,x,.17,0,.36,.34,.3)})
  })
  return {solid:[n*.47,.42]}
})
export const chalkboard=make('chalkboard',(k,{title='Today',lines=['Clam chowder','Orange cake','Cold lemonade','Hot coffee'],color='#9b6b43'}={})=>{
  const {p}=k,t=.2,h=1.02
  k.shade(.95,.95)
  for2(s=>{
    const place=(a,b,c)=>[a,b*cos(t)+.03,s*(.235-b*sin(t)+c*cos(t))],r=-s*t
    p('box:wood','@'+color,...place(-.3,h/2,0),.05,h,.032,r);p('box:wood','@'+color,...place(.3,h/2,0),.05,h,.032,r)
    p('box:wood','@'+color,...place(0,h-.025,0),.55,.05,.032,r);p('box:wood','@'+color,...place(0,.16,0),.55,.05,.032,r);p('box:paint','#262b2a',...place(0,.57,0),.56,.79,.012,r)
    k.label('chalk'+title+lines,chalk(title,lines),...place(0,.57,.012),.55,.785,s>0?r:t,s>0?0:PI)
  })
  // The label on the back leans the other way once it is turned round.
  k.labels[0].matrix.copy(new T.Matrix4().makeRotationY(PI).multiply(k.labels[1].matrix))
  k.fine(()=>{for2(s=>{p('rod:steel',brass,s*.2,h*cos(t)+.03,0,.018,.09,.018,0,0,PI/2);k.rod('steel','#8d9396',[s*.29,.4,.15],[s*.29,.4,-.15],.006)})})
  k.far(()=>for2(s=>p('box:paint','@'+color,0,.53,s*.135,.65,h,.03,-s*t)))
  return {solid:[.65,.55]}
})
// Bolts to a wall at the origin and reaches out along +z. Read from both sides.
export const hangingSign=make('hangingSign',(k,{text='Harbor\nBakery',small='',back='#1f4a50',ink='#f3e3bd',w=.95,h=.6,font,frame='#8a5a34'}={})=>{
  const {p,rod,path}=k,out=w+.22,face=boardSign({text,small,back,ink,...font?{font}:{}})
  p('box:paint',iron,0,.02,.012,.07,.44,.024);rod('paint',iron,[0,.12,0],[0,.12,out],.026);p('ball:paint',iron,0,.12,out+.015,.05,.05,.05)
  // A forged scroll under the arm.
  path('paint',iron,Array.from({length:15},(_,i)=>{const a=-1.4+i*.42,r=.13*(1-i*.052);return [0,.27+r*sin(a),.17-r*cos(a)]}),.014);rod('paint',iron,[0,.2,.02],[0,.12,.32],.014)
  k.all(()=>p('box:wood',frame,0,-.09-h/2,.13+w/2,.04,h,w));for2(s=>p('box:wood',frame,0,-.09-h/2+s*(h/2),.13+w/2,.056,.035,w+.035))
  for2(s=>p('box:wood',frame,0,-.09-h/2,.13+w/2+s*w/2,.056,h+.035,.035))
  for2(s=>{k.label('hang'+text+small+back,face,s*.0215,-.09-h/2,.13+w/2,w-.03,h-.03,0,s*PI/2);const z=.13+w/2+s*w*.36;k.fine(()=>range(3,i=>p('tyre:steel','#5b6163',0,.09-i*.045,z,.05,.062,.3,0,i%2?PI/2:0)));k.rod('steel','#5b6163',[0,.12,z],[0,-.09,z],.008)})
  return {}
})
// Hooks to a wall at the origin, `y` at its top edge, and falls toward +z.
export const awning=make('awning',(k,{length=3,out=1.2,drop=.55,color='#c9503c',stripe='#efe6d2',width=.25}={})=>{
  const {p,rod}=k,n=Math.max(3,Math.round(length/width)|1),w=length/n,slope=Math.atan2(drop,out),long=Math.hypot(out,drop)
  range(n,i=>{
    const x=(i-(n-1)/2)*w,c=i%2?stripe:'@'+color
    k.all(()=>p('box:canvas',c,x,-drop/2,out/2,w,.008,long,slope));p('tab:canvas',c,x,-drop-.105,out+.002,w,.21,1)
  })
  p('box:paint',white,0,-.0,.03,length+.02,.06,.06)
  p('rod:steel',steel,0,-drop-.012,out-.012,.032,length,.032,0,0,PI/2)
  for2(s=>{
    const x=s*(length/2-.03);rod('steel',steel,[x,-drop-.012,.02],[x,-drop-.012,out],.026);rod('steel',steel,[x,-.03,.04],[x,-drop-.012,out-.01],.022);p('box:steel','#8f969a',x,-drop-.012,.01,.07,.12,.02)
  })
  const m=Math.max(1,Math.round(length/1.4)-1);range(m,i=>rod('steel',steel,[((i+1)/(m+1)-.5)*length,-.03,.04],[((i+1)/(m+1)-.5)*length,-drop-.012,out-.01],.02))
  k.far(()=>p('box:paint','@'+color,0,-drop-.09,out,length,.16,.012))
  return {landmark:true}
})
const FRUIT={orange:['#e08a2c','#e79a38'],lemon:['#e6c63f','#ecd158'],apple:['#b93a30','#c65140'],lime:['#7fa544','#93b552'],peach:['#e59a6a','#d97c58'],plum:['#5e3a5f','#6f4668']}
export const fruitCrate=make('fruitCrate',(k,{fruit='orange',color='#c19a66',tilt=0,price=''}={})=>{
  const {p}=k,w=.52,d=.36,h=.2,dyes=FRUIT[fruit]??FRUIT.orange
  if(!tilt)k.shade(.75,.55)
  range(3,i=>{const y=.035+i*.066;for2(s=>p('box:wood','@'+color,0,y,s*d/2,w,.054,.01))});for2(s=>{p('box:wood','@'+color,s*(w/2-.006),h/2,0,.014,h,d-.01);for2(j=>p('box:wood','@'+color,s*(w/2-.028),h/2+.006,j*(d/2-.02),.03,h+.012,.03))})
  p('box:wood','@'+color,0,.008,0,w,.012,d)
  // Rows nest in the gaps of the row below, like a greengrocer's display.
  const s=fruit==='lemon'?.07:fruit==='lime'||fruit==='plum'?.06:.082,a=Math.floor((w-.05)/s),b=Math.floor((d-.03)/s)
  for(let layer=0;layer<2;layer++)(layer?fn=>fn():k.fine)(()=>range(a-layer,i=>range(b-layer,j=>p('fruit:paint',dyes[(i*3+j*5+layer)%2],(i-(a-layer-1)/2)*s,.165+layer*s*.7+.006*sin(i*5+j*3),(j-(b-layer-1)/2)*s,s*(fruit==='lemon'?1.25:1),s*.96,s,.3*sin(i+j),i*2+j))))
  p('box:paint',dyes[1],0,.14,0,w*.93,.03,d*.93)
  k.far(()=>{p('box:paint','@'+color,0,h/2,0,w,h,d);p('box:paint',dyes[0],0,h+.02,0,w*.88,.07,d*.86)})
  if(price){k.rod('wood',oak,[.16,.2,-.08],[.16,.42,-.1],.01);p('box:paint','#2a2f2e',.16,.42,-.088,.17,.12,.006);k.label('price'+price,plainSign(price,'#2a2f2e','#f4ecd6',hand),.16,.42,-.0845,.16,.11)}
  return {solid:[.52,.36]}
})
export const fruitStand=make('fruitStand',(k,{length=2.2,color='#8a5a34',canvas='#3f7f5c',roof=true}={})=>{
  const {p,bar}=k,names=Object.keys(FRUIT),n=Math.floor(length/.55)
  k.shade(length*1.2,1.6)
  for2(s=>{const x=s*(length/2-.05);p('box:wood',color,x,.38,.42,.06,.76,.06);p('box:wood',color,x,roof?1.12:.55,-.42,.06,roof?2.24:1.1,.06);p('box:wood',color,x,.2,0,.04,.07,.84)})
  p('box:wood',color,0,.52,.42,length,.09,.03);p('box:wood',color,0,.98,-.42,length,.09,.03);p('box:wood',color,0,.22,0,length-.1,.025,.8)
  // Two sloping rows.
  const tilt=.4
  range(2,j=>{
    const z=.24-j*.42,y=.6+j*.2
    p('box:wood',color,0,y-.02,z,length,.02,.42,tilt)
    range(n,i=>{
      const c=fruitCrate({fruit:names[(i+j*3)%6],tilt,price:j===1||i%2?'':['$1','2 for $3','50c'][i%3]}),m=new T.Matrix4().makeRotationX(tilt)
      m.setPosition(0,0,0);m.scale(new T.Vector3(1/METER,1/METER,1/METER))
      const move=new T.Matrix4().makeTranslation((i-(n-1)/2)*length/n,y,z)
      const local=move.multiply(m)
      for(const q of c.parts)k.parts.push({...q,main:false,matrix:q.matrix.clone().premultiply(local)})
      for(const l of c.labels)k.labels.push({...l,matrix:l.matrix.clone().premultiply(local)})
    })
  })
  range(3,i=>k.add(fruitCrate({fruit:names[(i*2+1)%6]}),(i-1)*.62,.235,.05))
  if(roof){k.add(awning({length:length+.2,out:1.15,drop:.32,color:canvas}),0,2.27,-.44);p('box:wood',color,0,2.2,-.42,length,.08,.05)}
  return {solid:[length,1]}
})
export const iceCreamCart=make('iceCreamCart',(k,{color='#e9e2d0',canvas='#d9705f',trim='#efe6d2',text='Ice Cream'}={})=>{
  const {p,rod}=k,c='@'+color
  k.shade(2,1.1)
  p('box:paint',c,0,.72,0,1.25,.62,.68);p('box:paint','#5aa3a0',0,.45,0,1.27,.07,.7);p('box:steel','#ccd1d3',0,1.045,0,1.31,.03,.74)
  range(6,i=>{const x=(i%3-1)*.37,z=(i<3?-1:1)*.16;p('cyl:steel','#dfe3e4',x,1.068,z,.27,.018,.27);k.fine(()=>{p('ball:paint',iron,x,1.095,z,.04,.04,.04)})})
  for2(s=>{
    const x=.3
    p('tyre:paint','#2a2b2c',x,.36,s*.42,.72,.72,.7);p('hoop:varnish','#a8582b',x,.36,s*.42,.665,.665,2.2);range(6,i=>p('box:varnish','#a8582b',x,.36,s*.42,.64,.022,.026,0,0,i*PI/6));p('cyl:steel',brass,x,.36,s*.44,.09,.07,.09,PI/2)
    rod('varnish','#a8582b',[-.62,.85,s*.27],[-.98,.98,s*.27],.036)
    k.label('ice'+text+color,boardSign({text,small:'COLD AND SLOW SINCE NOON',back:color,ink:'#b14a3c'}),-.03,.77,s*.3415,1.12,.42,0,s>0?0:PI)
  })
  rod('steel','#8f969a',[.3,.36,-.42],[.3,.36,.42],.03);rod('varnish','#a8582b',[-.98,.98,-.29],[-.98,.98,.29],.036)
  for2(s=>p('box:paint',iron,-.5,.2,s*.26,.04,.42,.04))
  // Cones on the counter, a bell, and the big parasol.
  k.fine(()=>range(4,i=>{const x=.36+i*.075;p('cone:paint','#d2a262',x,1.14,.26,.052,.13,.052,PI);p('bead:paint',['#f0dfc4','#d98a94','#8a5a3c','#a9c79a'][i],x,1.225,.26,.066,.066,.066)}))
  p('ball:steel',brass,-.52,1.09,.25,.09,.07,.09);k.add(umbrella({r:1.05,height:2.5,color:canvas,trim,base:false,foot:.6}),-.12,0,-.0)
  k.far(()=>{p('box:paint',c,0,.72,0,1.25,.66,.68);for2(s=>p('rod:paint','#2a2b2c',.3,.36,s*.42,.7,.04,.7,PI/2))})
  return {solid:[1.9,.95,-.15]}
})
export const robotKiosk=make('robotKiosk',(k,{color='#e6e2d6',accent='#2f8a8c',text='SNACKS'}={})=>{
  const {p,rod}=k,c='@'+color
  k.shade(1.5,1.15)
  p('box:paint',iron,0,.05,0,.86,.1,.66);p('box:paint',c,0,1.0,-.04,.9,1.8,.62);for2(s=>p('cyl:paint',c,s*.4,1.0,.26,.1,1.8,.1));p('box:paint',c,0,1.0,.28,.8,1.8,.06)
  // Head: a dark visor, two eyes, one small ear lamp.
  p('box:paint',c,0,2.06,.02,.74,.34,.52);p('box:gloss','#101a1f',0,2.07,.284,.62,.22,.012)
  k.all(()=>for2(s=>p('cyl:screen','#8ff0e4',s*.14,2.08,.293,.09,.008,.105,PI/2)));for2(s=>k.light(s*.14,2.08,.31,'#4fa89f'))
  rod('steel',steel,[.25,2.22,0],[.25,2.42,0],.014);k.all(()=>p('ball:lamp','#ffb56a',.25,2.44,0,.055,.055,.055));k.light(.25,2.44,0,'#ffb35c')
  p('cyl:paint',accent,0,1.89,.0,.5,.06,.4)
  // A lit cabinet of shelves behind glass.
  p('box:paint','#d8d5c8',-.13,1.24,.312,.54,.92,.006);const dye=['#c9503c','#e0a13c','#3f8f8c','#7fa35a','#d98a94','#5a6f95']
  range(4,j=>{p('box:steel',steel,-.13,.83+j*.215,.34,.54,.012,.06);range(5,i=>p(i%2?'cyl:paint':'box:paint',dye[(i*2+j*3)%6],-.33+i*.1,.9+j*.215,.342,.066,.125,.042))})
  k.all(()=>p('box:lamp','#fff2d4',-.13,1.685,.34,.54,.02,.05));p('box:pane','#dfeef0',-.13,1.24,.384,.56,.94,.004)
  for2(s=>{p('box:paint',accent,-.13+s*.285,1.24,.35,.025,.99,.08);p('box:paint',accent,-.13,1.24+s*.485,.35,.595,.025,.08)})
  p('box:paint',iron,.3,1.32,.314,.18,.26,.012);p('box:screen','#7fd8d0',.3,1.36,.3215,.14,.12,.004);range(6,i=>k.fine(()=>p('box:paint','#d8d5c8',.255+(i%3)*.045,1.265-Math.floor(i/3)*.035,.322,.032,.024,.006)))
  p('box:paint','#1c2122',-.13,.48,.312,.5,.18,.01);p('box:paint',accent,-.13,.52,.325,.5,.11,.014,-.14);k.label('kiosk'+text+accent,plainSign(text,accent,'#f6eedb'),0,1.795,.3115,.62,.1)
  // Folded arms, ready to hand things over.
  for2(s=>{p('cyl:steel','#8f969a',s*.48,1.62,.05,.17,.07,.17,0,0,PI/2);rod('paint',accent,[s*.53,1.62,.05],[s*.56,1.2,.1],.07);p('ball:steel','#8f969a',s*.56,1.2,.1,.095,.095,.095);rod('paint',accent,[s*.56,1.2,.1],[s*.5,1.0,.42],.06);for2(j=>p('box:steel','#8f969a',s*.5+j*.03,.985,.47,.014,.03,.09))})
  p('box:solar','#1a2f52',-.1,2.27,-.02,.5,.02,.4,.2)
  k.far(()=>{p('box:paint',c,0,1.0,0,.9,1.8,.68);p('box:paint',c,0,2.06,0,.74,.34,.52);p('box:paint','#7f9290',-.13,1.24,.345,.56,.92,.01)})
  k.light(-.13,1.3,.5,'#ffdca6',true,2.6)
  return {solid:[1.05,.7]}
})
export const fountain=make('fountain',(k,{r=1.5,color='#d3c5ab'}={})=>{
  const {p}=k,c='@'+color,n=16
  k.shade(r*2.7,r*2.7)
  // Curved kerb stones with a wide lip to sit on.
  range(n,i=>{const a=i*2*PI/n,w=2*r*Math.tan(PI/n);p('box:concrete',c,sin(a)*(r-.09),.2,cos(a)*(r-.09),w*.95,.4,.18,0,a);p('box:concrete',c,sin(a)*(r-.1),.43,cos(a)*(r-.1),w*1.0-.006,.07,.34,0,a);k.fine(()=>p('box:concrete',c,sin(a)*(r+.0),.05,cos(a)*(r+.0),w-.004,.1,.1,0,a))})
  k.pond({r:r-.16,y:.36,floor:'#6fa8a8',depth:.35,splash:{power:.9,wide:r*.42}})
  p('cyl:concrete',c,0,.35,0,.5,.7,.5);p('taper:concrete',c,0,.92,0,.3,.55,.3);p('bowl:concrete',c,0,1.22,0,1.3,.24,1.3);p('tyre:concrete',c,0,1.34,0,1.34,1.34,1.3,PI/2);k.pond({r:.62,y:1.325,floor:'#a9b8a8',depth:.12,splash:{power:.5,wide:.25}})
  p('taper:concrete',c,0,1.45,0,.18,.36,.18);p('ball:concrete',c,0,1.67,0,.16,.16,.16)
  k.all(()=>p('jet:water','#ffffff',0,1.62,0,1.0,.95,1.0));p('jet:water','#ffffff',0,.98,0,2.15,.95,2.15,0,.39)
  k.light(0,.6,0,'#8fdcd8',true,0);range(4,i=>{const a=i*PI/2+.4;p('cyl:lamp','#fff0cf',sin(a)*r*.6,.2,cos(a)*r*.6,.12,.03,.12)})
  k.far(()=>{p('rod:paint',c,0,.22,0,r*2,.44,r*2);p('rod:paint','#5da5ab',0,.44,0,r*1.7,.02,r*1.7);p('rod:paint',c,0,.7,0,.35,1.2,.35);p('cone:paint',c,0,1.2,0,1.3,.24,1.3,PI)})
  range(8,i=>{const a=i*PI/4;k.seat(sin(a)*(r-.02),.465,cos(a)*(r-.02),a)})
  return {solid:[r*1.95,r*1.95],landmark:true}
})

// ---- the dock
export const lifeRing=make('lifeRing',(k,{color='#d8513a',post=true,wall=false}={})=>{
  const {p}=k,y=post&&!wall?1.32:0,z=post&&!wall?.07:.055
  if(post&&!wall){k.shade(.4,.4);p('box:wood',white,0,.85,0,.09,1.7,.09);p('box:wood',white,0,1.32,.035,.86,.86,.02);p('box:paint','#b3432f',0,1.73,.0,.95,.03,.2,.15)}
  const d=.7
  k.all(()=>p('donut:paint','@'+color,0,y,z+.03,d,d,.5))
  range(4,i=>{const a=i*PI/2+PI/4,x=cos(a)*.269,h=sin(a)*.269;p('cyl:canvas','#f1ede2',x,y+h,z+.03,.168,.11,.124,0,0,a);p('rod:rope','#d9cba8',x,y+h,z+.03,.178,.018,.134,0,0,a)})
  range(4,i=>{const a0=i*PI/2+PI/4,pts=Array.from({length:7},(_,j)=>{const a=a0+j*PI/12,r=.36+.035*sin(j*PI/6);return [r*cos(a),y+r*sin(a),z+.03]});k.path('rope','#d9cba8',pts,.014)})
  k.fine(()=>p('rod:steel',steel,0,y+.29,z,.02,.1,.02,PI/2))
  return {solid:post&&!wall?[.12,.12]:null}
})
export const cleat=make('cleat',(k,{line=true,color='#c3c8ca'}={})=>{
  const {p,bar,path}=k
  k.shade(.5,.3);p('box:steel','@'+color,0,.006,0,.26,.012,.09);for2(s=>{bar('box:steel','@'+color,[s*.05,.01,0],[s*.045,.075,0],.028,.034);path('steel','@'+color,[[0,.085,0],[s*.09,.085,0],[s*.165,.098,0]],.032);p('ball:steel','@'+color,s*.168,.0985,0,.034,.034,.034);k.fine(()=>p('rod:steel','#8f969a',s*.1,.014,.025,.02,.008,.02))})
  if(line){
    // Figure eights round the horns, tail to a flat coil beside it.
    range(2,i=>{const y=.05+i*.03;path('rope','#d8c49a',[[-.1,y,.035],[-.03,y+.025,.045],[.1,y,-.035],[.12,y,.02],[.03,y+.035,.045],[-.1,y,-.035],[-.12,y,.01],[-.1,y,.035]],.022)})
    path('rope','#d8c49a',[[.1,.05,.035],[.15,.012,.09],[.18,.012,.16],[.2,.013,.22]],.022);k.add(ropeCoil({r:.17,turns:1,flat:true}),.36,0,.26)
  }
  return {}
})
export const ropeCoil=make('ropeCoil',(k,{r=.24,turns=5,flat=false,color='#d3bd90'}={})=>{
  const {p,path}=k,c='@'+color
  k.shade(r*3,r*3)
  if(flat)range(5,i=>{const d=r*2-i*.062;if(d>.05)p('coil:rope',c,.004*sin(i*3),.014+.001*i,0,d,d,.27,PI/2,i)})
  else range(turns,i=>{const d=r*2*(1-.035*i*.6)+.012*sin(i*4);p('coil:rope',c,.012*sin(i*3+1),.024+i*.036,.012*cos(i*5),d,d,.42,PI/2+.03*sin(i*2),i*1.3);if(i<turns-1)p('coil:rope',c,.01*sin(i*2),.026+i*.036,0,d*.8,d*.8,.42,PI/2,i)})
  if(!flat)path('rope',c,[[r,.05,.0],[r+.05,.018,.1],[r+.02,.016,.22],[r-.1,.016,.3]],.034)
  return {}
})
export const dockBox=make('dockBox',(k,{length=1.25,color='#ebe6da'}={})=>{
  const {p}=k,c='@'+color
  k.shade(length*1.25,.95);p('box:paint',iron,0,.03,0,length-.1,.06,.5);p('box:paint',c,0,.29,0,length,.46,.58)
  p('box:paint',c,0,.535,.02,length+.06,.035,.66);p('box:paint',c,0,.575,-.02,length+.02,.05,.58,.06);p('box:teak','#a97b50',0,.609,-.015,length-.1,.02,.5,.06)
  for2(s=>{k.path('rope','#d8c49a',[[s*length/2,.38,-.12],[s*(length/2+.035),.3,-.09],[s*(length/2+.035),.3,.09],[s*length/2,.38,.12]],.022);k.fine(()=>{p('rod:steel',steel,s*length*.33,.545,-.305,.022,.12,.022,0,0,PI/2);p('cyl:steel','#d9dde0',s*(length/2+.003),.38,.12,.045,.012,.045,0,0,PI/2)})})
  p('box:steel','#d9dde0',0,.47,.298,.06,.1,.012);k.fine(()=>{p('box:steel',brass,0,.42,.315,.045,.045,.02);k.path('steel',steel,[[-.014,.44,.315],[-.014,.465,.315],[.014,.465,.315],[.014,.44,.315]],.007)})
  k.far(()=>p('box:paint',c,0,.31,0,length+.03,.6,.62));k.seat(0,.62,.05)
  return {solid:[length,.6]}
})
// Tops out `height` above the origin and goes `under` below it.
export const piling=make('piling',(k,{height=1.1,under=2.5,r=.15,color='#7b6450',cap=true,rope=true}={})=>{
  const {p}=k
  k.all(()=>p('cyl:bark','@'+color,0,(height-under)/2,0,r*2,height+under,r*2))
  p('cyl:wood','#9c8468',0,height+.004,0,r*1.92,.012,r*1.92)
  if(cap)p('cone:paint','#e6e2d6',0,height+.09,0,r*2.25,.16,r*2.25);if(cap)p('cyl:paint','#e6e2d6',0,height-.0,0,r*2.25,.06,r*2.25)
  if(rope)range(3,i=>p('coil:rope','#cdb285',0,height-.34+i*.036,0,r*2.35,r*2.35,.32,PI/2+.04*sin(i*3),i))
  p('cyl:bark','#4d5746',0,-under+.55,0,r*2.05,.9,r*2.05)
  return {solid:[r*2,r*2]}
})
// Runs along x, centred. `open` leaves off the last post so lengths can join.
export const railing=make('railing',(k,{kind='rope',length=2.4,height=1.02,color,open=false}={})=>{
  const {p,rod,path}=k,n=Math.max(1,Math.round(length/(kind==='timber'?1.8:kind==='cable'?1.4:1.9))),gap=length/n,x=i=>i*gap-length/2,posts=n+(open?0:1)
  if(kind==='rope'){
    const c='@'+(color??'#8d6c4d')
    range(posts,i=>{k.shade(.35,.35,x(i));k.all(()=>p('cyl:wood',c,x(i),height/2,0,.13,height,.13));p('cyl:steel',brass,x(i),height+.008,0,.136,.02,.136);for(const y of [.9,.5])p('coil:rope','#cdb285',x(i),y*height,0,.17,.17,.5,PI/2)})
    for(const [y,s] of [[.9,.1],[.5,.09]])range(n,i=>{const at=t=>[x(i)+gap*t,y*height-s*4*t*(1-t),0];path('rope','#cdb285',Array.from({length:9},(_,j)=>at(j/8)),.038);k.far(()=>{for2(j=>k.bar('box:paint','#cdb285',at(j<0?0:.5),at(j<0?.5:1),.035))})})
  }else if(kind==='cable'){
    range(posts,i=>{k.shade(.3,.3,x(i));p('box:steel','#aab0b4',x(i),height/2,0,.045,height-.05,.045);p('box:steel','#8f969a',x(i),.006,0,.12,.012,.12);k.far(()=>p('box:paint','#aab0b4',x(i),height/2,0,.05,height,.05));k.fine(()=>range(6,j=>p('rod:steel','#d0d5d8',x(i),.14+j*.135,.026,.018,.016,.018,PI/2)))})
    k.all(()=>p('box:varnish','@'+(color??'#8a4422'),0,height,0,length,.045,.09));range(7,j=>p('rod:steel','#c6cbcf',0,.14+j*.119,0,.007,length,.007,0,0,PI/2))
  }else{
    const c='@'+(color??'#efece3')
    range(posts,i=>{k.shade(.35,.35,x(i));k.all(()=>p('box:wood',c,x(i),height*.53,0,.1,height*1.06,.1));p('box:wood',c,x(i),height*1.06+.012,0,.145,.024,.145);p('cone:paint',c,x(i),height*1.06+.055,0,.13,.065,.13,0,PI/8)})
    range(n,i=>{
      const m=x(i)+gap/2,w=gap-.1
      k.all(()=>p('box:wood',c,m,height-.05,0,w,.04,.09));p('box:wood',c,m,height-.095,0,w,.07,.035);p('box:wood',c,m,.13,0,w,.08,.04)
      const b=Math.round(w/.125);range(b,j=>p('box:wood',c,m+(j-(b-1)/2)*w/b,.52,0,.032,.72,.032));k.far(()=>range(4,j=>p('box:paint',c,m+(j-1.5)*w/4,.52,0,.06,.72,.03)))
    })
  }
  return {solid:[length,.12]}
})
export const flagPole=make('flagPole',(k,{height=8,color='#2f7f8c',flag=[1.5,.95],second=''}={})=>{
  const {p,rod}=k
  k.shade(1,1);p('cyl:concrete','#b5afa3',0,.09,0,.62,.18,.62);p('taper:steel','#aab0b4',0,.28,0,.26,.2,.26)
  k.all(()=>{p('cyl:paint',white,0,height*.3,0,.105,height*.6,.105);p('cyl:paint',white,0,height*.79,0,.075,height*.42,.075);p('ball:steel',brass,0,height+.07,0,.15,.15,.15)
    p('flag:canvas','@'+color,.07+flag[0]/2,height-.15-flag[1]/2,0,flag[0],flag[1],flag[0]*.8)
    if(second)p('flag:canvas',second,.07+flag[0]*.4,height-.3-flag[1]*1.4,0,flag[0]*.8,flag[1]*.8,flag[0]*.7)})
  k.fine(()=>{rod('paint','#e8e3d4',[.055,1.2,.02],[.055,height-.1,.02],.008);p('box:steel',steel,.06,1.2,0,.03,.16,.02);p('cyl:steel',steel,.045,height-.03,0,.06,.02,.06,PI/2)})
  return {solid:[.62,.62],landmark:true}
})
// Floats: put it at the water line. The bow points along +x.
export const sailboat=make('sailboat',(k,{length=5.2,color='#eee9dc',canvas='#f0e8d6',sails=true,cover='#2d5f7a'}={})=>{
  const {p,rod}=k,L=length,W=L*.35,H=L*.2,dy=H*.12,at=(u,y=0,z=0)=>[(u-.5)*L,y,z],top=u=>dy+H*(.27+.23*u*u)
  k.all(()=>{p('hull:paint','@'+color,0,dy,0,L,H,W);p('deck:teak','#b58a62',0,dy,0,L,H,W)});p('rail:varnish','#8a4422',0,dy,0,L,H,W)
  // Coaming, cockpit well, benches and a small cuddy with ports.
  const y=top(.35),cw=W*.5
  p('box:varnish','#5d3a22',-L*.19,y+.008,0,L*.34,.02,cw*.98);for2(s=>{p('box:varnish','#8a4422',-L*.19,y+.07,s*cw/2,L*.36,.16,.028);p('box:teak','#b58a62',-L*.19,y+.045,s*cw*.34,L*.34,.022,cw*.28);k.seat(-L*.19,y+.056,s*cw*.34,s>0?PI:0)})
  p('box:varnish','#8a4422',-L*.37,y+.07,0,.028,.16,cw);p('box:paint',color,L*.1,y+.14,0,L*.25,.24,cw*.98);p('box:teak','#b58a62',L*.1,y+.27,0,L*.265,.025,cw*1.04)
  for2(s=>range(2,i=>{const x=L*(.05+i*.1);p('cyl:glass','#274a5c',x,y+.16,s*(cw*.49+.003),.13,.008,.13,PI/2);p('hoop:steel',brass,x,y+.16,s*(cw*.49+.008),.15,.15,1)}))
  p('box:varnish','#6d3a20',-L*.027,y+.13,0,.015,.2,cw*.4)
  // Mast, boom, standing rigging.
  const mx=L*.13,tall=L*1.25,by=y+.72
  k.all(()=>{p('cyl:varnish','#a8582b',mx,y+tall/2,0,.075,tall,.075)});rod('varnish','#a8582b',[mx,by,0],[mx-L*.5,by+.03,0],.06);p('ball:steel',brass,mx,y+tall,0,.07,.07,.07)
  const wire='#a9afb3';rod('steel',wire,[mx,y+tall*.97,0],at(.985,top(.98)),.009);rod('steel',wire,[mx,y+tall*.97,0],at(.01,top(0)),.009)
  for2(s=>{rod('steel',wire,[mx,y+tall*.8,0],[mx-.06,top(.6),s*W*.46],.009);rod('varnish','#a8582b',[mx,y+tall*.52,0],[mx,y+tall*.52,s*W*.22],.025)})
  if(sails){k.all(()=>{p('sail:canvas',canvas,mx-.05-L*.235,by+.06+tall*.36,0,L*.47,tall*.72,.42)});p('sail:canvas',canvas,mx+L*.2,y+.3+tall*.32,.02,L*.3,tall*.62,.3,0,PI)}
  else{rod('canvas',cover,[mx-.02,by+.09,0],[mx-L*.49,by+.1,0],.17);range(6,i=>p('hoop:rope','#ddd2b8',mx-L*(.05+i*.078),by+.085,0,.2,.2,.6,0,PI/2))}
  // Tiller, rudder, sheets, fenders.
  rod('varnish','#8a4422',[-L*.5,y+.1,0],[-L*.32,y+.2,.03],.034);p('box:varnish','#8a4422',-L*.51,dy-.1,0,.13,H*.85,.03);rod('rope','#e5ddc8',[mx-L*.42,by,0],[-L*.4,y+.08,0],.014)
  for2(s=>range(2,i=>{const u=.3+i*.28;p('dome:paint','#e9eef0',(u-.5)*L,top(u)-.19,s*(W*.5+.035),.11,.17,.11);p('dome:paint','#e9eef0',(u-.5)*L,top(u)-.33,s*(W*.5+.035),.11,.13,.11,PI);rod('rope','#d9cba8',[(u-.5)*L,top(u)-.1,s*(W*.5+.03)],[(u-.5)*L,top(u)+.03,s*W*.46],.01)}))
  k.fine(()=>{for2(s=>{p('box:steel','#dfe3e5',L*.42,top(.92)+.03,s*.07,.16,.02,.02)});p('coil:rope','#ddd2b8',L*.34,top(.84)+.02,0,.24,.24,.35,PI/2)})
  k.light(mx,y+tall+.07,0,'#fff0cf')
  return {solid:[L,W],floats:true,landmark:true}
})
