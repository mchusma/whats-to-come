import {PI,both,range,block,number,wall,gable,hip,flatRoof,rail,extrude,archway,column,darker} from './kit-buildings-parts.js'

// Plain pieces to build anything with. Lengths are free, so they always meet.
// Raise one with y. A storey is 3 high.
const kinds='kind: siding, brick, stucco, wood, limestone, drystone, concrete or paint'
const t=.24,sides={color:'#e3d9c3',kind:'siding',inside:'#f0e4ca',trim:'#f3ecdc',length:4,height:3}
// Walls sit on their own middle line.
const stand=(b,o,holes,more={})=>b.within(0,0,t/2,0,()=>wall(b,{len:number(o.length,.5,40,4),h:number(o.height,.5,12,3),t,kind:o.kind,color:o.color,inside:{color:o.inside},trim:o.trim,holes,lit:o.lit!==false,...more}))
const skins=['siding','brick','stucco','wood','limestone','drystone','concrete','paint','metalroof','teak','steel']
const safe=(k,or)=>skins.includes(k)?k:or
export const modular=[
block('wall','buildings','A plain wall, any length and height. '+kinds,{...sides},(b,o)=>{o.kind=safe(o.kind,'siding');stand(b,o,[]);b.solid(0,0,number(o.length,.5,40,4),t,number(o.height,.5,12,3))}),
block('window wall','buildings','A wall with windows. windows says how many.',{...sides,windows:1,window:1.4,shutters:'',flowers:false,lit:true},(b,o)=>{
  o.kind=safe(o.kind,'siding');const len=number(o.length,1.6,40,4),n=Math.round(number(o.windows,1,16,1)),w=Math.min(number(o.window,.5,4,1.4),len/n-.4),h=Math.min(1.5,number(o.height,1.8,12,3)-1.2)
  stand(b,{...o,length:len},Array.from({length:n},(_,i)=>({x:(i+.5-n/2)*len/n,y:.9,w,h,clear:true,head:true,across:Math.max(1,Math.round(w/.7)),shutters:o.shutters||undefined,box:o.flowers||undefined})));b.solid(0,0,len,t)
},{also:['wall with window','wall with windows']}),
block('door wall','buildings','A wall with a door to walk through. open: false shuts it.',{...sides,door:'#d9694e',open:true,wide:1.6,lit:true},(b,o)=>{
  o.kind=safe(o.kind,'siding');const len=number(o.length,2,40,4),w=number(o.wide,1.4,Math.max(1.4,len-.6),1.6),h=number(o.height,2.7,12,3)
  stand(b,{...o,length:len,height:h},[{x:0,y:0,w,h:2.45,type:'door',door:o.door,open:!!o.open,head:true}]);if(o.open)for(const s of both)b.solid(s*(len/4+w/4),0,len/2-w/2,t);else b.solid(0,0,len,t)
},{also:['wall with door','doorway']}),
block('floor','buildings','A floor or a ceiling. Raise it with y for upstairs. walk: true makes it a deck to stand on, but then nobody can go under it. kind: teak, wood, paving, concrete or paint',{color:'#b08a63',kind:'teak',width:4,length:4,walk:false},(b,o)=>{const w=number(o.width,.5,60,4),d=number(o.length,.5,60,4);b.all(()=>b.box(['teak','wood','paving','concrete','paint','limestone','grass'].includes(o.kind)?o.kind:'teak',o.color,0,0,0,w,.06,d));b.box('paint',darker(o.color),0,-.12,0,w-.02,.12,d-.02);if(o.walk)b.walk(0,0,w,d,.06)},{walks:true,solids:()=>[],also:['platform','deck']}),
block('stairs','buildings','Steps going up and away from you, with a rail. They reach one storey.',{color:'#b08a63',trim:'#f3ecdc',kind:'wood',width:1.8,height:3,rail:true},(b,o)=>{
  const w=number(o.width,1,10,1.8),h=number(o.height,.3,12,3),n=Math.max(2,Math.round(h/.2)),run=.3,L=n*run,k=['wood','teak','limestone','concrete','drystone','brick','paint'].includes(o.kind)?o.kind:'wood',open=k==='wood'||k==='teak',z=i=>L/2-(i+.5)*run
  range(n,i=>open?(b.box(k,o.color,0,(i+1)*h/n-.07,z(i),w,.07,run+.04),b.box('paint',o.trim,0,i*h/n,z(i)+run/2-.02,w-.1,h/n-.05,.03)):b.box(k,o.color,0,0,z(i),w,(i+1)*h/n,run+.005))
  if(open)for(const s of both)b.bar('paint',o.trim,[s*w/2,-.02,L/2],[s*w/2,h-.12,-L/2],.07,.3)
  if(o.rail)for(const s of both){b.bar(open?k:'paint',open?o.color:o.trim,[s*w/2,1.05,L/2-.1],[s*w/2,h+1.0,-L/2+.1],.08,.09);const m=Math.max(2,Math.round(n/2));range(m,i=>{const u=(i+.5)/m;b.box('paint',o.trim,s*w/2,h*u,L/2-u*L,.045,1.0,.045)})
    for(const e of both)b.box('paint',o.trim,s*w/2,e>0?0:h-.05,e*(L/2-.08),.13,1.2,.13)}
  b.far(()=>b.shape('paint',o.color,extrude([[-L/2,0],[L/2,0],[-L/2,h]],w),0,0,0,0,-PI/2+PI));if(L>w)b.walk(0,0,w,L,[h,0]);else b.solid(0,-run/2,w+.1,L-run,h)
},{walks:true,also:['steps','staircase']}),
block('roof','buildings','A roof to put on walls with y: 3. style: gable, hip or flat',{color:'#8b5a48',kind:'shingle',style:'gable',wall:'#e3d9c3',trim:'#f3ecdc',width:8,length:6,pitch:.7},(b,o)=>{
  const w=number(o.width,1.5,40,8),d=number(o.length,1.5,40,6),k=['shingle','rooftile','metalroof'].includes(o.kind)?o.kind:'shingle',p=number(o.pitch,.15,2,.7),q={w,d,y:0,pitch:p,kind:k,color:o.color,trim:o.trim}
  if(o.style==='flat')flatRoof(b,{w:w+.3,d:d+.3,y:0,kind:'stucco',color:o.wall,cap:o.trim,lip:.5});else if(o.style==='hip')hip(b,q);else gable(b,{...q,wallColor:o.wall})
  if(o.style!=='flat')b.box('paint',o.trim,0,-.04,0,w-.05,.06,d-.05)
},{solids:()=>[]}),
block('column','buildings','A column to hold something up. kind: limestone, wood or paint',{color:'#e4dccb',kind:'limestone',height:3,width:.55},(b,o)=>{const h=number(o.height,1,20,3),r=number(o.width,.15,3,.55)/2;if(o.kind==='wood'||o.kind==='paint'){b.all(()=>b.box(o.kind,o.color,0,0,0,r*1.5,h,r*1.5));b.box('paint',darker(o.color),0,0,0,r*2,.2,r*2);b.box('paint',darker(o.color),0,h-.16,0,r*2,.16,r*2)}else column(b,0,0,h,{r,color:o.color,sides:18});b.solid(0,0,r*2.2,r*2.2,h)},{also:['pillar','post']}),
block('arch','buildings','An arch to walk through.',{color:'#d3c7b0',trim:'#e9e0cd',kind:'limestone',width:4,height:4.2,depth:1,opening:2.4},(b,o)=>{
  const w=number(o.width,2.2,20,4),h=number(o.height,2.8,16,4.2),d=number(o.depth,.3,12,1),g=Math.min(w-.6,number(o.opening,1.4,16,2.4)),top=Math.min(h-.35,Math.max(2.3,h-.8)),k=safe(o.kind,'limestone')
  b.shape(k,o.color,extrude([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],d,[archway(g,top,14)]));b.far(()=>b.shape('paint',o.color,extrude([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],d,[archway(g,top,5)])));b.box(k,o.trim,0,h,0,w+.3,.2,d+.3);b.shape(k,o.trim,extrude([...archway(g+.5,top+.25,14),[g/2,0],...archway(g,top,14).reverse(),[-g/2,0]],d+.12));b.box(k,o.trim,0,top-.12,0,.42,.5,d+.22)
  for(const s of both){b.box(k,o.trim,s*(w/4+g/4),0,0,w/2-g/2+.14,.3,d+.14);b.solid(s*(w/4+g/4),0,w/2-g/2,d,h)}
},{also:['archway']}),
block('fence','buildings','A fence. style: picket, rail, wall or iron',{color:'#f3ecdc',style:'picket',length:4,height:1.1},(b,o)=>{
  const L=number(o.length,.6,60,4),h=number(o.height,.4,4,1.1),n=Math.max(1,Math.round(L/2))
  if(o.style==='rail'){range(n+1,i=>b.box('wood',o.color,(i/n-.5)*(L-.14),0,0,.14,h+.12,.14));for(const y of [.35,.68,1])b.box('wood',o.color,0,y*h-.1,0,L,.13,.06)}
  else if(o.style==='wall'){b.all(()=>b.box('drystone',o.color,0,0,0,L,h-.1,.45));b.box('limestone','#cfc5b1',0,h-.1,0,L+.06,.12,.58)}
  else if(o.style==='iron'){range(n+1,i=>{b.box('paint',o.color,(i/n-.5)*(L-.12),0,0,.1,h+.1,.1);b.ball('paint','#c79a4b',(i/n-.5)*(L-.12),h+.16,0,.15,.15,.15,8)});for(const y of [.12,h-.22])b.box('paint',o.color,0,y,0,L,.05,.04);const m=Math.round(L/.16);range(m,i=>b.post('paint',o.color,(i+.5-m/2)*L/m,.05,0,.03,h,{sides:4}))}
  else{for(const y of [.25,h-.35])b.box('paint',o.color,0,y,-.04,L,.09,.05);const m=Math.max(2,Math.round(L/.19)),p=extrude([[-.065,0],[.065,0],[.065,h-.1],[0,h],[-.065,h-.1]],.03);range(m,i=>b.shape('paint',o.color,p,(i+.5-m/2)*L/m,.05,0));range(n+1,i=>b.box('paint',o.color,(i/n-.5)*(L-.12),0,-.05,.12,h+.08,.12))}
  if(o.style!=='wall')b.far(()=>b.box('paint',o.color,0,h*.3,0,L,h*.6,.04));b.solid(0,0,L,.3,h)
},{also:['picket fence','garden fence']})
]
