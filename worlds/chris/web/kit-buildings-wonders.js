import * as T from './vendor/three.js'
import {PI,both,range,block,number,wall,rows,shell,gable,hip,steps,wallLamp,rail,shrubs,extrude,archway,lathe,darker,archWindow,band,column,flagPole,sweep,skin} from './kit-buildings-parts.js'

// Landmarks, farm machines, crossings and things from far away.
const iron='#2f3638'
export const wonders=[
block('stadium','buildings','A big oval stadium. Walk in through the gate and onto the pitch.',
  {color:'#e4e0d6',seats:'#2f7f94',second:'#e8a93c',width:58,sign:'STADIUM',lit:true},(b,o)=>{
  const w=number(o.width,40,90,58),rx=w/2-10,rz=rx*.74,a=.2,n=44,to=PI*2-a,ring=(profile,kind,color,k=n)=>b.shape(kind,color,sweep(profile,{rx,rz,n:k,from:a,to}))
  b.all(()=>b.post('grass','#6fa24a',0,-.08,0,rx*2+1,.1,{d:rz*2+1,sides:32}));b.post('paint','#b5583e',0,-.06,0,rx*2+.5,.1,{d:rz*2+.5,sides:32});b.post('grass','#74a84c',0,-.03,0,rx*2-4,.1,{d:rz*2-4,sides:32})
  const px=rx*1.15,pz=rz*1.02,line=(x,z,ww,dd)=>b.box('paint','#f4f1e6',x,.07,z,ww,.012,dd)
  for(const s of both){line(0,s*pz/2,px,.14);line(s*px/2,0,.14,pz);line(s*(px/2-px*.13),0,.12,pz*.5);for(const j of both)line(s*(px/2-px*.065),j*pz*.25,px*.13,.12)
    b.within(s*(px/2+.1),0,0,s*PI/2,()=>{for(const j of both)b.post('paint','#fff',j*1.9,0,0,.12,2.4,{sides:6});b.box('paint','#fff',0,2.36,0,3.9,.12,.12);b.box('clear','#fff',0,0,.7,3.8,2.3,.02)})}
  line(0,0,.12,pz);b.shape('paint','#f4f1e6',lathe([[pz*.17+.13,0],[pz*.17,0]],24),0,.085,0)
  // Seats rise in two colours; the walkway between them is where people run.
  const low=.9,step=(from,y,k)=>Array.from({length:k*2+1},(_,i)=>[from+Math.ceil(i/2)*.0+Math.floor((i+1)/2)*.95,y+Math.floor(i/2)*.55])
  ring([[.6,0],[.6,low]],'concrete','#c9c4b8');ring(step(.6,low,5),'paint',o.seats,32);ring([[5.35,low+2.75],[6.4,low+2.75],[6.4,low+3.6]],'concrete','#c9c4b8');ring(step(6.4,low+3.6,4),'paint',o.second,32)
  const top=low+3.6+2.2
  b.all(()=>b.shape('concrete',o.color,sweep([[10.2,0],[10.2,top+1.2],[9.8,top+1.2],[9.8,top]],{rx,rz,n:level(b)?14:n,from:a,to})))
  b.far(()=>b.shape('paint',o.seats,sweep([[.6,low],[10,top]],{rx,rz,n:12,from:a,to})))
  // Ribs outside and the white roof ring they hold up.
  const N=26;range(N,i=>{const q=a+.06+(to-a-.12)*i/(N-1),x=Math.sin(q),z=Math.cos(q);b.bar('paint','#f4f2ea',[(rx+11.6)*x,0,(rz+11.6)*z],[(rx+10.4)*x,top+4.6,(rz+10.4)*z],.34,.5);b.bar('paint','#f4f2ea',[(rx+10.4)*x,top+4.4,(rz+10.4)*z],[(rx+4.4)*x,top+5.5,(rz+4.4)*z],.2,.26);if(i%2)b.box(o.lit?'lamp':'paint','#fff0d2',(rx+4.8)*x,top+5.05,(rz+4.8)*z,.9,.2,.5,0,q)})
  b.all(()=>b.shape('paint','#f4f2ea',sweep(level(b)?[[11,top+4.5],[4.2,top+5.7],[11,top+4.4]]:[[11,top+4.55],[7.6,top+5.35],[4.2,top+5.7],[4.2,top+5.5],[7.6,top+5.1],[11,top+4.3]],{rx,rz,n:level(b)?12:36,from:a,to})))
  // A coloured belt, a long window and banners, so the outside is worth walking round.
  ring([[10.34,1.0],[10.34,2.0]],'paint',o.second,36);ring([[10.3,top-1.9],[10.3,top-.5]],o.lit?'pane':'paint','#2f5b6c',36);for(const y of [top-2,top-.5])ring([[10.42,y],[10.42,y+.14]],'paint','#f4f2ea',36)
  range(10,i=>{const q=a+.3+(to-a-.6)*i/9;b.within((rx+10.25)*Math.sin(q),0,(rz+10.25)*Math.cos(q),q,()=>{b.box('paint','#39474c',0,0,.05,3,2.9,.2);b.box(o.lit?'lamp':'paint','#ffdca0',0,3.0,.1,2.6,.14,.2)})})
  // Gate.
  const gx=(rx+5.4)*Math.sin(a),gz=(rz+10.3)*Math.cos(a)
  for(const s of both){b.box('concrete',o.color,s*(gx+.35),0,(rz+5.4)*Math.cos(a),.7,top+.8,10.4,0,s*.06);b.box('paint',o.seats,s*(gx+1.2),0,gz+.6,2.2,top+2.2,1.6);flagPole(b,s*(gx+1.2),top+2.2,gz+.6,3,s>0?o.second:o.seats)}
  b.all(()=>b.box('paint',o.seats,0,top-1.2,gz+.6,gx*2+4,2.4,1.5));b.sign(o.sign,0,top-1.0,gz+1.4,gx*2+1.6,2,{back:o.seats,ink:'#fff6df',font:'plain',line:false})
  range(18,i=>{const q=a+.14+(to-a-.28)*i/17,x=Math.sin(q),z=Math.cos(q);b.within((rx+5.6)*x,0,(rz+5.6)*z,Math.atan2(x*rz,z*rx),()=>b.solid(0,0,(PI*2*(rx+rz)/2+30)/18,9.6,9))});if(o.lit)b.lamplight(0,0,rz*2,'#fff0d2',.1)
},{also:['arena','football stadium','soccer stadium']}),
block('lighthouse','buildings','A tall striped lighthouse. Its beam sweeps the sea all night.',
  {color:'#f2eee4',stripe:'#c23a30',roof:'#a5322a',height:20,lit:true},(b,o)=>{
  const H=number(o.height,10,40,20),r0=H*.135+.6,r1=r0*.6,at=t=>r0+(r1-r0)*t,n=Math.max(4,Math.round(H/3.4))
  b.all(()=>b.post('drystone','#9d9486',0,0,0,r0*2+2.2,.7,{top:.94,sides:18}))
  range(n,i=>b.all(()=>b.post('paint',i%2?o.stripe:o.color,0,.7+i*(H-.7)/n,0,at(i/n)*2,(H-.7)/n,{top:at((i+1)/n)/at(i/n),sides:22,open:true})))
  // Door, small windows up the stair, gallery.
  b.within(0,.7,r0-.12,0,()=>{b.box('stucco',o.color,0,0,0,2.2,3,.9);b.shape('paint','#2f5b57',extrude(archway(1.5,2.4,8),.08),0,0,.46);b.shape('paint',o.color,extrude([[-1.05,0],[1.05,0],[1.05,2.85],[-1.05,2.85]],.12,[archway(1.5,2.4,8)]),0,0,.5);b.all(()=>b.box('shingle',o.roof,0,3,.05,2.6,.16,1.3,.12));wallLamp(b,-.93,1.7,.56,o.lit)});b.within(0,0,0,0,()=>steps(b,r0+.35,.7,2,{kind:'limestone',color:'#c9c0ae',n:4}))
  range(n-2,i=>{const t=(i+1.4)/n,q=[0,.9,-.8,.3][i%4];b.within(0,t*H,0,q,()=>{b.box('paint',o.color,0,-.15,at(t)-.05,.95,1.4,.2);b.glass(0,0,at(t)+.05,.62,1.1,.06,{lit:o.lit})})})
  b.post('paint',darker(o.color),0,H-.35,0,r1*2,.4,{top:1.4,sides:20});b.all(()=>b.post('paint',iron,0,H,0,r1*2+2.2,.16,{sides:20}))
  const g=r1+1;range(16,i=>b.box('paint','#e9e5da',g*Math.sin(i*PI/8),H+.16,g*Math.cos(i*PI/8),.06,1,.06));for(const y of [.6,1.1])b.shape('paint','#e9e5da',lathe([[g-.03,0],[g+.03,0],[g+.03,.05],[g-.03,.05],[g-.03,0]],24),0,H+y,0)
  // The lantern room.
  const lr=r1*.72;b.post('paint',o.stripe,0,H+.16,0,lr*2+.2,.7,{sides:12});b.post('clear','#fff',0,H+.86,0,lr*2,1.9,{sides:12,open:true});range(12,i=>b.box('paint',iron,lr*Math.sin(i*PI/6),H+.86,lr*Math.cos(i*PI/6),.07,1.9,.07));b.post('paint',iron,0,H+.86,0,.5,.5,{sides:10})
  b.all(()=>b.ball('lamp',o.lit?'#fff0c0':'#d8d2be',0,H+1.85,0,.95,1.2,.95,12));b.all(()=>b.shape('paint',o.roof,lathe([[lr+.45,0],[lr+.35,.2],[lr*.55,.95],[.16,1.35],[0,1.4]],level(b)?5:16),0,H+2.76,0));b.ball('paint',o.roof,0,H+4.25,0,.4,.4,.4,8);b.box('paint',iron,0,H+4.3,0,.05,1.1,.05)
  if(o.lit)b.turning(0,H+1.85,0,'y',t=>t*.6,()=>{for(const s of both){const long=46;b.shape('beam','#ffe9b8',fade(lathe([[.35,0],[1,6],[2,16],[3.2,30],[4.4,long]],14),long),0,0,0,0,0,s*(PI/2+.03))}})
  // The keeper's cottage.
  b.within(r0+3.4,0,-.6,0,()=>{b.box('drystone','#9d9486',0,0,0,4.7,.4,4.1);shell(b,{w:4.6,d:4,y:.4,h:2.6,kind:'stucco',color:o.color,trim:o.stripe,lit:o.lit,front:[{x:-1.0,y:0,w:1.4,h:2.2,type:'door',door:'#2f5b57'},{x:1.1,y:.8,w:1.1,h:1.1,box:true}],right:[{x:0,y:.8,w:1.1,h:1.1}]});const top=gable(b,{w:4.6,d:4,y:3,pitch:.75,color:o.roof,wallKind:'stucco',wallColor:o.color,trim:o.color,over:.35});b.box('stucco',o.color,1.5,3.6,-.4,.7,top-3,.7)})
  b.solid(0,0,r0*1.9,r0*1.9,9);b.solid(r0+3.4,-.6,4.7,4.1)
},{moves:true}),
block('windmill','buildings','A stone windmill with great turning sails.',
  {color:'#e9dfc9',roof:'#6d4a35',sails:'#f3ead6',height:11,speed:1,lit:true},(b,o)=>{
  const H=number(o.height,8,18,11),r=H*.27,top=r*.62,v=number(o.speed,0,6,1)
  b.all(()=>b.post('drystone','#a79c89',0,0,0,r*2.12,1.3,{top:.97,sides:16}));b.all(()=>b.post('stucco',o.color,0,1.2,0,r*2,H-1.2,{top:.62,sides:16}));b.post('wood','#7d5a3a',0,H-.25,0,top*2+.35,.35,{sides:16})
  b.within(0,0,r-.32,0,()=>{b.box('stucco',o.color,0,0,-.2,2.3,3,1);b.box('wood','#7d5a3a',0,0,.32,1.6,2.5,.08);for(const s of both)b.box('wood','#5f432c',s*.88,0,.35,.16,2.6,.12);b.box('wood','#5f432c',0,2.55,.35,2.0,.18,.14);for(const y of [.5,1.8])b.box('paint',iron,0,y,.38,1.5,.1,.03);wallLamp(b,1.02,1.9,.3,o.lit)})
  for(const [q,y] of [[.55,.42],[-.6,.62],[1.7,.5],[-1.7,.45]]){const t=(y*H-1.2)/(H-1.2),R=r+(top-r)*t;b.within(0,y*H,0,q,()=>{b.box('wood','#7d5a3a',0,-.14,R-.02,1.05,1.4,.2);b.glass(0,0,R+.08,.72,1.05,.06,{lit:o.lit});b.box('wood','#7d5a3a',0,.5,R+.13,.72,.05,.03)})}
  // Thatched cap, shaft and four lattice sails.
  b.all(()=>b.shape('shingle',o.roof,lathe([[top+.4,0],[top+.25,.35],[top*.72,1.35],[top*.3,2.0],[0,2.2]],14),0,H+.05,0));b.ball('paint','#c79a4b',0,H+2.35,0,.3,.3,.3,8);b.bar('wood','#5f432c',[0,H+.65,0],[0,H+.75,top+1.35],.42,0,8)
  const L=H*.72
  b.turning(0,H+.74,top+1.3,'z',t=>-t*.42*v+.35,()=>{b.ball('paint',iron,0,0,.1,.62,.62,.4,10);range(4,i=>b.within(0,0,0,0,()=>{
    b.box('wood','#6d4c31',0,0,0,.16,L,.16);b.box('canvas',o.sails,.62,L*.2,.03,.95,L*.77,.025);for(const x of [.6,1.12])b.box('wood','#80603f',x,L*.2,.07,.06,L*.78,.05);range(7,k=>b.box('wood','#80603f',.6,L*(.2+k*.128),.07,1.1,.05,.05));b.far(()=>b.box('paint',o.sails,.6,L*.18,0,1.1,L*.8,.06))},0,i*PI/2))})
  // Sacks and a millstone by the door.
  for(const [x,z] of [[-1.7,.5],[-2.1,1.0],[-1.45,1.05]])b.ball('canvas','#d9c49a',x,.38,r+z-.4,.6,.85,.55,9);b.shape('limestone','#b9ae99',lathe([[.18,0],[.75,0],[.75,.22],[.18,.22],[.18,0]],16),2.0,.75,r+.45,PI/2-.25);b.solid(0,0,r*1.85,r*1.85,9)
},{moves:true}),
block('greenhouse','buildings','A glass house full of plants. The door is open.',
  {color:'#eef1ec',plants:'#5f9a48',flowers:'#d9668a',width:7,length:11,lit:true},(b,o)=>{
  const w=number(o.width,5,12,7),d=number(o.length,6,16,11),h=2.6,rise=w*.36,F=(x,y,z,ww,hh,dd,rx=0,ry=0,rz=0)=>b.box('paint',o.color,x,y,z,ww,hh,dd,rx,ry,rz),dw=1.7
  b.box('gravel','#c2b8a4',0,0,0,w-.3,.03,d-.3)
  for(const s of both){b.box('brick','#a9634b',s*(w/2-.12),0,0,.24,.7,d);b.box('brick','#a9634b',s*(w/4+dw/4),0,d/2-.12,w/2-dw/2,.7,.24);b.box('clear','#fff',s*(w/2-.12),.7,0,.02,h-.7,d-.1);b.box('clear','#fff',s*(w/4+dw/4),.7,d/2-.12,w/2-dw/2,h-.7,.02);F(s*(w/2-.12),h-.08,0,.16,.14,d+.1);F(s*(w/2-.12),.68,0,.3,.07,d+.05)
    for(const j of both){F(s*(w/2-.12),0,j*(d/2-.12),.18,h,.18)}F(s*dw/2,0,d/2-.12,.12,h,.14)}
  b.box('brick','#a9634b',0,0,-d/2+.12,w,.7,.24);b.box('clear','#fff',0,.7,-d/2+.12,w-.1,h-.7,.02)
  const n=Math.max(3,Math.round(d/1.4)),a=Math.atan2(rise,w/2),long=Math.hypot(rise,w/2)
  range(n+1,i=>{const z=(i/n-.5)*(d-.2);for(const s of both){F(s*(w/2-.12),.7,z,.07,h-.7,.07);b.bar('paint',o.color,[s*(w/2-.1),h,z],[0,h+rise,z],.07,.09)}})
  for(const s of both)b.box('clear','#fff',s*w/4,h+rise/2-.01,0,long,.02,d,0,0,-s*a);F(0,h+rise-.05,0,.16,.16,d+.1);b.far(()=>{b.box('paint','#a9c3bd',0,0,0,w,h,d);b.shape('paint','#bcd3cd',extrude([[-w/2,0],[w/2,0],[0,rise]],d),0,h,0)})
  for(const s of both){b.shape('clear','#fff',extrude([[-w/2,0],[w/2,0],[0,rise]],.02),0,h,s*(d/2-.12));F(0,h-.06,s*(d/2-.12),w,.12,.12);F(0,h,s*(d/2-.12),.07,rise,.07)}
  range(5,k=>{if(k!==2)F((k-2)*w/5,.7,-d/2+.12,.07,h-.7,.07)});F(0,2.4,d/2-.12,dw,.1,.1)
  b.within(-dw/2,.03,d/2-.1,-2.0,()=>{for(const s of both)F(dw/2+s*(dw/2-.06),0,0,.1,2.3,.06);for(const y of [0,1,2.2])F(dw/2,y,0,dw-.1,.1,.06);b.box('clear','#fff',dw/2,0,0,dw-.1,2.25,.015)})
  // Benches of pots, tomatoes on canes, hanging baskets.
  const m=Math.max(3,Math.round((d-2)/1.35))
  for(const s of both){b.box('wood','#a5764a',s*(w/2-.95),.72,-.2,1.2,.07,d-1.5);range(3,i=>b.box('wood','#80603f',s*(w/2-.95),0,-.2+(i-1)*(d-2)/2,1,.72,.1))
    range(m,i=>{const z=-.2+(i+.5-m/2)*(d-1.7)/m,x=s*(w/2-.95),k=(i+(s>0?1:0))%3
      b.post('paint','#b0694a',x,.79,z,.4,.34,{top:1.25,sides:9});if(k===0){b.plant('shrub','leaf',o.plants,x,1.0,z,.95,.85,.95,i);b.plant('blossom','paint',o.flowers,x,1.02,z,.95,.9,.95,i)}else if(k===1){b.plant('blades','leaf','#86a85a',x,1.1,z,1,1.1,1,i)}else{b.plant('shrub','leaf',darker(o.plants),x,1.0,z,.7,1.35,.7,i);range(5,q=>b.ball('paint','#d2432f',x+Math.sin(q*2.4)*.3,1.35+q*.17,z+Math.cos(q*2.4)*.3,.15,.15,.15,6))}})}
  range(2,i=>{const z=(i-.5)*d*.45;b.box('paint',iron,0,h+rise-1.1,z,.02,1.05,.02);b.post('wood','#80603f',0,h+rise-1.4,z,.4,.3,{top:1.3,sides:8});b.plant('shrub','leaf',o.plants,0,h+rise-1.45,z,.95,.6,.95,i)})
  b.box(o.lit?'lamp':'paint','#ffdca0',0,h+rise-.3,0,.1,.08,d*.7);if(o.lit){b.lamplight(0,0,7,'#ffc887',.05);b.lamplight(0,d/2+1,4)}
  for(const s of both){b.solid(s*(w/2-.8),0,1.6,d,2);b.solid(s*(w/4+dw/4),d/2-.12,w/2-dw/2,.3,2)}b.solid(0,-d/2+.12,w,.3,2)
},{also:['glass house','conservatory']}),
block('space base dome','buildings','A dome from another planet with an airlock, a dish and solar wings.',
  {color:'#eceef0',accent:'#e0793a',glow:'#7fe3d4',width:13,sign:'BASE 1',lit:true},(b,o)=>{
  const r=number(o.width,8,24,13)/2,ico=new T.IcosahedronGeometry(1,2).attributes.position,faces=[]
  for(let i=0;i<ico.count;i+=3)faces.push([0,1,2].map(k=>[ico.getX(i+k),ico.getY(i+k),ico.getZ(i+k)]))
  b.all(()=>b.post('paint',darker(o.color),0,0,0,r*2+.7,.7,{top:.97,sides:24}));b.post(o.lit?'lamp':'paint',o.lit?o.glow:'#6b7779',0,.66,0,r*2+.42,.1,{sides:24})
  // Panels by hand: most are white, a few are windows.
  const seen=new Set(),k=.965
  faces.forEach((f,i)=>{
    const c=[0,1,2].map(j=>(f[0][j]+f[1][j]+f[2][j])/3);if(Math.max(...f.map(p=>p[1]))<.02)return
    const g=new T.BufferGeometry(),q=f.map(p=>p.map((v,j)=>(c[j]+(v-c[j])*k)*r)),lowGlass=c[1]>.18&&c[1]<.62&&(i*7)%5<2
    g.setAttribute('position',new T.Float32BufferAttribute(q.flat().map((v,j)=>j%3===1?Math.max(0,v):v),3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,2].flatMap(()=>lowGlass?[c[0]/Math.hypot(c[0],c[2]),0,c[2]/Math.hypot(c[0],c[2])]:c),3));g.setAttribute('uv',new T.Float32BufferAttribute([.2,.2,.8,.2,.5,.8],2))
    b.near(()=>b.shape(lowGlass?(o.lit?'pane':'varnish'):'paint',lowGlass?'#2f6f80':(i*11)%17===0?o.accent:o.color,g,0,.7,0))
    for(const [p,s] of [[0,1],[1,2],[2,0]]){const A=f[p],B=f[s],id=[A,B].map(v=>v.map(n=>n.toFixed(2)).join()).sort().join('/');if(seen.has(id)||(A[1]<.01&&B[1]<.01))continue;seen.add(id);b.bar('paint','#aab3b8',A.map((v,j)=>Math.max(j===1?0:-9,v)*r+(j===1?.7:0)),B.map((v,j)=>Math.max(j===1?0:-9,v)*r+(j===1?.7:0)),.12,0,3)}
  })
  b.far(()=>b.ball('paint',o.color,0,.7,0,r*1.94,r*1.94,r*1.94,7))
  // Airlock.
  b.within(0,0,r*.93,0,()=>{b.all(()=>b.shape('paint',o.color,extrude(archway(3.2,3.3,level(b)?4:10),2.6),0,0,.7));for(const z of [.1,1.2,2.05])b.shape('paint',o.accent,extrude([...archway(3.5,3.45,10),[1.6,0],...archway(3.2,3.3,10).reverse(),[-1.6,0]],.2),0,0,z)
    b.shape('paint','#59656c',extrude(archway(2.3,2.75,10),.08),0,.05,2.03);b.box('paint','#39444a',0,.05,2.09,.06,2.6,.04);for(const s of both){b.box('pane','#2f6f80',s*.55,1.45,2.09,.6,.5,.04);b.box('paint',o.accent,s*.55,.75,2.09,.8,.12,.04);b.box(o.lit?'lamp':'paint',o.glow,s*1.36,1.5,2.05,.12,.7,.1)}
    b.sign(o.sign,0,3.62,1.95,2.6,.6,{back:'#39444a',ink:o.glow,line:false});b.box('paint','#39444a',0,3.55,1.86,2.8,.74,.14);b.box('steel','#a4adb1',0,0,3.1,3,.08,2);if(o.lit)b.lamplight(0,3.4,5,o.glow,.1)})
  // Dish, mast, solar wings, tanks.
  b.within(-r*.55,r*.98,-r*.2,0,()=>{b.post('paint','#aab3b8',0,0,0,.24,1.5,{sides:8});b.shape('paint',o.color,lathe([[0,0],[.7,.12],[1.25,.42],[1.5,.75],[1.45,.75],[1.2,.5],[.65,.2],[0,.08]],16),0,1.6,.1,.8,-.3,0);b.bar('paint','#aab3b8',[0,1.65,.1],[-.35,2.5,1.0],.06);b.ball('paint',o.accent,-.35,2.5,1,.24,.24,.24,8)});b.box('paint','#aab3b8',r*.3,r*1.55,-r*.3,.08,3.2,.08);b.ball('lamp','#ff6a4d',r*.3,r*1.55+3.3,-r*.3,.22,.22,.22,8)
  for(const s of both)b.within(s*(r+2.7),0,-1,0,()=>{b.post('paint','#aab3b8',0,0,0,.22,2.2,{sides:8});b.all(()=>b.box('solar','#1b2f55',0,2.2,0,3.6,.08,2.2,.6));b.box('paint','#dfe3e5',0,2.13,-.02,3.75,.06,2.35,.6);b.solid(0,0,1,1)})
  for(const s of both){b.all(()=>b.ball('paint',s>0?o.accent:o.color,s*1.0-r*.75,1.1,-r-.6,1.7,1.7,1.7,12));b.bar('paint','#aab3b8',[s*1-r*.75,.5,-r-.5],[s*1-r*.75,.5,-r+1],.2)}
  b.solid(0,0,r*1.85,r*1.85);b.solid(0,r+.8,3.3,2.4)
},{also:['dome','moon base','space station','spaceship base','mars base']}),
block('temple','buildings','An old marble temple with a painted roof. Step up and walk between the columns.',
  {color:'#e8e0cf',roof:'#b7694a',gold:'#d2a445',width:12,length:16,lit:true},(b,o)=>{
  const w=number(o.width,9,20,12),d=number(o.length,10,28,16),h=6,y=.12,nx=Math.max(4,2*Math.round(w/4.6)),nz=Math.max(4,Math.round(d/2.9)),X=w/2-.8,Z=d/2-.8
  range(2,i=>b.all(()=>b.box('limestone',i?o.color:darker(o.color),0,i*.06,0,w+1.2-i*.8,.06,d+1.2-i*.8)))
  const cols=[];range(nx,i=>{for(const s of both)cols.push([(i/(nx-1)*2-1)*X,s*Z])});range(nz-2,i=>{for(const s of both)cols.push([s*X,((i+1)/(nz-1)*2-1)*Z])})
  for(const [x,z] of cols){b.post('limestone',o.color,x,y,z,1.0,h-.45,{top:.8,sides:10});b.post('limestone',o.color,x,y+h-.47,z,.8,.24,{top:1.5,sides:10});b.box('limestone',o.color,x,y+h-.24,z,1.25,.24,1.25);b.solid(x,z,.9,.9,6)}
  b.far(()=>{for(const s of both){range(4,i=>b.box('paint',o.color,(i/3*2-1)*X,y,s*Z,.9,h,.9));range(2,i=>b.box('paint',o.color,s*X,y,(i-.5)*Z*.7,.9,h,.9))}})
  for(const s of both){b.all(()=>b.box('limestone',o.color,0,y+h,s*Z,w,1.1,1.3));b.box('limestone',o.color,s*X,y+h,0,1.3,1.1,d-2.6);b.box('paint','#4f7f8f',0,y+h+.45,s*(Z+.66),w-.2,.5,.04);b.box('paint','#4f7f8f',s*(X+.66),y+h+.45,0,.04,.5,d-.2)
    range(Math.round(w/1.1),i=>b.box('paint',o.color,(i+.5)*w/Math.round(w/1.1)-w/2,y+h+.45,s*(Z+.7),.36,.5,.05));range(Math.round(d/1.1),i=>b.box('paint',o.color,s*(X+.7),y+h+.45,(i+.5)*d/Math.round(d/1.1)-d/2,.05,.5,.36))}
  b.box('limestone',o.color,0,y+h+1.08,0,w+.5,.2,d+.5);const top=gable(b,{w:w+.2,d:d+.2,y:y+h+1.28,pitch:.42,along:'z',over:.3,kind:'rooftile',color:o.roof,wallKind:'limestone',wallColor:o.color,trim:o.color,t:.5})
  for(const s of both){b.shape('paint',o.gold,lathe([[0,.07],[.55,.07],[.62,0]],16),0,y+h+1.28+w*.075,s*(d/2+.14),s*PI/2);for(const j of both)b.ball('paint',o.gold,j*(w/2+.2),y+h+1.55,s*(d/2+.3),.4,.7,.4,8);b.ball('paint',o.gold,0,top+.35,s*(d/2+.2),.45,.8,.45,8)}
  // In the middle, a golden sun on a stone.
  b.within(0,0,-d*.14,0,()=>{b.box('limestone',o.color,0,y,0,2,1,2);b.box('limestone',darker(o.color),0,y+1,0,2.2,.15,2.2);b.ball('paint',o.gold,0,2.6,0,1.5,1.5,1.5,16);range(10,i=>b.box('paint',o.gold,Math.sin(i*PI/5)*1.15,2.6+Math.cos(i*PI/5)*1.15-.25,0,.18,.5,.12,0,0,-i*PI/5));b.solid(0,0,2.2,2.2)})
  for(const s of both)b.within(s*(X-1.6),0,Z-2,0,()=>{b.post('limestone',o.color,0,y,0,.4,1.1,{sides:8});b.shape('paint','#8f6a35',lathe([[0,0],[.4,.12],[.6,.4],[.52,.4]],12),0,1.2,0);b.shape(o.lit?'lamp':'paint',o.lit?'#ff9a3c':'#3a332c',lathe([[.3,0],[.26,.25],[.1,.55],[0,.85]],8),0,1.5,0);if(o.lit)b.lamplight(0,0,5,'#ffb562',.16);b.solid(0,0,.7,.7)})
},{also:['greek temple','shrine']}),
block('ruin','buildings','What is left of a very old place: broken columns, an arch and ivy.',
  {color:'#cfc4ad',leaves:'#5d8745',width:13,lit:true},(b,o)=>{
  const w=number(o.width,9,20,13),d=w*.8,c=o.color
  b.all(()=>b.box('limestone',darker(c),0,-.02,0,w,.07,d));range(12,i=>b.box('limestone',c,(b.hash()-.5)*w*.86,.03,(b.hash()-.5)*d*.86,1.5+b.hash(),.04,1.2+b.hash(),0,(b.hash()-.5)*.3))
  const heights=[5,3.1,1.5,5,2.3,4.2];heights.forEach((h,i)=>{const x=(i%2?1:-1)*(w/2-1),z=(Math.floor(i/2)-1)*(d/2-1);b.box('limestone',c,x,0,z,1.35,.3,1.35);b.all(()=>b.post('limestone',c,x,.3,z,.95,h,{top:.88,sides:12}));if(h>4.9){b.post('limestone',c,x,h+.3,z,.85,.25,{top:1.4,sides:12});b.box('limestone',c,x,h+.55,z,1.2,.22,1.2)}else b.shape('limestone',c,extrude([[-.4,0],[.4,0],[.35,.32],[.05,.12],[-.2,.45]],.7),x,h+.28,z,0,i);b.solid(x,z,1.2,1.2)})
  // Fallen drums, and one corner still standing with its arch.
  b.within(0,0,-d/2+.6,0,()=>{b.all(()=>b.shape('limestone',c,extrude([[-3,0],[3,0],[3,3.6],[2.3,3.9],[2.1,4.7],[1.1,4.9],[.7,5.3],[-1.2,5.1],[-1.9,4.4],[-3,4.2]],.9,[archway(2.2,3.6,10)])));b.shape('limestone','#ded4be',extrude([...archway(2.75,3.9,10),[1.1,0],...archway(2.2,3.6,10).reverse(),[-1.1,0]],1.06));for(const s of both)b.solid(s*2.05,0,1.9,1)})
  for(const [x,z,ry,r] of [[1.6,1.2,.5,.46],[2.6,1.75,.5,.45],[-1.5,2.6,-1.1,.45]])b.within(x,r,z,ry,()=>b.shape('limestone',c,lathe([[0,-.5],[r,-.5],[r,.5],[0,.5]],12),0,0,0,0,0,PI/2));b.solid(2.1,1.5,2.4,1.3,1)
  range(7,i=>{const x=(b.hash()-.5)*w,z=(b.hash()-.5)*d;if(Math.abs(x)>1.4)b.box('limestone',c,x,-.05,z,.5+.5*b.hash(),.4+.2*b.hash(),.5,.1,b.hash()*3,.15)})
  // Ivy.
  for(const [x,y,z,s] of [[-3,2.7,-d/2+1.05,1.5],[-2.7,3.9,-d/2+.9,1.2],[2.2,4.2,-d/2+.9,1.4],[2.95,2.4,-d/2+1.0,1.2],[-w/2+1,3.9,-d/2+1.4,1.3],[-w/2+1.4,.0,-d/2+1.9,1.6],[w/2-1,.1,.7,1.3],[-1.1,4.6,-d/2+1.05,1.1]])b.plant('shrub','leaf',o.leaves,x,y,z,s,s*.95,s*.75,x)
  range(6,i=>b.plant('blades','leaf','#7f9c55',(b.hash()-.5)*w,-.05,(b.hash()-.5)*d,.8,.7,.8,i));for(const s of both){b.shape(o.lit?'lamp':'paint',o.lit?'#ffb35a':'#cfc3a4',lathe([[.09,0],[.09,.3],[0,.42]],7),s*1.5,.07,-d/2+1.5)};if(o.lit)b.lamplight(0,-d/2+1.8,6,'#ffb562',.1)
},{also:['ruins','old temple']}),
block('bridge','buildings','A bridge to walk across. kind: wood, stone or steel. It runs away from you.',
  {color:'',kind:'stone',length:18,width:5,lit:true},(b,o)=>{
  const L=number(o.length,8,60,18),w=number(o.width,3,12,5),kind=['wood','stone','steel'].includes(o.kind)?o.kind:'stone',c=o.color||{wood:'#a97c50',stone:'#b9ae99',steel:'#b5483a'}[kind],n=Math.max(1,Math.round(L/9)),lamp=(x,z,y)=>{b.post('paint',iron,x,y,z,.12,1.7,{sides:7});b.box('paint',iron,x,y+2.12,z,.42,.07,.42);b.box(o.lit?'lamp':'paint','#ffe0ae',x,y+1.72,z,.28,.4,.28)}
  // The deck lies level with the road, and everything below it goes down to the water.
  if(kind==='stone'){
    b.box('paving','#a59c8c',0,-.35,0,w,.4,L);const g=[[-L/2,.05],[-L/2,-2.6]];range(n,i=>{const m=-L/2+L*(i+.5)/n,r=L/n/2-.7;range(11,k=>{const q=PI-PI*k/10;g.push([m+r*Math.cos(q),-2.6+Math.min(2.1,r)*Math.sin(q)])})});g.push([L/2,-2.6],[L/2,.05])
    for(const s of both){b.shape('drystone',c,extrude(g,.5),s*(w/2),0,0,0,PI/2);b.all(()=>b.box('drystone',c,s*(w/2+.02),0,0,.5,.95,L));b.box('limestone','#cfc5b1',s*(w/2+.02),.95,0,.68,.16,L+.1);range(n+1,i=>{const z=(i/n-.5)*(L-.9);b.box('drystone',c,s*(w/2+.1),-2.6,z,.95,3.95,.95);b.box('limestone','#cfc5b1',s*(w/2+.1),1.35,z,1.1,.16,1.1);lamp(s*(w/2+.1),z,1.5)})}
  }else if(kind==='wood'){
    const m=Math.round(L/.42);range(m,i=>b.box('teak',c,0,-.04,(i+.5-m/2)*L/m,w,.09,L/m-.03));for(const s of both){b.box('wood',darker(c),s*(w/2-.4),-.34,0,.26,.3,L)
      const k=Math.max(2,Math.round(L/2.6));range(k+1,i=>{const z=(i/k-.5)*(L-.3);b.box('wood',darker(c),s*(w/2-.02),-(i%2?.3:2.6),z,.2,(i%2?.3:2.6)+1.3,.2);if(i<k){const z1=((i+1)/k-.5)*(L-.3);b.bar('wood',c,[s*(w/2-.02),.15,z],[s*(w/2-.02),1.05,z1],.08,.08);b.bar('wood',c,[s*(w/2-.02),1.05,z],[s*(w/2-.02),.15,z1],.08,.08)}if(i%3===0)lamp(s*(w/2-.02),z,1.3)})
      b.all(()=>b.box('wood',c,s*(w/2-.02),1.08,0,.24,.12,L+.2));b.box('wood',c,s*(w/2-.02),.12,0,.1,.12,L)}
    b.far(()=>b.box('paint',c,0,-.1,0,w,.14,L))
  }else{
    b.all(()=>b.box('asphalt','#5d6264',0,-.25,0,w,.3,L));b.box('steel','#8b9498',0,-.6,0,w*.7,.36,L);const H=Math.max(3.4,L*.2),at=t=>H*(1-(2*t-1)**2),k=Math.max(6,Math.round(L/2))
    for(const s of both){const x=s*(w/2+.15);b.all(()=>b.box('paint',c,x,-.4,0,.4,.6,L));range(k,i=>{const a=[x,at(i/k)+.1,(i/k-.5)*L],e=[x,at((i+1)/k)+.1,((i+1)/k-.5)*L];b.all(()=>b.bar('paint',c,a,e,.36,.44));if(i){b.box('paint','#dfe3e2',x,.1,a[2],.07,at(i/k),.07);if(at(i/k)>3.2&&s>0)b.box('paint',c,0,at(i/k),a[2],w+.3,.2,.2)}});b.box('paint','#dfe3e2',x-s*.1,1.0,0,.08,.08,L);b.box('paint','#dfe3e2',x-s*.1,.55,0,.05,.05,L);range(3,i=>b.box(o.lit?'lamp':'paint','#ffe0ae',x-s*.25,2.5,(i-1)*L*.24,.16,.3,.16))
      for(const j of both)b.box('concrete','#b3ada0',s*(w/2-.4),-3,j*(L/2-.6),1.6,2.8,1.2)}
  }
  if(o.lit)range(Math.max(2,Math.round(L/7)),i=>{const k=Math.max(2,Math.round(L/7));b.lamplight(0,(i+.5-k/2)*L/k,w*.95,'#ffb562',.075)})
  for(const s of both)b.solid(s*(w/2+.05),0,.7,L,1.2);b.walk(0,0,w,L)
},{walks:true}),
block('pier','buildings','A wooden pier out over the water with lamps, benches and a little hut.',
  {color:'#b08a63',hut:'#7fb0b5',roof:'#7b7068',length:26,width:5,flag:'#d9694e',lit:true},(b,o)=>{
  const L=number(o.length,10,60,26),w=number(o.width,3.5,9,5),m=Math.round(L/.5),e=w+3
  b.all(()=>b.box('teak',o.color,0,-.1,0,w,.06,L));range(m,i=>b.box('teak',o.color,0,-.05,(i+.5-m/2)*L/m,w+.1,.09,L/m-.05));b.box('teak',o.color,0,-.05,L/2+2.6,e+.1,.09,5.2)
  const k=Math.round(L/4.4);range(k+1,i=>{const z=(i/k-.5)*(L-.4);b.box('wood',darker(o.color),0,-.42,z,w,.3,.24);for(const s of both){b.post('wood',darker(o.color),s*(w/2-.1),-3.2,z,.36,3.2+(i%2?1.15:.6),{sides:9});if(i%2===0&&i<k){b.post('paint',iron,s*(w/2-.1),.6,z,.1,2.3,{sides:7});b.box('paint',iron,s*(w/2-.1),3.3,z,.44,.07,.44);b.box(o.lit?'lamp':'paint','#ffe0ae',s*(w/2-.1),2.9,z,.28,.4,.28);if(o.lit&&s>0)b.lamplight(0,z,w,'#ffb562',.055)}else b.ball('wood',darker(o.color),s*(w/2-.1),1.15,z,.38,.2,.38,8)}})
  for(const s of both){for(const y of [.55,.95])b.bar('rope','#d3bf95',[s*(w/2-.1),y,-L/2+.2],[s*(w/2-.1),y,L/2-.2],.06);b.solid(s*(w/2-.05),0,.3,L,1.2);b.solid(s*(e/2),L/2+2.6,.3,5.2,1.2);rail(b,[s*(e/2),0,L/2+.1],[s*(e/2),0,L/2+5.1],{kind:'wood',color:o.color,gap:.5})
    b.within(s*(w/2-.75),0,L*.12*s,-s*PI/2,()=>{b.box('wood',o.color,0,.48,0,1.8,.07,.5);b.box('wood',o.color,0,.72,-.26,1.8,.4,.06,-.15);for(const j of both)b.box('paint',iron,j*.7,0,0,.08,.48,.45)});for(const j of both)b.post('wood',darker(o.color),s*(e/2-.1),-3.2,L/2+2.6+j*2.3,.4,3.2,{sides:9})}
  rail(b,[-e/2,0,L/2+5.15],[e/2,0,L/2+5.15],{kind:'wood',color:o.color,gap:.5});b.solid(0,L/2+5.15,e,.3,1.2);b.walk(0,0,w,L+.1);b.walk(0,L/2+2.6,e,5.2)
  // The hut at the end, with bait, rods and a flag.
  b.within(-e/2+1.7,0,L/2+2.9,0,()=>{shell(b,{w:2.9,d:3.2,h:2.6,kind:'siding',color:o.hut,trim:'#f3ecdc',lit:o.lit,corner:'#f3ecdc',right:[{x:0,y:.95,w:1.9,h:1.15,across:2,up:1}],back:[{x:0,y:0,w:1.5,h:2.2,type:'door',door:'#e8b04a'}],front:[{x:0,y:.95,w:1.3,h:1.1}]});hip(b,{w:2.9,d:3.2,y:2.6,pitch:.8,over:.4,kind:'shingle',color:o.roof});b.within(1.45,0,0,PI/2,()=>{b.box('wood','#a5764a',0,.92,.2,2.2,.07,.4)});flagPole(b,0,3.9,0,2,o.flag);b.solid(0,0,2.9,3.2)})
  range(3,i=>b.bar('wood','#c9a56a',[e/2-.1,.75,L/2+1.6+i*.8],[e/2+1.5,2.4,L/2+1.7+i*.8],.045));b.box('paint','#4f8f9a',e/2-.8,.04,L/2+4.4,.8,.5,.5);b.box('paint','#f3ecdc',e/2-.8,.54,L/2+4.4,.84,.09,.54);b.post('paint','#c9503c',e/2-.8,.04,L/2+3.5,.34,.36,{top:1.2,sides:9})
},{walks:true,also:['dock','jetty','boardwalk']}),
block('tunnel','buildings','A lit tunnel through a grassy hill. Roads and people fit through.',
  {color:'#b9ae99',grass:'#7fa352',length:20,width:7,lit:true},(b,o)=>{
  const L=number(o.length,8,60,20),w=number(o.width,4,12,7),h=w*.5+1.7,W=w/2+7,H=h+2.4,top=x=>H*Math.pow(Math.max(0,1-(x/W)**2),.75),wob=(x,z)=>.35*Math.sin(x*.9+z*.6)+.3*Math.sin(z*.8-x*.5)
  const hill=(nu,nv,near)=>skin(nu,nv,(u,v)=>{const x=(u*2-1)*W,z=(.5-v)*L,e=Math.min(1,Math.min(v,1-v)*5);return [x*(1+.06*e),top(x)+(near?wob(x,z)*e*(Math.abs(x)<W*.96?1:0):0)-.04,z]})
  b.shape('grass',o.grass,hill(26,14,true));b.far(()=>b.shape('paint',o.grass,hill(8,2,false)))
  const outline=[];range(17,i=>{const x=(i/16*2-1)*(W+.2);outline.push([x,Math.max(0,top(x*.985)+.35)])});outline[0][1]=0;outline[16][1]=0
  for(const s of both)b.within(0,0,s*(L/2),s>0?0:PI,()=>{b.all(()=>b.shape('drystone',o.color,extrude(outline,.7,[archway(w,h,level(b)?6:14)])));b.shape('limestone','#cfc5b1',extrude([...archway(w+1.1,h+.55,14),[w/2,0],...archway(w,h,14).reverse(),[-w/2,0]],.95),0,0,.02);b.box('limestone','#d8cfbc',0,h-.1,.35,.9,1.15,.5)
    range(16,i=>{const [x0,y0]=outline[i],[x1,y1]=outline[i+1];b.bar('limestone','#cfc5b1',[x0,y0,0],[x1,y1,0],.95,.22)});for(const j of both){b.box('paint',iron,j*(w/2+.95),2.5,.5,.16,.5,.3);b.box(o.lit?'lamp':'paint','#ffe0ae',j*(w/2+.95),2.6,.68,.26,.4,.22)};if(o.lit)b.lamplight(0,1.8,w)})
  const arc=(r,y,n=14)=>skin(n,1,(u,v)=>{const p=archway(w-r*2,h-r,12),k=u*(p.length-1),i=Math.min(p.length-2,Math.floor(k)),f=k-i;return [p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f,(v-.5)*L]})
  b.shape('in concrete','#cfc6b4',arc(.02,0));b.box('asphalt','#62676a',0,0,0,w-1.6,.03,L+1);for(const s of both)b.box('concrete','#b9b2a5',s*(w/2-.42),0,0,.8,.1,L+.6);range(Math.round(L/2.4),i=>b.box('paint','#f1ead8',0,.032,(i+.5-Math.round(L/2.4)/2)*2.4,.14,.01,1.2))
  const n=Math.max(2,Math.round(L/4));range(n,i=>{const z=(i+.5-n/2)*L/n;for(const s of both)b.box(o.lit?'lamp':'paint','#ffdca0',s*(w/2-.55),h-w*.36,z,.12,.16,1.5,0,0,s*.5);if(o.lit)b.lamplight(0,z,w,'#ffb562',.05)})
  range(9,i=>{const x=(i%2?1:-1)*(2+b.hash()*4.5),z=(b.hash()-.5)*L*.7;b.plant('shrub','leaf',i%3?'#5d8745':'#74994f',x,top(x)-.35,z,1.8,1.3,1.8,i);if(i%3===0)b.plant('blossom','paint','#efe3c0',x,top(x)-.35,z,1.8,1.35,1.8,i)})
  for(const s of both)b.solid(s*(w/2+3.6),0,7.2,L+.6,6)
},{also:['cave','underpass']})
]
// Which version is being made just now: true when far.
function level(b){return b.isFar?.()??false}
function fade(g,long){const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){c.push((1-p.getY(i)/long)**1.6)};g.setAttribute('fade',new T.Float32BufferAttribute(c,1));return g}
