// The things to do: lift, monorail, farm, lantern drones and chimes.
import {sparse} from '../web/land-nature.js'
import {T,sculpt,colors,mix,smooth,tau,chance,evening,copies,grow,fern,vine,lights,blooms} from './kit.js'
import {drops as spray} from './glass.js'
import {plant} from '../web/land-plants.js'
import {surface} from '../web/daylight.js'
import {bloom} from './ground.js'
import {along,height,stationAt} from './transit.js'
import {chimeSite,farmSite,padSite,stationSite} from './street.js'

const spot=(scene,x,z)=>{const o=new T.Object3D();o.position.set(x,0,z);scene.add(o);return o}

// A trip borrows the camera. Any key or tap ends it early.
export function trips(api){
  let end
  return (length,frame,done)=>{
    if(!api.view){api.say('The view is lovely, but the ride is resting right now.');return}
    if(end)return
    let t=0
    const early=()=>{if(t>1.2)finish()}
    const finish=()=>{
      if(!end)return
      end=null;removeEventListener('pointerdown',early,true);removeEventListener('keydown',early,true)
      api.view(null);done?.(t>=length)
    }
    end=finish
    addEventListener('pointerdown',early,true);addEventListener('keydown',early,true)
    api.view((camera,dt)=>{t+=dt;if(t>=length)return finish();frame(camera,t,dt)})
  }
}
// Soft bells, made on the spot. No sound files.
let audio
function ring(note,when=0,loud=.16){
  try{
    audio??=new AudioContext();if(audio.state==='suspended')audio.resume()
    const start=audio.currentTime+when
    for(const [k,v,l] of [[1,1,1.9],[2.76,.32,.8],[5.4,.13,.35]]){
      const o=audio.createOscillator(),g=audio.createGain()
      o.frequency.value=note*k;g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(loud*v,start+.008);g.gain.exponentialRampToValueAtTime(.0004,start+l)
      o.connect(g).connect(audio.destination);o.start(start);o.stop(start+l)
    }
  }catch{}
}
const scale=[392,440,523.25,587.33,659.25,783.99,880,1046.5]

// Beds climb a spiral mast. The crop on them really grows.
export const farmBeds=Array.from({length:34},(_,i)=>{const a=i*.62,y=1.5+i*.42;return [Math.sin(a)*3.2,y,Math.cos(a)*3.2,a]})
export function farmTower(s,p){
  const [x,z]=farmSite
  s.place(x,0,z).on('concrete').turned([[4.6,0],[4.6,.32],[0,.34]],colors.pale,{n:40})
  s.on('paint').rope([[0,.3,0],[0,8,0],[0,17,0]],t=>mix(.42,.24,t),colors.white,{n:14,steps:4})
  // Two steel rails wind up with the trays, one carries the grow lights.
  s.rail(farmBeds.map(([u,y,v])=>[u*.72,y-.22,v*.72]),.14,.2,colors.white,{out:(_,q)=>[q.x,0,q.z]})
  s.on('led').rail(farmBeds.map(([u,y,v])=>[u*1.4,y-.12,v*1.4]),.05,.05,'#ff9fd0')
  s.on('steel').rail(farmBeds.map(([u,y,v])=>[u*1.4,y-.2,v*1.4]),.07,.07,colors.steel)
  for(const [u,y,v,a] of farmBeds){
    s.place(x,0,z).on('paint').rail([[Math.sin(a)*.3,y-.7,Math.cos(a)*.3],[u*.72,y-.3,v*.72],[u*1.38,y-.16,v*1.38]],.08,.12,colors.white)
    s.place(x+u*1.06,y,z+v*1.06).turned([[.7,-.14],[1.02,-.08],[1.05,.2],[.98,.2],[.95,.06]],'#e6e2d8',{n:22})
    s.on('soil').turned([[.96,.12],[0,.14]],'#4e3b2c',{n:18})
  }
  s.place(x,17,z);for(let k=0;k<8;k++)s.leaf(0,-.2,0,k*tau/8,4.2,2,1.4,.2)
  for(let i=0;i<9;i++){const a=i*.7+1,X=x+Math.sin(a)*4,Z=z+Math.cos(a)*4;if(i%2)grow('heather',X,.32,Z,1,blooms[i%5]);else fern(X,.32,Z,1.5,1)}
}

export function play(api,{lift,trains}){
  const {scene,every,use,touch,say,give}=api,trip=trips(api),look=new T.Vector3(),eye=new T.Vector3()
  const act=(x,z,label,fn,d=4.5)=>use(spot(scene,x,z),label,fn,d)

  // Glass lift to the sky garden on top of the Bloom.
  act(0,-33.8,'Ride to the sky garden',()=>trip(27,(camera,t)=>{
    const up=smooth(.5,9,t),down=smooth(23,26.6,t),rise=up*(1-down)
    lift.y=.4+27.5*rise
    const orbit=smooth(8,12,t)*(1-smooth(22,24.5,t)),a=mix(.72,.72+(t-8)*.2,orbit)
    // Swing out past the petals before climbing over them.
    const out=smooth(3,7.5,t)*(1-smooth(24.2,26.6,t)),r=mix(13.5,25,out),y=lift.y+mix(1.6,11,orbit)
    camera.position.set(bloom[0]+Math.sin(a)*r,y,bloom[1]+Math.cos(a)*r)
    // Look over the city on the way up, then across the flower from the rim.
    look.set(mix(2,bloom[0]-Math.sin(a)*3,orbit),mix(lift.y*.45,30,orbit),mix(12,bloom[1]-Math.cos(a)*3,orbit))
    camera.lookAt(look)
  },whole=>{lift.y=null;say(whole?'You can see all six lands from up there.':'Back on the ground.')}),5)

  // One lap of the city on the monorail.
  const [sx,sz]=stationSite,k=Math.hypot(sx,sz)
  act(sx*(1-6.2/k),sz*(1-6.2/k),'Ride the City Loop',()=>{
    trains.held=true;trains.at[0]=stationAt-26
    trip(39,(camera,t,dt)=>{
      const pace=9.2*smooth(-1,3,t)*(1-smooth(35,39,t))
      trains.at[0]+=dt*pace
      const d=trains.at[0],swing=Math.sin(t*.19)
      along(d-20-3*swing,eye);along(d+9,look)
      const inward=1-(3.5+2.5*swing)/Math.hypot(eye.x,eye.z)
      camera.position.set(eye.x*inward,height+4.6+1.4*swing,eye.z*inward)
      camera.lookAt(look.x*.96,height+1.2+3*smooth(6,14,t)*(1-smooth(20,26,t)),look.z*.96)
    },whole=>{trains.held=false;if(whole)give?.({name:'City Loop ticket',icon:'🎫'});say(whole?'City Loop, all stops. Keep the ticket.':'You hop off early.')})
  },5)

  // The vertical farm: sow, water, pick.
  const [fx,fz]=farmSite,sprouts=new T.Group(),each=4,leafs=plant('heather',0).far.leaves,plants=[]
  // Four lettuces to a tray, in greens and reds. Each grows from the soil up.
  const lettuce=new T.InstancedMesh(leafs,surface('leaf',true),farmBeds.length*each),q0=new T.Object3D(),shade=new T.Color()
  farmBeds.forEach(([u,y,v,a],i)=>{for(let j=0;j<each;j++){
    const k=i*each+j;q0.position.set(u*1.06+.45*Math.cos(j*tau/4+a),-.02,v*1.06+.45*Math.sin(j*tau/4+a));q0.rotation.y=k;q0.scale.setScalar(.72);q0.updateMatrix()
    lettuce.setMatrixAt(k,q0.matrix);lettuce.setColorAt(k,shade.set(['#86a94a','#5c8a3c','#a4b85c','#8a4a5a'][(i+j%2)%4]))
  }})
  // From across the city, a few big leaves to a head.
  const plain=sparse(leafs,4,100),beside=()=>{const near=Math.hypot(api.hero.position.x-fx,api.hero.position.z-fz)<26;lettuce.geometry=near?leafs:plain;lettuce.castShadow=near}
  sprouts.add(lettuce);lettuce.castShadow=true
  for(const m of sprouts.children){const base=[];for(let i=0;i<m.count;i++){const q=new T.Matrix4();m.getMatrixAt(i,q);base.push(q)}plants.push([m,base]);m.frustumCulled=false}
  sprouts.position.set(fx,0,fz);scene.add(sprouts)
  let grown=1,want=1,stage=2,drops=0
  const q=new T.Matrix4(),pos=new T.Vector3(),rot=new T.Quaternion(),size=new T.Vector3()
  const settle=()=>{for(const [m,base] of plants){
    const per=m.count/farmBeds.length
    base.forEach((b,i)=>{
      const bed=farmBeds[Math.floor(i/per)],g=Math.max(.001,Math.min(1.15,grown*1.5-.5*Math.floor(i/per)/farmBeds.length))
      b.decompose(pos,rot,size);pos.y=bed[1]+.16+pos.y*g;size.multiplyScalar(g);m.setMatrixAt(i,q.compose(pos,rot,size))
    });m.instanceMatrix.needsUpdate=true
  }}
  settle()
  const mist=spray(Array.from({length:60},(_,i)=>[Math.sin(i*2.4)*(2+chance(i)*2.4),1+chance(i+7)*15,Math.cos(i*2.4)*(2+chance(i)*2.4)]),{size:1.7,opacity:.3,rise:-1.4})
  mist.position.set(fx,0,fz);mist.visible=false;scene.add(mist)
  const near=1-6.4/Math.hypot(fx,fz)
  act(fx*near,fz*near,'Tend the vertical farm',()=>{
    if(Math.abs(want-grown)>.03)return say('Give it a moment. You can see it growing.')
    stage=(stage+1)%3
    if(stage===0){want=.0;ring(523,0);give?.({name:'Sky farm basket',icon:'🥬'});say('You fill a basket. The beds are empty now, so sow some more.')}
    else if(stage===1){want=.38;ring(659,0);say('Seeds in. They need a drink.')}
    else{want=1;drops=6;ring(784,0);ring(1046,.12);say('Mist on. Look up, it is growing.')}
  },5)

  // Paper-lantern drones. Launch one and it joins the drift over the city.
  const paper=sculpt()
  paper.on('led').turned([[.3,-.55],[.56,-.4],[.72,0],[.56,.42],[.3,.56]],'#ffab5c',{n:12,soft:true})
  paper.on('wood');for(const y of [-.55,.56])paper.turned([[.31,y-.03],[.33,y+.03]],'#8d5c35',{n:16})
  paper.on('steel').rail([[-.7,.7,0],[.7,.7,0]],.05,.04,colors.dark);for(const u of [-.7,.7])paper.on('clear').sheet(1,12,(a,v)=>[u+Math.sin(v*tau)*.34*a,.78,Math.cos(v*tau)*.34*a],'#fff')
  const total=44,lanterns=copies(paper.mesh(),total,scene)
  const flock=Array.from({length:total},(_,i)=>({born:i<20?-200-i*13:null,seed:i})),o=new T.Object3D(),[px,pz]=padSite;let next=20,launched=0,clockT=0
  act(px*.93,pz*.93,'Launch a lantern drone',()=>{
    flock[next].born=clockT;next=next+1<total?next+1:20;launched++
    scale.slice(2,6).forEach((n,i)=>ring(n,i*.11,.1))
    say(['Up it goes. Make a wish.','It found the others.','The sky is filling up.'][Math.min(2,launched-1)])
  })

  // The chime garden: walk through it to play.
  const [cx,cz]=chimeSite,chimes=[],played=new Set();let bloomAt=-99
  // Brass and steel tubes on cords.
  scale.forEach((note,i)=>{
    const a=i*tau/8+.4,x=cx+Math.sin(a)*4.3,z=cz+Math.cos(a)*4.3,g=sculpt(),h=2.7-i*.17
    g.on(i%2?'steel':'brass').rope([[0,-.35,0],[0,-h,0]],.15,i%2?colors.steel:colors.brass,{n:16,steps:1}).turned([[0,-.35],[.15,-.35]],colors.brass,{n:16})
    g.on('rope').rope([[0,0,0],[0,-.4,0]],.025,'#cdb285',{n:5,steps:1}).rope([[0,-h,0],[0,-h-.3,0]],.02,'#cdb285',{n:5,steps:1})
    g.on('wood').rail([[0,-h-.3,-.16],[0,-h-.3,.16]],.04,.3,'#8d5c35',{out:()=>[0,1,0]})
    g.on('led').rope([[0,-.33,0],[0,-.38,0]],.17,'#ffc98a',{n:12,steps:1})
    const bar=g.mesh();bar.position.set(x,3.9,z);scene.add(bar)
    chimes.push({bar,x,z,a,hit:-9})
    touch(bar,1.25,()=>{
      chimes[i].hit=clockT;ring(note);played.add(i)
      if(played.size===8){played.clear();bloomAt=clockT;[0,2,4,5,7,5,7].forEach((n,j)=>ring(scale[n],.35+j*.13,.12));say('The whole garden sings back.')}
    })
  })
  const petals=lights(Array.from({length:70},(_,i)=>[Math.sin(i*2.4)*Math.sqrt(i)*.66,chance(i)*6,Math.cos(i*2.4)*Math.sqrt(i)*.66,.26,['#ff9fc4','#ffd36b','#8dffd9','#c9a4ff'][i%4],.3]))
  petals.position.set(cx,0,cz);petals.visible=false;scene.add(petals)

  every((dt,t)=>{
    clockT=t
    if(Math.abs(want-grown)>.004){grown+=Math.sign(want-grown)*Math.min(Math.abs(want-grown),dt*(want<grown?.9:.22));settle()}
    beside();drops=Math.max(0,drops-dt);mist.visible=drops>0;mist.rotation.y=t*.2
    const dark=Math.max(evening.nightfall.value,evening.afterglow.value*.7)
    flock.forEach((f,i)=>{
      const age=f.born===null?-1:t-f.born
      if(age<0)o.scale.setScalar(.0001)
      else{
        // The resident lanterns wait on the ground out of sight until dusk.
        const rise=smooth(0,14,age),a=f.seed*2.4+t*.018,r=20+22*chance(f.seed)
        const y=mix(1.4,17+13*chance(f.seed+3),rise)+.7*Math.sin(t*.5+f.seed)
        o.position.set(mix(px,Math.cos(a)*r,rise),y,mix(pz,-10+Math.sin(a)*r,rise));o.rotation.set(0,t*.2+f.seed,.08*Math.sin(t+f.seed))
        o.scale.setScalar((i<20?dark:1)*1.05+.0001)
      }
      o.updateMatrix();lanterns.put(i,o.matrix)
    });lanterns.done()
    for(const c of chimes){const e=t-c.hit,w=e<4?Math.exp(-e*1.1)*.34*Math.sin(e*7):.02*Math.sin(t*1.1+c.a);c.bar.rotation.set(Math.cos(c.a)*w,0,-Math.sin(c.a)*w)}
    const e=t-bloomAt;petals.visible=e<9;if(e<9){petals.position.y=-5+7*smooth(0,2.2,e)-1.1*Math.max(0,e-2.6);petals.rotation.y=e*.5;petals.scale.setScalar(.3+.9*smooth(0,1.6,e))}
  })
}
export function playground(s,p){
  const [cx,cz]=chimeSite
  // The chimes hang from a steamed timber ring on four bent posts.
  s.place(cx,0,cz).on('wood').rail(Array.from({length:40},(_,i)=>[Math.sin(i*tau/40)*4.3,4,Math.cos(i*tau/40)*4.3]),.2,.26,'#a8713f',{closed:true})
  for(let i=0;i<4;i++){
    const a=i*tau/4+.4-tau/16,x=Math.sin(a)*4.3,z=Math.cos(a)*4.3
    s.on('wood').rail([[1.14,.1],[1.13,1.6],[1.09,3.1],[1,4.1],[.84,4.9],[.6,5.5],[.3,5.85],[0,5.95]].map(([k,y])=>[x*k,y,z*k]),.22,.36,'#b07a48',{out:()=>[Math.sin(a),.4,Math.cos(a)],grow:t=>1.1-.4*t})
    s.on('steel').rail([[x*1.14,.05,z*1.14],[x*1.14,.6,z*1.14]],.34,.46,colors.dark,{out:()=>[Math.sin(a),0,Math.cos(a)]})
    for(let k=0;k<5;k++)vine(cx+x*(1.14-.02*k),1.3+k*.9,cz+z*(1.14-.02*k),1,1.3,a)
    for(let k=0;k<3;k++){const w=a+(k-1)*.12;if(k===1)grow('bush',cx+Math.sin(w)*5.9,.05,cz+Math.cos(w)*5.9,.7);else fern(cx+Math.sin(w)*5.7,.05,cz+Math.cos(w)*5.7,1.3,1)}
  }
  s.on('brass').ball(0,6.05,0,.5,.5,.5,colors.brass,0,10)
  s.on('paving').turned([[5.6,.03],[5.6,.1],[0,.11]],colors.stone,{n:48})
  s.on('brass').turned([[2.2,.112],[2.12,.116]],colors.brass,{n:48}).turned([[4.34,.112],[4.26,.116]],colors.brass,{n:48});s.on('led').turned([[2.1,.114],[2.04,.116]],'#ffc98a',{n:48})
  // The lantern pad and its rack.
  const [px,pz]=padSite
  s.place(px,0,pz).on('teak').turned([[2.7,.3],[0,.3]],'#b58a62',{n:40});s.on('steel').turned([[2.7,.02],[2.74,.02],[2.74,.34],[2.68,.34]],colors.dark,{n:40})
  s.on('led').turned([[1.72,.312],[1.64,.314]],'#ffb765',{n:40})
  for(const y of [.55,1.55])s.on('wood').rail(Array.from({length:14},(_,i)=>{const a=.5+i*3/13;return [Math.sin(a)*3.4,y,Math.cos(a)*3.4]}),.7,.07,'#a97b50')
  for(const a of [.55,1.5,2.5,3.45])s.rail([[Math.sin(a)*3.4,0,Math.cos(a)*3.4],[Math.sin(a)*3.4,2.4,Math.cos(a)*3.4]],.1,.6,'#8d5c35',{out:()=>[Math.cos(a),0,-Math.sin(a)]})
  for(let i=0;i<14;i++){const a=.75+i%7*.41,y=i<7?.9:1.9,x=Math.sin(a)*3.4,z=Math.cos(a)*3.4;s.place(px+x,y,pz+z).on('led').turned([[.16,-.28],[.32,-.16],[.36,.02],[.28,.22],[.16,.3]],['#ffab5c','#ff8f6a','#ffd08a'][i%3],{n:12,soft:true})}
  s.place()
}
