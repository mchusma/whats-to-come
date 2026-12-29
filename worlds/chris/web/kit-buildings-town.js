import {PI,both,range,block,number,wall,rows,shell,gable,hip,flatRoof,chimney,steps,wallLamp,awning,rail,shrubs,extrude,archway,lathe,darker,archWindow,simple,band,column,flagPole} from './kit-buildings-parts.js'

// Shops and the big public buildings of a town.
const S=3.1,cream='#efe8d8',iron='#2f3638'
const pot=(b,x,z,bloom='#d9668a')=>{b.post('paint','#b0694a',x,0,z,.42,.45,{top:1.3,sides:10});b.plant('shrub','leaf','#5b8a42',x,.35,z,.8,.75,.8,x);b.plant('blossom','paint',bloom,x,.4,z,.75,.75,.75,x)}
const chair=(b,x,z,ry,color)=>b.within(x,0,z,ry,()=>{b.box('in paint',color,0,.5,0,.5,.06,.5);b.box('in paint',color,0,.62,-.23,.5,.5,.05,-.1);for(const s of both)for(const j of both)b.box('in paint',iron,s*.2,0,j*.2,.04,.5,.04)})
const table=(b,x,z,color='#b98a58')=>{b.post('in paint',color,x,.82,z,.95,.06,{sides:14});b.post('in paint',iron,x,0,z,.08,.82,{sides:6});b.post('in paint',iron,x,0,z,.5,.04,{sides:10});b.post('in paint','#f2ecdf',x+.16,.88,z+.1,.13,.12,{sides:8})}
const pendant=(b,x,y,z,top,lit,color='#c9694a')=>{b.box('paint',iron,x,y,z,.02,top-y,.02);b.post('in paint',color,x,y,z,.5,.24,{top:.35,sides:12});b.ball('lamp',lit?'#ffe0ae':'#9a917f',x,y-.0,z,.2,.2,.2,8)}

export const town=[
block('corner shop','buildings','A brick shop with big windows, a striped awning and a flat upstairs.',
  {color:'#a8674f',trim:'#efe6d2',front:'#2f5b57',sign:'CORNER SHOP',awning:'#2f7a6e',floors:2,width:8,lit:true},(b,o)=>{
  const w=number(o.width,6,13,8),f=Math.round(number(o.floors,1,4,2)),d=8,g=3.5,h=g+(f-1)*S
  shell(b,{w,d,h,kind:'brick',color:o.color,trim:o.trim,lit:o.lit,
    front:[{x:0,y:0,w:w-.8,h:2.95,type:'gap'},...rows({len:w,floors:f-1,n:Math.round(w/2.4),w:1.15,h:1.75,sill:g+.75,head:true})],
    right:[{x:1.8,y:.0,w:3,h:2.95,type:'shop',across:3,trim:o.front,casing:.12},...rows({len:d,floors:f-1,n:3,w:1.05,h:1.7,sill:g+.75})],left:rows({len:d,floors:f-1,n:2,w:1.05,h:1.7,sill:g+.75}),back:rows({len:w,floors:f,n:2,w:1,h:1.4})})
  // The shopfront, set back a little so the door has shelter.
  const s0=w/2-.4,sw=s0-.85
  for(const s of both)b.within(s*(.85+sw/2),0,d/2-.03,0,()=>wall(b,{len:sw,h:2.95,t:.16,kind:'paint',color:o.front,far:false,lit:o.lit,holes:[{x:0,y:0,w:sw-.24,h:2.8,type:'shop',across:Math.max(1,Math.round(sw/1.3)),trim:o.front,casing:0}]}))
  b.within(0,0,d/2-.6,0,()=>wall(b,{len:1.7,h:2.95,t:.12,kind:'paint',color:o.front,far:false,lit:o.lit,holes:[{x:0,y:0,w:1.5,h:2.45,type:'door',door:darker(o.front),trim:o.front,casing:0}]}))
  for(const s of both)b.box('paint',o.front,s*.85,0,d/2-.35,.1,2.95,.6);b.box('concrete','#b9b2a5',0,0,d/2-.3,1.7,.05,.7)
  b.box('paint',o.front,0,2.95,d/2+.04,w-.3,.66,.2);b.sign(o.sign,0,3.0,d/2+.15,Math.min(w-1.2,5.6),.56,{back:o.front,ink:'#f6e7bd',font:'serif',line:false});b.box('paint',o.trim,0,3.6,d/2+.1,w-.1,.12,.36)
  awning(b,0,2.98,d/2+.12,w-.9,{color:o.awning,out:1.3,drop:.5})
  if(f>1)for(let i=1;i<f-1;i++)b.box('paint',o.trim,0,g+i*S,d/2+.03,w+.04,.14,.1)
  flatRoof(b,{w,d,y:h,kind:'brick',color:o.color,cap:o.trim,lip:.7});band(b,w,.2,h-.12,{h:.24,out:.22,color:o.trim,blocks:.55})
  b.within(0,0,d/2-.1,0,()=>band(b,w,.2,h-.12,{h:.26,out:.24,color:o.trim,blocks:.5}))
  chimney(b,-w*.3,h,-d*.3,1.5);b.box('metalroof','#a9b0b1',w*.2,h+.1,-1.5,1.6,.9,1.2)
  for(const s of both)wallLamp(b,s*(w/2-.2),2.35,d/2+.06,o.lit)
  // Fruit outside.
  range(3,i=>b.within(-s0+.6+i*.72,0,d/2+.75,0,()=>{b.box('wood','#a5764a',0,.0,0,.66,.62,.5);b.box('wood','#8d6238',0,.6,.0,.66,.2,.56,.25);range(6,k=>b.ball('paint',['#d9672f','#c33b32','#89a63e'][i],(k%3-1)*.19,.84+.06*(k>2?1:0),(k>2?-.12:.1),.2,.2,.2,7))}))
  pot(b,s0-.4,d/2+.6);b.solid(0,-.05,w,d);b.solid(-s0+1.3,d/2+.75,2.2,.6,1)
}),
block('cafe','buildings','A cafe with its door open: counter, cakes, tables and warm lamps inside.',
  {color:'#e8d9be',trim:'#3d5a52',awning:'#d9694e',sign:'CAFE',chairs:'#d9a441',width:9,lit:true},(b,o)=>{
  const w=number(o.width,8,14,9),d=8,h=3.7,t=.24,dw=1.7,side=(w-dw)/2-.7
  b.box('in wood','#a87f57',0,0,0,w-.1,.04,d-.1)
  const inside={kind:'paint',color:'#f3e6cc'},holes=both.map(s=>({x:s*(dw/2+.3+side/2),y:0,w:side,h:3,type:'shop',clear:true,across:Math.round(side/1.2),trim:o.trim,casing:.1}))
  shell(b,{w,d,h,t,kind:'stucco',color:o.color,trim:o.trim,lit:o.lit,inside,front:[...holes,{x:0,y:0,w:dw,h:2.6,type:'gap'}],right:[{x:1.4,y:.0,w:3,h:3,type:'shop',clear:true,across:2,trim:o.trim}]})
  for(const s of both)b.box('paint',o.trim,s*(dw/2+.06),0,d/2-.1,.14,2.66,.34);b.box('paint',o.trim,0,2.6,d/2-.1,dw+.26,.14,.34)
  // The door stands open against the inside wall.
  b.within(-dw/2,.05,d/2-t,-PI/2-.25,()=>{for(const s of both)b.box('paint',o.trim,.8+s*.72,0,0,.16,2.5,.07);b.box('paint',o.trim,.8,0,0,1.3,.7,.07);b.box('paint',o.trim,.8,2.34,0,1.3,.16,.07);b.box('clear','#fff',.8,.7,0,1.3,1.64,.02)})
  flatRoof(b,{w,d,y:h,kind:'stucco',color:o.color,cap:o.trim,lip:.75});b.box('in paint','#f6eddb',0,h-.12,0,w-.4,.08,d-.4)
  b.sign(o.sign,0,h-.52,d/2+.02,Math.min(5,w-3),.9,{back:o.trim,ink:'#ffe9bd',font:'serif'});b.box('paint',darker(o.trim),0,h-.6,d/2-.05,Math.min(5,w-3)+.16,1.06,.1)
  for(const s of both)awning(b,s*(dw/2+.3+side/2),3.12,d/2+.03,side+.2,{color:o.awning,out:1.2,drop:.45})
  // Counter, cakes and the coffee machine.
  const cz=-d/2+2.2,cw=w*.62,cx=-w/2+cw/2+.3
  b.box('in wood','#8a5d3a',cx,.04,cz,cw,1.05,.7);b.box('in paint','#f1ebdf',cx,1.09,cz,cw+.12,.07,.82);range(Math.round(cw/.5),i=>b.box('in paint',o.trim,cx-cw/2+.25+i*cw/Math.round(cw/.5),.12,cz+.36,.38,.85,.03))
  b.box('clear','#fff',cx-cw*.22,1.16,cz,1.5,.5,.6);range(5,i=>b.post('in paint',['#e8a7b0','#f3dfb2','#8a5335','#e9c25d','#f5efe4'][i],cx-cw*.22+(i-2)*.28,1.18,cz+.05,.23,.16+.05*(i%2),{sides:10}))
  b.box('steel','#c5cccd',cx+cw*.2,1.16,cz-.1,.95,.6,.5);b.box('in paint','#b8412f',cx+cw*.2,1.62,cz-.1,1,.18,.54);for(const s of both)b.post('in paint',iron,cx+cw*.2+s*.22,1.32,cz+.2,.12,.14,{sides:7})
  for(const y of [1.6,2.25]){b.box('in wood','#8a5d3a',cx,y,-d/2+.42,cw,.06,.36);range(Math.round(cw/.5),i=>b.post('in paint',['#e6e0d2','#c9694a','#5f8f8b','#d9a441'][(i*3+(y>2?1:0))%4],cx-cw/2+.25+i*.5,y+.06,-d/2+.42,.22,.18+.14*((i*7)%3)/2,{sides:6}))}
  b.sign('Coffee  3\nCocoa  3\nCake  4',cx+cw*.5+.85,1.6,-d/2+.27,1.5,1.3,{back:'#2c3633',ink:'#f2ead6',font:'hand'})
  const seats=[[w/2-1.5,-.6],[w/2-1.4,2.2],[-w/2+1.4,2.2]]
  for(const [x,z] of seats){table(b,x,z);chair(b,x,z-.85,0,o.chairs);chair(b,x,z+.85,PI,o.chairs);pendant(b,x,2.45,z,h-.1,o.lit,o.awning);if(o.lit)b.lamplight(x,z,3.6,'#ffb562',.06)}
  // Green boards low on the walls, pictures above, and a plant in the corner.
  for(const s of both)b.box('in paint',o.trim,s*(w/2-.27),.04,s>0?-2:0,.05,1.05,s>0?d-4.6:d-.6);b.box('in paint',o.trim,0,.04,-d/2+.27,w-.6,1.05,.05)
  range(3,i=>b.within(-w/2+.27,1.75,-1.2+i*1.75,PI/2,()=>{b.box('in wood','#8a5d3a',0,0,0,1.1,.86,.05);b.box('in paint',['#8fc0c4','#f0c46a','#d98a72'][i],0,.08,.02,.94,.7,.04);b.ball('in paint',['#f6e7b8','#c9503c','#fdf6ea'][i],.12*(i-1),.3,.04,.34,.34,.03,10);b.box('in paint',['#3f7f6d','#7a9a4c','#5a6f8f'][i],0,.08,.045,.94,.2,.03)}))
  b.post('in paint','#b0694a',w/2-.75,.04,-d/2+.8,.5,.5,{top:1.25,sides:10});b.plant('blades','in paint','#5b9a4e',w/2-.75,.45,-d/2+.8,1.3,1.6,1.3)
  range(3,i=>pendant(b,cx-cw/3+i*cw/3,2.55,cz+.4,h-.1,o.lit,o.trim))
  if(o.lit){b.lamplight(cx,cz+1.1,4.5,'#ffb562',.06);b.lamplight(0,d/2+1.3,5)}
  pot(b,-dw/2-.45,d/2+.5);pot(b,dw/2+.45,d/2+.5,'#e8c04e')
  for(const s of both){b.solid(s*(dw/2+(w-dw)/4),d/2-.12,(w-dw)/2,.3);b.solid(s*(w/2-.12),0,.3,d)}b.solid(0,-d/2+.12,w,.3);b.solid(cx,cz,cw,.8,1.2);for(const [x,z] of seats)b.solid(x,z,.8,.8,.9)
},{also:['coffee shop','restaurant']}),
block('pizza place','buildings','A brick pizza place with a giant slice on the roof.',
  {color:'#b98068',trim:'#f1e7d2',awning:'#c8372d',sign:'PIZZA',width:9,lit:true},(b,o)=>{
  const w=number(o.width,7,14,9),d=7.5,h=3.9,side=(w-1.7)/2-.7
  shell(b,{w,d,h,kind:'brick',color:o.color,trim:o.trim,lit:o.lit,front:[...both.map(s=>({x:s*(1.15+side/2),y:.0,w:side,h:2.9,type:'shop',across:Math.round(side/1.2),trim:'#37413a'})),{x:0,y:0,w:1.6,h:2.5,type:'door',door:'#2f6b46',trim:'#37413a'}],
    right:rows({len:d,n:2,w:1.3}),left:rows({len:d,n:2,w:1.3}),back:rows({len:w,n:2,w:1})})
  flatRoof(b,{w,d,y:h,kind:'brick',color:o.color,cap:o.trim,lip:.55})
  b.box('paint',o.trim,0,3.1,d/2+.06,w-.6,.95,.14);b.sign(o.sign,0,3.16,d/2+.14,Math.min(6,w-1.6),.84,{back:'#c8372d',ink:'#fff3d6',font:'serif'})
  awning(b,0,3.06,d/2+.1,w-.8,{color:o.awning,out:1.3,drop:.55,stripe:'#fbf5e8'})
  // The slice stands up on two posts, dripping cheese.
  b.within(0,h+.75,d/2-1.5,0,()=>{
    for(const s of both)b.bar('paint',iron,[s*.6,-.8,-.25],[s*.6,1.5,-.25],.1)
    const crust=[[0,-.15],[1.5,2.7],[-1.5,2.7]],melt=[[0,.12],[.32,.65],[.42,.55],[.52,1.0],[.92,1.7],[1.03,1.62],[1.12,2.05],[1.32,2.5],[-1.32,2.5],[-1.0,1.85],[-.92,1.6],[-.8,1.62],[-.45,.98],[-.36,.72],[-.26,.6]]
    b.all(()=>b.shape('paint','#d99a4e',extrude(crust,.34)));b.shape('paint','#f4c64f',extrude(melt,.12),0,0,.2)
    range(9,i=>b.ball('paint',i%2?'#d08c41':'#c67f38',(i-4)*.36,2.72+.05*Math.cos(i*2.2),.03,.46,.4,.52,9))
    for(const [x,y] of [[-.55,2.0],[.45,2.1],[.05,1.35],[.62,1.55],[-.05,.72]]){b.within(x,y,.28,0,()=>{b.shape('paint','#b2352a',lathe([[0,.05],[.22,.05],[.26,0],[.26,-.04]],12),0,0,0,PI/2)})}
    for(const [x,y,a] of [[-.1,1.95,.4],[.35,1.1,1.2],[-.35,1.45,2]])b.box('paint','#4f8f43',x,y,.28,.24,.07,.05,0,0,a);b.ball('paint','#2f2b2a',.1,2.3,.27,.16,.16,.08,8);b.ball('paint','#2f2b2a',.85,2.15,.27,.16,.16,.08,8)
    for(const s of both)b.box(o.lit?'lamp':'paint','#ffe0ae',s*1.7,-.3,.6,.2,.12,.2)
  })
  // The oven chimney, and a slice board outside.
  chimney(b,w*.32,h,-d*.28,1.7,{color:darker(o.color)});b.within(w/2-.75,0,d/2+1.4,-.3,()=>{for(const s of both)b.box('wood','#8a5d3a',0,0,s*.16,.75,1.15,.05,-s*.2);b.sign('Slice 3\nWhole 12',0,.32,.22,.62,.72,{back:'#2c3633',ink:'#f5ecd6',font:'hand',line:false})})
  for(const s of both)wallLamp(b,s*1.0,2.2,d/2+.02,o.lit);pot(b,-w/2+.5,d/2+.6,'#d94f3d');b.solid(0,0,w,d)
},{also:['pizzeria','pizza']}),
block('ice cream stand','buildings','A little hatch under a giant ice cream cone.',
  {color:'#f3b9c4',trim:'#fdf6ea',awning:'#5fb3a8',sign:'ICE CREAM',scoops:'#f7c6cf',lit:true},(b,o)=>{
  const w=4.4,d=3.4,h=3
  b.box('concrete','#c2bcb0',0,0,.3,w+.5,.08,d+1.2)
  shell(b,{w,d,y:.08,h,kind:'siding',color:o.color,trim:o.trim,lit:o.lit,corner:o.trim,front:[{x:0,y:1.05,w:2.9,h:1.35,across:1,up:1,casing:.12,sill:false}],right:[{x:0,y:0,w:1.4,h:2.3,type:'door',door:o.awning}],left:[{x:0,y:1.1,w:1.2,h:1.1}]})
  b.box('wood','#b98a58',0,1.05,d/2+.28,3.3,.09,.62);for(const s of both)b.bar('paint',o.trim,[s*1.3,.7,d/2],[s*1.3,1.06,d/2+.45],.07,.07)
  range(3,i=>b.box('siding',o.trim,(i-1)*1.4,.2,d/2+.02,1.1,.7,.04))
  // Cones on the counter.
  range(4,i=>{const x=-1.2+i*.28;b.post('paint','#d99a4e',x,1.16,d/2+.4,.05,.26,{top:3.0,sides:8});b.ball('paint',['#f6e7c8','#8a5335','#f3a9b8','#a9d6b0'][i],x,1.48,d/2+.4,.2,.2,.2,9)})
  flatRoof(b,{w:w+.3,d:d+.3,y:h+.08,kind:'paint',color:o.trim,cap:o.awning,lip:.3})
  awning(b,0,h-.05,d/2+.05,w-.2,{color:o.awning,out:1.2,drop:.45,stripe:'#fff8ec'});b.sign(o.sign,0,h+.02,d/2+.17,3.6,.42,{back:o.trim,ink:'#c44d68',font:'plain',line:false})
  // The giant cone.
  b.within(0,h+.35,-.2,0,()=>{
    b.all(()=>b.post('paint','#d99a4e',0,0,0,.42,2.3,{top:4.2,sides:18}));for(const q of [1,-1])range(9,i=>{const a=i*PI*2/9;b.bar('paint','#b97a35',[.22*Math.sin(a),.04,.22*Math.cos(a)],[.88*Math.sin(a+q*.85),2.26,.88*Math.cos(a+q*.85)],.05)})
    b.post('paint','#c98a41',0,2.16,0,1.95,.24,{sides:18})
    const drip=(y,s,c)=>{b.all(()=>b.ball('paint',c,0,y,0,s,s*.9,s,16));range(9,i=>{const a=i*.7;b.ball('paint',c,Math.sin(a)*s*.42,y-s*.27-.05*Math.sin(i*2.6),Math.cos(a)*s*.42,s*.27,s*.3,s*.27,7)})}
    drip(2.75,1.9,o.scoops);drip(3.65,1.55,'#8a5335');drip(4.4,1.2,'#f7edd3');b.ball('paint','#c8283a',.05,5.1,0,.4,.38,.4,12);b.bar('paint','#5b7a3a',[.05,5.25,0],[.22,5.7,0],.04)
    range(16,i=>{const a=i*2.4,y=.35+.5*(i%4)/4;b.box('paint',['#e8c04e','#5fb3a8','#d9668a','#fff'][i%4],Math.sin(a)*.76*Math.cos(y),3.65+.7*Math.sin(y),Math.cos(a)*.76*Math.cos(y),.05,.16,.05,a,a,i)})
    b.bar('paint','#b97a35',[.35,4.5,-.3],[.95,5.6,-.55],.14)
  })
  for(const s of both)b.box(o.lit?'lamp':'paint','#ffe0ae',s*2.0,h+.5,d/2-.1,.16,.16,.16);if(o.lit)b.lamplight(0,d/2+1,4)
  pot(b,-w/2-.1,d/2+.75);pot(b,w/2+.1,d/2+.75,'#e8c04e');b.solid(0,.05,w,d+.2)
},{also:['ice cream shop','ice cream parlor','ice cream parlour']}),
block('town hall','buildings','A grand stone hall with columns and a clock tower.',
  {color:'#d9cfb8',trim:'#ede6d6',roof:'#5b7d74',door:'#6a3f2a',flag:'#3f7f8a',sign:'TOWN HALL',width:18,lit:true},(b,o)=>{
  const w=number(o.width,14,28,18),d=11,y=.9,h=7,n=Math.round((w-8)/4)
  b.box('limestone',darker(o.color),0,0,0,w+.4,y,d+.4)
  const face=[...both.flatMap(s=>range2(n,i=>[0,1].map(f=>({x:s*(4.6+(i+.5)*(w/2-5)/n),y:.9+f*3.3,w:1.2,h:f?1.8:2.1,head:true}))).flat()),...[-2.3,0,2.3].map(x=>({x,y:4.3,w:1.2,h:1.8,head:true})),{x:0,y:0,w:2.1,h:2.9,type:'door',door:o.door,head:true},...both.map(s=>({x:s*2.4,y:.9,w:1.1,h:2,head:true}))]
  shell(b,{w,d,y,h,t:.35,kind:'limestone',color:o.color,trim:o.trim,lit:o.lit,front:face,back:rows({len:w,floors:2,storey:3.3,n:4,w:1.2,h:1.8,sill:.9,...simple}),left:rows({len:d,floors:2,storey:3.3,n:3,w:1.2,h:1.8,sill:.9,...simple}),right:rows({len:d,floors:2,storey:3.3,n:3,w:1.2,h:1.8,sill:.9,...simple})})
  band(b,w,d,y+3.35,{h:.18,out:.08,color:o.trim});band(b,w,d,y+h-.1,{h:.35,out:.35,color:o.trim})
  hip(b,{w,d,y:y+h+.25,pitch:.5,over:.25,kind:'metalroof',color:o.roof,trim:o.trim})
  // Portico.
  const pw=8,pz=d/2+2.3
  b.box('limestone',o.color,0,0,d/2+1.4,pw+.6,y,2.9);b.within(0,0,0,0,()=>steps(b,d/2+2.85,y,pw,{kind:'limestone',color:o.trim,n:5,run:.36}))
  for(const x of [-3.5,-1.25,1.25,3.5])column(b,x,pz-.1,5.8,{r:.34,kind:'limestone',color:o.trim,y})
  b.box('limestone',o.trim,0,y+5.8,d/2+1.4,pw+.4,.75,2.9);b.sign(o.sign,0,y+5.9,d/2+2.87,5.4,.55,{back:o.trim,ink:'#6b5a3c',font:'serif',line:false})
  b.within(0,0,d/2+.6,0,()=>gable(b,{w:pw+.4,d:4.6,y:y+6.55,pitch:.42,along:'z',over:.3,kind:'metalroof',color:o.roof,wallKind:'limestone',wallColor:o.color,trim:o.trim}));b.shape('paint','#c79a4b',lathe([[0,.06],[.45,.06],[.55,0]],18),0,y+7.15,d/2+2.93,PI/2)
  // Clock tower.
  const ty=y+h+1.2,tw=3.2,tz=-.6
  b.within(0,0,tz,0,()=>{
    b.all(()=>b.box('limestone',o.color,0,ty,0,tw,5.4,tw));band(b,tw,tw,ty+2.2,{h:.2,out:.15,color:o.trim});band(b,tw,tw,ty+5.2,{h:.3,out:.3,color:o.trim})
    for(const [ry] of [[0],[PI/2],[PI],[-PI/2]])b.within(0,0,0,ry,()=>{b.sign('',0,ty+2.65,tw/2+.06,2.3,2.3,{clock:true,back:o.trim});b.shape('paint',o.trim,lathe([[1.15,.1],[1.33,.1],[1.33,-.04]],16),0,ty+3.8,tw/2+.02,PI/2);b.within(0,0,tw/2,0,()=>{if(!ry)archWindow(b,0,ty+.6,.8,1.4,{trim:o.trim,lit:o.lit})})
      for(const s of both)b.box('limestone',o.trim,s*(tw/2-.3),ty+5.5,tw/2-.3,.4,1.7,.4)})
    b.ball('paint','#b98d3d',0,ty+6.3,0,1.0,1.0,1.0,8);band(b,tw-.3,tw-.3,ty+7.2,{h:.25,out:.15,color:o.trim})
    b.all(()=>b.shape('metalroof',o.roof,lathe([[1.75,0],[1.5,.7],[.85,1.5],[.25,2.3],[0,3.3]],b.isFar()?6:12),0,ty+7.45,0));flagPole(b,0,ty+10.4,0,2.8,o.flag)
  })
  for(const s of both){b.post('paint',iron,s*4.7,0,pz+1.9,.14,2.8,{sides:8});b.ball(o.lit?'lamp':'paint','#ffe6bd',s*4.7,3,pz+1.9,.5,.5,.5,8)}
  shrubs(b,-w/2,-4.8,d/2+.9,{n:1,h:1.2});shrubs(b,4.8,w/2,d/2+.9,{n:1,h:1.2})
  b.solid(0,0,w+.4,d+.4);b.solid(0,d/2+2.4,pw+.6,4.8)
},{also:['city hall','courthouse']}),
block('school','buildings','A brick school with a bell on the roof and a big front door.',
  {color:'#b06a4c',trim:'#f1e9d8',door:'#2f6f86',roof:'#6d6a68',sign:'SCHOOL',floors:2,width:22,lit:true},(b,o)=>{
  const w=number(o.width,16,34,22),f=Math.round(number(o.floors,1,3,2)),d=9,y=.4,h=f*3.3,cw=6
  b.box('concrete','#b9b2a5',0,0,0,w+.2,y,d+.2)
  const bay=(w-cw)/2,n=Math.max(2,Math.round(bay/3)),row=rows({len:bay,floors:f,storey:3.3,n,w:bay/n-.75,h:1.9,sill:.85,across:3,up:2,head:true})
  shell(b,{w,d,y,h,kind:'brick',color:o.color,trim:o.trim,lit:o.lit,front:both.flatMap(s=>row.map(q=>({...q,x:q.x+s*(cw+bay)/2}))),back:rows({len:w,floors:f,storey:3.3,n:5,w:2.1,h:1.7,across:3,...simple}),left:rows({len:d,floors:f,storey:3.3,n:2,w:1.6,h:1.8,...simple}),right:rows({len:d,floors:f,storey:3.3,n:2,w:1.6,h:1.8,...simple})})
  if(f>1)band(b,w,d,y+3.25,{h:.16,out:.05,color:o.trim})
  hip(b,{w,d,y:y+h,pitch:.55,over:.5,kind:'shingle',color:o.roof,trim:o.trim})
  // The middle steps forward under its own gable.
  b.within(0,0,1.1,0,()=>{
    b.box('concrete','#b9b2a5',0,0,d/2-.7,cw+.2,y,1.6)
    b.within(0,0,d/2,0,()=>{wall(b,{len:cw,h,y,kind:'brick',color:o.color,trim:o.trim,lit:o.lit,holes:[{x:0,y:0,w:2.3,h:2.7,type:'door',door:o.door,head:true},...both.map(s=>({x:s*2.1,y:.85,w:.9,h:1.8})),...f>1?rows({len:cw,floors:f,storey:3.3,first:1,n:3,w:1.2,h:1.9,sill:.85,up:3}):[]]});for(const s of both)b.box('brick',o.color,s*(cw/2-.12),y,-.7,.24,h,1.2)
      steps(b,0,y,3.6,{n:2,run:.4});b.all(()=>b.box('paint',o.trim,0,y+2.95,.75,3.4,.22,1.6));for(const s of both)b.box('paint',o.trim,s*1.45,0,1.35,.2,y+2.95,.2);b.sign(o.sign,0,y+2.96+.24,.95,3.2,.6,{back:o.door,ink:'#fff5da',font:'plain'});b.box('paint',o.door,0,y+3.2,.9,3.2,.6,.08)})
    b.within(0,0,d/2-2.6,0,()=>gable(b,{w:cw,d:5.2,y:y+h,pitch:.75,along:'z',kind:'shingle',color:o.roof,wallKind:'brick',wallColor:o.color,trim:o.trim,over:.35}))
    b.sign('',0,y+h+.35,d/2+.04,1.3,1.3,{clock:true,back:o.color});b.shape('paint',o.trim,lathe([[.62,.05],[.78,.05],[.78,-.05]],20),0,y+h+1,d/2+.02,PI/2)
  })
  // Bell.
  const by=y+h+2.6
  b.all(()=>b.box('siding',o.trim,0,by-1.2,-.3,1.7,1.9,1.7));for(const s of both)for(const j of both)b.box('paint',o.trim,s*.7,by+.7,-.3+j*.7,.2,1.3,.2)
  b.shape('paint','#c79a4b',lathe([[0,.75],[.16,.72],[.26,.5],[.32,.2],[.48,0],[.44,0]],14),0,by+.95,-.3);b.within(0,0,-.3,0,()=>hip(b,{w:1.7,d:1.7,y:by+2,pitch:1.1,over:.25,kind:'shingle',color:o.roof,trim:o.trim}))
  flagPole(b,cw/2+1.6,0,d/2+2.6,7,o.door);b.box('concrete','#b9b2a5',0,0,d/2+2.9,3.2,.05,3)
  shrubs(b,-w/2,-cw/2-.4,d/2+.7,{n:3,bloom:'#e8c04e'});shrubs(b,cw/2+.4,w/2,d/2+.7,{n:3,bloom:'#d9668a'})
  b.solid(0,.2,w,d);b.solid(0,d/2+.6,cw,1.6)
}),
block('library','buildings','A quiet stone library with tall round windows and steps.',
  {color:'#cfc0a0',trim:'#eee7d7',roof:'#6f8f86',door:'#5b3a28',sign:'LIBRARY',width:16,lit:true},(b,o)=>{
  const w=number(o.width,12,26,16),d=10,y=1.1,h=6.4,n=Math.max(1,Math.round((w/2-2.6)/2.4))
  b.box('limestone',darker(o.color),0,0,0,w+.5,y,d+.5)
  shell(b,{w,d,y,h,t:.35,kind:'limestone',color:o.color,trim:o.trim,lit:o.lit,front:[{x:0,y:0,w:2.2,h:3,type:'door',door:o.door,casing:.2}]})
  for(const [ry,len,z,mid] of [[0,w,d/2,2.6],[PI/2,d,w/2,0],[-PI/2,d,w/2,0]])b.within(0,0,0,ry,()=>b.within(0,0,z,0,()=>{
    const list=mid?both.flatMap(s=>range2(n,i=>s*(mid+(i+.5)*(w/2-mid)/n))):[-2.9,0,2.9]
    for(const x of list)archWindow(b,x,y+1.1,1.5,3.9,{trim:o.trim,lit:o.lit})
  }))
  band(b,w,d,y+h-.55,{h:.16,out:.12,color:o.trim});band(b,w,d,y+h-.1,{h:.4,out:.4,color:o.trim,blocks:.6})
  hip(b,{w,d,y:y+h+.3,pitch:.42,over:.1,kind:'metalroof',color:o.roof,trim:o.trim})
  // A shallow porch of paired columns and a carved book above the door.
  b.box('limestone',o.color,0,0,d/2+1,5.6,y,1.9);steps(b,d/2+1.95,y,5.2,{kind:'limestone',color:o.trim,n:6,run:.36})
  for(const x of [-2.3,-1.55,1.55,2.3])column(b,x,d/2+1.4,4.1,{r:.24,color:o.trim,y});b.box('limestone',o.trim,0,y+4.1,d/2+1,5.6,.8,1.95);b.sign(o.sign,0,y+4.2,d/2+2,4.4,.6,{back:o.trim,ink:'#5b4a30',font:'serif',line:false})
  b.box('paint',o.trim,0,y+4.9,d/2+1,5.9,.14,2.15)
  for(const s of both){b.within(s*.42,y+5.12,d/2+1.4,0,()=>{b.box('paint','#8a3f35',0,0,-.04,.9,1.1,.12,-.25,-s*.35);b.box('paint','#f8f1e0',0,.06,.05,.82,1.0,.1,-.25,-s*.35)})
    // Two big urns by the steps.
    b.box('limestone',o.trim,s*3.1,0,d/2+3.2,1,1.2,1);b.shape('paint',o.trim,lathe([[0,0],[.25,0],[.16,.2],[.42,.6],[.5,.7],[.44,.72]],14),s*3.1,1.2,d/2+3.2);b.plant('shrub','leaf','#5b8a42',s*3.1,1.7,d/2+3.2,1.1,.9,1.1,s)
    wallLamp(b,s*1.45,y+2.2,d/2+.02,o.lit)}
  shrubs(b,-w/2,-3.8,d/2+.8,{n:3,h:.9});shrubs(b,3.8,w/2,d/2+.8,{n:3,h:.9})
  b.solid(0,0,w+.5,d+.5);b.solid(0,d/2+2.0,5.6,4.2)
}),
block('fire station','buildings','Red doors, a hose tower and a big bell, ready to go.',
  {color:'#ab604a',trim:'#efe7d6',door:'#c22f27',sign:'FIRE STATION',doors:2,lit:true},(b,o)=>{
  const n=Math.round(number(o.doors,1,4,2)),bay=4.6,w=n*bay+3.2,d=11,h=7.6,x0=-w/2,gx=i=>x0+.5+bay*(i+.5)
  shell(b,{w,d,h,kind:'brick',color:o.color,trim:o.trim,lit:o.lit,front:[...range2(n,i=>({x:gx(i),y:0,w:3.7,h:3.7,type:'garage',door:o.door,trim:o.trim,casing:.22})),{x:w/2-1.6,y:0,w:1.5,h:2.5,type:'door',door:o.door,head:true},...range2(n,i=>both.map(s=>({x:gx(i)+s*1.0,y:5,w:1.2,h:1.7,head:true}))).flat(),{x:w/2-1.6,y:5,w:1.2,h:1.7,head:true}],
    right:rows({len:d,floors:2,storey:4,n:3,w:1.3,h:1.6}),left:rows({len:d,floors:2,storey:4,n:3,w:1.3,h:1.6}),back:rows({len:w,floors:2,storey:4,n:3,w:1.3,h:1.6})})
  b.box('limestone',o.trim,0,4.15,d/2+.05,w+.1,.7,.2);b.sign(o.sign,-1,4.2,d/2+.16,Math.min(w-3.4,6.5),.6,{back:o.trim,ink:o.door,font:'serif',line:false})
  flatRoof(b,{w,d,y:h,kind:'brick',color:o.color,cap:o.trim,lip:.7});b.within(0,0,d/2-.1,0,()=>band(b,w,.2,h-.15,{h:.28,out:.25,color:o.trim,blocks:.6}))
  range(n,i=>{b.box('concrete','#c1bbae',gx(i),0,d/2+1.6,4,.04,3.2);for(const s of both){b.box('paint','#e8b83a',gx(i)+s*2.05,.0,d/2+.35,.22,.9,.22);b.box('paint','#2b302f',gx(i)+s*2.05,.3,d/2+.35,.23,.25,.23)}})
  // Hose tower.
  b.within(w/2-1.9,0,-d/2+2.4,0,()=>{b.all(()=>b.box('brick',o.color,0,h,0,3.2,5.4,3.2));band(b,3.2,3.2,h+4.9,{h:.25,out:.2,color:o.trim});for(const ry of [0,PI/2,PI,-PI/2])b.within(0,0,0,ry,()=>b.within(0,0,1.6,0,()=>archWindow(b,0,h+2.2,1.1,2,{trim:o.trim,lit:o.lit})));hip(b,{w:3.2,d:3.2,y:h+5.4,pitch:.7,over:.4,kind:'metalroof',color:'#6d7478',trim:o.trim})})
  // Brass bell and beacon.
  b.within(w/2-1.6,3.35,d/2+.45,0,()=>{b.shape('paint','#d2a445',lathe([[0,.5],[.12,.48],[.2,.3],[.34,0],[.3,0]],14));b.bar('paint',iron,[0,.55,-.45],[0,.55,.1],.06)})
  range(n,i=>b.box('lamp','#ff6a4d',gx(i),4.95-.02,d/2+.2,.3,.16,.2));for(const s of both)wallLamp(b,w/2-1.6+s*.95,2.1,d/2+.02,o.lit)
  flagPole(b,x0+.8,h+.7,d/2-.8,3.2,o.door);b.solid(0,0,w,d)
},{also:['firehouse','fire house']}),
block('hospital','buildings','A bright hospital with a heart sign and a landing pad on the roof.',
  {color:'#eef0ea',trim:'#5fa6a8',sign:'HOSPITAL',floors:5,width:22,lit:true},(b,o)=>{
  const w=number(o.width,16,34,22),f=Math.round(number(o.floors,2,9,5)),d=10,F=3.3,h=f*F+.4,wing=w*.42
  // Bands of glass between bands of wall.
  const tower=(ww,dd,floors)=>{
    b.box('concrete','#a9a498',0,0,0,ww-.3,floors*F+.3,dd-.3);b.far(()=>b.box('paint',o.color,0,0,0,ww-.1,floors*F+.4,dd-.1))
    range(floors+1,i=>{const y=i?i*F-.75:0,hh=i===0?.9:i===floors?1.2:1.65;b.box('stucco',o.color,0,y,0,ww,hh,dd)})
    range(floors,i=>{const y=i?i*F+.9:.9,hh=F-1.65;for(const [ry,len,z] of [[0,ww,dd/2],[PI,ww,dd/2],[PI/2,dd,ww/2],[-PI/2,dd,ww/2]])b.within(0,y,0,ry,()=>{b.glass(0,0,z-.1,len-.5,hh,.08,{lit:o.lit,tint:'#35606c'});if(ry===0)range(Math.round(len/1.6)-1,k=>b.box('paint','#d5dad6',(k+1-Math.round(len/1.6)/2)*len/Math.round(len/1.6),0,z-.03,.08,hh,.08))})})
    for(const s of both)for(const j of both)b.box('stucco',o.color,s*(ww/2-.2),0,j*(dd/2-.2),.42,floors*F,.42)
  }
  b.within((w-wing)/2-wing*.0,0,-1,0,()=>tower(wing,d,f));b.within(-wing/2,0,-1.6,0,()=>tower(w-wing,d-1.2,Math.max(1,f-2)))
  const tx=(w-wing)/2,lh=Math.max(1,f-2)*F+.45
  // A coloured fin carries the sign.
  b.all(()=>b.box('paint',o.trim,tx-wing/2-.05,0,d/2-1.3,.7,f*F+2.4,1.4));b.within(tx-.0,f*F+.5,d/2-1.1,0,()=>{b.sign(o.sign,0,.05,.1,Math.min(wing-1.5,7),1.1,{back:o.trim,ink:'#ffffff',font:'plain',line:false});b.box('paint',o.trim,0,-.02,0,Math.min(wing-1.5,7)+.2,1.24,.14)})
  const heart=[[0,-.75],[.85,.1],[.95,.45],[.78,.75],[.45,.82],[.15,.66],[0,.42],[-.15,.66],[-.45,.82],[-.78,.75],[-.95,.45],[-.85,.1]]
  b.shape(o.lit?'lamp':'paint','#ff7a72',extrude(heart,.16),tx-wing/2-.05,f*F+1.3,d/2-.5,0,0,0,.42*1)
  // Landing pad on the tower, garden on the low roof.
  b.within(tx,f*F+.4,-1,0,()=>{b.post('concrete','#8f959a',0,.2,-1,7.4,.3,{sides:24});b.shape('paint','#f4f1e6',lathe([[3.0,.0],[3.25,.0]],24).rotateX(0),0,.52,-1);b.box('paint','#f4f1e6',0,.505,-1,1.9,.02,.45);for(const s of both)b.box('paint','#f4f1e6',s*.95,.505,-1,.45,.022,2.4);range(8,i=>b.box('lamp','#8fe3c0',3.5*Math.sin(i*PI/4),.5,-1+3.5*Math.cos(i*PI/4),.16,.12,.16))})
  b.within(-wing/2,lh,-1.6,0,()=>{for(const s of both)b.box('stucco',o.color,0,0,s*(d/2-.75),w-wing,.5,.2);range(4,i=>b.plant('shrub','leaf','#6a9a4c',(i-1.5)*(w-wing)/4.6,.2,2.4,1.5,1.0,1.4,i));b.box('metalroof','#a9b0b1',1,.05,-1.5,3,1.3,2)})
  // Entrance.
  b.within(-wing/2,0,d/2-2.2,0,()=>{b.all(()=>b.box('paint',o.trim,0,3.3,1.9,7,.3,4.4));for(const s of both)b.post('paint','#e9ece8',s*3.1,0,3.7,.26,3.3,{sides:10});b.box('paint','#33434a',0,0,.1,4.2,3,.14);for(const s of both)b.glass(s*1.0,.05,.14,1.85,2.8,.08,{lit:o.lit});b.box('lamp',o.lit?'#fff0d0':'#8d8777',0,3.24,2.4,3,.06,.4);b.box('concrete','#c4beb2',0,0,2.4,8,.05,5);if(o.lit)b.lamplight(0,2.8,6,'#ffd9a0',.07)})
  shrubs(b,-w/2+.2,-wing/2-4,d/2-1.6,{n:2});b.solid(tx,-1,wing,d);b.solid(-wing/2,-1.6,w-wing,d-1.2)
}),
block('apartment block','buildings','Homes stacked up high, each with a balcony and flowers.',
  {color:'#d7a98a',trim:'#f1eadb',balcony:'#3d5a5c',floors:5,width:15,sign:'',lit:true},(b,o)=>{
  const w=number(o.width,9,20,15),f=Math.round(number(o.floors,2,8,5)),d=9,F=3.1,g=3.6,h=g+(f-1)*F,n=Math.max(2,Math.round(w/3.7)),bay=w/n
  const front=[]
  for(let i=1;i<f;i++)range(n,k=>front.push({x:(k+.5-n/2)*bay,y:g+(i-1)*F+.1,w:2.1,h:2.4,across:2,up:1,sill:false,casing:0}))
  const plainSide=rows({len:d,floors:f-1,storey:F,n:2,w:1.2,h:1.5,sill:g+.9,...simple}),shopw=(w-3)/2-.5
  shell(b,{w,d,h,kind:'stucco',color:o.color,trim:o.trim,lit:o.lit,front:[...front,{x:0,y:0,w:2.1,h:2.6,type:'door',door:o.balcony,head:true},...both.map(s=>({x:s*(1.5+shopw/2),y:0,w:shopw,h:2.9,type:'shop',across:Math.max(2,Math.round(shopw/2)),trim:o.balcony}))],left:plainSide,right:plainSide,back:rows({len:w,floors:f-1,storey:F,n:Math.min(n,3),w:1.3,h:1.5,sill:g+.9,...simple})})
  b.within(0,0,d/2,0,()=>{b.box('limestone',o.trim,0,g-.35,.04,w+.1,.3,.22)
    for(let i=1;i<f;i++)range(n,k=>{
      const x=(k+.5-n/2)*bay,y=g+(i-1)*F,c=(i*3+k)%4
      b.box('paint',o.trim,x,y-.1,.75,bay*.8,.16,1.5);b.box('clear','#fff',x,y+.12,1.45,bay*.8-.06,.9,.03);b.box('paint',o.balcony,x,y+1.0,1.45,bay*.8,.07,.1)
      for(const s of both){b.box('paint',o.balcony,x+s*(bay*.4-.03),y+.06,1.45,.06,1,.06);b.box('paint',o.balcony,x+s*(bay*.4-.03),y+1.0,.75,.06,.07,1.4)}
      if(c===(i%2?0:3)&&i<5){b.box('paint','#a5623f',x+(c?.6:-.6),y+.06,1.15,.8,.3,.32);b.plant('shrub','leaf','#5b8a42',x+(c?.6:-.6),y+.3,1.15,1,.55,.5,k+i)}
    })
  })
  flatRoof(b,{w,d,y:h,kind:'stucco',color:o.color,cap:o.trim,lip:.8});b.all(()=>b.box('stucco',o.trim,-w*.22,h,-1.5,3,2.4,3));b.post('wood','#8a5d3a',w*.22,h+1.4,-1.4,2.2,2.1,{sides:14});b.post('paint','#6d5038',w*.22,h+3.5,-1.4,2.4,.6,{top:.05,sides:14});for(const s of both)for(const j of both)b.box('paint',iron,w*.22+s*.7,h,-1.4+j*.7,.1,1.4,.1)
  if(o.sign)b.sign(o.sign,0,g-.38+.02,d/2+.17,Math.min(6,w-2),.3,{back:o.trim,ink:o.balcony,line:false});for(const s of both){wallLamp(b,s*1.32,2.2,d/2+.02,o.lit);pot(b,s*1.55,d/2+.6)}
  b.solid(0,0,w,d)
},{also:['flats','apartment','apartment building']}),
block('glass skyscraper','buildings','A shining glass tower. Give it as many floors as you like, up to 45.',
  {color:'#3b6f86',frame:'#dfe5e4',floors:24,width:14,sign:'',crown:'#7fe3d4',lit:true},(b,o)=>{
  const w=number(o.width,10,24,14),f=Math.round(number(o.floors,6,45,24)),F=3.3,g=5.2,d=w*.86
  b.box('paving','#b7b1a5',0,0,0,w+4,.08,d+4)
  // Three stages, each a little slimmer than the last.
  const cut=[Math.round(f*.5),Math.round(f*.82),f],scale=[1,.86,.7]
  let from=0,y=g
  // Lobby.
  b.box('concrete','#6f7678',0,0,0,w*.55,g,d*.55);for(const [ry,len,z] of [[0,w,d/2],[PI,w,d/2],[PI/2,d,w/2],[-PI/2,d,w/2]])b.within(0,0,0,ry,()=>{b.glass(0,.1,z-1.2,len-2.4,g-.5,.08,{lit:o.lit,far:false,tint:o.color});const n=Math.round(len/3.5);range(n+1,i=>b.box('paint',o.frame,(i/n-.5)*(len-.6),0,z-.3,.5,g,.5))})
  b.far(()=>b.box('pane',o.color,0,0,0,w-2,g,d-2));b.box('paint',o.frame,0,3.1,d/2+.2,4.4,.22,3);b.box('lamp',o.lit?'#fff0d0':'#8d8777',0,3.05,d/2+.5,3,.05,.3);if(o.lit)b.lamplight(0,d/2+1,7,'#ffd9a0',.11)
  range(3,k=>{
    const ww=w*scale[k],dd=d*scale[k],n=cut[k]-from,h=n*F
    b.box('paint','#22343c',0,y,0,ww-.5,h,dd-.5)
    range(n,i=>b.box('paint',o.frame,0,y+i*F-.18,0,ww+.06,.36,dd+.06))
    for(const [ry,len,z] of [[0,ww,dd/2],[PI,ww,dd/2],[PI/2,dd,ww/2],[-PI/2,dd,ww/2]])b.within(0,y,0,ry,()=>{
      range(n,i=>b.glass(0,i*F+.18,z-.1,len-.1,F-.36,.08,{lit:o.lit,far:false,tint:o.color}))
      const m=Math.max(3,Math.round(len/2.4));range(m+1,i=>b.box('paint',o.frame,(i/m-.5)*len,0,z+.08,.12,h,.26))
    })
    b.far(()=>{range(Math.ceil(n/3),i=>{const t=Math.min(n-i*3,2)*F;b.box('pane',o.color,0,y+i*3*F,0,ww,t,dd);if(n-i*3>2)b.box('paint',darker(o.color),0,y+(i*3+2)*F,0,ww-.05,F,dd-.05)})})
    y+=h;from=cut[k];b.all(()=>b.box('paint',o.frame,0,y-.18,0,ww+.3,.5,dd+.3))
    // Trees where the tower steps back.
    if(k<2){const nw=w*scale[k+1];range(3,i=>{const x=(i-1)*ww/3.4;b.plant('shrub','leaf',i%2?'#6a9a4c':'#547f3f',x,y+.3,dd/2-(dd-d*scale[k+1])/4,1.5,1.4,.9,i)});for(const s of both)b.plant('shrub','leaf','#5f9048',s*(nw/2+(ww-nw)/4),y+.3,0,.9,1.3,1.9,s)}
  })
  const tw=w*.7,td=d*.7
  b.box('metalroof','#9aa3a6',0,y+.3,0,tw*.5,1.6,td*.5);for(const s of both){b.box('lamp',o.lit?o.crown:'#6b7779',0,y+.35,s*(td/2+.05),tw+.1,.16,.12);b.box('lamp',o.lit?o.crown:'#6b7779',s*(tw/2+.05),y+.35,0,.12,.16,td+.1)}
  b.all(()=>b.post('paint',o.frame,0,y+1.8,0,.4,f*.3+3,{top:.15,sides:8}));b.ball('lamp','#ff6a4d',0,y+5+f*.3,0,.4,.4,.4,8)
  if(o.sign)for(const s of [0,PI])b.within(0,y+.6,0,s,()=>{b.sign(o.sign,0,0,td/2+.12,tw*.86,1.7,{back:'#22343c',ink:o.crown,line:false});b.box('paint','#22343c',0,-.05,td/2,tw*.88,1.8,.16)})
  b.solid(0,0,w,d,6)
},{also:['skyscraper','tower block','office tower','tower']}),
block('warehouse','buildings','A big workshop with a zigzag roof, roller doors and a yard lamp.',
  {color:'#7f979b',trim:'#e6dfcf',door:'#d98b36',sign:'WORKSHOP',width:16,length:12,open:false,lit:true},(b,o)=>{
  const w=number(o.width,10,30,16),d=number(o.length,8,24,12),h=5,n=Math.max(1,Math.floor((w-2.6)/5)),gx=i=>-w/2+.4+(w-2.8)*(i+.5)/n
  b.box('concrete','#a9a498',0,0,0,w+.2,.12,d+.2);b.box('brick','#a3604a',0,.12,0,w+.06,.9,d+.06)
  shell(b,{w,d,y:.12,h:h-.12,kind:'metalroof',color:o.color,trim:o.trim,lit:o.lit,corner:o.trim,front:[...range2(n,i=>({x:gx(i),y:0,w:3.8,h:3.7,type:'garage',door:o.door,casing:.16})),{x:w/2-1.4,y:0,w:1.5,h:2.45,type:'door',door:darker(o.color)}],left:rows({len:d,n:3,w:2,h:1.1,sill:2.7,across:3}),right:rows({len:d,n:3,w:2,h:1.1,sill:2.7,across:3}),back:rows({len:w,n:3,w:2,h:1.1,sill:2.7,across:3})})
  range(n,i=>{b.box('concrete','#b9b2a5',gx(i),0,d/2+1.5,4.2,.06,3);for(const s of both)b.box('paint','#e8b83a',gx(i)+s*2.15,0,d/2+.35,.2,1,.2)})
  // Teeth with glass on their steep side.
  const teeth=Math.max(2,Math.round(w/4.6)),tw=w/teeth,th=2
  range(teeth,i=>{const x=-w/2+tw*(i+.5);b.all(()=>b.shape('metalroof',o.color,extrude([[-tw/2,0],[tw/2,0],[-tw/2,th]],d-.3),x,h,0))
    b.all(()=>b.box('metalroof',darker(o.color),x+.05,h+th/2-.03,0,Math.hypot(tw,th)+.2,.1,d+.5,0,0,-Math.atan2(th,tw)));b.within(x-tw/2,h,0,-PI/2,()=>{b.box('paint',o.trim,0,.0,.02,d-.1,th,.06);b.glass(0,.25,.04,d-.7,th-.5,.06,{lit:o.lit,far:false});range(5,k=>b.box('paint',o.trim,(k-2)*(d-.7)/5,.25,.09,.07,th-.5,.05))})})
  b.box('paint',o.trim,0,h-.5,d/2+.04,w+.1,.5,.12);b.box('paint','#2f3a3c',-1,h-.42+.2,d/2+.12,Math.min(8,w-4),1.2,.12);b.sign(o.sign,-1,h-.36+.2,d/2+.19,Math.min(8,w-4)-.2,1.08,{back:'#2f3a3c',ink:'#ffdf9b',font:'plain'})
  // Pipes, crates and a hook.
  b.post('metalroof','#b4bbbb',w/2-1.1,h,-d/2+1.6,.6,3.4,{sides:12});b.post('paint','#7d8587',w/2-1.1,h+3.4,-d/2+1.6,.9,.3,{top:.2,sides:12});b.post('metalroof','#b4bbbb',w/2+.28,.1,-1,.4,h-.3,{sides:10})
  for(const [x,y,s] of [[0,0,1.1],[1.05,0,.9],[.4,1.1,.8]])b.within(-w/2+.8+x*1.05,y,d/2+.75,x*.2,()=>{b.box('wood','#b98a58',0,0,0,s,s,s);for(const q of both){b.box('wood','#94683f',0,q>0?s-.1:0,s/2,s+.03,.1,.05);b.box('wood','#94683f',q*(s/2-.04),0,s/2,.1,s,.06)}})
  for(const s of range2(n,i=>i))wallLamp(b,gx(s),4.05,d/2+.05,o.lit)
  if(o.lit)b.lamplight(gx(0),d/2+1.4,6);b.solid(0,0,w,d);b.solid(-w/2+1.4,d/2+.75,2.6,1.2,2)
},{also:['workshop','factory','garage']})]
function range2(n,fn){return Array.from({length:n},(_,i)=>fn(i))}
