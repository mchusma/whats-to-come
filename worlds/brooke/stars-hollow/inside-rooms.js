// The rooms you can walk into. Each is drawn only while somebody is close, and
// its walls face inward only, so you can look in from outside when the
// outside of the house is taken away. Measured from the middle of the building's floor.
export const ROOMS={
  diner:{w:11.7,d:10.4,h:4.05,floor:.1},
  'town hall':{w:10.7,d:10.3,h:4.7,floor:.1},
  'dance studio':{w:10.7,d:9.7,h:4.2,floor:.1},
  bookshop:{w:9.7,d:9.1,h:4.05,floor:.1},
  'dragonfly inn':{w:13.1,d:8.7,h:4.5,floor:.45}
}
export function rooms(t,trims,T){
  const {range,both,wall,extrude,faceOf,cube}=t,{chair,table,pumpkin,mum}=trims,PI=Math.PI
  function room(b,{w,d,h,floor},{front=[],left=[],right=[],back=[],color='#efe2c6',dado='#7d5b3c',boards='#9a6d42',ceiling='#efe9dc',panel=1.0}){
    const side=(x,z,ry,len,holes)=>b.within(x,floor,z,ry,()=>{
      const inner=holes.map(o=>({...o,x:-o.x,y:Math.max(0,o.y)}))
      wall(b,{len,h:h-floor,kind:'in stucco',color,skin:true,holes:inner})
      // The windows keep their bars when the outside of the house is not drawn,
      // seen from the room only.
      for(const o of inner)if(o.type!=='gap'){
        const c='#f0ebdd',n=o.across??2,m=o.type==='shop'?1:o.up??2
        for(let i=0;i<=n;i++)b.add('in paint',c,faceOf,b.at(o.x+(i/n-.5)*(o.w-.05),o.y+o.h/2,.02,i%n?.035:.07,o.h,1),'x',0)
        for(let i=0;i<=m;i++)b.add('in paint',c,faceOf,b.at(o.x,o.y+.03+i/m*(o.h-.06),.02,o.w,i%m?.035:.07,1),'x',0)
      }
      if(!panel)return
      b.within(0,0,.012,0,()=>wall(b,{len,h:panel,kind:'in wood',color:dado,skin:true,holes:inner}))
    })
    // The panelling stands a hair in front of the plaster.
    side(0,-d/2,0,w,back);side(0,d/2,PI,w,front);side(-w/2,0,PI/2,d,left);side(w/2,0,-PI/2,d,right)
    b.lump('in wood',boards,0,0,0,w,floor,d)
    b.add('in paint',ceiling,faceOf,b.at(0,h,0,w,d,1,PI/2),'x',0)
    if(panel){b.box('in paint',dado,0,floor+panel,-d/2+.03,w,.07,.06);for(const s of both)b.box('in paint',dado,s*(w/2-.03),floor+panel,0,.06,.07,d)}
    b.box('in paint','#f3ecdc',0,h-.16,-d/2+.05,w,.16,.1);for(const s of both)b.box('in paint','#f3ecdc',s*(w/2-.05),h-.16,0,.1,.16,d)
  }
  const pendant=(b,x,y,z,top,color='#3b5a4b',s=.46)=>{
    b.bar('in paint','#2a2a28',[x,y+.2,z],[x,top,z],.025);b.post('in paint',color,x,y,z,s,.2,{top:.35,sides:14,open:false});b.ball('lamp','#ffd694',x,y-.01,z,s*.42,s*.34,s*.42,8)
  }
  const books=['#7d2f2a','#2f5a5e','#c29a4a','#41543a','#4a3a5c','#a85a32','#d8cba8','#28405c','#8a4a5a']
  // A case of books, its back at z 0.
  function bookcase(b,x,y,z,ry,w=1.8,h=2.3,{shelves=5,color='#6d4527',full=true}={}){
    b.within(x,y,z,ry,()=>{
      b.box('in wood',color,0,0,.02,w,h,.04);for(const s of both)b.box('in wood',color,s*(w/2-.03),0,.17,.06,h,.34)
      b.box('in wood',color,0,h-.02,.18,w+.1,.08,.42);b.box('in wood',color,0,0,.17,w,.1,.34)
      const gap=(h-.14)/shelves
      range(shelves,j=>{
        const yy=.1+j*gap
        if(j)b.box('in wood',color,0,yy-.03,.17,w-.1,.03,.32)
        let at=-w/2+.08
        while(at<w/2-.16){
          const n=.1+b.hash()*.17,hh=gap*(.55+b.hash()*.3)
          if(b.hash()<.93||full===2)b.lump('in paint',books[Math.floor(b.hash()*books.length)],at+n/2,yy,.17,n*.94,hh,.2+b.hash()*.06)
          at+=n
        }
      })
    })
  }
  const rug=(b,x,y,z,w,d,color='#8c3b2e',edge='#d9b777')=>{b.lump('in paint',edge,x,y,z,w,.012,d);b.lump('in paint',color,x,y+.004,z,w-.24,.014,d-.24);b.lump('in paint',edge,x,y+.008,z,w*.55,.014,d*.5);b.lump('in paint',color,x,y+.012,z,w*.55-.12,.014,d*.5-.12)}
  function sofa(b,x,y,z,ry,w=2,color='#7c8f86',cushion='#c98a3a'){
    b.within(x,y,z,ry,()=>{
      b.box('in paint',color,0,.12,0,w,.32,.85);b.box('in paint',color,0,.3,-.34,w,.58,.2)
      for(const s of both){b.box('in paint',color,s*(w/2-.09),.12,0,.2,.52,.85);b.bar('in paint',color,[s*(w/2-.09),.64,-.42],[s*(w/2-.09),.64,.43],.23,0,10);b.box('in paint','#4a3020',s*(w/2-.15),0,.3,.08,.12,.08)}
      const n=Math.max(1,Math.round((w-.4)/.8));range(n,i=>b.box('in paint',t.darker(color),(i+.5-n/2)*(w-.42)/n,.44,.06,(w-.42)/n-.03,.13,.66))
      if(w>1.2)for(const s of both)b.box('in paint',cushion,s*(w/2-.42),.58,-.14,.38,.36,.12,-.25,0,s*.15)
    })
    b.within(x,0,z,ry,()=>b.solid(0,0,w,.85,1))
  }
  function picture(b,x,y,z,ry,w,h,color){
    b.within(x,y,z,ry,()=>{b.box('in paint','#4b3323',0,0,.02,w,h,.04);b.box('in paint','#eee5cf',0,.05,.045,w-.1,h-.1,.01);b.box('in paint',color,0,.12,.052,w-.24,h-.24,.01);b.box('in paint',t.darker(color),0,.12,.06,w-.24,(h-.24)*.4,.008)})
  }
  function mug(b,x,y,z,color='#e9e2d0'){b.post('in paint',color,x,y,z,.09,.1,{sides:7})}
  function floorLamp(b,x,y,z){b.post('in paint','#3b3027',x,y,z,.28,.04,{sides:10});b.post('in paint','#3b3027',x,y,z,.04,1.45,{sides:6});b.post('lamp','#ffd9a0',x,y+1.4,z,.4,.28,{top:.65,sides:12})}

  function diner(b,front){
    const r=ROOMS.diner,y=r.floor,{w,d,h}=r
    room(b,r,{front,color:'#d8d2ae',dado:'#5d6f58',boards:'#8d6a48',ceiling:'#e8e0cc'})
    // The counter, its stools, and the space behind it.
    b.box('in wood','#7a4c2c',.9,y,-1.95,8,.96,.62);b.box('in paint','#4a5e52',.9,y+.1,-1.62,7.9,.74,.03);b.box('in varnish','#8d4f2b',.9,y+.96,-1.9,8.2,.07,.85);b.box('brass','#c99a4a',.9,y+.2,-1.5,7.8,.05,.05)
    for(let i=0;i<8;i++)b.box('in paint','#6b8071',-2.6+i,y+.16,-1.605,.85,.6,.02)
    b.solid(.9,-1.95,8.2,.9,1.2)
    range(7,i=>{const x=-2.35+i*1.08,z=-1.05;b.post('in paint','#b9bdbb',x,y,z,.36,.04,{sides:10});b.post('in paint','#b9bdbb',x,y,z,.07,.68,{sides:7});b.post('in paint','#9c2f28',x,y+.66,z,.4,.1,{sides:12});b.post('in paint','#c9cbc6',x,y+.65,z,.42,.04,{sides:12})})
    b.solid(.9,-1.1,7.2,.4,1)
    // On it: cake under glass, a till, coffee, sugar, menus.
    b.post('in paint','#e8e4da',-2.2,y+1.03,-2,.42,.06,{sides:12});b.post('in paint','#a8642e',-2.2,y+1.09,-2,.34,.13,{sides:12});b.ball('clear','#ffffff',-2.2,y+1.12,-2,.46,.5,.46,12)
    b.post('in paint','#e8e4da',-1.5,y+1.03,-2,.42,.12,{sides:12,top:.8});range(5,i=>b.post('in paint','#c98c4d',-1.5+.12*Math.sin(i*1.26),y+1.15,-2+.12*Math.cos(i*1.26),.13,.08,{sides:7}))
    b.box('in paint','#494f4e',4,y+1.03,-2,.46,.3,.42);b.box('in paint','#d6d3c4',4,y+1.3,-2.08,.4,.2,.2,-.4)
    range(4,i=>{const x=-.4+i*1.15;b.box('in paint','#c43d2c',x,y+1.03,-1.86,.07,.17,.07);b.box('in paint','#e2b63e',x+.1,y+1.03,-1.86,.07,.15,.07);b.box('in paint','#d8dadb',x-.12,y+1.03,-1.86,.1,.12,.1);mug(b,x+.4,y+1.03,-1.72,['#e9e2d0','#3f6d73','#c98a3a','#e9e2d0'][i])})
    // The back counter: machines, pots, a wall of mugs, the hatch to the kitchen.
    b.box('in wood','#6d4527',.9,y,-4.85,8,.9,.6);b.box('in paint','#d3cdbd',.9,y+.9,-4.83,8.1,.05,.68);b.solid(.9,-4.85,8,.7,1.2)
    for(const x of [-1.9,-1.1]){b.box('in paint','#b7bab8',x,y+.95,-4.9,.55,.6,.4);b.box('in paint','#2d2f2f',x,y+1.02,-4.68,.45,.34,.05);b.post('in paint','#3b2417',x,y+.98,-4.62,.2,.2,{sides:9,top:.8});b.box('lamp','#ff7a4a',x+.18,y+1.45,-4.69,.04,.04,.02)}
    b.box('in paint','#2b3230',2.2,y+1.25,-5.19,2.3,.95,.05);b.box('in paint','#ffdfa4',2.2,y+1.32,-5.16,2.15,.8,.02);b.box('in wood','#6d4527',2.2,y+1.18,-5.0,2.5,.07,.4);b.box('in paint','#5d3d26',2.2,y+2.2,-5.12,2.5,.1,.12)
    range(3,i=>{b.post('in paint','#e9e4d8',1.6+i*.6,y+1.25,-4.96,.3,.03,{sides:10});b.ball('in paint',['#b8763a','#6d8a45','#d9b152'][i],1.6+i*.6,y+1.3,-4.96,.2,.12,.2,7)})
    for(const yy of [1.75,2.15]){b.box('in wood','#6d4527',-1.4,y+yy,-5.02,2.9,.05,.32);range(11,i=>mug(b,-2.7+i*.26,y+yy+.05,-5.0,['#e9e2d0','#3f6d73','#c98a3a','#8c3b2e'][(i*7)%4]))}
    b.sign('TODAY\nPancakes  Chili  Grilled cheese\nApple pie  Pumpkin soup\nCoffee, always',-1.2,y+2.58,-5.17,3.4,1.05,{back:'#28342f',ink:'#eee9d8',font:'hand',line:true})
    b.sign('PHONES HAVE\nTHEIR OWN TABLE\n(outside)',4.75,y+1.5,-5.17,1.1,.95,{back:'#e9dfc3',ink:'#8c2f22',font:'hand'})
    // The hardware store is still here: a wall of little drawers and paint tins.
    b.within(-w/2,y,-.2,PI/2,()=>{
      b.box('in wood','#5f3d22',0,0,.16,6.2,2.0,.32)
      const face=['#7d5230','#87592f','#74492a']
      for(let i=0;i<12;i++)for(let j=0;j<6;j++){b.box('in wood',face[(i*5+j*3)%3],(i-5.5)*.5,.13+j*.3,.33,.46,.26,.03);b.ball('brass','#c99a4a',(i-5.5)*.5,.26+j*.3,.36,.05,.05,.04,5)}
      b.box('in wood','#5f3d22',0,2.0,.18,6.4,.07,.42)
      range(9,i=>{const x=-2.6+i*.64;b.post('in paint',['#a83a26','#d9a63c','#3f6d73','#e6dec8','#55703f'][i%5],x,2.07,.2,.3,.3,{sides:10});b.post('in paint','#c9cbc6',x,2.35,.2,.31,.03,{sides:10})})
      // A saw, a spanner and a hammer on their nails.
      b.box('in paint','#b6bcbd',-1.7,2.75,.04,.75,.16,.015,0,0,.12);b.box('in paint','#7a4a2b',-1.25,2.75,.05,.22,.2,.04,0,0,.12);b.box('in paint','#7a4a2b',0,2.62,.04,.05,.5,.04);b.box('in paint','#7d8587',0,3.08,.05,.3,.09,.07);b.box('in paint','#9aa1a3',1.4,2.6,.04,.08,.5,.03,0,0,.5)
      b.solid(0,.2,6.4,.45,2)
    })
    // Tables by the windows, set for breakfast.
    for(const s of both)for(const z of [1.05,3.7]){
      const x=s*3.55
      table(b,x,y,z,{w:.95,color:'#8d5a35',kind:'in wood'});for(const j of both)chair(b,x+j*.8,y,z,-j*PI/2,'#6d4427','in paint')
      b.solid(x,z,1.0,1.0,1);b.box('in paint','#d8dadb',x,y+.77,z-.3,.1,.13,.1);b.box('in paint','#c43d2c',x+.12,y+.77,z-.32,.06,.15,.06);mug(b,x-.25,y+.77,z+.15);pumpkin(b,x+.05,y+.77,z+.02,.17)
      b.box('in paint','#f0ead8',x+.24,y+.77,z+.12,.2,.012,.28,0,.3)
    }
    b.within(w/2,y,0,-PI/2,()=>{picture(b,-3.2,1.6,0,0,.8,.6,'#a35f2c');picture(b,-2.1,1.5,0,0,.6,.75,'#4c6b74');picture(b,-1.2,1.7,0,0,.7,.5,'#6f7f45');b.box('in wood','#6d4527',2.4,1.7,.04,1.7,.12,.06);range(5,i=>b.box('brass','#c99a4a',1.75+i*.33,1.66,.1,.03,.09,.1));b.box('in paint','#6f7f45',2.05,1.0,.12,.36,.72,.12);b.box('in paint','#8c3b2e',2.75,.95,.12,.38,.78,.12)})
    for(const x of [-2.4,-.2,2,4.2])pendant(b,x,y+2.35,-1.8,h,'#3f5a4c');for(const s of both)pendant(b,s*3.55,y+2.2,2.4,h,'#a83a26')
    for(const [x,z] of [[0,2.4],[-3.5,2.4],[3.5,2.4],[1,-.6]])b.lamplight(x,z,4,'#ffb562',y+.02)
  }
  function hall(b,front,side){
    const r=ROOMS['town hall'],y=r.floor,{w,d,h}=r
    room(b,r,{front,left:side,right:side,color:'#dfe2d2',dado:'#efe9da',boards:'#a67a4c',panel:1.1})
    // The stage, the podium and the bench for the selectmen.
    const z=-d/2+1.15
    b.lump('in wood','#8a5b36',0,y,z,w-.02,.36,2.3);b.box('in paint','#5e3a22',0,y+.3,z+1.16,w-.04,.08,.06);for(const s of [-3.4,3.4])b.box('in wood','#8a5b36',s,y,z+1.38,1.3,.18,.42)
    b.walk(0,z,w,2.3,y+.36);for(const s of [-3.4,3.4])b.walk(s,z+1.38,1.3,.42,y+.18)
    b.within(0,y+.36,z+.72,0,()=>{b.box('in varnish','#7d4526',0,0,0,.72,1.05,.42);b.box('in varnish','#8d4f2b',0,1.03,.02,.86,.06,.56,.22);b.box('in paint','#e8d9ae',0,.35,.215,.4,.4,.02);b.shape('leaf','#a8661f',trims.hoop,0,.56,.23,0,0,0,.34);b.box('in paint','#f3eee0',0,1.1,.03,.3,.02,.22,.22);b.bar('in paint','#2b2d2d',[.2,1.08,-.05],[.16,1.4,.08],.02);b.ball('in paint','#2b2d2d',.16,1.42,.09,.07,.07,.09,7)})
    b.solid(0,z+.72,.8,.5,1.7)
    b.box('in varnish','#7d4526',0,y+.36+.7,z-.45,3.6,.06,.6);b.box('in paint','#2f5a5e',0,y+.4,z-.16,3.5,.66,.03);range(4,i=>chair(b,-1.35+i*.9,y+.36,z-.85,0,'#5e3a22','in paint'));b.solid(0,z-.55,3.6,.9,1.6)
    b.box('in varnish','#9a5b30',-.6,y+1.12,z-.4,.14,.1,.14)
    // A banner, two flags, the town's own seal.
    b.sign('TOWN MEETING\nTONIGHT  ·  ALL OPINIONS WELCOME',0,y+3.0,-d/2+.05,4.8,1.0,{back:'#8c2f22',ink:'#f5e6bf',font:'serif'})
    for(const s of both){b.post('in paint','#c99a4a',s*3.9,y+.36,z-.7,.05,2.5,{sides:6});b.ball('in paint','#d9ab4c',s*3.9,y+2.9,z-.7,.13,.13,.13,7);b.within(s*3.9,y+1.55,z-.66,s*.2,()=>range(4,i=>b.box('in paint',s>0?['#2c4a72','#e9e4d6','#a83a26','#e9e4d6'][i]:['#d9861f','#8c2f22','#d9861f','#5d7a3a'][i],s*-(.09+i*.13),0,.03*(i%2),.13,1.2-.05*i,.03)))}
    // Folding chairs, not quite in line.
    for(const s of both)range(5,j=>{
      const zz=3.75-j*1.15
      range(4,i=>{
        const x=s*(1.35+i*.78)
        b.within(x,y,zz,PI+(b.hash()-.5)*.2,()=>{
          const c='#8c8a7c'
          for(const k of both){b.bar('in paint',c,[k*.2,0,.22],[k*.2,.86,-.2],.03,.03);b.bar('in paint',c,[k*.2,0,-.24],[k*.2,.46,.16],.03,.03)}
          b.box('in paint','#b28a55',0,.44,-.01,.42,.035,.4);b.box('in paint','#b28a55',0,.66,-.15,.42,.18,.03,-.4)
        })
      })
      b.solid(s*2.52,zz,3,.5,1)
    })
    // Coffee and biscuits by the door.
    b.box('in paint','#efe9da',4.2,y+.72,4.7,1.7,.05,.6);b.box('in paint','#d98a1f',4.2,y+.3,4.7,1.62,.42,.5);b.solid(4.2,4.7,1.7,.6,1);b.post('in paint','#b9bdbb',3.75,y+.77,4.7,.28,.42,{sides:12});range(5,i=>mug(b,4.05+i*.12,y+.77,4.6+.1*(i%2)));b.post('in paint','#e8e4da',4.8,y+.77,4.7,.34,.03,{sides:12});range(6,i=>b.post('in paint','#b8763a',4.8+.1*Math.sin(i),y+.8,4.7+.1*Math.cos(i),.1,.03,{sides:6}))
    b.sign('EVERYONE IS WELCOME\nEVERYONE WILL BE HEARD\nONE AT A TIME',-w/2+.05,y+1.7,4.35,1.2,.9,{back:'#f3ecd8',ink:'#2f4a45',font:'serif'},PI/2)
    for(const s of both)for(const zz of [-1.6,1.9]){pendant(b,s*2.4,y+2.9,zz,h,'#e8dfc6',.6);b.lamplight(s*2.4,zz,4.5,'#ffb562',y+.02)}
    b.lamplight(0,z,4,'#ffb562',y+.38)
  }
  function studio(b,front){
    const r=ROOMS['dance studio'],y=r.floor,{w,d,h}=r
    room(b,r,{front,color:'#e8cfc0',dado:'#f0e6d6',boards:'#b98750',ceiling:'#8a6a4a'})
    // Mirrors along the back, with a barre in front.
    range(4,i=>{const x=(i-1.5)*2.35;b.box('in paint','#d9b777',x,y+.4,-d/2+.04,2.25,2.5,.05);b.box('steel','#cfd8dc',x,y+.47,-d/2+.075,2.1,2.36,.02)})
    b.bar('in varnish','#8d5a30',[-4.7,y+1.05,-d/2+.35],[4.7,y+1.05,-d/2+.35],.06);range(5,i=>b.box('in paint','#c99a4a',-4.6+i*2.3,y+1.0,-d/2+.2,.04,.05,.34))
    b.within(w/2-.35,y,0,-PI/2,()=>{b.bar('in varnish','#8d5a30',[-2.2,1.05,0],[2.2,1.05,0],.06);range(3,i=>b.post('in paint','#c99a4a',-2+i*2,0,0,.05,1.05,{sides:6}))});b.solid(w/2-.35,0,.2,4.5,1.2)
    // An upright piano that has been through a lot.
    b.within(-w/2+.55,y,-1.6,PI/2,()=>{b.box('in varnish','#5b321c',0,0,0,1.6,1.25,.5);b.box('in varnish','#5b321c',0,.62,.38,1.6,.12,.34);b.box('in paint','#f4efe2',0,.74,.42,1.4,.025,.2);range(10,i=>b.box('in paint','#26221f',-.62+i*.14,.76,.36,.05,.025,.1));b.box('in paint','#f3ecd8',0,.95,.27,.5,.3,.02,-.2);b.box('in paint','#5b321c',0,.44,1.0,.7,.07,.32);for(const s of both)b.box('in paint','#5b321c',s*.3,0,1.0,.05,.44,.28);mum(b,.55,1.25,0,'#b8482c',.3);b.solid(0,.1,1.7,.8,1.4)})
    b.sign('DANCE',-w/2+.05,y+2.3,1.9,2.6,.9,{back:'#e8cfc0',ink:'#a83a4a',font:'hand',line:false},PI/2)
    // Paper lanterns and garlands for the dance-a-thon.
    const colors=['#d9701c','#e2b13e','#b8482c','#8a9a4a','#e8d8b0']
    range(5,k=>{const z=-3.4+k*1.75;range(12,i=>{const u=(i+.5)/12,x=(u-.5)*w,yy=h-.25-.5*4*u*(1-u);b.shape('in paint',colors[(i+k)%5],pennant,x,yy,z,0,0,0,.26)})})
    for(const [x,z] of [[-2.4,-1.5],[2.4,-1.5],[-2.4,2],[2.4,2]]){b.bar('in paint','#2a2a28',[x,h-.7,z],[x,h,z],.02);b.ball('lamp','#ffdba0',x,h-.95,z,.5,.44,.5,12);b.lamplight(x,z,4,'#ffb562',y+.02)}
    b.sign('24 HOURS ON YOUR FEET\nDANCE-A-THON\nsign up at the door',w/2-.05,y+1.7,3.5,1.5,1.0,{back:'#2f4a6a',ink:'#f5e6bf',font:'serif'},-PI/2)
    range(4,i=>chair(b,-w/2+.45,y,1.2+i*.75,PI/2,'#a83a4a','in paint'));b.solid(-w/2+.45,2.3,.5,2.9,1)
  }
  const pennant=extrude([[-.4,0],[.4,0],[0,-.9]],.03)
  function shop(b,front){
    const r=ROOMS.bookshop,y=r.floor,{w,d,h}=r
    room(b,r,{front,color:'#d9c79c',dado:'#4c3018',boards:'#80552f',panel:0,ceiling:'#e6dcc3'})
    range(4,i=>bookcase(b,(i-1.5)*2.3,y,-d/2+.02,0,2.2,2.9,{shelves:6}))
    b.solid(0,-d/2+.2,w,.42,2.6)
    for(const s of both){range(3,i=>bookcase(b,s*(w/2-.02),y,-2.9+i*2.15,-s*PI/2,2.05,2.6,{shelves:5,color:'#5f3c22'}));b.solid(s*(w/2-.2),-.75,.42,6.5,2.6)}
    // Two low cases make an aisle, a round table shows the new ones.
    for(const s of both){for(const f of [0,PI])bookcase(b,s*2.35,y,-1.7+(f?-.01:.01),f,2.0,1.35,{shelves:3,color:'#7a4e2c'});b.solid(s*2.35,-1.7,2.0,.7,1.4);pumpkin(b,s*2.7,y+1.38,-1.7,.26);b.box('in paint',books[s+3],s*1.9,y+1.4,-1.7,.24,.32,.05,-.2)}
    table(b,-.2,y,1.4,{w:1.5,round:true,color:'#8d5a35',kind:'in wood'});b.solid(-.2,1.4,1.2,1.2,1)
    range(9,i=>{const a=i*.7,q=.55-.2*(i%2);b.box('in paint',books[i],-.2+q*Math.sin(a),y+.77,1.4+q*Math.cos(a),.2,.05+.05*(i%3),.27,0,a)});b.box('in paint','#8c2f22',-.2,y+.95,1.4,.26,.36,.05,-.25)
    // The desk, the till, the reading corner.
    b.box('in wood','#6d4527',3.2,y,2.75,1.9,1,.65);b.box('in varnish','#8d4f2b',3.2,y+1,2.75,2.05,.06,.8);b.solid(3.2,2.75,2,.75,1.2);b.box('in paint','#3b4240',3.5,y+1.06,2.7,.4,.26,.36);range(4,i=>b.box('in paint',books[i+2],2.7+.02*i,y+1.06+i*.055,2.75,.26,.05,.34,0,i*.2))
    rug(b,-3.0,y,2.6,2.6,2.3,'#6d2f2a');sofa(b,-3.7,y,3.1,PI*.75,1.05,'#a0522d');floorLamp(b,-4.35,y,1.9);table(b,-2.7,y,3.6,{w:.5,round:true});mug(b,-2.7,y+.77,3.6,'#3f6d73')
    b.bar('in wood','#a87b4b',[1.0,y,-3.75],[1.0,y+3,-4.25],.05,.07);b.bar('in wood','#a87b4b',[1.45,y,-3.75],[1.45,y+3,-4.25],.05,.07);range(8,i=>b.box('in wood','#a87b4b',1.225,y+.3+i*.34,-3.8-.0567*(i+.8),.42,.035,.06))
    b.sign('POETRY  ·  MYSTERY  ·  MAPS  ·  BORROW ONE',0,y+3.1,-d/2+.05,6.4,.55,{back:'#3a2a1c',ink:'#e9cf96',font:'serif'})
    for(const [x,z] of [[-2.4,-3.2],[2.4,-3.2],[0,1.4],[3.2,2.6]]){pendant(b,x,y+2.5,z,h,'#8a6a2c',.42);b.lamplight(x,z,3.6,'#ffb562',y+.02)}
    b.lamplight(-3.7,2.7,3,'#ffb562',y+.03)
  }
  function lobby(b,front){
    const r=ROOMS['dragonfly inn'],y=r.floor,{w,d,h}=r
    room(b,r,{front,color:'#c9d2bd',dado:'#efe9da',boards:'#94643a'})
    // The fireplace, always lit.
    b.within(-w/2,y,-.6,PI/2,()=>{
      for(const s of both)b.box('in drystone','#9a9184',s*.95,0,.3,.6,1.35,.6);b.box('in drystone','#9a9184',0,1.35,.3,2.5,.5,.6);b.box('in drystone','#9a9184',0,1.85,.2,1.8,h-1.85-y,.4)
      b.box('in paint','#1f1b18',0,0,.06,1.3,1.35,.06);b.lump('in paint','#6b645a',0,0,.65,2.7,.06,.75);b.box('in varnish','#6d3d20',0,1.8,.38,2.9,.12,.6)
      range(3,i=>b.bar('in paint','#4a2f1c',[-.4,.12+.08*(i==2),.3+.12*(i%2)],[.4,.14+.08*(i==2),.38-.1*(i%2)],.13,0,7))
      range(5,i=>b.shape('lamp',['#ff9a3c','#ffb84a','#ff7a2c'][i%3],flame,-.32+i*.16,.18,.34,0,i,0,[.2,.36+.16*(i%2),.2]))
      picture(b,0,2.15,.4,0,1.1,.8,'#7f8f5a');for(const s of both){b.post('in paint','#c99a4a',s*1.1,1.92,.4,.06,.18,{sides:7});b.post('in paint','#f3eee0',s*1.1,2.1,.4,.035,.16,{sides:5});pumpkin(b,s*.75,1.92,.42,.24)}
      b.solid(0,.35,2.9,.8,2)
    })
    b.lamplight(-4.9,-.6,4.2,'#ff9a4a',y+.03)
    rug(b,-3.4,y,-.6,3.2,3.6,'#5f7a6a','#e0cb9a')
    sofa(b,-3.3,y,-2.6,0,2.1,'#a65a3a','#e0cb9a');sofa(b,-3.3,y,1.45,PI,2.1,'#a65a3a','#5f7a6a')
    table(b,-3.3,y,-.6,{w:1.1,round:true,color:'#7d4a29',kind:'in wood'});b.solid(-3.3,-.6,.9,.9,1);mum(b,-3.3,y+.77,-.6,'#e0a02e',.34)
    // Reception: a desk, a bell, and a pigeonhole and key for every room.
    b.box('in wood','#7a4c2c',3.3,y,-2.5,3.2,1.02,.6);range(4,i=>b.box('in paint','#94a089',2.1+i*.8,y+.14,-2.19,.68,.74,.02));b.box('in varnish','#8d4f2b',3.3,y+1.02,-2.48,3.4,.07,.78);b.solid(3.3,-2.5,3.4,.75,1.2)
    b.ball('brass','#d9ab4c',2.6,y+1.12,-2.4,.16,.12,.16,9);b.box('in paint','#f3eee0',3.4,y+1.09,-2.4,.5,.03,.34,0,.1);mum(b,4.6,y+1.09,-2.5,'#b8482c',.4)
    b.within(3.3,y,-d/2,0,()=>{b.box('in wood','#5f3d22',0,1.15,.08,2.6,1.6,.16);for(let i=0;i<6;i++)for(let j=0;j<4;j++){const x=(i-2.5)*.42,yy=1.22+j*.38;b.box('in paint','#2f2118',x,yy,.165,.36,.31,.01);if((i*3+j)%4)b.box('brass','#d9ab4c',x,yy+.05,.18,.04,.14,.02);if((i+j*2)%3==0)b.box('in paint','#efe6d0',x+.09,yy+.03,.18,.12,.17,.02,0,0,.2)}})
    // The stairs, with a carpet, going up out of sight.
    b.within(-.15,y,-d/2,0,()=>{
      range(9,i=>{b.box('in wood','#8a5b36',-1.35+i*.31,0,.62,.32,.2*(i+1),1.15);b.box('in paint','#8c3b2e',-1.35+i*.31,.2*(i+1),.62,.33,.015,.65)})
      range(9,i=>b.box('in paint','#f0ead8',-1.35+i*.31,.2*(i+1),1.16,.04,.85,.04));b.bar('in varnish','#6d3d20',[-1.4,1.05,1.16],[1.2,2.75,1.16],.07);b.post('in paint','#f0ead8',-1.5,0,1.16,.13,1.15,{sides:8});b.ball('in paint','#6d3d20',-1.5,1.2,1.16,.17,.17,.17,8)
      b.solid(-.1,.62,2.9,1.25,2)
    })
    for(const x of [3.1,5]){table(b,x,y,2.3,{w:.9,round:true,color:'#efe9da',kind:'in paint'});for(const j of both)chair(b,x,y,2.3+j*.75,j>0?PI:0,'#e8e0cc','in paint');b.solid(x,2.3,.8,1.7,1);mum(b,x,y+.77,2.3,'#d9701c',.24);mug(b,x+.25,y+.77,2.2)}
    floorLamp(b,-1.7,y,-2.9);floorLamp(b,-5.9,y,2.4);b.lamplight(-1.7,-2.6,3.4,'#ffb562',y+.02)
    for(const [x,z] of [[0,1.6],[3.3,-1.8],[4,2.3]]){pendant(b,x,y+2.6,z,h,'#7f9488',.5);b.lamplight(x,z,3.6,'#ffb562',y+.03)}
    for(const s of [2.6,-2.6])b.within(w/2,y,s,-PI/2,()=>picture(b,0,1.45,0,0,.9,.7,s>0?'#5f7f8a':'#a8763a'))
  }
  const flame=new T.ConeGeometry(.5,1,6).translate(0,.5,0)
  return {diner,'town hall':hall,'dance studio':studio,bookshop:shop,'dragonfly inn':lobby}
}
