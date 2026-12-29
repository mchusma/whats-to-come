// Things to set off: fireworks, a treasure chest, a campfire and a band.
import * as T from './vendor/three.js'
import {TAU,build,moving,riders,clamp} from './kit-vehicles-parts.js'
import {trail} from './kit-vehicles-drive.js'
import {both,across,ahead,dark,brass,silver,cream} from './kit-fun-rides.js'

const hot=['#ff5a4a','#ffd24a','#63e0c0','#8fb4ff','#ff86d0','#fff3cf','#a6f06a']
// Every spark of every rocket, in one draw. The shader does the falling.
const most=5200
function sparks(){
  const g=new T.BufferGeometry(),n=k=>new T.BufferAttribute(new Float32Array(most*k),k)
  g.setAttribute('position',n(3));g.setAttribute('go',n(3));g.setAttribute('tint',n(3));g.setAttribute('when',n(3))
  g.attributes.when.array.fill(-99)
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{now:{value:0},tall:{value:700}},
    vertexShader:`attribute vec3 go,tint,when;uniform float now,tall;varying vec3 ink;varying float dim;
      void main(){float t=now-when.x,k=t/when.y;vec3 p=position+go*(1.-exp(-t*1.5))/1.5;p.y-=when.z*t*t*.5;
        dim=t<0.||k>1.?0.:pow(1.-k,1.3)*(.75+.25*sin(t*31.+position.x*9.+go.x*40.));ink=tint;
        vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=dim<=0.?0.:clamp(tall*.85/-v.z,3.5,48.);}`,
    fragmentShader:`varying vec3 ink;varying float dim;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(mix(ink*1.5,vec3(1.6),smoothstep(.4,0.,d)*.7),a*a*min(1.,dim*1.6));}`})
  const p=new T.Points(g,m);p.frustumCulled=false;p.next=0
  p.spark=(x,y,z,vx,vy,vz,c,life,fall,now)=>{
    const i=p.next++%most,{position,go,tint,when}=g.attributes
    position.setXYZ(i,x,y,z);go.setXYZ(i,vx,vy,vz);tint.setXYZ(i,c.r,c.g,c.b);when.setXYZ(i,now,life,fall)
    for(const a of [position,go,tint,when])a.needsUpdate=true
  }
  return p
}
const fireworks={
  name:'fireworks',also:['firework','firework show','rockets'],about:'A box of rockets. Light it for a show. nightly: true sets it off by itself after dark.',options:{nightly:false,color:'#c8322a'},size:[2.2,1.8,1.6],moves:true,
  make({color,nightly}){
    const thing=new T.Group(),draw=p=>{
      p.soft('wood','#9b6b43',[0,.3,0],[2,.6,1.3],.03);for(const s of [-1,1])p.box('wood','#7a5232',[0,.3+s*.18,.66],[2.02,.12,.03])
      for(let i=0;i<8;i++){const x=-.72+(i%4)*.48,z=i<4?-.28:.28,c=[color,'#2a7f8a','#f2b52c','#8a4a9c'][(i*3+(i>>2))%4]
        p.rod('paint',c,[x,.86,z],.13,.72).hoop('paint',cream,[x,.72,z],.132,.02,ahead).hoop('paint',cream,[x,1.02,z],.132,.02,ahead).add(new T.ConeGeometry(.17,.3,12),'paint',i%2?cream:color,[x,1.37,z]).rod('wood','#c9a87a',[x+.13,.9,z],.014,1.1)}
      p.tube('rope','#c4ac80',[[1,.5,.3],[1.3,.2,.5],[1.5,.03,.9],[1.9,.03,.8]],.018)
    }
    thing.add(moving(build(draw),draw,.5));const s=sparks();thing.add(s)
    Object.assign(thing.userData,{s,now:0,left:0,wait:0,up:[],nightly,rest:4});return thing
  },
  solids:()=>[{x:0,z:0,w:2,d:1.3,top:1.4}],
  update(thing,dt,time,clock){
    const u=thing.userData,{s}=u,c=new T.Color();u.now+=dt;s.material.uniforms.now.value=u.now
    if(u.nightly&&clock.night>.7&&u.left<=0&&(u.rest-=dt)<0){u.left=9;u.rest=16}
    if(u.left>0&&(u.wait-=dt)<0){
      u.left--;u.wait=.35+Math.random()*.7
      const a=Math.random()*TAU,l=Math.random()*5
      u.up.push({x:(Math.random()-.5)*1.4,y:1.4,z:0,vx:Math.cos(a)*l*.5,vz:Math.sin(a)*l*.5-1.2,vy:19+Math.random()*7,t:0,fuse:1.15+Math.random()*.4,c:hot[Math.random()*hot.length|0],kind:Math.random()*4|0})
      if(u.left<=0)for(let i=0;i<3;i++)u.up.push({...u.up.at(-1),vx:(i-1)*4,t:-.5-i*.12,kind:0,c:hot[i]})
    }
    for(const r of [...u.up]){
      if((r.t+=dt)<0)continue
      r.vy-=9*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt
      c.set('#ffc46b');s.spark(r.x,r.y,r.z,(Math.random()-.5)*.8,-1,(Math.random()-.5)*.8,c,.5,1,u.now)
      if(r.t<r.fuse)continue
      u.up.splice(u.up.indexOf(r),1);c.set(r.c)
      const n=r.kind===1?150:280,second=new T.Color(hot[Math.random()*hot.length|0])
      for(let i=0;i<n;i++){
        const y=1-2*(i+.5)/n,w=Math.sqrt(1-y*y),a=i*2.39996,k=r.kind===1?1:r.kind===2&&i%2?6.5:12+Math.random()*1.6
        // A ball, a ring, a ball in a ball, or a slow golden willow.
        if(r.kind===1)s.spark(r.x,r.y,r.z,Math.cos(i/n*TAU*2)*(i%2?13:8),Math.sin(i/n*TAU*2+r.fuse*9)*5,Math.sin(i/n*TAU*2)*(i%2?13:8),i%2?c:second,1.7,2.4,u.now)
        else s.spark(r.x,r.y,r.z,Math.cos(a)*w*k,y*k+(r.kind===3?3:0),Math.sin(a)*w*k,r.kind===3?second.set('#ffc65a'):i%2&&r.kind===2?second:c,r.kind===3?2.9:1.7+Math.random()*.5,r.kind===3?4.2:2.4,u.now)
      }
    }
  },
  use:{label:'Light the fireworks',reach:2,run(thing,tools){const u=thing.userData;if(u.left>0)return;u.left=14;u.wait=.5;tools.say('Stand back and look up!')}}
}

const chest={
  name:'treasure chest',also:['treasure','chest','loot'],about:'Creaks open and gives whoever opens it something for their bag.',options:{item:'Gold coins',icon:'🪙',color:'#8a5a34'},size:[1.7,1.3,1.1],moves:true,
  make({color,item,icon}){
    const thing=new T.Group(),draw=p=>{
      for(let i=0;i<4;i++){p.box('wood',i%2?color:'#7a4d2b',[0,.13+i*.165,.5],[1.5,.158,.07]).box('wood',i%2?'#7a4d2b':color,[0,.13+i*.165,-.5],[1.5,.158,.07]);both(s=>p.box('wood',i%2?color:'#7a4d2b',[s*.73,.13+i*.165,0],[.07,.158,.96]))}
      p.box('wood','#6b4226',[0,.05,0],[1.5,.06,1])
      both(s=>{both(k=>p.soft('brass',brass,[s*.72,.36,k*.51],[.16,.72,.08],.02));p.hoop('steel','#777d80',[s*.8,.4,0],.13,.025,[0,Math.PI/2,0])});p.soft('brass',brass,[0,.68,.53],[1.56,.07,.06],.02)
      // Gold, a crown and a few jewels.
      p.ball('brass','#e8b23c',[0,.36,0],.66,[1,.42,.66]);if(p.fine)for(let i=0;i<34;i++){const a=i*2.4,r=.1+.58*Math.sqrt(i/34);p.rod('brass',i%3?'#f0bf48':'#d9a02e',[Math.cos(a)*r,.63-r*.24+(i%3)*.012,Math.sin(a)*r*.62],.075,.022,[.5*Math.sin(i*5),0,.5*Math.cos(i*3)])}
      p.ball('chrome','#e0393f',[.3,.62,.12],.085).ball('chrome','#3fb6e0',[-.34,.6,-.05],.075).ball('chrome','#4fc06a',[.02,.66,-.16],.08).hoop('brass','#f0bf48',[-.12,.67,.16],.13,.028,[1.3,0,.2])
    }
    thing.add(moving(build(draw),draw,.4))
    const lid=build(p=>{
      for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI;p.box('wood',i%2?color:'#7a4d2b',[0,Math.sin(a)*.46,.5+Math.cos(a)*.5],[1.5,.07,.19],[Math.PI/2-a,0,0].map((v,k)=>k?v:a<Math.PI/2?Math.PI/2-a:Math.PI/2-a))}
      both(s=>{p.add(new T.CylinderGeometry(.47,.47,.06,20,1,false,0,Math.PI),'wood',color,[s*.7,0,.5],[0,0,Math.PI/2].map((v,k)=>v),[1,1,1]);for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI;p.box('brass',brass,[s*.7,Math.sin(a)*.485,.5+Math.cos(a)*.525],[.16,.05,.2],[Math.PI/2-a,0,0])}})
      p.soft('brass',brass,[0,.02,1.03],[.24,.28,.07],.03).box('paint',dark,[0,.0,1.07],[.04,.09,.01])
    })
    lid.position.set(0,.74,-.5);thing.add(lid)
    const glow=new T.Mesh(new T.CylinderGeometry(1.1,.55,1.9,24,1,true),new T.MeshBasicMaterial({color:'#ffd878',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,alphaMap:fade()}))
    glow.position.y=1.6;glow.visible=false;thing.add(glow)
    Object.assign(thing.userData,{lid,glow,item,icon,k:0});return thing
  },
  solids:()=>[{x:0,z:0,w:1.5,d:1,top:1.1}],
  update(thing,dt,time){
    const u=thing.userData;if(u.open===undefined)return
    u.k+=((u.open?1:0)-u.k)*Math.min(1,dt*2.6);u.lid.rotation.x=-u.k*1.95+(u.k>.02&&u.k<.95?Math.sin(time*40)*.006:0)
    u.glow.visible=u.k>.05;u.glow.material.opacity=u.k*(.42+.08*Math.sin(time*3))
    u.dust??=trail(thing,'#ffe08a',30,.8)
    if(u.open&&(u.next=(u.next??0)-dt)<0){u.next=.13;u.dust.add((Math.random()-.5)*1.1,.8,(Math.random()-.5)*.6,{size:.035,life:1.5,vy:.9,vx:(Math.random()-.5)*.4})}
    u.dust.tick(dt)
  },
  use:{label:'Open the chest',reach:1.6,run(thing,tools){
    const u=thing.userData
    if(u.open){u.open=false;return}
    u.open=true
    if(!u.given){u.given=true;tools.give({name:String(u.item),icon:String(u.icon)})}else tools.say('Still full of gold!')
  }}
}
let faded
function fade(){
  // Bright at the bottom, gone at the top.
  if(!faded){const d=new Uint8Array(64*4);for(let i=0;i<64;i++)d.fill(Math.round((1-i/63)**1.6*255),i*4,i*4+4);faded=new T.DataTexture(d,1,64);faded.magFilter=T.LinearFilter;faded.needsUpdate=true}
  return faded.clone()
}

const flame=p=>p.lathe('glow','#ff7a1e',[[.02,0],[.3,.16],[.27,.42],[.12,.86],[.005,1.24]],undefined,undefined,undefined,9).lathe('glow','#ffc23a',[[.02,.04],[.21,.16],[.18,.36],[.07,.66],[.005,.9]],undefined,undefined,undefined,9).lathe('glow','#fff3b8',[[.02,.06],[.11,.14],[.09,.28],[.004,.52]],undefined,undefined,undefined,8)
const campfire={
  name:'campfire',also:['camp fire','bonfire','fire pit','camp'],about:'Log seats, clay campers and marshmallows. It lights the ground at night.',options:{campers:4},size:[6.4,1.9,6.4],moves:true,
  make({campers}){
    const thing=new T.Group(),n=clamp(campers|0,0,5),draw=p=>{
      for(let i=0;i<12;i++){const a=i/12*TAU;p.add(new T.IcosahedronGeometry(.23,1),'rock',i%2?'#8d857a':'#a39a8c',[Math.sin(a)*.82,.11,Math.cos(a)*.82],[i,i*2,0],[1.1,.8,1])}
      p.rod('soil','#2c2521',[0,.03,0],.72,.05);for(let i=0;i<6;i++){const a=i/6*TAU;p.bar('bark','#5d4634',[Math.sin(a)*.6,.08,Math.cos(a)*.6],[Math.sin(a)*.06,.62,Math.cos(a)*.06],.075,7)}
      for(let i=0;i<5;i++){const a=i/5*TAU+Math.PI;p.at(Math.sin(a)*2.5,0,Math.cos(a)*2.5,a,()=>p.rod('bark','#7a6049',[0,.27,0],.27,1.5,across,.27,12).rod('wood','#d1a878',[.755,.27,0],.235,.02,across).rod('wood','#d1a878',[-.755,.27,0],.235,.02,across))}
      // A pot on a tripod off to one side, and a pile of wood.
      for(let i=0;i<6;i++)p.rod('bark',i%2?'#7a6049':'#6b5340',[2.4+(i%3)*.02,.13+(i>2?.24:0),2.0+(i%3)*.27+(i>2?.13:0)],.13,.9,across)
      for(let i=0;i<n;i++){const a=i/5*TAU+Math.PI+(i?0:0),k=2.12;p.bar('wood','#8a6a4c',[Math.sin(a+.16)*k,.95,Math.cos(a+.16)*k],[Math.sin(a+.08)*.75,.88,Math.cos(a+.08)*.75],.016,4).soft('paint','#fff6e6',[Math.sin(a+.08)*.8,.89,Math.cos(a+.08)*.8],[.13,.13,.15],.04,[0,a,0])}
    }
    const near=build(draw);if(n)near.add(riders(Array.from({length:n},(_,i)=>{const a=i/5*TAU+Math.PI;return {at:[Math.sin(a)*2.5,.6,Math.cos(a)*2.5],turn:a+Math.PI,size:.86,look:i*4+2}})))
    thing.add(moving(near,draw,.5))
    const fire=[0,1,2].map(i=>{const f=build(flame);f.position.set(Math.sin(i*2.1)*.17,.16,Math.cos(i*2.1)*.17);f.scale.setScalar(i?.72:1);thing.add(f);return f})
    // A warm pool on the ground stands in for a real light, which every surface would have to pay for.
    const pool=new T.Mesh(new T.CircleGeometry(4.6,40).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{glow:{value:.2}},
      vertexShader:'varying vec2 q;void main(){q=position.xz/4.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float glow;varying vec2 q;void main(){float d=length(q);gl_FragColor=vec4(vec3(1.,.5,.16)*glow*pow(max(0.,1.-d),1.7),1.);}'}))
    pool.position.y=.07;thing.add(pool)
    Object.assign(thing.userData,{fire,pool,treats:0});return thing
  },
  solids:()=>[{x:0,z:0,w:1.7,d:1.7,top:1},...Array.from({length:5},(_,i)=>{const a=i/5*TAU+Math.PI;return {x:Math.sin(a)*2.5,z:Math.cos(a)*2.5,w:1.5,d:.55,turn:a,top:.6}})],
  update(thing,dt,time,clock){
    const u=thing.userData;u.sparks??=trail(thing,'#ffb04a',26,.95)
    u.fire.forEach((f,i)=>{const s=(i?.72:1)*(1+.12*Math.sin(time*9+i*2)+.08*Math.sin(time*17+i));f.scale.set((i?.72:1)*(1+.07*Math.sin(time*13+i)),s,(i?.72:1)*(1+.07*Math.cos(time*11+i)));f.rotation.set(Math.sin(time*5+i)*.09,time*.7+i,Math.cos(time*4+i)*.09)})
    u.pool.material.uniforms.glow.value=(.14+clock.night*.75)*(1+.1*Math.sin(time*11)+.06*Math.sin(time*23))
    if((u.next=(u.next??0)-dt)<0){u.next=.16;u.sparks.add((Math.random()-.5)*.4,.9,(Math.random()-.5)*.4,{size:.03,life:1.7,vy:1.6,vx:(Math.random()-.5)*.8,vz:(Math.random()-.5)*.8})}
    u.sparks.tick(dt)
  },
  use:{label:'Toast a marshmallow',reach:3,run(thing,tools){
    const u=thing.userData,k=u.treats++
    if(!k)tools.give({name:'Toasted marshmallow',icon:'🍡'})
    else tools.say(['Golden and gooey','Oops, a bit burnt. Still good!','Perfect. Crunchy outside, melty inside'][k%3])
  }}
}

// The stage. The band plays a tune of its own when you ask, quietly.
const stage={
  name:'music stage',also:['stage','concert','band stand','bandstand','disco'],about:'A band, a light show and speakers. Start the music and everybody dances.',options:{color:'#8a4a9c',crowd:9},size:[11,6.4,9],moves:true,
  make({color,crowd}){
    const thing=new T.Group(),draw=p=>{
      p.soft('paint',dark,[0,.45,-1.4],[9.4,.9,5],.05).box('teak','#8f6a43',[0,.92,-1.4],[9.3,.05,4.9])
      for(let i=0;i<10;i++)p.ball('lamp','#ffd98a',[-4.3+i*.955,.72,1.13],.075)
      for(let i=0;i<3;i++)p.box('teak','#8f6a43',[3.7,.2+i*.24,1.9-i*.28],[1.3,.08,.32])
      // A truss of four tubes with lacing, up both sides and across the top.
      const truss=(a,b)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length(),n=Math.round(l/.5),up=Math.abs(d.y)>.1,o=k=>up?[[.16,0,.16],[-.16,0,.16],[-.16,0,-.16],[.16,0,-.16]][k%4]:[[0,.16,.16],[0,-.16,.16],[0,-.16,-.16],[0,.16,-.16]][k%4]
        for(let k=0;k<4;k++){const q=o(k),r=o(k+1);p.bar('steel',silver,a.map((v,i)=>v+q[i]),b.map((v,i)=>v+q[i]),.035,6);if(p.fine)for(let i=0;i<n;i++){const s=A.clone().addScaledVector(d,i/n),e=A.clone().addScaledVector(d,(i+1)/n);p.bar('steel',silver,s.toArray().map((v,j)=>v+q[j]),e.toArray().map((v,j)=>v+r[j]),.016,3)}}}
      for(const z of [.8,-3.6])both(s=>truss([s*4.5,0,z],[s*4.5,5.6,z]));truss([-4.5,5.6,.8],[4.5,5.6,.8]);truss([-4.5,5.6,-3.6],[4.5,5.6,-3.6]);both(s=>p.bar('steel',silver,[s*4.5,5.6,.8],[s*4.5,5.6,-3.6],.05))
      p.side('canvas',color,[[-4.1,5.75],[1.3,6.15],[1.3,6.2],[-4.1,5.8]],9.8,{soft:0}).box('canvas','#2b2440',[0,3.2,-3.75],[8.8,4.6,.05])
      // A sunburst of light tubes behind the band.
      for(let i=0;i<11;i++){const a=(i/10-.5)*2.5;p.bar('glow',hot[i%hot.length],[Math.sin(a)*.9,2.2+Math.cos(a)*.9,-3.68],[Math.sin(a)*2.5,2.2+Math.cos(a)*2.5,-3.68],.05,6)}
      p.ball('glow','#ffd24a',[0,2.2,-3.68],.62,[1,1,.1])
      both(s=>{for(let i=0;i<3;i++){p.soft('paint','#24272b',[s*3.75,1.42+i*.98,-.1],[1.05,.94,.8],.05).rod('paint','#3c4147',[s*3.75,1.36+i*.98,.31],.33,.04,ahead).hoop('steel','#8d9497',[s*3.75,1.36+i*.98,.33],.33,.025).ball('paint',dark,[s*3.75,1.36+i*.98,.3],.13).rod('paint','#3c4147',[s*3.75,1.76+i*.98,.31],.08,.04,ahead)}})
      for(let i=0;i<5;i++)p.rod('paint',dark,[-3+i*1.5,5.22,.85],.17,.4,[.5,0,0],.13).ball('lamp',hot[i],[-3+i*1.5,5.04,.96],.14)
      // Drums, a keyboard and a microphone.
      p.rod('paint','#d5402f',[0,1.42,-2.3],.44,.5,ahead).rod('paint',cream,[0,1.42,-2.04],.42,.02,ahead).hoop('chrome',silver,[0,1.42,-2.04],.44,.025);both(s=>p.rod('paint','#d5402f',[s*.5,1.75,-2.35],.24,.24,[.3,0,0]).rod('paint',cream,[s*.5,1.88,-2.31],.23,.015,[.3,0,0]).rod('brass',brass,[s*.95,2.3,-2.5],.36,.015,[.25,0,s*.12]).bar('steel',silver,[s*.95,.95,-2.55],[s*.95,2.3,-2.5],.02))
      p.soft('paint','#24272b',[-2.2,1.85,-1.05],[1.6,.14,.44],.03).box('paint','#fbf7ec',[-2.2,1.93,-.95],[1.46,.02,.22]);for(let i=0;i<14;i++)p.box('paint',dark,[-2.85+i*.1,1.945,-1.01],[.045,.02,.12]);both(s=>p.bar('steel',silver,[-2.2+s*.6,.95,-1.05],[-2.2-s*.6,1.8,-1.05],.025))
      p.bar('steel',silver,[.0,.95,.25],[.0,2.1,.25],.018).ball('paint',dark,[0,2.16,.27],.075).rod('steel',silver,[0,.96,.25],.2,.03)
    }
    thing.add(moving(build(draw),draw,1.4,60))
    const band=[{at:[0,.95,-2.95],size:1.15,shape:'bear',color:'cobalt',pose:'cheer'},{at:[-2.2,.95,-1.6],size:1,shape:'longneck',color:'teal',pose:'sit'},{at:[2,.95,-.9],size:1.05,shape:'bunny',color:'pink',pose:'sit'},{at:[0,.95,-.25],size:1.1,shape:'star',color:'mustard',pose:'cheer'}]
      .map(({at,...b},i)=>{const m=riders([{at:[0,b.pose==='sit'?.2:0,0],...b,pose:'stand',...b.pose==='cheer'?{pose:'cheer'}:{}}]),g=new T.Group();if(b.pose==='cheer')m.position.y=.2*b.size;else m.position.y=-.2;g.position.set(...at);g.add(m)
        if(i===2)g.add(build(p=>p.soft('varnish','#d5402f',[-.1,.52,.46],[.62,.42,.1],.09,[0,0,.4]).soft('wood','#7a5232',[.42,.76,.46],[.8,.07,.05],.015,[0,0,.4]).rod('paint',dark,[-.12,.52,.52],.08,.02,ahead)))
        thing.add(g);return g})
    const n=clamp(crowd|0,0,14),fans=[0,1,2].map(k=>{const l=Array.from({length:n},(_,i)=>i).filter(i=>i%3===k).map(i=>({at:[-3.6+(i%5)*1.7+(i>4?.7:0)+(i>9?-.5:0),.17,3+Math.floor(i/5)*1.35],turn:Math.PI,size:.92,look:i*7+k,pose:i%2?'cheer':'stand'})).map(f=>f.pose==='stand'?{...f,at:[f.at[0],0,f.at[2]]}:f),m=l.length?riders(l):new T.Group();thing.add(m);return m})
    // Beams from the lamps on the truss.
    const beam=new T.ConeGeometry(.75,6,20,1,true).translate(0,-3,0),beams=hot.slice(0,5).map((c,i)=>{const m=new T.Mesh(beam,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.1,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,alphaMap:fade()}));m.position.set(-3+i*1.5,5.1,.9);m.material.alphaMap.repeat.y=-1;m.material.alphaMap.wrapT=T.RepeatWrapping;thing.add(m);return m})
    Object.assign(thing.userData,{band,fans,beams,play:0});return thing
  },
  solids:()=>[{x:0,z:-1.4,w:9.6,d:5.1,top:3}],
  update(thing,dt,time,clock,tools){
    const u=thing.userData;u.play=Math.max(0,u.play-dt)
    const loud=u.play>0?1:.25,b=time*(u.play>0?TAU:2.6)
    u.band.forEach((g,i)=>{const base=.95;g.position.y=base+Math.abs(Math.sin(b/2+i))*.22*loud;g.rotation.z=Math.sin(b/2+i*1.3)*.14*loud;g.rotation.y=Math.sin(b/4+i)*.3*loud})
    u.fans.forEach((g,i)=>{g.position.y=Math.abs(Math.sin(b/2+i*1.05))*.3*loud;g.position.x=Math.sin(b/4+i*2)*.12*loud})
    u.beams.forEach((m,i)=>{m.rotation.set(-.2+Math.sin(time*.9*(1+loud)+i*1.7)*.34,0,Math.sin(time*.7*(1+loud)+i*2.4)*.5);m.material.opacity=(.05+clock.night*.2)*(u.play>0?1.5+.5*Math.sin(b+i):1)})
  },
  closing(thing){thing.userData.hush?.()},
  use:{label:'Start the music',reach:5,run(thing,tools){
    const u=thing.userData
    if(u.play>0){u.hush?.();u.play=0;return}
    u.play=24;u.hush=tune(24);tools.say('Everybody dance!')
  }}
}
// A short tune made from scratch. Follows the sound switch in Settings.
let ears
function tune(long){
  let saved={};try{saved=JSON.parse(localStorage.getItem('whats-to-come.sunrise.1'))??{}}catch{}
  if(saved.sound===false||saved.musicOff||!window.AudioContext)return ()=>{}
  try{
    ears??=new AudioContext();ears.resume()
    const out=ears.createGain(),start=ears.currentTime+.08,beat=.5;out.gain.value=.11;out.connect(ears.destination)
    const note=(f,t,l,type,loud)=>{const o=ears.createOscillator(),g=ears.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(loud,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(out);o.start(t);o.stop(t+l+.02);return o}
    const hz=n=>440*2**((n-69)/12),roots=[48,45,53,55],tuneful=[0,4,7,12,7,4,9,7]
    for(let i=0;i<long/beat*2;i++){
      const t=start+i*beat/2,root=roots[(i>>3)%4],minor=root===45
      if(i%2===0){const k=note(130,t,.2,'sine',.9);k.frequency.exponentialRampToValueAtTime(44,t+.14);note(hz(root),t+(i%4?beat/4:0),.3,'triangle',.7)}
      const step=tuneful[(i*3+(i>>4))%8];if(i%8!==5)note(hz(root+24+(minor&&step===4?3:step)),t,.26,'square',.16)
      if(i%8===0)for(const d of [0,minor?3:4,7])note(hz(root+12+d),t,1.7,'triangle',.22)
    }
    return ()=>{out.gain.linearRampToValueAtTime(0,ears.currentTime+.2);setTimeout(()=>out.disconnect(),300)}
  }catch(e){console.warn('No music: '+e.message);return ()=>{}}
}
export const show=[fireworks,chest,campfire,stage].map(b=>({group:'fun',...b}))
