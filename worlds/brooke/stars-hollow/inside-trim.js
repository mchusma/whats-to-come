// The small things every New England street has: pumpkins, mums, porches,
// store fronts and signs on brackets. `t` is the workshop from inside-parts.js.
export function trimmings(t,T){
  const {range,both,extrude,wall,shell,gable,flatRoof,steps,rail,wallLamp,awning,darker,chimney,rows,skin,cube,faceOf}=t
  const white='#f1ede2'
  // Ten ribs, low and round, sitting flat.
  const ribbed=skin(20,7,(u,v)=>{
    const a=u*Math.PI*2,q=v*Math.PI,r=.5*Math.sin(q)*(1-.1*Math.abs(Math.sin(a*5)))*1.0,y=-Math.cos(q)*.36
    return [r*Math.cos(a),y+(1-Math.min(1,Math.sin(q)*2.2))*(v>.5?-.05:.04),-r*Math.sin(a)]
  })
  const hoop=new T.TorusGeometry(.42,.1,5,14)
  const oranges=['#d9701c','#e2842a','#c75f17','#e8a04a','#efe3c8']
  function pumpkin(b,x,y,z,s=.4,color){
    const c=color??oranges[Math.floor(b.hash()*4.4)],turn=b.hash()*6
    b.shape('paint',c,ribbed,x,y+s*.34,z,0,turn,0,s)
    b.bar('paint','#6d6a35',[x,y+s*.62,z],[x+.05*s,y+s*.86,z+.06*s],s*.11,0,5)
  }
  function pumpkins(b,x,y,z,n=3,side=1){
    const spots=[[0,0,.46],[.42,.1,.34],[.12,.36,.27],[.68,-.12,.4],[.52,.42,.22]]
    for(const [a,c,s] of spots.slice(0,n))pumpkin(b,x+a*side,y,z+c,s)
  }
  // Chrysanthemums in a pot, the flower of the season.
  function mum(b,x,y,z,color='#d98a1f',s=.55){
    b.post('paint','#9a5a3b',x,y,z,s*.62,s*.5,{top:1.22,sides:9})
    b.plant('shrub','leaf','#5d7a3a',x,y+s*.36,z,s*1.05,s*.75,s*1.05,b.hash()*6)
    for(const k of [0,1])b.plant('blossom','paint',color,x,y+s*.4,z,s*1.25,s*.86,s*1.25,k*.8+b.hash())
  }
  function wreath(b,x,y,z,s=.5){
    b.shape('leaf','#8a6a2c',hoop,x,y,z,0,0,0,s)
    for(let i=0;i<7;i++){const a=i*.9;b.ball('paint',['#c2451f','#e0a02e','#8c2f22'][i%3],x+.42*s*Math.sin(a),y+.42*s*Math.cos(a),z+.05,.17*s,.17*s,.1,6)}
    b.box('paint','#a83a26',x,y-.52*s,z+.06,.16*s,.22*s,.02)
  }
  const hay=(b,x,z,ry=0)=>b.within(x,0,z,ry,()=>{b.lump('paint','#d3ab55',0,0,0,.95,.46,.5);for(const s of both)b.box('paint','#a98439',s*.25,.0,0,.03,.47,.51)})
  function crate(b,x,y,z,fruit,{w=.62,d=.46,tilt=.3}={}){
    b.within(x,y,z,0,()=>{
      b.box('wood','#a87b4b',0,0,0,w,.05,d)
      for(const s of both){b.box('wood','#b0834f',0,.03,s*d/2,w,.17,.025);b.box('wood','#a87b4b',s*w/2,.03,0,.025,.17,d)}
      const nx=4,nz=3
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)b.ball('paint',fruit,(i-(nx-1)/2)*w/nx,.16+.03*b.hash(),(j-(nz-1)/2)*d/nz,.16,.14,.16,6)
    },tilt)
  }
  const chair=(b,x,y,z,ry,color='#7b4a2b',kind='paint')=>b.within(x,y,z,ry,()=>{
    for(const s of both){b.box(kind,color,s*.19,0,.19,.04,.45,.04);b.box(kind,color,s*.19,0,-.19,.04,.92,.04)}
    b.box(kind,color,0,.43,0,.44,.05,.44);b.box(kind,color,0,.8,-.19,.4,.12,.03);b.box(kind,color,0,.62,-.19,.4,.06,.03)
  })
  function table(b,x,y,z,{w=.85,d=w,round,color='#8a5a36',kind='paint',leg='#33302c'}={}){
    if(round)b.post(kind,color,x,y+.72,z,w,.05,{sides:14});else b.box(kind,color,x,y+.72,z,w,.05,d)
    b.post('paint',leg,x,y+.03,z,.08,.7,{sides:7});b.post('paint',leg,x,y,z,w*.55,.04,{sides:10})
  }
  function bench(b,x,y,z,ry=0,color='#6f4a2d',w=1.6){
    b.within(x,y,z,ry,()=>{
      for(const s of both){b.box('paint','#2f3230',s*(w/2-.12),0,0,.06,.44,.42);b.box('paint','#2f3230',s*(w/2-.12),.44,-.2,.06,.5,.05)}
      range(3,i=>b.box('wood',color,0,.44,-.14+i*.15,w,.04,.12));range(3,i=>b.box('wood',color,0,.56+i*.15,-.18,w,.11,.03))
    })
  }
  // A board on an iron arm, painted on both sides.
  function hangingSign(b,x,y,z,text,style={},w=1.0,h=.7){
    b.bar('paint','#24282a',[x,y+h+.22,z],[x,y+h+.22,z+w+.32],.05);b.bar('paint','#24282a',[x,y+h-.35,z],[x,y+h+.2,z+w*.55],.035)
    b.box('paint',style.back??'#24423e',x,y,z+.2+w/2,.06,h,w)
    for(const s of both){b.sign(text,x+s*.036,y+.02,z+.2+w/2,w-.05,h-.04,style,s*Math.PI/2);b.bar('paint','#24282a',[x,y+h,z+.2+w/2+s*w*.36],[x,y+h+.22,z+.2+w/2+s*w*.36],.02)}
  }
  // The heavy board across the top of a shop front, with small blocks under it.
  function cornice(b,w,y,z,color=white,{h=.34,out=.32,blocks=.75}={}){
    b.box('paint',color,0,y,z+out/2-.1,w+.24,h*.45,out+.2);b.box('paint',color,0,y+h*.45,z+out/2-.04,w+.4,h*.55,out+.34)
    const n=Math.round(w/blocks);range(n,i=>b.box('paint',color,(i+.5-n/2)*w/n,y-.26,z+out*.36,.13,.28,out*.72))
    b.far(()=>b.box('paint',color,0,y,z+.1,w+.3,h,out+.3))
  }
  // Doors that stand open, with a light over them. Leaves gap w x 2.5 in a hole w x top.
  function entrance(b,x,z,{w=1.8,top=3.1,color='#5b3524',trim=white,y=0,t:thick=.24}={}){
    b.within(x,y,z,0,()=>{
      for(const s of both){b.box('paint',trim,s*(w/2+.06),0,.0,.12,top+.1,.3);b.within(s*(w/2-.02),0,-thick,s*1.42,()=>{
        const c=s*-(w/4)
        b.box('paint',color,c,.02,0,w/2-.02,2.42,.05)
        for(const f of both){b.box('paint',darker(color),c,.2,f*.03,w*.33,.7,.015);b.box('clear','#ffffff',c,1.05,f*.03,w*.33,1.2,.01)}
        b.ball('brass','#d2a14a',c*1.85,1.05,.06,.08,.08,.08,7)
      })}
      b.box('paint',trim,0,2.5,-thick/2,w,.12,thick);b.box('paint',trim,0,top,.02,w+.3,.14,.36)
      b.box('clear','#ffffff',0,2.62,-thick/2,w,top-2.62,.012);b.blind(0,2.62,-thick/2+.02,w,top-2.62);b.blind(0,0,-thick*.8,w,2.5)
      b.box('paint','#8a8579',0,0,.12,w+.1,.09,.5)
    })
  }
  // Walls to bump into, with a way through the front.
  function walls(b,w,d,{door=0,gap=1.8,t:thick=.3,open=true}={}){
    if(!open){b.solid(0,0,w,d,5);return}
    b.solid(0,-d/2+thick/2,w,thick,5)
    for(const s of both)b.solid(s*(w/2-thick/2),0,thick,d,5)
    const a=door-gap/2+w/2,c=w/2-door-gap/2
    b.solid(-w/2+a/2,d/2-thick/2,a,thick,5);b.solid(w/2-c/2,d/2-thick/2,c,thick,5)
  }
  // A boarded porch: deck, posts, rails, a roof and steps where the door is.
  function porch(b,{x0,x1,z,deep=2,y=.45,h=2.7,color=white,floor='#8b8478',roof='#77685a',door=0,stepW=1.8,post='square',lamp=true,rails=true,roofPitch=.24,from=0}){
    const w=x1-x0,mx=(x0+x1)/2,zf=z+deep
    b.all(()=>b.box('wood',floor,mx,y-.1,z+deep/2,w,.1,deep+.1))
    b.box('paint','#6b675e',mx,0,z+deep/2-.08,w-.1,y-.1,deep-.1)
    const n=Math.max(2,Math.round(w/2.5)),spots=[x0+.12,x1-.12,door-stepW/2-.12,door+stepW/2+.12]
    for(let i=1;i<n;i++){const x=x0+w*i/n;if(Math.abs(x-door)>stepW/2+.7)spots.push(x)}
    for(const x of spots){
      b.box('paint',color,x,y,zf-.12,.17,h,.17);b.box('paint',color,x,y,zf-.12,.26,.22,.26);b.box('paint',color,x,y+h-.18,zf-.12,.26,.18,.26)
      b.far(()=>b.box('paint',color,x,y,zf-.12,.17,h,.17))
    }
    if(rails){
      const row=[...new Set(spots)].sort((p,q)=>p-q)
      for(let i=1;i<row.length;i++)if(Math.abs((row[i]+row[i-1])/2-door)>.2)rail(b,[row[i-1],y,zf-.12],[row[i],y,zf-.12],{h:.85,color,post:false,gap:.2})
      for(const x of [x0+.1,x1-.1])rail(b,[x,y,z],[x,y,zf-.12],{h:.85,color,post:false,gap:.2})
      const l=door-stepW/2-x0,r=x1-door-stepW/2
      if(l>.3)b.solid(x0+l/2,zf-.1,l,.2,1.3);if(r>.3)b.solid(x1-r/2,zf-.1,r,.2,1.3)
      for(const x of [x0+.1,x1-.1])b.solid(x,z+deep/2,.2,deep,1.3)
    }
    b.box('paint',color,mx,y+h,zf-.12,w+.1,.26,.22)
    const long=deep+.5,a=Math.atan(roofPitch)
    b.all(()=>b.box('shingle',roof,mx,y+h+.2+roofPitch*long/2-.05,z+long/2-.05,w+.5,.12,long/Math.cos(a),a))
    b.add('paint','#dfe6e2',faceOf,b.at(mx,y+h+.18,z+deep/2,w,deep,1,Math.PI/2),'x',0)
    for(const s of both)b.shape('siding',color,extrude([[0,0],[deep-.1,0],[0,deep*roofPitch]],.1),mx+s*(w/2-.05),y+h+.2,z,0,-Math.PI/2,0)
    steps(b,zf,y,stepW,{n:3,run:.3,kind:'wood',color:floor})
    b.walk(mx,z+deep/2-.12,w,deep+.24,y);for(const s of both)b.walk(door+s*stepW/4,zf+.45,stepW/2,.92,[y,.03])
    if(lamp){b.bar('paint','#2b302f',[door,y+h+.16,z+deep/2],[door,y+h-.12,z+deep/2],.03);b.box('lamp','#ffd89a',door,y+h-.4,z+deep/2,.17,.26,.17);b.box('paint','#2b302f',door,y+h-.13,z+deep/2,.23,.05,.23);b.lamplight(door,z+deep/2,4,'#ffb562',y+.03)}
  }
  // Eight small panes, a sill and shutters: the window this town is made of.
  const sash=(x,y,{w=.95,h=1.5,shutters,...more}={})=>({x,y,w,h,type:'window',across:2,up:3,shutters,head:true,...more})
  // A clapboard house. Everything is measured from its own middle.
  function house(b,{w=8.4,d=7.4,storeys=2,storey=2.8,base=.45,color='#dfe3dd',kind='siding',trim=white,roof='#5f5a57',shutters,door='#8c2f22',doorX=0,along='x',pitch=.75,porch:deck,windows=[-1,1],upper=3,chimneyAt,dormers=0,cross,solid=true,flowers}){
    const H=storeys*storey,front=[]
    front.push({x:doorX,y:0,w:1.05,h:2.2,type:'door',door,head:true})
    for(const x of windows)front.push(sash(x*w/2,.75,{shutters}))
    for(let s=1;s<storeys;s++)range(upper,i=>front.push(sash((i-(upper-1)/2)*w/upper,s*storey+.75,{h:1.4,shutters,box:flowers&&i%2===0})))
    b.all(()=>b.box('drystone','#8f887d',0,0,0,w+.06,base+.02,d+.06))
    const side=rows({len:d,floors:storeys,storey,n:2,w:.9,h:1.4,sill:.75,across:2,up:3,sill2:0,casing:.08}),back=rows({len:w,floors:storeys,storey,n:3,w:.9,h:1.3,bare:true})
    b.within(0,base,0,0,()=>{
      shell(b,{w,d,h:H,kind,color,trim,front,back,left:side,right:side,corner:trim})
      gable(b,{w,d,y:H,pitch,along,kind:'shingle',color:roof,wallColor:color,wallKind:kind,trim,over:.4})
      // A small window up in the gable.
      const rise=(along==='x'?d:w)/2*pitch
      if(rise>2)for(const s of both)b.within(along==='x'?s*w/2:0,H+rise*.24,along==='x'?0:s*d/2,along==='x'?s*Math.PI/2:s>0?0:Math.PI,()=>{b.glass(0,0,.03,.6,.9,.05);b.box('paint',trim,0,.42,.07,.6,.05,.04);b.box('paint',trim,0,0,.07,.04,.9,.04);for(const j of both)b.box('paint',trim,j*.35,-.06,.04,.1,1.06,.08);b.box('paint',trim,0,.9,.05,.9,.1,.1);b.box('paint',trim,0,-.09,.06,.9,.09,.12)})
      b.box('paint',trim,0,storey-.06,d/2+.01,w+.04,.13,.05)
      range(dormers,i=>{
        const x=(i-(dormers-1)/2)*w/Math.max(dormers,1.6),z=d/2-1.35
        b.within(x,H+(d/2-z-1.0)*pitch,z,0,()=>{
          b.all(()=>b.box(kind,color,0,-.5,-.2,1.3,1.75,2))
          b.within(0,0,.8,0,()=>{b.glass(0,.12,.02,.75,.95,.05);for(const s of both)b.box('paint',trim,s*.44,.02,.04,.13,1.15,.08);b.box('paint',trim,0,.02,.06,1,.1,.12);b.box('paint',trim,0,.55,.05,.75,.04,.05)})
          gable(b,{w:1.3,d:2,y:1.25,pitch:.8,along:'z',over:.16,color:roof,wallColor:color,wallKind:kind,trim,thick:.09})
        })
      })
      if(cross){
        // A second gable that looks at the street.
        const {x,wide=3.6,deep=.5}=cross
        b.within(x,0,d/2,0,()=>{
          b.within(0,storey,deep,0,()=>wall(b,{len:wide,h:H-storey,kind,color,trim,holes:[sash(0,.7,{w:1.2,h:1.45,shutters})]}))
          for(const s of both)b.box(kind,color,s*(wide/2-.12),storey,deep/2,.24,H-storey,deep)
          b.box('paint',trim,0,storey-.12,deep/2,wide+.1,.14,deep+.1)
          for(const s of both)b.bar('paint',trim,[s*(wide/2-.15),storey-.6,.02],[s*(wide/2-.15),storey-.08,deep-.05],.09,.09)
          b.within(0,H,deep-1.6,0,()=>gable(b,{w:wide,d:3.2,y:0,pitch:.95,along:'z',over:.3,color:roof,wallColor:color,wallKind:kind,trim}))
        })
      }
      if(chimneyAt)chimney(b,chimneyAt[0]*w/2,H-.2,chimneyAt[1]*d/2,(along==='x'?d:w)/2*pitch+1.2)
    })
    if(solid)b.solid(0,0,w,d,5)
    if(deck)porch(b,{x0:-w/2,x1:w/2,z:d/2,deep:1.9,door:doorX,color:trim,roof,y:base,h:2.45,...deck})
    else b.within(doorX,0,d/2,0,()=>{
      b.box('paint','#9b958a',0,0,.5,1.7,base,1);steps(b,1,base,1.5,{n:2,kind:'paint',color:'#a8a296'})
      b.shape('siding',trim,extrude([[-.95,0],[.95,0],[0,.62]],.1),0,base+2.7,.85);for(const s of both){b.box('shingle',roof,s*.52,base+2.96,.45,1.2,.08,1,0,0,-s*.58);b.bar('paint',trim,[s*.75,base+2.0,.02],[s*.75,base+2.62,.75],.08,.08)}
      wallLamp(b,.85,base+1.75,0)
    })
    return H+base
  }
  return {pumpkin,pumpkins,mum,wreath,hay,crate,chair,table,bench,hangingSign,cornice,entrance,walls,porch,sash,house,white,hoop}
}
