// A small real-looking thing for each material in the library's picture.
// A new material shows up on a plain block until it gets a piece here.
export function piece(kind,skin,{T,real,clay}){
  const g=new T.Group()
  const add=(shape,x=0,y=0,z=0,look=skin,turn=[0,0,0])=>{
    const m=new T.Mesh(shape,look)
    m.position.set(x,y,z);m.rotation.set(...turn);m.castShadow=m.receiveShadow=true;g.add(m)
    return m
  }
  const box=(w,h,d,...rest)=>add(new T.BoxGeometry(w,h,d),...rest)
  const rod=(r,h,...rest)=>add(new T.CylinderGeometry(r,r,h,24),...rest)
  const spun=(line,...rest)=>add(new T.LatheGeometry(line.map(p=>new T.Vector2(...p)),48),...rest)
  const white=real('paint','#efe9da'),stone=real('limestone'),timber=real('wood')
  // A corner of a building with a window, standing on a stone base.
  const corner=()=>{
    box(3.4,.25,2.4,0,.12,0,stone)
    box(3.2,.8,2.2,0,.65,0);box(3.2,.6,2.2,0,2.55,0)
    box(1,1.2,2.2,-1.1,1.65,0);box(1,1.2,2.2,1.1,1.65,0)
    box(1.2,1.2,1.9,0,1.65,-.05,real('glass'))
    for(const x of [-.57,0,.57])box(.07,1.2,.12,x,1.65,1.02,white)
    box(1.2,.07,.12,0,1.65,1.02,white);box(1.5,.1,.35,0,1.02,1.12,white)
    box(3.45,.14,2.45,0,2.92,0,white)
  }
  const roof=()=>{
    box(3,1,2.2,0,.5,0,real('stucco'))
    const end=new T.Shape([new T.Vector2(-1.1,0),new T.Vector2(1.1,0),new T.Vector2(0,.95)])
    for(const x of [-1.5,1.3])add(new T.ExtrudeGeometry(end,{depth:.2,bevelEnabled:false}),x,1,0,real('stucco'),[0,Math.PI/2,0])
    for(const s of [-1,1])box(3.5,.1,1.75,0,1.5,s*.66,skin,[s*.71,0,0])
    box(3.5,.12,.2,0,2.08,0)
  }
  // A square of ground, cut out like a slice of cake.
  const land=(bumps=.12,on)=>{
    const top=new T.BoxGeometry(4,.7,4,40,1,40),at=top.attributes.position
    for(let i=0;i<at.count;i++)if(at.getY(i)>0){const x=at.getX(i),z=at.getZ(i);at.setY(i,.35+bumps*(Math.sin(x*1.7+z*.6)+Math.sin(z*2.1-x)*.6))}
    top.computeVertexNormals();add(top,0,.35,0);on?.()
  }
  const slab=on=>{box(4,.4,4,0,.2,0);on?.()}
  const leafy=(long,wide,many,out)=>{
    const one=new T.Shape();one.moveTo(0,0);one.quadraticCurveTo(wide,long*.45,0,long);one.quadraticCurveTo(-wide,long*.45,0,0)
    rod(.6,.7,0,.35,0,real('rooftile'));rod(.62,.1,0,.7,0,real('soil'))
    for(let i=0;i<many;i++){
      const leaf=new T.ShapeGeometry(one,10),at=leaf.attributes.position
      // Each one bends over with its own weight.
      for(let j=0;j<at.count;j++){const y=at.getY(j);at.setZ(j,-Math.abs(at.getX(j))*.35+out*(y/long)**2*long);at.setY(j,y*(1-.25*(y/long)*out))}
      leaf.computeVertexNormals();add(leaf,0,.7,0,skin,[.25+.5*((i*7%many)/many),i*2.4,0]).rotation.order='YXZ'
    }
  }
  const made={
    paint:()=>{box(2,3.1,.25,0,1.55,-.1,real('brick'));box(1.5,2.7,.16,0,1.4,.08,white);box(1.25,2.5,.14,0,1.3,.14,real('paint','#d9694e'))
      for(const [x,y,h] of [[-.29,1.85,1],[.29,1.85,1],[-.29,.7,.8],[.29,.7,.8]])box(.4,h,.05,x,y,.22,real('paint','#e07c62'))
      add(new T.SphereGeometry(.07,16,12),.5,1.25,.26,real('brass'));box(2.2,.18,.9,0,.02,.4,stone)},
    teak:()=>{for(let i=0;i<9;i++)box(3.6,.12,.36,0,.5,-1.6+i*.4);for(const x of [-1.4,1.4])box(.2,.4,3.5,x,.24,0,timber)},
    wood:()=>{for(const y of [.2,.65,1.1,1.55])for(const s of [-1,1]){box(2,.4,.1,0,y,s*.95);box(.1,.4,1.8,s*.95,y,0)}
      for(const x of [-.9,.9])for(const z of [-1.02,1.02])box(.22,1.9,.12,x,.92,z);box(2.7,.22,.1,0,.9,1.04,skin,[0,0,.72]);box(1.8,.1,1.8,0,1.5,0)},
    varnish:()=>{rod(1.4,.14,0,1.5,0);spun([[.75,0],[.7,.1],[.2,.25],[.14,.6],[.24,.9],[.14,1.2],[.3,1.45]])},
    siding:corner,stucco:corner,brick:corner,
    limestone:()=>{box(1.5,.3,1.5,0,.15,0);spun([[.62,.3],[.62,.42],[.5,.5],[.44,1.5],[.4,2.6],[.5,2.7],[.6,2.85],[0,2.85]]);box(1.4,.25,1.4,0,2.97,0)},
    drystone:()=>{box(3.6,1.1,.7,0,.55,0);for(let i=0;i<14;i++)box(.2,.32,.66,-1.65+i*.254,1.22,0,skin,[0,0,.14+.1*Math.sin(i*4)])},
    rock:()=>{for(const [r,x,z,k] of [[1.2,-.3,0,0],[.65,1.2,.5,2],[.4,.35,1.25,4]]){
      const m=new T.IcosahedronGeometry(r,5),at=m.attributes.position,v=new T.Vector3()
      for(let i=0;i<at.count;i++){v.fromBufferAttribute(at,i);const n=v.clone().normalize();v.multiplyScalar(1+.13*Math.sin(n.x*4+k)+.1*Math.sin(n.y*6+k)+.08*Math.sin(n.z*7-k));at.setXYZ(i,v.x,v.y*.78,v.z)}
      m.computeVertexNormals();add(m,x,r*.6,z)}},
    paving:()=>slab(()=>{box(4,.75,.3,0,.37,-1.95,stone);box(1.1,.5,1.1,-1,.65,-1,real('rooftile'));add(new T.SphereGeometry(.55,20,14),-1,1.25,-1,real('leaf'))}),
    concrete:()=>{for(let i=0;i<4;i++)box(3,.4*(i+1),.7,0,.2*(i+1),1.05-i*.7)},
    asphalt:()=>slab(()=>{for(const z of [-1.3,0,1.3])box(.16,.02,.8,0,.41,z,white);for(const x of [-1.85,1.85])box(.3,.55,4,x,.27,0,real('concrete'))}),
    path:()=>land(.05),soil:()=>land(.04,()=>{for(let i=0;i<4;i++)add(new T.CapsuleGeometry(.26,3.2,6,16),-1.4+i*.93,.68,0,skin,[Math.PI/2,0,0])}),
    redsoil:()=>land(.13),gravel:()=>land(.05),sand:()=>land(.09),desert:()=>land(.13),grass:()=>land(.06),meadow:()=>land(.12),dune:()=>land(.24),snow:()=>land(.17),
    rooftile:roof,metalroof:roof,shingle:roof,
    bark:()=>{for(const [x,y] of [[-.55,.5],[.55,.5],[0,1.42]]){rod(.5,2.8,x,y,0,skin,[Math.PI/2,0,0]);rod(.46,2.84,x,y,0,real('wood','#c9a06c'),[Math.PI/2,0,0])}},
    palmbark:()=>{add(new T.CylinderGeometry(.3,.46,3,24),0,1.5,0);rod(1,.1,0,.05,0,real('sand'))},
    leaf:()=>leafy(1.5,.62,16,.5),palm:()=>leafy(2.3,.3,13,.9),
    canvas:()=>{const side=new T.Shape([new T.Vector2(-1.3,0),new T.Vector2(1.3,0),new T.Vector2(0,1.9)])
      for(const s of [-1,1])box(3,.05,2.32,0,.95,s*.65,skin,[s*.972,0,0]);add(new T.ShapeGeometry(side),-1.45,0,0,skin,[0,Math.PI/2,0])
      add(new T.CylinderGeometry(.05,.05,3.4,12),0,1.9,0,timber,[0,0,Math.PI/2]);for(const x of [-1.6,1.6])rod(.05,2.1,x,1.05,0,timber)},
    rope:()=>{for(let j=0;j<4;j++)add(new T.TorusGeometry(.9-j*.03,.13,14,60),0,.13+j*.23,0,skin,[Math.PI/2,0,0])
      add(new T.TubeGeometry(new T.CatmullRomCurve3([[.85,.8,0],[1.2,.35,.5],[1.1,.13,1.1],[.3,.13,1.5]].map(p=>new T.Vector3(...p))),40,.13,12))},
    brass:()=>{spun([[1,0],[1.02,.08],[.8,.3],[.62,.8],[.55,1.25],[.35,1.5],[0,1.56]],0,.35,0);add(new T.SphereGeometry(.2,20,14),0,.35,0);add(new T.TorusGeometry(.2,.06,12,30),0,2.05,0)},
    chrome:()=>{spun([[0,0],[.75,.02],[.95,.3],[.9,.75],[.55,1.15],[.4,1.2]]);spun([[.42,1.18],[.3,1.32],[0,1.36]]);add(new T.SphereGeometry(.11,18,12),0,1.45,0,real('paint','#2b2b2b'))
      add(new T.TorusGeometry(.66,.07,12,40,Math.PI),0,1.05,0,real('paint','#2b2b2b'));add(new T.CylinderGeometry(.08,.17,.95,20),1.05,.85,0,skin,[0,0,-.75])},
    steel:()=>{for(const z of [-.7,.7]){for(const y of [.1,.9])box(3.4,.14,.8,0,y,z);box(3.4,.8,.13,0,.5,z)}box(3.4,.14,.8,0,1.1,0);box(3.4,.8,.13,0,1.5,0);box(3.4,.14,.8,0,1.9,0)},
    solar:()=>{for(const x of [-1.05,1.05]){box(1.95,.1,2.4,x,1.15,0,real('steel'),[.6,0,0]);box(1.83,.06,2.28,x,1.2,.03,skin,[.6,0,0]);rod(.07,1.2,x,.6,-.2,real('steel'))}},
    glass:()=>{for(const x of [-1.2,0,1.2])box(.12,2.6,.2,x,1.3,0,white);for(const y of [.06,1.3,2.55])box(2.5,.12,.2,0,y,0,white);box(2.3,2.5,.05,0,1.3,0);box(2.9,.14,.5,0,-.05,.05,stone)},
    lamp:()=>{const iron=real('paint','#2c3134');add(new T.CylinderGeometry(.42,.3,.85,6),0,1.35,0);box(.9,.1,.9,0,.86,0,iron);add(new T.ConeGeometry(.66,.45,6),0,2,0,iron);add(new T.TorusGeometry(.16,.04,10,24),0,2.32,0,iron)
      for(let i=0;i<6;i++){const a=i*Math.PI/3;box(.05,.9,.05,Math.sin(a)*.38,1.35,Math.cos(a)*.38,iron)}rod(.1,.8,0,.4,0,iron);rod(.4,.12,0,.06,0,iron)}
  }
  if(Object.hasOwn(made,kind))made[kind]();else box(2,2,2,0,1,0)
  return g
}
