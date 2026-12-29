import {simple,PI,both,range,block,number,wall,rows,shell,gable,hip,flatRoof,chimney,steps,wallLamp,rail,shrubs,extrude,archway,darker} from './kit-buildings-parts.js'

// Homes and farms. Walk-in ones have an open door and a floor at the ground.
const S=3,white='#f0ece2'
const base=(b,w,d,h=.35,color='#a59d90')=>b.box('drystone',color,0,0,0,w+.1,h,d+.1)
// A deep porch with a roof of its own along the front.
function porch(b,{w,z,y=.35,out=2,h=2.6,trim=white,roof='#77685a',kind='shingle',gap=1.7,x=0,deck='#a98a66',lit=true}){
  b.box('teak',deck,x,y-.12,z+out/2,w,.12,out);b.box('paint',darker(trim),x,0,z+out/2,w-.1,y-.12,out-.1)
  const n=Math.max(1,Math.round((w-gap)/2/1.6))
  for(const s of both){
    range(n+1,i=>{const px=x+s*(gap/2+.08+i*(w/2-gap/2-.16)/n);b.box('paint',trim,px,y,z+out-.12,.14,h,.14);b.box('paint',trim,px,y+h-.12,z+out-.12,.26,.1,.26)})
    rail(b,[x+s*(gap/2+.12),y,z+out-.12],[x+s*(w/2-.1),y,z+out-.12],{h:.85,color:trim,post:false})
    rail(b,[x+s*(w/2-.08),y,z+.1],[x+s*(w/2-.08),y,z+out-.2],{h:.85,color:trim,post:false})
  }
  b.box('paint',trim,x,y+h,z+out-.12,w+.1,.2,.18)
  b.all(()=>b.box(kind,roof,x,y+h+.38,z+out/2-.02,w+.5,.12,out+.5,.2))
  b.box('paint',trim,x,y+h+.14,z+out+.2,w+.5,.14,.05)
  b.within(x,0,0,0,()=>steps(b,z+out,y,gap,{kind:'teak',color:deck}))
  b.box('lamp',lit?'#ffe0ae':'#8d8777',x,y+h-.16,z+out*.5,.24,.12,.24)
}
export const homes=[
block('beach cottage','buildings','A small painted house by the sea with a porch, shutters and flower boxes.',
  {color:'#8fbcc0',trim:white,door:'#d9694e',roof:'#7b7068',width:7.2,sign:'',lit:true},(b,o)=>{
  const w=number(o.width,6,12,7.2),d=6.4,y=.35,h=2.9,front=d/2-1
  base(b,w,d-1)
  b.within(0,0,-.5,0,()=>{
    const side=rows({len:d-1,w:1.05,h:1.4,sill:.95,n:2,shutters:o.trim})
    shell(b,{w,d:d-1,y,h,kind:'siding',color:o.color,trim:o.trim,lit:o.lit,corner:o.trim,
      front:[{x:0,y:0,w:1.45,h:2.35,type:'door',door:o.door,head:true},...both.map(s=>({x:s*w*.31,y:.85,w:1.3,h:1.4,shutters:o.door,box:true,head:true}))],
      left:side,right:side,back:rows({len:w,n:2,w:1.2,h:1.3})})
    const top=gable(b,{w,d:d-1,y:y+h,pitch:.78,along:'z',color:o.roof,wallColor:o.color,trim:o.trim,over:.5})
    b.within(0,y+h+.75,(d-1)/2+.02,0,()=>{b.post('paint',o.trim,0,-.05,.0,.02,.02);b.box('paint',o.trim,0,-.08,.03,.95,.95,.05,0,0,0);b.glass(0,0,.035,.8,.8,.06,{lit:o.lit});b.box('paint',o.trim,0,0,.075,.05,.8,.04);b.box('paint',o.trim,0,.37,.075,.8,.05,.04)})
    chimney(b,w*.28,y+h+.4,-1.2,top-y-h+.1,{w:.6,d:.6})
  })
  porch(b,{w:w-.2,z:front-.3,y,out:1.9,h:2.3,trim:o.trim,roof:o.roof,lit:o.lit})
  // A board drying against the wall and a ring by the door.
  b.within(w/2+.32,0,.2,PI/2,()=>b.shape('paint','#e6a64a',extrude(archway(.55,2.1,8,.9),.06),0,.05,0,-.13))
  if(o.sign)b.sign(o.sign,0,y+2.72,front+1.7,2.2,.42,{back:o.door,ink:'#fff4dd'})
  shrubs(b,-w/2-.1,-1.3,front+1.95,{n:3,bloom:'#d9668a'});shrubs(b,1.3,w/2+.1,front+1.95,{n:3,bloom:'#e8c04e'})
  b.solid(0,-.1,w,d-.2);b.solid(-w/4-.4,front+.7,w/2-.8,1.9,1.2);b.solid(w/4+.4,front+.7,w/2-.8,1.9,1.2)
}),
block('family house','buildings','A two floor house with a front gable, a garage and a chimney.',
  {color:'#e3d9c3',trim:white,door:'#3f6f7a',roof:'#6b5f58',floors:2,width:9,garage:true,lit:true},(b,o)=>{
  const w=number(o.width,7,14,9),f=Math.round(number(o.floors,1,3,2)),d=7.4,y=.35,h=f*S,g=o.garage?4.4:0
  b.within(-g/2,0,0,0,()=>{
    base(b,w,d)
    const bay=w*.42,bx=-w/2+bay/2+.35
    shell(b,{w,d,y,h,color:o.color,trim:o.trim,lit:o.lit,corner:o.trim,
      front:[{x:w*.24,y:0,w:1.5,h:2.4,type:'door',door:o.door,head:true},...rows({len:w,floors:f,first:1,n:4,w:1.1,h:1.45,shutters:o.door,skip:[[0],[1]]})],
      back:rows({len:w,floors:f,n:3,w:1.3}),left:rows({len:d,floors:f,n:2,w:1.1}),right:rows({len:d,floors:f,first:g?1:0,n:2,w:1.1})})
    const top=gable(b,{w,d,y:y+h,pitch:.62,color:o.roof,wallColor:o.color,trim:o.trim})
    // The front gable steps forward and has wide windows.
    b.within(bx,0,d/2+.45,0,()=>{
      b.box('drystone','#a59d90',0,0,-.45,bay+.1,.35,1)
      b.within(0,0,.5,0,()=>wall(b,{len:bay,h,y,color:o.color,trim:o.trim,lit:o.lit,holes:Array.from({length:f},(_,i)=>({x:0,y:i*S+.8,w:2.1,h:1.6,across:3,head:true,box:i===0}))}))
      for(const s of both)b.all(()=>b.box('siding',o.color,s*(bay/2-.12),y,-.2,.24,h,.95))
      for(const s of both)b.box('paint',o.trim,s*(bay/2-.04),y,.46,.16,h,.12)
      b.within(0,0,-1.5,0,()=>gable(b,{w:bay,d:4,y:y+h,pitch:.85,along:'z',color:o.roof,wallColor:o.color,trim:o.trim,over:.35}))
      b.box('paint',o.trim,0,y+h+.45,.53,.7,.7,.05,0,0,PI/4)
      b.glass(0,y+h+.53,.545,.52,.52,.05,{lit:o.lit})
    })
    // A little roof over the door.
    b.within(w*.24,0,d/2,0,()=>{b.box('teak','#a98a66',0,.23,.8,2.4,.12,1.6);steps(b,1.6,.35,2,{});for(const s of both)b.box('paint',o.trim,s*1.05,y,1.42,.15,2.5,.15);b.all(()=>b.box('shingle',o.roof,0,y+2.7,.8,2.7,.12,1.9,.16));b.box('paint',o.trim,0,y+2.48,1.45,2.4,.18,.16);wallLamp(b,-1.0,y+1.7,.02,o.lit)})
    chimney(b,w*.36,y+h,-d*.2,top-y-h+.7)
  })
  if(g)b.within(w/2,0,-.4,0,()=>{
    base(b,g,6,.12);shell(b,{w:g,d:6,y:.12,h:2.9,color:o.color,trim:o.trim,lit:o.lit,corner:o.trim,front:[{x:0,y:0,w:3.1,h:2.35,type:'garage',door:'#d8d3c6'}],right:rows({len:6,n:2,w:1})})
    gable(b,{w:g,d:6,y:3.02,pitch:.62,along:'z',color:o.roof,wallColor:o.color,trim:o.trim,over:.35});wallLamp(b,1.85,2,3.02,o.lit);b.box('concrete','#b8b2a6',0,0,3.9,3.6,.04,1.8)
  })
  shrubs(b,-w/2-g/2+.4,-.4-g/2,d/2+1.5,{n:4,bloom:'#d9668a'})
  b.solid(-g/2,.2,w,d+1);if(g)b.solid(w/2,-.4,g,6)
}),
block('modern house','buildings','White boxes, warm wood and big glass, with a terrace on the roof.',
  {color:'#eeebe3',wood:'#a9764a',width:11,sign:'',lit:true},(b,o)=>{
  const w=number(o.width,9,16,11),d=7
  b.box('concrete','#c2bcb0',0,0,.4,w+1.2,.16,d+2.2)
  // Ground floor: glass, with one solid wing.
  const x0=-w/2,glassW=w*.6
  b.all(()=>b.box('stucco',o.color,w/2-w*.2,.16,0,w*.4,3,d));b.box('concrete','#8f8a80',x0+glassW/2,.16,-d/2+.3,glassW,3,.3)
  b.within(x0+glassW/2,.16,d/2-.6,0,()=>wall(b,{len:glassW,h:3,kind:'paint',color:'#3a4043',trim:'#33393b',lit:o.lit,t:.14,holes:[{x:-glassW*.27,y:.06,w:glassW*.42,h:2.8,across:3,up:1,casing:0,sill:false,slim:true},{x:glassW*.12,y:.02,w:1.5,h:2.6,type:'door',door:o.wood,casing:.05},{x:glassW*.37,y:.06,w:glassW*.2,h:2.8,across:1,up:1,casing:0,sill:false,slim:true}]}))
  b.within(x0+.07,.16,-.3,-PI/2,()=>wall(b,{len:d-1,h:3,kind:'paint',color:'#3a4043',trim:'#33393b',lit:o.lit,t:.14,holes:[{x:0,y:.06,w:d-1.4,h:2.8,across:4,up:1,casing:0,sill:false,slim:true}]}))
  // Upper box, pushed out over the entrance.
  const uw=w*.66,ux=-w/2+uw/2-.5,uy=3.16
  b.all(()=>b.box('stucco',o.color,x0+w/2,uy,0,w+.5,.32,d+.5))
  b.within(ux,uy+.32,.5,0,()=>{
    shell(b,{w:uw,d:d-.4,h:3,kind:'stucco',color:o.color,trim:'#33393b',lit:o.lit,t:.3,
      front:[{x:-uw*.18,y:.25,w:uw*.5,h:2.4,across:3,up:1,casing:.05,sill:false,slim:true}],
      left:[{x:0,y:.6,w:3.2,h:1.7,across:2,up:1,casing:.05,sill:false,slim:true}],right:[{x:0,y:.05,w:2.6,h:2.4,across:2,up:1,casing:.05,sill:false,slim:true}],back:rows({len:uw,n:2,w:1.6,h:1.2,casing:.05,up:1})})
    const n=16;range(n,i=>b.box('wood',o.wood,uw*.13+(i+.5)*(uw*.36)/n,.02,(d-.4)/2+.03,uw*.36/n-.03,2.96,.06))
    b.all(()=>b.box('stucco',o.color,0,3,0,uw+.5,.3,d+.1));b.box('paint','#33393b',0,3.3,0,uw+.56,.05,d+.16)
    range(3,i=>b.box('solar','#16294a',(i-1)*1.9,3.55,-.6,1.7,.05,2.6,.18))
  })
  // Terrace on the solid wing.
  const tx=w/2-(w-uw)/2+.1,ty=uy+.32
  b.box('teak','#b08f68',tx,ty,0,w-uw+.2,.05,d);b.box('clear','#dfeef0',tx,ty+.05,d/2+.1,w-uw+.2,1,.02);b.box('paint','#d5d9da',tx,ty+1.05,d/2+.1,w-uw+.2,.04,.05);b.box('clear','#dfeef0',w/2+.18,ty+.05,0,.02,1,d+.2);b.box('paint','#d5d9da',w/2+.18,ty+1.05,0,.05,.04,d+.2)
  for(const z of [-1.4,.6]){b.box('wood',o.wood,tx+.2,ty+.25,z,.75,.12,1.5);b.box('canvas','#f0e9da',tx+.2,ty+.37,z,.7,.12,1.45);b.box('canvas','#f0e9da',tx+.2,ty+.5,z-.7,.7,.12,.55,-.9)}
  b.box('wood',o.wood,w*.3,.3,d/2+.02,w*.3,2.7,.06)
  b.box('paint','#8f8a80',w*.3,.16,d/2+.7,w*.34,.5,.7);shrubs(b,w*.3-w*.16,w*.3+w*.16,d/2+.7,{n:4,h:1});range(3,i=>b.plant('blades','leaf','#7c9a5c',w*.3+(i-1)*1.1,.6,d/2+.75,.8,.9,.8,i))
  wallLamp(b,x0+glassW*.98,1.9,d/2-.55,o.lit);if(o.sign)b.sign(o.sign,w*.3,2.1,d/2+.06,2.2,.5,{back:'#33393b',ink:'#f2eee2',line:false})
  b.solid(0,0,w,d-.2);b.solid(w*.3,d/2+.7,w*.34,.7,1)
}),
block('log cabin','buildings','Round logs, a stone chimney and an open door. Go in and sit by the fire.',
  {color:'#9a6b42',roof:'#5f6b4d',door:'#7c3f2a',rug:'#b5483a',width:7.6,lit:true},(b,o)=>{
  const w=number(o.width,6.8,11,7.6),d=6,r=.27,n=11,h=n*r,t=.24,dw=1.6
  b.box('in wood','#a27d55',0,0,0,w-.2,.05,d-.2);b.box('teak','#99754f',0,0,d/2+1,w,.05,2)
  // Logs run past the corners and are notched over each other.
  const log=(x0,x1,z,y,side)=>{if(x1-x0<.1)return;const a=side?[z,y,x0]:[x0,y,z],c=side?[z,y,x1]:[x1,y,z];b.bar('wood',darkerLog(o.color,b.hash()),a,c,r*1.08,0,8)}
  range(n,i=>{
    const y=(i+.5)*r+.02,win=y>.95&&y<2.15,door=y<2.42
    const cut=(half,z,side,holes)=>{let x=-half;for(const [a,c] of holes){log(x,a,z,y,side);x=c}log(x,half,z,y,side)}
    cut(w/2+.35,d/2,false,[...win?[[-w*.36,-w*.36+1.2]]:[],...door?[[-dw/2,dw/2]]:[],...win?[[w*.36-1.2,w*.36]]:[]])
    cut(w/2+.35,-d/2,false,win?[[.4,1.7]]:[])
    if(i<n){cut(d/2+.35,-w/2,true,win?[[-.7,.7]]:[]);cut(d/2+.35,w/2,true,[])}
  })
  // Smooth boards inside so no light comes between the logs.
  shell(b,{w:w-.12,d:d-.12,h:h+.02,t:.1,kind:'in wood',color:'#b98d5e',far:false,front:[{x:0,y:0,w:dw,h:2.44,type:'gap'},...both.map(s=>({x:s*(w*.36-.6),y:.95,w:1.2,h:1.22,type:'gap'}))],back:[{x:-1.05,y:.95,w:1.3,h:1.22,type:'gap'}],left:[{x:0,y:.95,w:1.4,h:1.22,type:'gap'}]})
  const pane=(x,y,z,ww,hh,ry)=>b.within(x,y,z,ry,()=>{for(const s of both){b.box('in paint','#7d5030',s*(ww/2),-.05,.05,.1,hh+.1,.36);b.box('in paint','#7d5030',0,s>0?hh:-.08,.05,ww+.1,.09,.36)};b.box('in paint','#7d5030',0,0,0,.05,hh,.05);b.box('in paint','#7d5030',0,hh/2,0,ww,.05,.05)})
  for(const s of both)pane(s*(w*.36-.6),.95,d/2-.02,1.2,1.22,0);pane(1.05,.95,-d/2+.02,1.3,1.22,PI);pane(-w/2+.02,.95,0,1.4,1.22,-PI/2)
  for(const s of both)b.box('in paint','#7d5030',s*(dw/2+.04),0,d/2+.03,.12,2.46,.38);b.box('in paint','#7d5030',0,2.42,d/2+.03,dw+.3,.14,.38)
  b.within(-dw/2,.04,d/2-.18,-1.9,()=>{range(4,i=>b.box('in wood',o.door,(i+.5)*dw/4,0,0,dw/4-.01,2.34,.06));for(const y of [.4,1.8])b.box('in paint',darker(o.door),dw/2,y,.04,dw-.1,.13,.04);b.ball('paint','#c79a4b',dw-.14,1.05,.07,.08,.08,.08,8)})
  b.all(()=>{for(const s of both)b.shape('wood',o.color,extrude([[-d/2-.1,0],[d/2+.1,0],[0,(d/2+.1)*.72]],.3),s*w/2,h,0,0,s*PI/2)})
  for(const s of both)b.shape('in wood','#b98d5e',extrude([[-d/2,0],[d/2,0],[0,d/2*.72]],.06),s*(w/2-.19),h-.02,0,0,s*PI/2)
  gable(b,{w:w+.2,d:d+.1,y:h,pitch:.72,over:.7,kind:'shingle',color:o.roof,ends:false,ceiling:'#a57b4f'})
  // The roof comes forward over the porch on four trunks.
  for(const x of [-w/2+.1,-1.3,1.3,w/2-.1])b.post('wood',o.color,x,.05,d/2+1.85,.22,2.3,{sides:9})
  b.bar('wood',o.color,[-w/2-.3,2.42,d/2+1.85],[w/2+.3,2.42,d/2+1.85],.24,0,9);b.all(()=>b.box('shingle',o.roof,0,2.62,d/2+1.25,w+1.5,.12,2.4,.13))
  for(const s of both)b.box('wood','#8d6238',s*(w/2-1.5),.42,d/2+1.0,1.3,.07,.45),b.box('wood','#8d6238',s*(w/2-1.5),.05,d/2+1.0,1.0,.37,.3)
  // Chimney and hearth.
  b.all(()=>b.box('in drystone','#948b7f',w/2+.35,0,-.3,1.1,5.4,1.9));b.box('in drystone','#a39a8c',w/2+.35,5.4,-.3,1.3,.16,2.1);b.post('paint','#8a4f38',w/2+.35,5.5,-.3,.36,.35)
  b.within(w/2-.2,0,-.3,-PI/2,()=>{for(const s of both)b.box('in drystone','#a0978a',s*.75,0,.15,.4,1.2,.6);b.box('in drystone','#a0978a',0,1.1,.15,1.9,.35,.6);b.box('in wood','#8a5a34',0,1.45,.2,2.1,.09,.7);b.box('paint','#171310',0,.02,.0,1.1,1.08,.25);b.box('in drystone','#8d857a',0,.04,.55,1.9,.08,.6)
    for(const s of both)b.bar('wood','#4b3626',[-.35,.2,.2+s*.08],[.35,.26,.2-s*.1],.12);b.shape('lamp','#ff8a3a',extrude([[-.3,0],[-.18,.32],[-.1,.2],[.02,.5],[.12,.22],[.2,.34],[.3,0]],.06),0,.2,.2);range(3,i=>b.box('in paint',['#c9a24a','#7f9c9a','#b5533f'][i],(i-1)*.55,1.54,.2,.2,.26-.05*i,.14))})
  // Bed, table and stools.
  b.within(-w/2+1.1,0,-d/2+1.5,0,()=>{b.box('in wood','#8d6238',0,.1,0,1.5,.3,2.3);b.box('in wood','#8d6238',0,.1,-1.12,1.5,1.0,.1);b.box('in paint','#efe7d6',0,.4,0,1.4,.16,2.2);b.box('in paint',o.rug,0,.48,.36,1.48,.12,1.52);b.box('in paint','#f7f2e6',0,.56,-.8,.9,.14,.45)})
  b.box('in paint',o.rug,.3,.05,-.2,2.4,.02,1.7);b.box('in paint','#b79c70',.3,.052,-.2,2.0,.022,1.3)
  b.post('in wood','#a5764a',.5,.75,-1.6,1.1,.07);b.post('in wood','#8d6238',.5,.05,-1.6,.16,.7);for(const s of both)b.post('in wood','#a5764a',.5+s*.95,.05,-1.6,.42,.45)
  b.box('in paint','#dfe8e6',.5,.82,-1.6,.2,.16,.2);b.box('paint','#2f3332',.2,2.75,.2,.02,1.2,.02);b.ball('lamp',o.lit?'#ffd79a':'#9a917f',.2,2.55,.2,.3,.3,.3);if(o.lit){b.lamplight(.2,0,6,'#ffb562',.09);b.lamplight(0,d/2+1.2,4)}
  wallLamp(b,1.25,1.75,d/2+.18,o.lit)
  for(const s of both)b.solid(s*(w/4+dw/4+.1),d/2,w/2-dw/2+.1,.35);b.solid(0,-d/2,w+.6,.35);b.solid(-w/2,0,.35,d);b.solid(w/2+.3,-.3,1.3,1.9);b.solid(w/2,0,.35,d);b.solid(-w/2+1.1,-d/2+1.5,1.5,2.3,1);b.solid(.5,-1.6,1.1,1.1,1)
}),
block('barn','buildings','A big red barn with white cross doors, a hay loft and a weather vane.',
  {color:'#9c3b2e',trim:'#ece6d8',roof:'#6d7478',width:9,length:12,open:true,sign:'',lit:true},(b,o)=>{
  const w=number(o.width,7,14,9),d=number(o.length,8,22,12),h=3.6,k=w/9,p=[[-w/2,0],[w/2,0],[w*.36,2.5*k],[0,4*k],[-w*.36,2.5*k]],dw=3.2
  b.box('drystone','#a0978a',0,0,0,w+.1,.3,d+.1);if(o.open)b.box('soil','#8a6a48',0,.3,0,w-.4,.02,d-.4)
  for(const s of both)b.within(s*w/2,.3,0,s*PI/2,()=>wall(b,{len:d,h,kind:'siding^',color:o.color,trim:o.trim,lit:o.lit,holes:rows({len:d,n:Math.round(d/3),w:1,h:1,sill:1.6})}))
  // Ends in upright boards, with a hole for the big doors.
  for(const s of both)b.within(0,.3,s*d/2,s>0?0:PI,()=>{
    wall(b,{len:w,h,kind:'siding^',color:o.color,trim:o.trim,lit:o.lit,holes:s>0?[{x:0,y:0,w:dw,h:3.1,type:'gap'}]:[{x:0,y:1.4,w:1.4,h:1.4}]})
    const g=extrude(p,.24);b.all(()=>b.add('siding',o.color,g,b.at(0,h,-.12,1,1,1),'y'))
    if(s<0)return
    const cross=(x,y,ww,hh)=>{for(const j of both){b.box('paint',o.trim,x+j*(ww/2-.08),y,.03,.16,hh,.06);b.box('paint',o.trim,x,j>0?y+hh-.16:y,.031,ww-.32,.16,.06);b.bar('paint',o.trim,[x-j*(ww/2-.16),y+.16,.028],[x+j*(ww/2-.16),y+hh-.16,.028],.14,.04)}}
    for(const j of both)b.within(o.open?j*(dw/2+dw/4+.06):j*dw/4,0,.08,0,()=>{b.box('siding^',darker(o.color),0,0,-.04,dw/2-.02,3.05,.06);cross(0,0,dw/2-.02,3.05)})
    if(!o.open)b.box('paint','#2a2220',0,0,-.2,dw,3.1,.04)
    b.box('paint','#3b4042',0,3.12,.12,dw*2+.3,.09,.09);b.within(0,h+.35,.03,0,()=>{b.box('siding^',darker(o.color),0,0,0,1.5,1.7,.06);cross(0,0,1.5,1.7)})
    b.box('wood','#7d5a3a',0,h+3.0*k,.7,.16,.18,1.6);b.bar('rope','#c9ad7a',[0,h+3.0*k,1.3],[0,h+1.2,1.3],.04);if(o.sign)b.sign(o.sign,0,h+2.2,.1,2.6*k,.6,{back:o.trim,ink:o.color,font:'serif'})
    for(const j of both)b.bar('paint',o.trim,[j*(w/2+.1),h+.0,.0],[j*w*.36,h+2.5*k,.0],.24,.1),b.bar('paint',o.trim,[j*w*.36,h+2.5*k,0],[0,h+4*k,0],.24,.1)
  })
  const y=.3+h
  for(const s of both){
    const part=(x0,y0,x1,y1)=>{const l=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x0-x1);b.all(()=>b.box('metalroof',o.roof,s*((x0+x1)/2+.05),y+(y0+y1)/2-.02,0,l+.12,.1,d+.9,0,0,-s*a))}
    part(w/2+.35,-.95*k,w*.36,2.5*k);part(w*.36+.06,2.45*k,0,4*k)
  }
  b.within(0,y+4*k-.15,0,0,()=>{b.all(()=>b.box('siding',o.trim,0,0,0,1.3,1.3,1.3));for(const s of both)b.box('paint','#4b5356',0,.45,s*.66,.7,.6,.04),b.box('paint','#4b5356',s*.66,.45,0,.04,.6,.7);hip(b,{w:1.3,d:1.3,y:1.35,pitch:.9,over:.25,kind:'metalroof',color:o.roof,trim:o.trim});b.post('paint','#3b4042',0,2.1,0,.05,1.2);b.bar('paint','#3b4042',[-.6,2.9,0],[.6,2.9,0],.05);b.shape('paint','#c79a4b',extrude([[-.5,0],[.2,-.12],[.35,.1],[.55,.3],[.3,.32],[.1,.12],[-.2,.2],[-.5,.35]],.04),0,3.15,0)})
  if(o.open){range(5,i=>b.box('in canvas',['#c9a75a','#d0b069'][i%2],-w/2+1.1+(i%3)*.0,.32+(i>2?.62:0),-d/2+1.3+(i%3)*1.15,1.0,.6,1.1));b.box('in wood','#8d6238',0,3.3,-d/4,w-.5,.14,d/2-.4);range(4,i=>b.box('in wood','#7d5a3a',(i%2?1:-1)*w*.27,.3,(i<2?-1:1)*d*.2,.24,3.1,.24));range(8,i=>b.box('wood','#a5764a',w*.27+.25,.55+i*.38,-d*.03,.06,.05,.6));for(const s of both)b.box('wood','#a5764a',w*.27+.25,.3,-d*.03+s*.3,.06,3.4,.07)
    b.box('lamp',o.lit?'#ffdca0':'#8d8777',0,3.05,1,.3,.14,.3);if(o.lit)b.lamplight(0,1,8,'#ffb562',.34)}
  wallLamp(b,-dw/2-dw/2-.3,2.5,d/2+.02,o.lit)
  if(o.open){for(const s of both){b.solid(s*w/2,0,.35,d);b.solid(s*(w/4+dw/4),d/2,w/2-dw/2,.35)}b.solid(0,-d/2,w,.35);b.solid(-w/2+1.1,-d/2+2.4,1.1,3.4,1.2)}else b.solid(0,0,w,d)
}),
block('farmhouse','buildings','A tall white farmhouse with a porch all along the front and dormer windows.',
  {color:'#ebe7dc',trim:'#fbf8f0',door:'#4b6b53',roof:'#57666b',width:10,floors:2,lit:true},(b,o)=>{
  const w=number(o.width,8,15,10),f=Math.round(number(o.floors,1,3,2)),d=7,y=.5,h=f*S,n=w>11?5:4
  base(b,w,d,y)
  const side=rows({len:d,floors:f,n:2,w:1,h:1.55})
  shell(b,{w,d,y,h,color:o.color,trim:o.trim,lit:o.lit,corner:o.trim,left:side,right:side,back:rows({len:w,floors:f,n:3,w:1.1,...simple}),
    front:[{x:0,y:0,w:1.7,h:2.45,type:'door',door:o.door,head:true},...both.map(s=>({x:s*w*.32,y:.75,w:1.15,h:1.65,shutters:o.door})),...rows({len:w,floors:f,first:1,n,w:1.05,h:1.55,shutters:o.door})]})
  const top=gable(b,{w,d,y:y+h,pitch:.8,kind:'metalroof',color:o.roof,wallColor:o.color,trim:o.trim})
  for(const s of both)b.within(s*w*.25,y+h+.5,d/2-.55,0,()=>{
    // Dormers.
    b.box('siding',o.color,0,0,-1.1,1.5,1.45,2.1);b.box('paint',o.trim,0,.2,-.05,1.15,1.25,.06);b.glass(0,.28,-.02,.95,1.08,.06,{lit:o.lit});b.box('paint',o.trim,0,.8,.03,.95,.05,.03);b.box('paint',o.trim,0,.28,.03,.05,1.08,.03)
    b.within(0,0,-1.0,0,()=>gable(b,{w:1.5,d:2.1,y:1.45,pitch:.8,along:'z',kind:'metalroof',color:o.roof,wallColor:o.color,trim:o.trim,over:.2,thick:.08}))
  })
  for(const s of both)chimney(b,s*(w/2-.7),y+h+1.2,-.6,top-y-h-.4,{w:.7,d:.7})
  porch(b,{w,z:d/2,y,out:2.4,h:2.5,trim:o.trim,roof:o.roof,kind:'metalroof',gap:2,lit:o.lit})
  // A porch swing.
  b.within(-w*.33,y,d/2+1.2,0,()=>{b.box('wood','#a5764a',0,.5,0,1.7,.06,.5);b.box('wood','#a5764a',0,.6,-.25,1.7,.5,.05,-.12);for(const s of both)b.bar('paint','#6f7679',[s*.8,.5,0],[s*.8,2.45,0],.025)})
  shrubs(b,-w/2,-1.4,d/2+2.8,{n:3,bloom:'#e8c04e'});shrubs(b,1.4,w/2,d/2+2.8,{n:3,bloom:'#c65b7c'})
  b.solid(0,0,w,d);for(const s of both)b.solid(s*(w/4+.5),d/2+1.2,w/2-1,2.4,1.4)
}),
block('treehouse','buildings','A little house up in a great tree, with a ladder, a rope swing and a lookout.',
  {color:'#b07f4e',roof:'#4f7a68',leaves:'#5b8a42',height:3.4,flag:'#d9694e',lit:true},(b,o)=>{
  const H=number(o.height,2.6,6,3.4)
  // Trunk with roots, forking round the house.
  b.all(()=>b.post('bark','#7d6048',0,0,-.6,1.5,H+.4,{top:.72,sides:14}))
  range(4,i=>{const a=i*PI/2+.3;b.bar('bark','#77593f',[Math.sin(a)*.35,1.1,-.6+Math.cos(a)*.35],[Math.sin(a)*1.35,-.1,-.6+Math.cos(a)*1.35],.42,0,8)})
  const limbs=[[-2.9,5.0,-1.9],[2.9,5.3,-1.8],[.3,6.6,-2.6],[-2.4,4.2,1.8]]
  limbs.forEach(([x,y,z],i)=>b.bar('bark','#7a5c43',[0,H-.1,-.7],[x*.9,H+y*.55,z],i===2?.62:.44,0,9))
  const crowns=[[-3.1,5.2,-1.6,4.2],[3.1,5.4,-1.6,4.2],[0,6.9,-2.2,5.2],[0,5.2,-3.6,4.2],[-2.9,3.6,1.2,2.4],[2.6,6.6,.6,3.2],[-1.6,7,.5,3.4]]
  crowns.forEach(([x,y,z,s],i)=>{
    const c=H+y*.62
    b.plant('crown','leaf',i%2?o.leaves:darker(o.leaves),x,c-s*.38,z,s*1.1,s*.8,s*1.1,i*1.3);if(i<5)b.plant('shrub','leaf',o.leaves,x+s*.3,c-s*.42,z+s*.34,s*.62,s*.5,s*.62,i*2+1);
    if(i<4)b.far(()=>b.ball('paint',o.leaves,x,c,z,s*1.05,s*.8,s*1.05,5))
  })
  // Platform on struts.
  const pw=5,pd=4.6
  b.all(()=>b.box('teak','#a98258',0,H,.7,pw,.12,pd));for(const s of both){b.box('wood','#80603f',s*1.2,H-.2,.7,.16,.2,pd);b.bar('wood','#80603f',[s*.35,H-1.7,-.1],[s*1.9,H-.18,2.3],.16,.14);b.box('wood','#80603f',s*(pw/2-.1),H-.2,.7,.1,.2,pd)}
  const rd={color:'#94704a',kind:'wood',h:.95,gap:.4}
  rail(b,[-pw/2+.06,H+.12,2.94],[.8,H+.12,2.94],rd);rail(b,[1.9,H+.12,2.94],[pw/2-.06,H+.12,2.94],rd);for(const s of both)rail(b,[s*(pw/2-.06),H+.12,-1.5],[s*(pw/2-.06),H+.12,2.9],rd)
  b.within(-.35,H+.12,-.2,0,()=>{
    shell(b,{w:3.2,d:2.7,h:2.3,t:.12,kind:'wood',color:o.color,trim:'#e9dfc8',lit:o.lit,front:[{x:-.55,y:0,w:1.4,h:2.05,type:'door',door:'#c9694a'},{x:.98,y:.8,w:.8,h:.9,box:true}],left:[{x:0,y:.8,w:1,h:.95}],right:[{x:0,y:.8,w:1,h:.95}]})
    gable(b,{w:3.2,d:2.7,y:2.3,pitch:.95,along:'z',over:.4,color:o.roof,wallKind:'wood',wallColor:o.color,trim:'#e9dfc8',t:.12});b.post('paint','#d8d2c4',.9,3.0,.7,.05,2.0);b.shape('canvas',o.flag,extrude([[0,0],[.85,.24],[0,.48]],.02),.92,4.45,.7)
  })
  // Ladder, swing and a bucket on a rope.
  for(const s of both)b.bar('wood','#94704a',[1.35+s*.36,0,3.8],[1.35+s*.36,H+1,2.98],.09,.07);range(Math.round(H/.42),i=>{const y=.32+i*.42;b.box('wood','#a98258',1.35,y,3.8-y/(H+1)*.82,.72,.05,.1)})
  for(const s of both)b.bar('rope','#cdb285',[-1.5+s*.3,H-.05,2.6],[-1.5+s*.3,.55,2.6],.035);b.box('wood','#a5764a',-1.5,.5,2.6,.8,.06,.3)
  b.bar('rope','#cdb285',[pw/2+.3,H+2.2,1.2],[pw/2+.3,.9,1.2],.03);b.bar('wood','#80603f',[pw/2-.5,H+2.2,1.2],[pw/2+.45,H+2.25,1.2],.09);b.post('paint','#8f969a',pw/2+.3,.55,1.2,.34,.36,{top:1.2})
  wallLamp(b,.55,H+1.7,1.18,o.lit);if(o.lit)b.lamplight(1.2,3.2,4)
  b.solid(0,-.6,1.7,1.7);b.solid(1.35,3.45,.8,.9)
})]
function darkerLog(c,t){return t<.3?darker(c):c}
