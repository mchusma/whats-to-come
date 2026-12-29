// The skyline: seven kinds of tower in glass, timber and pale concrete, and
// every one of them carries a garden.
import {colors,greens,blooms,mix,smooth,tau,chance,frame,inward,around,grow,vine,fern,lights} from './kit.js'

const radial=(_,p)=>[p.x,0,p.z]
// From a tower's own metres to the city's.
const seat=(x,z,turn)=>{const c=Math.cos(turn),s=Math.sin(turn);return (u,v)=>[x+u*c+v*s,z+v*c-u*s]}
const loop=(plan,out,y,n)=>Array.from({length:n},(_,i)=>{const [x,z]=plan(i/n*tau,out);return [x,y,z]})
const pick=(i,k=0)=>blooms[Math.floor(chance(i*3+k)*5)]

// A front door: timber frame, glass, a steel canopy with a light under it, two pots.
export function door(p,x,z,a,color,w=1.7){
  const [q,,at]=frame(p,()=>{},x,z,a),h=3
  for(const k of [-1,1])q('box:wood','#8d5c35',k*(w/2+.1),h/2,.05,.18,h,.5)
  q('box:wood','#8d5c35',0,h-.05,.05,w+.38,.18,.5)
  q('box:paint',color,0,1.25,.08,w*.94,2.42,.09);q('box:glass',colors.deep,0,1.5,.14,w*.62,1.7,.04)
  q('box:brass',colors.brass,w*.38,1.2,.2,.05,.6,.06);q('box:glass',colors.deep,0,2.7,.08,w*.94,.4,.05)
  q('box:steel',colors.dark,0,h+.12,.7,w+1.5,.09,1.6,.03);q('box:lamp','#ffd79a',0,h+.05,.75,w*.8,.03,.12)
  q('box:paving',colors.stone,0,.07,.95,w+1.3,.14,1.7)
  for(const s of [-1,1]){const [u,v]=at(s*(w/2+.72),.75);p('cyl:concrete',colors.pale,u,.38,v,.72,.76,.72);grow('bush',u,.7,v,.62);fern(u,.72,v,1,.8)}
}
// A curved balcony full of plants, hung on a wall that faces f.
function pod(s,x,y,z,f,wide,deep,i,color=colors.white){
  const c=Math.cos(f),q=Math.sin(f),at=(u,v)=>[x+u*c+v*q,z+v*c-u*q]
  const edge=t=>{const a=(t-.5)*Math.PI;return at(Math.sin(a)*wide/2,Math.cos(a)*deep)}
  s.on('concrete').sheet(3,10,(u,v)=>{const [m,n]=edge(v),[o,e]=at(0,0);return [mix(o,m,u),y,mix(e,n,u)]},'#6b5138')
  s.sheet(1,10,(u,v)=>{const [m,n]=edge(v);return [m,y+mix(-.32,.4,u),n]},color)
  s.sheet(3,10,(u,v)=>{const [m,n]=edge(v),[o,e]=at(0,0);return [mix(o,m,u),y-.32,mix(e,n,u)]},'#b98a5a')
  const [a,b]=at(-wide*.2,deep*.5),[d,e]=at(wide*.22,deep*.5)
  grow('bush',a,y,b,.55+.4*chance(i));if(i%3)grow('heather',d,y,e,.95,pick(i));else fern(d,y,e,1.3,1)
  for(const t of [.3,.5,.72])if(chance(i*5+t*9)>.25){const [m,n]=edge(t);vine(m,y+.42,n,1.3,.8+1.5*chance(i+t),f+(t-.5)*2)}
}

// Twin leaves: pointed glass towers with white floors, timber fins and a spine down each edge.
function leaves(s,p,b,x,z,h,turn,wood){
  const n=Math.round(h/2.8),step=h/n,shape=t=>Math.sin(Math.PI*(.2+.72*t))**.7,at=seat(x,z,turn)
  const plan=(a,r)=>{const e=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.9;return [e*r,Math.cos(a)*Math.abs(Math.cos(a))**.25*r*.62]}
  const R=y=>5.6*shape(y/h)
  s.place(x,0,z,turn).curtain((a,t)=>plan(a,R(t*h)-.45),.1,h,n,26,{n:64,rows:n*2,seed:turn,tint:'#d9d7cf'})
  for(let i=0;i<=n;i++){
    const y=i*step,r=R(y),P=(a,o=0)=>plan(a,r+.12+o+(i&&i<n?.95*Math.max(0,Math.cos(a*2+(i%2)*.5-.2))**2:0))
    s.on('paint').slab(P,y+.14,.2,1.5,colors.white,{n:56,cap:i===n})
    if(i===n)continue
    if(i)s.on('led').rail(loop(P,-.3,y-.09,48),.08,.03,'#ffd9a0',{closed:true,faces:[2]})
    around(P,18,(u,v,f,a,j)=>{
      const side=Math.abs(Math.sin(a)),[X,Z]=at(u*.99,v*.97)
      if(side<.8&&i){
        // Front and back are terraces with a glass rail.
        if(j%2===i%2)grow('bush',X,y+.1,Z,.5+.4*chance(i*9+j));else fern(X,y+.1,Z,1.2,.9)
        if(chance(i*7+j)>.35)vine(X,y+.2,Z,1.5,.7+1.7*chance(i+j*3),f+turn)
      }
    },.5)
    around(a=>plan(a,r-.12),44,(u,v,f,a)=>{
      if(Math.abs(Math.sin(a))<.62)return
      const [X,Z]=at(u,v);p('box:wood',wood,X,y+step/2+.05,Z,.09,step-.2,.34,0,f+turn)
    })
    if(i)s.on('steel').rail(loop(P,-.12,y+1.05,44),.05,.05,colors.steel,{closed:true})
  }
  // Two white spines meet over the top.
  for(const k of [-1,1])s.on('paint').rail(Array.from({length:30},(_,i)=>{const t=i/29*1.13;return [k*(t<1?R(t*h)+.3:mix(R(h)+.3,.06,smooth(1,1.13,t))),t*h,0]}),.5,.62,colors.white,{out:()=>[k,.2,0],grow:t=>1.25-.7*t})
  s.on('led');for(const k of [-1,1])s.rail(Array.from({length:26},(_,i)=>{const t=i/25;return [k*(R(t*h)+.66-.2*t),t*h,0]}),.09,.03,'#bfeee0',{out:()=>[k,0,0]})
  for(let i=0;i<9;i++){const a=i*2.4,q=.6+.35*(i%3),[X,Z]=at(Math.sin(a)*q*1.6,Math.cos(a)*q);grow(i%4?'bush':'olive',X,h+.1,Z,i%4?.9:.55)}
}
// The pinecone: a woven timber net round glass, with a garden at every crossing.
function cone(s,p,x,z,h){
  const R=y=>6.4*Math.sin(Math.PI*(.24+.74*y/h))**.8,T=tau*.5,N=10,levels=10
  s.place(x,0,z).curtain((a,t)=>{const r=R(t*h*.985)-.42;return [Math.sin(a)*r,Math.cos(a)*r]},.1,h*.985,11,34,{n:60,rows:33,seed:.6,tint:'#a5825c'})
  for(const k of [-1,1])for(let j=0;j<N;j++)s.on('wood').rail(Array.from({length:42},(_,i)=>{const t=i/41*.985,a=j*tau/N+k*T*t,r=R(t*h)+.12;return [Math.sin(a)*r,t*h,Math.cos(a)*r]}),.36,.5,k>0?'#a56f40':'#b47e4c',{out:radial,grow:t=>1.15-.5*t,faces:[0,1,3]})
  for(let m=0;m<levels;m++){
    const t=(m+.0)/levels,y=t*h,r=R(y)
    s.on('concrete').slab((a,o)=>[Math.sin(a)*(r+.02+o),Math.cos(a)*(r+.02+o)],y+.12,.2,.6,colors.white,{n:48})
    if(m)s.on('led').rail(loop((a,o)=>[Math.sin(a)*(r+o),Math.cos(a)*(r+o)],-.1,y-.13,40),.08,.03,'#ffc98a',{closed:true,faces:[2]})
    if(!m)continue
    s.place()
    for(let j=0;j<N;j++){
      const a=(j+(m%2)*.5)*tau/N,g=mix(1.1,.72,smooth(.4,.95,t))
      if(m<2&&Math.cos(a-inward(x,z))>.8)continue
      pod(s,x+Math.sin(a)*(r-.05),y+.15,z+Math.cos(a)*(r-.05),a,2.5*g,1.35*g,m*N+j)
    }
    s.place(x,0,z)
  }
  // Solar leaves open round the tip.
  for(let i=0;i<8;i++)s.leaf(0,h-1.3,0,i*tau/8,3.7,1.6,2.1,.1)
  s.on('steel').rope([[0,h-2,0],[0,h+2.6,0]],t=>.12-.07*t,colors.steel,{n:7,steps:3});s.on('led').ball(0,h+2.7,0,.3,.3,.3,'#ff9a6a',0,5)
}
// The shell: a planted ramp winds seven times round a glass cone, up to a mast.
function shell(s,p,x,z,h){
  const R=y=>6.6*(1-y/h)**.78+.35,turns=7,top=.9
  s.place(x,0,z).curtain((a,t)=>{const r=R(t*h*.93)-.35;return [Math.sin(a)*r,Math.cos(a)*r]},.1,h*.93,11,30,{n:56,rows:33,seed:.15,tint:'#d8d5cb'})
  // Turns get closer together near the top, as they do in a real shell.
  const where=i=>{const u=i/turns,k=(u*(1.55-.55*u))*top,a=i*tau;return [a,k*h]}
  const line=(out,up,n=30)=>Array.from({length:turns*n+1},(_,i)=>{const [a,y]=where(i/n),r=R(y)+out*mix(1,.5,y/h);return [Math.sin(a)*r,y+up,Math.cos(a)*r]})
  const thin=t=>mix(1,.5,t)
  s.on('concrete').rail(line(.35,.05),1.75,.26,'#e4dccd',{grow:thin}).rail(line(1.12,.3),.13,.8,'#e4dccd')
  s.on('wood').rail(line(.3,-.1),1.5,.03,'#b98a5a',{grow:thin})
  s.on('led').rail(line(1.02,-.13),.1,.03,'#ffb98a',{faces:[2]})
  s.on('brass').rail(line(1.12,.74),.08,.06,colors.brass)
  for(let i=5;i<turns*17;i++){
    const [a,y]=where(i/17),g=mix(1,.55,y/h),r=R(y)+.72*g,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,c=chance(i)
    if(c<.4)grow('bush',X,y+.15,Z,(.5+.4*chance(i+2))*g);else if(c<.55)grow('heather',X,y+.2,Z,g,pick(i));else fern(X,y+.15,Z,1.3*g,1.1*g)
    if(chance(i+9)>.3)vine(x+Math.sin(a)*(r+.5*g),y+.62,z+Math.cos(a)*(r+.5*g),1.5*g,(.9+1.6*chance(i+4))*g,a)
  }
  s.on('paint').turned([[R(h*.93),h*.92],[.5,h*.98],[.16,h*1.02],[.05,h*1.17]],colors.white,{n:16});s.on('led').ball(0,h*1.18,0,.32,.32,.32,'#ff9a7a',0,5)
}
// Pebbles: six smooth white shells of rooms, each turned a little on the one below.
function pebbles(s,p,x,z){
  let y=0
  const list=[[7,5.2],[6,4.6],[5.4,4.5],[4.6,3.9],[3.8,3.4],[2.7,2.6]]
  list.forEach(([r,h],i)=>{
    const dx=.9*Math.sin(i*2.2),dz=.7*Math.cos(i*1.7),turn=i,at=seat(x+dx,z+dz,turn),next=list[i+1]?.[0]??0
    const oval=(a,o=0)=>[Math.sin(a)*(r*1.06+o),Math.cos(a)*(r*.92+o)]
    const curve=(a,y)=>{const e=y/h*2-1;return Math.sqrt(Math.max(.02,1-Math.abs(e)**4*.32))}
    const wall=(a,t)=>{const q=curve(0,mix(.7,h-.85,t));return oval(a).map(v=>v*q*.955)}
    s.place(x+dx,y,z+dz,turn)
    s.on('stucco').turned([[r*.8,0],[r*.93,.16],[r*.985,.42],[r,.72],[r*.95,.74]],'#e9e1d2',{n:56,shape:a=>Math.hypot(...oval(a))/r,soft:true})
    s.turned([[r*.95,h-.88],[r*1.01,h-.84],[r*1.0,h-.45],[r*.94,h-.16],[r*.82,h],[r*.72,h-.02]],'#e9e1d2',{n:56,shape:a=>Math.hypot(...oval(a))/r,soft:true})
    s.on('grass').sheet(1,40,(u,v)=>{const [a,b]=oval(v*tau);return [a*.78*u,h-.05,b*.78*u]},'#6f9a45')
    s.curtain(wall,.7,h-.85,h>3.8?2:1,Math.round(r*4.4),{n:56,rows:6,seed:i*.17,tint:'#8a7455'})
    s.on('led').rail(loop(a=>oval(a).map(v=>v*.975),0,h-.9,48),.1,.03,'#ffd08a',{closed:true,faces:[2]})
    around(a=>oval(a).map(v=>v*.985),Math.round(r*7),(u,v,f)=>{const [X,Z]=at(u,v);p('box:wood',i%2?'#8f6238':'#a2723f',X,y+h/2-.05,Z,.09,h-1.55,.3,0,f+turn)})
    const n=Math.round(r*4)
    for(let j=0;j<n;j++){
      const a=j*2.4,q=next?mix(next*.98,r*.84,chance(j+i*9)):r*.6*Math.sqrt(chance(j)),[X,Z]=at(Math.sin(a)*q*1.04,Math.cos(a)*q*.9)
      const k=chance(j*3+i)
      if(k<.45)grow('bush',X,y+h-.06,Z,.6+.5*chance(j));else if(k<.62)grow('heather',X,y+h-.05,Z,1,pick(j,i));else fern(X,y+h-.05,Z,1.5,1)
    }
    around(a=>oval(a).map(v=>v*.9),22,(u,v,f,a,j)=>{if(chance(i*13+j)>.42){const [X,Z]=at(u*1.12,v*1.12);vine(X,y+h-.18,Z,1.6,.8+1.5*chance(j+i),f+turn)}})
    if(i===5||i===3){const [X,Z]=at(-r*.3,r*.2);grow('olive',X,y+h-.1,Z,.75)}
    y+=h*.93
  })
}
// Supertrees: a planted steel trunk that opens into a ring you can walk on.
function supertree(s,p,x,z,h,r,turn,glow){
  s.place(x,0,z,turn)
  const line=(t,a)=>{const q=t<.7?mix(r*.25,r*.17,smooth(0,.6,t)):mix(r*.17,r,((t-.7)/.3)**1.7),w=a+t*.9;return [Math.sin(w)*q,h*(t<.7?t*1.14:mix(.8,1,Math.sin((t-.7)/.3*Math.PI/2))),Math.cos(w)*q]}
  s.on('concrete').turned([[r*.3,0],[r*.3,.5],[r*.24,.52],[r*.17,h*.8]],'#a9a191',{n:20})
  s.on('paint')
  for(let k=0;k<20;k++)s.rail(Array.from({length:16},(_,i)=>line(i/15,k*tau/20)),.12,.17,'#a8546b',{out:radial})
  for(const t of [.74,.8,.87,.94,1]){const q=line(t,0),e=Math.hypot(q[0],q[2]);s.rope(loop(a=>[Math.sin(a)*e,Math.cos(a)*e],0,q[1],28),t===1?.13:.06,'#a8546b',{n:6,steps:44,closed:true})}
  s.on('led').rope(loop(a=>[Math.sin(a)*r*1.0,Math.cos(a)*r*1.0],0,h-.2,28),.07,glow,{n:5,steps:44,closed:true})
  for(let k=0;k<20;k+=2)s.rail(Array.from({length:9},(_,i)=>{const [a,b,c]=line(.7+.3*i/8,k*tau/20);return [a,b-.13,c]}),.07,.04,glow)
  // A ring of cells on top drinks the sun for the lights below.
  s.on('glass').sheet(4,48,(u,v)=>{const a=v*tau,q=mix(r*.42,r*.97,u);return [Math.sin(a)*q,h+.12+.5*(1-u)*(1-u),Math.cos(a)*q]},colors.cells,0,(u,v)=>[v*tau*r*.7,u*r*.55,1,-1])
  s.on('paint').sheet(1,48,(u,v)=>{const a=v*tau,q=mix(r*.42,r*.97,u);return [Math.sin(a)*q,h+.02+.5*(1-u)*(1-u),Math.cos(a)*q]},colors.white)
  for(let i=0;i<h*7;i++){
    const t=i/(h*7),a=i*2.4,q=mix(r*.27,r*.19,smooth(0,.6,t)),y=.4+t*h*.78,X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q
    if(i%3===0)fern(X,y,Z,1.7,1.1,i%4?greens[i%5]:'#a8577a');else if(i%3===1)vine(X+Math.sin(a)*.15,y+.6,Z+Math.cos(a)*.15,1.6,1.4,a);else grow(i%2?'bush':'heather',X,y,Z,.55,i%2?undefined:pick(i))
  }
}
// Bamboo: a clump of slim round towers behind timber battens, with solar leaves on top.
function bamboo(s,p,x,z){
  const rods=[[0,0,33,2.5],[3.8,1.4,25,2.1],[-3.4,2.2,28,2.1],[1.6,-3.8,21,2],[-2,-3.4,17,1.9],[.7,4.3,14,1.8]]
  for(const [j,[u,v,h,r]] of rods.entries()){
    const n=Math.round(h/2.8),step=h/n,X=x+u,Z=z+v,ring=(a,o=0)=>[Math.sin(a)*(r+o),Math.cos(a)*(r+o)]
    s.place(X,0,Z).curtain(a=>ring(a,-.28),.05,h,n,10,{n:26,rows:n,seed:j*.21,tint:'#cfcabb'})
    for(let i=0;i<=n;i++){
      const y=i*step
      s.on('concrete').slab(ring,y+.12,.2,.5,colors.white,{n:28,cap:i===n})
      if(i&&i<n)s.on('led').rail(loop(ring,-.12,y-.1,20),.07,.03,'#ffd29a',{closed:true,faces:[2]})
      const a=i*2.2+j*1.3
      if(i&&i<n&&!(j&&Math.hypot(u+Math.sin(a)*3,v+Math.cos(a)*3)<Math.hypot(u,v))){s.place();pod(s,X+Math.sin(a)*(r-.05),y+.1,Z+Math.cos(a)*(r-.05),a,2.3,1.25,i*6+j);s.place(X,0,Z)}
    }
    for(let k=0;k<20;k++){const a=(k+.5)*tau/20;if(k%5===4)continue;p('box:wood',['#b7894f','#a87a44','#c19a5f'][(k+j)%3],X+Math.sin(a)*(r+.08),h/2,Z+Math.cos(a)*(r+.08),.13,h,.2,0,a)}
    // A small roof garden under the solar leaves.
    s.on('paint').rope([[0,h,0],[0,h+1.9,0]],.11,colors.white,{n:7,steps:1})
    for(let k=0;k<5;k++)s.leaf(0,h+1.6,0,k*tau/5+j,3.3,1.6,1.1,.1)
    for(let k=0;k<4;k++){const a=k*1.6+j;fern(X+Math.sin(a)*r*.6,h+.1,Z+Math.cos(a)*r*.6,1.4,1);grow('bush',X+Math.sin(a+.8)*r*.6,h+.1,Z+Math.cos(a+.8)*r*.6,.6)}
  }
}
// The hive: a stepped six-sided timber tower. Every side is a row of deep balconies.
function hive(s,p,x,z,turn){
  const n=8,step=3,sizes=[7,7.3,7.1,6.4,6.4,5.4,4.4,3.3]
  const hex=(a,r)=>{const f=((a%(tau/6))+tau/6)%(tau/6)-tau/12,q=r*.9/Math.cos(f);return [Math.sin(a)*q,Math.cos(a)*q]}
  s.place(x,0,z,turn);const at=seat(x,z,turn)
  for(let i=0;i<n;i++){
    const y=i*step,r=sizes[i],after=sizes[i+1]??0,P=(a,o=0)=>hex(a,r+o)
    s.on('concrete').slab(P,y+step+.12,.26,Math.max(1.6,r-after+1.4),colors.white,{n:72,cap:i===n-1})
    s.curtain(a=>P(a,-1.15),y+.1,y+step-.1,1,18,{n:48,rows:2,seed:i*.13,tint:'#9a7149'})
    s.on('wood').sheet(1,72,(u,v)=>{const [X,Z]=P(v*tau,mix(-.12,-1.2,u));return [X,y+step-.16,Z]},'#b98a5a')
    s.on('led').rail(loop(P,-1,y+step-.2,72),.08,.03,'#ffc77c',{closed:true,faces:[2]})
    if(i)s.on('steel').rail(loop(P,-.1,y+1.12,72),.05,.05,colors.steel,{closed:true})
    for(let k=0;k<6;k++){
      const f=k*tau/6+tau/12,wide=2*r*.9*Math.tan(Math.PI/6),cells=r>6?4:r>5?3:2,cs=Math.cos(f),sn=Math.sin(f),d=r*.9
      for(let c=0;c<=cells;c++){
        // Timber party walls. The corner ones are shared.
        if(c===cells)continue
        const o=(c/cells-.5)*wide,[X,Z]=at(sn*(d-.5)+cs*o,cs*(d-.5)-sn*o)
        p('box:wood',(i+k)%2?'#a8713f':'#b98350',X,y+step/2,Z,.16,step-.2,1.15,0,f+turn)
        const m=o+wide/cells/2,[U,V]=at(sn*(d-.2)+cs*m,cs*(d-.2)-sn*m),w=wide/cells
        if(!i&&(c===1||c===2))continue
        const seed=chance(i*37+k*7+c)
        if(seed<.72){p('box:wood','#8f6238',U,y+.42,V,w*.82,.46,.34,0,f+turn);grow(seed<.4?'bush':'heather',U,y+.55,V,.62+.3*seed,seed<.4?undefined:pick(k+c,i));if(seed<.6)vine(...((g)=>[g[0],y+.6,g[1]])(at(sn*(d+.02)+cs*m,cs*(d+.02)-sn*m)),1.5,.8+1.6*seed,f+turn)}
        else p('box:canvas',[colors.coral,colors.sun,colors.teal,colors.cream][(k+c+i)&3],U,y+step-.62,V,w*.84,.9,.03,0,f+turn)
      }
      if(r-after>.55||i===n-1)for(let c=0;c<3;c++){const o=(c-1)*wide*.3,g=d-.4,[X,Z]=at(sn*g+cs*o,cs*g-sn*o);grow(c%2?'heather':'bush',X,y+step+.1,Z,.9,c%2?pick(i,k):undefined)}
    }
  }
  for(let i=0;i<5;i++){const a=i*2.4,[X,Z]=at(Math.sin(a)*1.7,Math.cos(a)*1.7);grow(i?'bush':'olive',X,24.1,Z,i?1:.9)}
}
// The arch: a glass street in the air on white hoops, with a hanging garden below.
function arch(s,p,x,z,turn){
  const w=9.2,h=23,at=t=>{const a=Math.PI*t;return [Math.cos(a)*w,h*Math.max(0,Math.sin(a))**.78,0]},city=seat(x,z,turn)
  s.place(x,0,z,turn)
  const path=Array.from({length:33},(_,i)=>at(i/32))
  s.on('glass').rope(path,2.15,'#dcdad2',{n:22,steps:72,pane:(d,v)=>[d/1.6,v*5+.1,1.6,2.8]})
  const ahead=t=>{const [a,b]=at(Math.max(.002,t-.004)),[c,d]=at(Math.min(.998,t+.004)),l=Math.hypot(c-a,d-b);return [-(d-b)/l,(c-a)/l]}
  for(let i=0;i<=26;i++){
    const t=mix(.012,.988,i/26),[u,y]=at(t),[nx,ny]=ahead(t),r=2.42
    s.on('paint').rail(Array.from({length:26},(_,j)=>{const a=j/26*tau;return [u+nx*Math.cos(a)*r,y+ny*Math.cos(a)*r,Math.sin(a)*r]}),.24,.34,colors.white,{closed:true,out:(_,q)=>[q.x-u,q.y-y,q.z],faces:[0,1,3]})
  }
  for(const o of [-1,1])s.on('wood').rail(path.map(([u,y],i)=>{const [nx,ny]=ahead(i/32);return [u-nx*.6,y-ny*.6,o*2.42]}),.5,.5,'#a56f40',{out:()=>[0,0,1]})
  for(const o of [-1,1])s.on('led').rail(path.map(([u,y],i)=>{const [nx,ny]=ahead(i/32);return [u-nx*.6,y-ny*.6,o*2.72]}),.09,.03,'#ffc98a',{out:()=>[0,0,1]})
  for(const k of [-1,1])s.on('concrete').turned([[3.4,0],[3.3,.7],[2.9,.75],[2.5,2.2]].map(([r,y])=>[r,y]),colors.pale,{n:30,shape:()=>1}),s.place(x,0,z,turn)
  for(let i=1;i<40;i++){
    const t=i/40,[u,y]=at(t),[nx,ny]=ahead(t)
    if(y<4)continue
    // The top carries a long strip of park.
    const up=ny<0?-1:1,[X,Z]=city(u+nx*up*2.5,(chance(i)-.5)*2)
    if(Math.abs(ny)>.45){grow(i%3?'bush':'heather',X,y+Math.abs(ny)*2.45,Z,.8+.5*chance(i+3),i%3?undefined:pick(i));const [a,b]=city(u,(i%2?1:-1)*1.9);vine(a,y+1.4,b,1.8,2+1.5*chance(i),turn+(i%2?0:Math.PI))}
    for(const o of [-1.1,.1,1.2]){const [a,b]=city(u,o);if(chance(i*5+o*3)>.3&&Math.abs(u)<7.6)vine(a,y-1.9,b,1.7,1.4+3.2*chance(i*3+o),turn+o)}
  }
}

export const sites={leafA:[-26,-51,36],leafB:[-37.5,-42.5,28],cone:[25,-49.5,30],shell:[43,-48,30],pebbles:[-54,-15],bamboo:[60,-46],hive:[-49,27.5],arch:[46,-26]}
export function northWest(s,p,b){
  const [ax,az,ah]=sites.leafA,[bx,bz,bh]=sites.leafB
  leaves(s,p,b,ax,az,ah,.35,'#a8703f');leaves(s,p,b,bx,bz,bh,.6,'#c08a52')
  door(p,ax+1.7,az+4,.35,colors.coral);door(p,bx+2.2,bz+3.1,.6,colors.teal)
  // A garden bridge hangs between them.
  const A=[ax-4.6,17,az+1.8],B=[bx+4,17,bz-1.4],mid=(t,up=0,o=0)=>{const l=Math.hypot(B[0]-A[0],B[2]-A[2]);return [mix(A[0],B[0],t)-(B[2]-A[2])/l*o,17-.5*Math.sin(t*Math.PI)+up,mix(A[2],B[2],t)+(B[0]-A[0])/l*o]},line=(up,o)=>[0,.25,.5,.75,1].map(t=>mid(t,up,o))
  s.place().on('wood').rail(line(0,0),2.7,.22,'#b07a48')
  for(const o of [-1.35,1.35]){
    s.on('steel').rail(line(1.15,o),.07,.07,colors.steel).rail(line(-.2,o),.14,.5,colors.steel);s.on('led').rail(line(-.47,o),.08,.03,'#ffd9a0',{faces:[2]})
    s.on('clear').sheet(6,1,(u,v)=>mid(u,mix(.12,1.12,v),o),'#fff')
    for(let i=0;i<=8;i++)vine(...mid(i/8,.1,o*1.05),1.5,.8+1.6*chance(i+o),Math.atan2(B[0]-A[0],B[2]-A[2])+(o>0?1.57:-1.57))
  }
  for(let i=1;i<6;i++)grow(i%2?'bush':'heather',...mid(i/6,.1,i%2?.9:-.9),.7)
}
export function northEast(s,p,b){
  const [cx,cz,ch]=sites.cone,[sx,sz,sh]=sites.shell
  cone(s,p,cx,cz,ch);shell(s,p,sx,sz,sh)
  const a=inward(cx,cz),e=inward(sx,sz)
  door(p,cx+Math.sin(a)*5.1,cz+Math.cos(a)*5.1,a,colors.teal,1.9)
  door(p,sx+Math.sin(e)*7.6,sz+Math.cos(e)*7.6,e,colors.sun,1.9)
}
export function west(s,p){pebbles(s,p,...sites.pebbles);const [x,z]=sites.pebbles,a=inward(x,z);door(p,x+Math.sin(a)*7,z+Math.cos(a)*7,a,colors.coral,1.9)}
export function east(s,p){const [x,z]=sites.arch;arch(s,p,x,z,Math.atan2(-x,-z))}
// Steel trees where the promenade begins and ends: x, z, height, reach.
export const groves=[[-36,37,19,8],[-57,37,12,5.6],[60,36,14,6.4]]
export function southEast(s,p){const [x,z,h,r]=groves[2];supertree(s,p,x,z,h,r,2,'#b79bff')}
// Out on the hills the city goes on: garden terraces one above the other. They are
// only ever seen from a distance, so each is a few slabs round a glass core.
export function hills(s){
  const list=[[232,103,28,6.4],[244,112,34,6],[252,99,25,5.6],[258,124,42,6.8],[283,120,44,6.6],[291,101,27,6],[299,114,36,6.2],[311,104,30,5.8],[322,98,23,6]]
  list.forEach(([deg,far,h,r],i)=>{
    const a=deg*Math.PI/180,x=Math.cos(a)*far,z=Math.sin(a)*far,y=9*smooth(91,136,far)+1,n=Math.round(h/3.4),step=h/n,kind=i%3
    const R=t=>r*(kind===0?1-.5*t*t:kind===1?.62+.42*Math.sin(Math.PI*(.12+.8*t)):1-.42*Math.floor(t*4)/4)
    const plan=(q,t,o=0)=>{const w=q+(kind===1?t*1.4:0),e=kind===2?.9/Math.max(Math.abs(Math.cos(w)),Math.abs(Math.sin(w)))**.8:1+.1*Math.cos(3*w);return [Math.sin(q)*(R(t)*e+o),Math.cos(q)*(R(t)*e+o)]}
    s.place(x,y,z,i*.7).curtain((q,t)=>plan(q,t,-.7),0,h,n,18,{n:18,rows:kind===1?6:4,seed:i*.21,tint:['#d9d7cf','#a5825c','#cfcabb'][kind]})
    s.on('concrete').turned([[r*1.5,-14],[r*1.35,.3],[0,.35]],'#cfc4b0',{n:18})
    for(let k=1;k<=n;k++){
      const t=k/n
      s.on('concrete').slab((q,o)=>plan(q,t,o),k*step,.5,1.3,colors.white,{n:18,cap:k===n})
      s.on('led').rail(loop((q,o)=>plan(q,t,o),-.25,k*step-.55,14),.12,.05,'#ffd29a',{closed:true,faces:[2]})
      s.on('leaf').rail(loop((q,o)=>plan(q,t,o),.06,k*step+.22,16),.8,.7,k%2?'#6d9440':'#55803a',{closed:true,faces:[0,1,3]})
    }
    for(let k=0;k<5;k++)s.leaf(0,h,0,k*tau/5,r*.95,r*.5,r*.35,.1,{plain:true})
  })
}
export function highlands(s,p){bamboo(s,p,...sites.bamboo);const [x,z]=sites.bamboo;door(p,x-3.4,z-.2,inward(x,z),colors.coral)}
export function southWest(s,p){
  hive(s,p,...sites.hive,.4)
  const [x,z]=sites.hive,a=inward(x,z);door(p,x+Math.sin(a)*6.4,z+Math.cos(a)*6.4,a,colors.teal,1.8)
  for(const [i,[x,z,h,r]] of groves.entries())if(x<0)supertree(s,p,x,z,h,r,i,['#ff8fb8','#7fe6d2','#b79bff'][i])
}
