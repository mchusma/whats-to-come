import {PI,both,range,block,number,steps,extrude,archway,lathe,darker,flagPole,hip} from './kit-buildings-parts.js'

// The castle, and its pieces so anyone can lay out their own.
const wood='#7a5534',iron='#2b2f30'
// Teeth along a straight edge from x0 to x1.
const teeth=(b,color,x0,x1,y,z,t=.45,size=.85,axis='x')=>{const n=Math.max(1,Math.round((x1-x0)/(size*1.85)));range(n,i=>{const at=x0+(x1-x0)*(i+.5)/n;axis==='x'?b.lump('drystone',color,at,y,z,size,.75,t):b.lump('drystone',color,z,y,at,t,.75,size)})}
const slit=(b,x,y,z,h=1.1)=>{b.box('paint','#15130f',x,y,z,.16,h,.04);b.box('paint','#15130f',x,y+h*.45,z,.42,.14,.04)}
const glow=(b,x,y,z,w,h,lit)=>b.within(x,y,z,0,()=>{b.shape(lit?'lamp':'paint',lit?'#a5672c':'#2a2620',extrude(archway(w,h,6,.4),.04));b.shape('limestone','#b9ae99',extrude([[-w/2-.18,-.12],[w/2+.18,-.12],[w/2+.18,h+.2],[-w/2-.18,h+.2]],.14,[archway(w,h,6,.4)]),0,0,.02);b.box('paint',iron,0,0,.05,.05,h,.04);b.box('paint',iron,0,h*.5,.05,w,.05,.04)})
const banner=(b,x,y,z,color,h=2.4)=>{b.box('paint',wood,x,y,z+.05,1.15,.08,.08);b.shape('canvas',color,extrude([[-.5,0],[.5,0],[.5,-h],[0,-h+.45],[-.5,-h]],.03),x,y,z+.07);b.shape('paint','#e8c468',extrude([[0,.34],[.1,.1],[.33,.1],[.15,-.06],[.22,-.3],[0,-.15],[-.22,-.3],[-.15,-.06],[-.33,.1],[-.1,.1]],.02),x,y-h*.42,z+.1)}
const torch=(b,x,y,z,lit)=>{b.bar('paint',iron,[x,y,z],[x,y+.4,z+.18],.08);b.post('paint',iron,x,y+.38,z+.2,.2,.1,{top:1.3,sides:8});b.shape(lit?'lamp':'paint',lit?'#ff9a3c':'#3a332c',lathe([[.02,0],[.11,.1],[0,.42]],6),x,y+.45,z+.2)}
export function tower(b,x,z,{r=2.6,h=11,color='#b3a894',roof,flag,lit=true,face=0,detail=1}){
  b.within(x,0,z,face,()=>{
    const N=detail?16:11,far=()=>b.isFar()
    b.post('drystone',color,0,0,0,r*2.3,1.6,{top:.88,sides:N});b.post('drystone',color,0,1.2,0,r*2,h-1.2,{sides:N,open:true});b.far(()=>{b.post('paint',color,0,0,0,r*2.05,h+.9,{open:true});if(!roof)b.box('paint',color,0,h+.4,0,r*1.7,.5,r*1.7)})
    b.post('drystone',darker(color),0,h-.35,0,r*2,.55,{top:1.16,sides:N});b.post('drystone',color,0,h+.2,0,r*2.32,.7,{sides:N})
    const n=detail?10:7
    range(n,i=>{const a=(i+.5)*2*PI/n;b.lump('drystone',color,Math.sin(a)*r*1.05,h+.9,Math.cos(a)*r*1.05,r*.42,.75,.42,a)})
    slit(b,0,2.8,r+.01);if(h>8)glow(b,0,h*.6,r-.02,.8,1.5,lit)
    if(roof){b.all(()=>b.shape('rooftile',roof,lathe(far()?[[r*1.1,0],[0,r*2.9]]:[[r*1.0,0],[r*.62,r*1.05],[r*.28,r*2.05],[0,r*2.9]],far()?6:12),0,h+1.45,0));b.post('drystone',color,0,h+.8,0,r*1.7,.75,{sides:12});if(flag)flagPole(b,0,h+1.3+r*2.8,0,1.9,flag)}
    else if(flag)flagPole(b,0,h+.8,0,3.4,flag)
  })
}
// Runs along x with the walk on the inner side.
export function curtain(b,len,{h=6,t=1.4,color='#b3a894',lit=true}){
  b.near(()=>b.box('drystone',color,0,0,0,len,h,t));b.far(()=>b.lump('paint',color,0,0,0,len,h,t));b.box('drystone',darker(color),0,0,t*.08,len,.9,t+.35);b.box('limestone','#c3b8a3',0,h-.02,0,len,.14,t+.25)
  b.box('drystone',color,0,h+.1,t/2-.12,len,.5,.42);teeth(b,color,-len/2,len/2,h+.6,t/2-.12,.42)
  const holes=Math.max(1,Math.round(len/8));range(holes,i=>slit(b,(i+.5-holes/2)*len/holes,h*.42,t/2+.02))
}
export function gatehouse(b,{color='#b3a894',flag='#b8412f',lit=true,open=true,h=8.5,r=1.9}){
  const w=3.4,gap=w/2+r-.15
  for(const s of both)tower(b,s*gap,.3,{r,h,color,lit,flag:s>0?flag:null,detail:0})
  const top=h-2.2,oh=4.2
  for(const z of [1.1,-1.3])b.within(0,0,z,0,()=>b.all(()=>b.shape('drystone',color,extrude([[-w/2-.3,0],[w/2+.3,0],[w/2+.3,top],[-w/2-.3,top]],.5,[archway(w-.2,oh,b.isFar()?2:8)]))))
  for(const s of both)b.box('drystone',darker(color),s*(w/2),0,-.1,.35,top,2.2);b.box('drystone',color,0,oh,-.1,w,top-oh,2.2);b.box('limestone','#c3b8a3',0,top,-.1,w+.6,.15,3.1);b.box('drystone',color,0,top+.1,1.25,w+.5,.4,.42);teeth(b,color,-w/2-.1,w/2+.1,top+.5,1.25)
  b.shape('limestone','#c9bea9',extrude([...archway(w+.45,oh+.24,10),[w/2-.1,0],...archway(w-.2,oh,10).reverse(),[-w/2+.1,0]],.2),0,0,1.4)
  // Portcullis pulled up, and the two doors folded back.
  range(6,i=>b.box('paint',iron,(i-2.5)*.55,oh-1.15,.55,.1,1.5,.1));for(const y of [oh-.75,oh-.2])b.box('paint',iron,0,y,.55,w,.1,.1);range(6,i=>b.post('paint',iron,(i-2.5)*.55,oh-1.33,.55,.02,.18,{top:5,sides:4}))
  if(open)for(const s of both)b.within(s*(w/2-.3),0,-1.4,-s*.08,()=>{b.box('wood',wood,0,0,-.75,.12,3.1,1.5);for(const y of [.6,2.2])b.box('paint',iron,0,y,-.75,.17,.14,1.5)})
  else for(const s of both){b.box('wood',wood,s*w/4,0,.2,w/2-.08,oh,.16);for(const y of [.6,1.9,3.2])b.box('paint',iron,s*w/4,y,.3,w/2-.2,.14,.06);b.ball('paint','#c79a4b',s*.25,1.2,.33,.16,.16,.1,8)}
  banner(b,0,top-.15,1.36,flag,1.35);for(const s of both)torch(b,s*(w/2+.45),2.3,1.62+.4,lit);if(lit)b.lamplight(0,3,6)
}
// One great hall with the door open, and a stair tower on its corner.
export function keep(b,{w=11,d=9,h=9,color='#b9ae9a',roof='#4f6f7c',flag='#b8412f',lit=true,rug='#8f2f35',near=true}){
  const t=.7,dw=2.2,dh=3.2
  b.box('in drystone','#a89d8a',0,0,0,w-.4,.04,d-.4)
  const box=(x,y,z,ww,hh,dd,c=color)=>{b.all(()=>b.box('drystone',c,x,y,z,ww,hh,dd))}
  for(const s of both){box(s*(w/2-t/2),0,0,t,h,d);box(s*(w/4+dw/4),0,d/2-t/2,w/2-dw/2,dh+.4,t)}box(0,0,-d/2+t/2,w,h,t);box(0,dh+.4,d/2-t/2,w,h-dh-.4,t)
  b.shape('limestone','#c9bea9',extrude([[-dw/2-.35,0],[-dw/2-.35,dh+.45],[dw/2+.35,dh+.45],[dw/2+.35,0],[dw/2,0],...archway(dw,dh,8,.35).slice(1,-1).reverse(),[-dw/2,0]],t+.16),0,0,d/2-t/2)
  // Plastered inside, so lamps have something to light.
  const ih=4.7,inner=(x,z,ww,dd)=>b.box('in paint','#d8c8a8',x,.04,z,ww,ih,dd)
  for(const s of both){inner(s*(w/2-t-.02),0,.06,d-2*t);inner(s*(w/4+dw/4-.2),d/2-t-.02,w/2-dw/2-.6,.06)}inner(0,-d/2+t+.02,w-2*t,.06);b.box('in paint','#d8c8a8',0,dh+.3,d/2-t-.02,dw+.9,ih-dh-.3,.06)
  b.box('in wood','#8a623d',0,ih,0,w-2*t,.12,d-2*t);range(4,i=>b.box('in wood',wood,0,ih-.28,(i-1.5)*(d-2*t)/4,w-2*t,.3,.28))
  // Outside: string course, windows, teeth.
  b.box('limestone','#c3b8a3',0,h*.6,0,w+.16,.2,d+.16);b.box('limestone','#c3b8a3',0,h,0,w+.3,.22,d+.3)
  for(const s of both){b.box('drystone',color,0,h+.2,s*(d/2-.1),w+.2,.4,.45);b.box('drystone',color,s*(w/2-.1),h+.2,0,.45,.4,d-.5);teeth(b,color,-w/2,w/2,h+.6,s*(d/2-.1));teeth(b,color,-d/2+.5,d/2-.5,h+.6,s*(w/2-.1),.45,.75,'z');glow(b,s*w*.28,h*.66,d/2+.01,1,1.7,lit);glow(b,s*w*.34,1.5,d/2+.01,.7,1.5,lit);b.within(0,0,0,s*PI/2,()=>{glow(b,-d*.22,h*.66,w/2+.01,1,1.7,lit);glow(b,d*.22,h*.66,w/2+.01,1,1.7,lit)})}
  glow(b,0,h*.66,d/2+.01,1.3,2,lit);b.all(()=>b.box('limestone','#a79c88',0,h-.1,0,w-.6,.2,d-.6))
  tower(b,-w/2+.2,-d/2+.2,{r:1.7,h:h+3.2,color,roof,flag,lit,detail:0});b.within(w*.12,h,-.3,0,()=>{b.all(()=>b.box('drystone',color,0,0,0,w*.5,1.4,d*.5));hip(b,{w:w*.5,d:d*.5,y:1.4,pitch:1.1,over:.25,color:roof,trim:'#8d836f'})})
  for(const s of both){banner(b,s*(dw/2+1.05),dh+2.0,d/2+.03,flag,2.3);torch(b,s*(dw/2+.75),1.9,d/2+.05,lit)}
  if(!near)return
  // Doors folded in, a long table, a throne, a fire and shields.
  for(const s of both)b.within(s*(dw/2-.02),0,d/2-t,s*.12,()=>{b.box('wood',wood,s*.0,.04,-.55,.1,2.75,1.05);for(const y of [.5,1.9])b.box('paint',iron,0,y,-.55,.14,.12,1.05)})
  b.box('in paint',rug,0,.05,-.2,1.5,.02,d-2*t-.6);for(const s of both)b.box('in paint','#d9b45a',s*.68,.055,-.2,.08,.02,d-2*t-.6)
  b.within(0,0,-d/2+t+.75,0,()=>{b.box('in wood','#8a623d',0,.04,0,3,.22,1.4);b.box('in paint',rug,0,.75,.05,.95,.12,.75);b.box('in wood',wood,0,.26,0,1.15,.5,.85);b.shape('in wood',wood,extrude(archway(1.15,2.5,8,.5),.14),0,.3,-.4);b.shape('in paint',rug,extrude(archway(.85,1.6,8,.5),.04),0,.85,-.31);for(const s of both){b.box('in wood',wood,s*.55,.75,.05,.14,.4,.8);b.ball('in paint','#e0b352',s*.55,1.2,.4,.2,.2,.2,8)}})
  for(const s of both)b.within(s*(w/2-t-1.35),0,.5,0,()=>{
    b.box('in wood','#94683f',0,.82,0,1.05,.1,3.4);for(const j of both){b.box('in wood',wood,0,.04,j*1.3,.7,.8,.14);b.box('in wood','#94683f',j*.85,.46,0,.34,.08,3.2);b.box('in wood',wood,j*.85,.04,-1.2*j,.26,.42,.12);b.box('in wood',wood,j*.85,.04,1.2*j,.26,.42,.12)}
    range(4,i=>{b.post('in paint','#c9b384',(i%2?.28:-.28),.92,(i-1.5)*.8,.34,.03,{sides:10});b.post('in paint','#a9864a',(i%2?.1:-.1),.92,(i-1.3)*.8,.13,.2,{sides:7})});b.ball('in paint','#c97b34',0,1.0,0,.5,.28,.36,9);b.post('lamp',lit?'#ffc46a':'#cfc3a4',0,.92,.7,.06,.3,{sides:6})
  })
  for(const s of both)range(2,i=>b.within(s*(w/2-t-.08),2.5,(i-.3)*2.4,-s*PI/2,()=>{b.shape('in paint',i?rug:roof,extrude([[-.42,.45],[.42,.45],[.42,0],[0,-.55],[-.42,0]],.08));b.box('in paint','#e0b352',0,-.35,.05,.1,.75,.03);b.box('in paint','#e0b352',0,.05,.05,.75,.1,.03)}))
  // A wheel of candles.
  b.shape('paint',iron,lathe([[.95,0],[1.05,0],[1.05,.1],[.95,.1],[.95,0]],16),0,3.1,.2);b.box('paint',iron,0,3.15,.2,.03,ih-3.2,.03);b.box('paint',iron,0,3.05,.2,2,.06,.06);b.box('paint',iron,0,3.05,.2,.06,.06,2);range(8,i=>b.post('lamp',lit?'#ffc46a':'#cfc3a4',Math.sin(i*PI/4),3.2,.2+Math.cos(i*PI/4),.08,.26,{sides:6}));if(lit){b.lamplight(0,.2,7,'#ffb562',.08);b.lamplight(0,d/2+1.5,4)}
}
const keepSolids=(b,w,d,t=.7,dw=2.2)=>{for(const s of both){b.solid(s*(w/2-t/2),0,t,d,9);b.solid(s*(w/4+dw/4),d/2-t/2,w/2-dw/2,t,9);b.solid(s*(w/2-t-1.35),.5,2.1,3.5,1.2)}b.solid(0,-d/2+t/2,w,t,9);b.solid(0,-d/2+t+.75,1.3,1,1.5);b.solid(-w/2+.2,-d/2+.2,3.4,3.4,9)}
const stone={color:'#b3a894',lit:true}
export const castles=[
block('castle','buildings','A whole castle: walls, four towers, a gate to walk through and a keep behind.',
  {color:'#b3a894',roof:'#4f6f7c',flag:'#b8412f',size:28,lit:true},(b,o)=>{
  const w=number(o.width??o.size,24,44,28),d=w*.86,h=5.6
  for(const s of both){
    tower(b,s*w/2,d/2,{r:2.3,h:9,color:o.color,roof:o.roof,lit:o.lit,face:s*.6,detail:0});tower(b,s*w/2,-d/2,{r:2.6,h:11,color:o.color,roof:o.roof,lit:o.lit,face:s*.8,detail:0})
    b.within(s*w/2,0,0,s*PI/2,()=>curtain(b,d-4,{h,color:o.color}));const len=w/2-2.2-4.4;b.within(s*(4.4+len/2),0,d/2,0,()=>curtain(b,len+.6,{h,color:o.color}))
    b.solid(s*w/2,0,1.6,d);b.solid(s*(4.4+len/2),d/2,len+.6,1.6);b.solid(s*w/2,d/2,4.4,4.4);b.solid(s*w/2,-d/2,5,5);b.solid(s*3.45,d/2+.3,3.5,3.6)
  }
  b.within(0,0,-d/2,PI,()=>curtain(b,w-4,{h,color:o.color}));b.solid(0,-d/2,w,1.6)
  b.within(0,0,d/2,0,()=>gatehouse(b,{color:o.color,flag:o.flag,lit:o.lit}))
  b.within(0,0,-d/2+6.4,0,()=>{
    const kw=10,kd=7.5,kh=10
    b.box('drystone',o.color,0,0,0,kw,kh,kd);b.far(()=>b.lump('paint',o.color,0,0,0,kw,kh,kd));b.box('limestone','#c3b8a3',0,kh,0,kw+.3,.22,kd+.3)
    for(const s of both){teeth(b,o.color,-kw/2,kw/2,kh+.2,s*(kd/2-.1));teeth(b,o.color,-kd/2+.5,kd/2-.5,kh+.2,s*(kw/2-.1),.45,.9,'z');glow(b,s*3,kh*.63,kd/2+.01,1,1.8,o.lit);banner(b,s*1.75,kh*.52,kd/2+.03,o.flag,2.5)}
    glow(b,0,kh*.63,kd/2+.01,1.3,2.2,o.lit);b.shape('wood',wood,extrude(archway(2,3,8,.35),.12),0,0,kd/2+.05);b.box('paint',iron,0,0,kd/2+.12,.05,2.9,.04)
    tower(b,kw/2-.4,-kd/2+.6,{r:1.9,h:14,color:o.color,roof:o.roof,flag:o.flag,lit:o.lit,detail:0});b.within(-.9,kh,0,0,()=>hip(b,{w:kw*.62,d:kd*.72,y:.1,pitch:1.2,over:.1,color:o.roof,trim:'#8d836f'}));b.solid(0,0,kw,kd,9)
  })
},{also:['fort','fortress','palace'],settle:1}),
block('castle keep','buildings','The great hall of a castle. The door is open: throne, tables and a wheel of candles.',
  {color:'#b9ae9a',roof:'#4f6f7c',flag:'#b8412f',rug:'#8f2f35',width:11,lit:true},(b,o)=>{const w=number(o.width,10,15,11);keep(b,{...o,w});keepSolids(b,w,9)},{also:['keep','great hall']}),
block('castle wall','buildings','A length of castle wall with teeth on top.',{...stone,length:10,height:6},(b,o)=>{const len=number(o.length,3,40,10);curtain(b,len,{h:number(o.height,3,12,6),color:o.color});b.solid(0,0,len,1.75)}),
block('castle tower','buildings','A round tower with a pointed roof, or teeth if roof is false.',{...stone,roof:'#4f6f7c',flag:'#b8412f',height:11,width:5.2},(b,o)=>{const r=number(o.width,3,9,5.2)/2;tower(b,0,0,{...o,r,h:number(o.height,5,24,11)});b.solid(0,0,r*2,r*2,9)},{also:['round tower','turret']}),
block('castle gate','buildings','Two towers with a gate to walk through. open: false shuts it.',{...stone,flag:'#b8412f',open:true},(b,o)=>{gatehouse(b,o);for(const s of both)b.solid(s*3.5,.1,3.7,3.9);if(!o.open)b.solid(0,.2,3.4,.5)},{also:['gatehouse','gate']})
]
