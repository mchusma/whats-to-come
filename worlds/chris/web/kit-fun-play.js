// The playground and the sports field.
import * as T from './vendor/three.js'
import {TAU,build,moving,riders,mix,clamp,ease} from './kit-vehicles-parts.js'
import {ride,trail,coast} from './kit-vehicles-drive.js'
import {both,across,ahead,dark,brass,silver,cream,toLand,toBlock,cat,gone} from './kit-fun-rides.js'

const place=(thing,tools,x,z)=>{const p=toLand(thing,tools,new T.Vector3(x,0,z));tools.hero.go(p.x,p.z)}
const p0=new T.Vector3(),p1=new T.Vector3()

// Swings.
const swings={
  name:'swings',also:['swing','swing set'],about:'Three swings on a wooden frame. Two are busy, one is yours. Pump to go higher.',options:{color:'#e87f3a'},size:[6.6,3.9,3],moves:true,
  make({color}){
    const thing=new T.Group(),draw=p=>{
      both(s=>{both(k=>p.bar('wood','#9b6b43',[s*3,3.7,0],[s*3.25,0,k*1.45],.1));p.bar('wood','#9b6b43',[s*3.12,1.5,-.85],[s*3.12,1.5,.85],.06)})
      p.bar('wood','#a5764c',[-3.35,3.7,0],[3.35,3.7,0],.12).box('sand','#dcc59a',[0,.02,0],[5.6,.05,4.2])
    }
    thing.add(moving(build(draw),draw,.8))
    const seats=[-1.9,0,1.9].map((x,i)=>{
      const g=build(p=>{both(s=>p.bar('steel','#8d9497',[s*.3,0,0],[s*.3,-2.8,0],.016,4));p.soft('paint',color,[0,-2.82,0],[.72,.07,.32],.03)})
      g.position.set(x,3.62,0);thing.add(g)
      if(i!==1)g.add(riders([{at:[0,-2.72,-.04],size:.86,look:i*3+2,pose:'sit'}]))
      return g
    })
    thing.userData.seats=seats;return thing
  },
  solids:()=>[{x:-3.1,z:0,w:.3,d:2.6,top:3},{x:3.1,z:0,w:.3,d:2.6,top:3},{x:0,z:0,w:5,d:.5,top:1.2}],
  update(thing,dt,time){const [a,b,c]=thing.userData.seats;a.rotation.x=Math.sin(time*1.85)*.55;c.rotation.x=Math.sin(time*1.85+2)*.42;if(!thing.userData.on)b.rotation.x=Math.sin(time*1.4)*.03},
  use:{label:'Swing',reach:2,run(thing,tools){
    const u=thing.userData,seat=u.seats[1],you=cat('sit',.9,[0,-2.72,-.04])
    if(u.on)return
    u.on=true;seat.add(you)
    let a=.12,w=0,best=0
    ride(tools,{hint:'Hold Up or Space to pump as you swing. E to hop off',exit:'Hop off',up:'Pump',
      left(){u.on=false;gone(you);place(thing,tools,0,2.4)},
      frame(camera,dt,input,session){
        const push=(input.up||input.y>.2)&&Math.abs(w)>.02?Math.sign(w)*1.15:0
        w+=(-3.4*Math.sin(a)+push-w*.07)*dt;a+=w*dt
        if(Math.abs(a)>1.35){a=Math.sign(a)*1.35;w*=-.2}
        seat.rotation.x=-a;you.rotation.x=0
        best=Math.max(best,Math.abs(a));session.big(best>1.2&&session.time%9<2?'Up to the sky!':'')
        toLand(thing,tools,p0.set(3.1,2.3,-5.2));toLand(thing,tools,p1.set(0,1.7+Math.abs(a)*.6,Math.sin(a)*1.4))
        camera.position.copy(p0);camera.lookAt(p1)
      }})
  }}
}

const trampoline={
  name:'trampoline',also:['bouncer','jumping mat'],about:'Tap Space as you land to bounce higher, and use the arrows to flip.',options:{color:'#2a7f8a'},size:[4.6,1.1,4.6],moves:true,
  make({color}){
    const thing=new T.Group(),draw=p=>{
      p.hoop('steel',silver,[0,.95,0],2.15,.06,ahead).lathe('paint',color,[[2.2,.98],[2.16,1.04],[1.76,1.03],[1.72,.99]],[0,0,0],undefined,undefined,36)
      for(let i=0;i<6;i++){const a=i/6*TAU;p.bar('steel',silver,[Math.sin(a)*2.12,.95,Math.cos(a)*2.12],[Math.sin(a)*2.2,0,Math.cos(a)*2.2],.05)}
      for(let i=0;i<3;i++)p.box('wood','#9b6b43',[0,.25+i*.27,2.85-i*.2],[.8,.06,.24]);both(s=>p.bar('wood','#9b6b43',[s*.4,0,3],[s*.4,1,2.25],.04))
    }
    const mat=build(p=>p.add(new T.CircleGeometry(1.76,36,0,TAU).rotateX(-Math.PI/2),'paint','#22262a'))
    // The mat is a fine disc, so its middle can sink.
    const g=new T.RingGeometry(.001,1.76,32,6).rotateX(-Math.PI/2),c=new Float32Array(g.attributes.position.count*3).fill(.02);g.setAttribute('color',new T.BufferAttribute(c,3))
    mat.children[0].geometry.dispose();mat.children[0].geometry=g;mat.position.y=.97
    thing.add(moving(build(draw),draw),mat)
    const jumper=riders([{at:[0,0,0],size:.86,shape:'frog',color:'green',pose:'cheer'}]);jumper.position.set(.7,.95,-.5);thing.add(jumper)
    Object.assign(thing.userData,{mat:g,jumper});return thing
  },
  solids:()=>[{x:0,z:0,w:3.9,d:3.9,top:1.1}],
  update(thing,dt,time){
    const u=thing.userData,k=Math.abs(Math.sin(time*2.3));u.jumper.position.y=.95+k*1.2;u.jumper.rotation.y=time*.8
    sag(u.mat,u.on?u.on.x:.7,u.on?u.on.z:-.5,u.on?u.on.d:Math.max(0,.3-k)*.9)
  },
  use:{label:'Bounce',reach:2,run(thing,tools){
    const u=thing.userData,you=cat('cheer',.9);if(u.on)return
    u.on={x:-.5,z:.3,d:0};thing.add(you)
    let y=2,v=0,top=1.6,spin=0,flips=0,press=0
    ride(tools,{hint:'Tap Space just as you land to go higher. Up and down flip. E to climb off',exit:'Climb off',up:'Bounce',
      left(){u.on=null;gone(you);place(thing,tools,0,3.7)},
      frame(camera,dt,input,session){
        press=Math.max(0,press-dt);if(input.tapped)press=.32
        v-=13*dt;y+=v*dt
        const air=y>1.3
        if(air){spin+=input.y*dt*6.5}
        if(y<.95){
          y=.95;top=clamp(press>0?top+1.15:top*.86,1.2,8.5);v=Math.sqrt(2*13*top);press=0
          const n=Math.round(Math.abs(spin)/TAU);if(n){flips+=n;session.big(n>1?n+' flips!':'Flip!');session.said=session.time}else if(top>7.4){session.big('Sky high!');session.said=session.time}
          spin=0;u.on.hit=1
        }
        if(session.time-(session.said??-9)>1.1)session.big('')
        u.on.hit=(u.on.hit??0)*Math.exp(-dt*7);u.on.d=u.on.hit*.5
        u.on.x=clamp(u.on.x+input.x*-1.6*dt,-1,1)
        you.position.set(u.on.x,y-.0,u.on.z);you.rotation.x=spin
        toLand(thing,tools,p0.set(1.4,2.2+y*.35,-6.6-y*.3));toLand(thing,tools,p1.set(0,1.1+y*.62,0))
        camera.position.lerp(p0,session.time<.1?1:ease(dt,6));camera.lookAt(p1)
      }})
  }}
}
function sag(g,x,z,d){
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i),edge=1-Math.min(1,Math.hypot(a,b)/1.76);p.setY(i,-(d+.05)*Math.min(1,edge*2.4)*Math.exp(-((a-x)**2+(b-z)**2)*.9))}
  p.needsUpdate=true;g.computeVertexNormals()
}

// Half pipe. Along the ramp the profile is an arc, a flat and an arc.
const R=2.5,flat=1.7,arc=R*Math.PI/2
const pipe=s=>{const a=Math.abs(s),k=Math.sign(s);if(a<flat)return [s,0,0];const t=(a-flat)/R;return t<Math.PI/2?[k*(flat+Math.sin(t)*R),R-Math.cos(t)*R,k*t]:[k*(flat+R),R+(a-flat-arc),k*Math.PI/2]}
const skate={
  name:'skate ramp',also:['half pipe','halfpipe','skatepark','ramp'],about:'A wooden half pipe. Pump to fly out of the top.',options:{color:'#3a6ea5'},size:[11,3.6,5],moves:true,
  make({color}){
    const thing=new T.Group(),draw=p=>{
      const prof=[];for(let i=0;i<=(p.fine?28:10);i++)prof.push(pipe(mix(-(flat+arc),flat+arc,i/(p.fine?28:10))))
      const pts=[[-(flat+R)-1.15,0],[-(flat+R)-1.15,R],...prof.map(([x,y])=>[x,y+.06]),[flat+R+1.15,R],[flat+R+1.15,0]]
      p.at(0,0,0,Math.PI/2,()=>p.side('wood','#b98a55',pts.map(([x,y])=>[x,y]),4.6,{soft:0}))
      both(s=>{
        p.rod('chrome',silver,[s*(flat+R),R+.06,0],.05,4.6,ahead).box('teak','#a8794c',[s*(flat+R+.6),R+.03,0],[1.1,.06,4.6])
        for(let i=0;i<4;i++)p.bar('steel',silver,[s*(flat+R+1.12),R,-2.2+i*1.47],[s*(flat+R+1.12),R+1,-2.2+i*1.47],.03);p.bar('steel',silver,[s*(flat+R+1.12),R+1,-2.2],[s*(flat+R+1.12),R+1,2.2],.035)
        both(k=>p.soft('paint',color,[s*(flat+R-.1),1.1,k*2.33],[2.2,.5,.04],.015).soft('paint','#f2b52c',[s*(flat+R-.1),.75,k*2.33],[2.2,.1,.05],.015))
      })
    }
    thing.add(moving(build(draw),draw,1.2))
    const board=()=>build(p=>{p.soft('varnish','#d5402f',[0,.14,0],[.3,.04,1],.02).soft('varnish','#d5402f',[0,.17,.55],[.28,.035,.24],.015,[-.4,0,0]).soft('varnish','#d5402f',[0,.17,-.55],[.28,.035,.24],.015,[.4,0,0]);both(s=>both(k=>p.rod('paint',cream,[s*.13,.06,k*.33],.055,.05,across)))})
    const other=new T.Group();other.add(board(),riders([{at:[0,.16,0],turn:Math.PI/2,size:.8,shape:'bunny',color:'violet',hat:'bobble',pose:'stand'}]))
    thing.add(other);Object.assign(thing.userData,{board,other,s:-3,v:0});return thing
  },
  solids:()=>[{x:0,z:0,w:10.8,d:4.6,top:3.4}],
  update(thing,dt){
    const u=thing.userData
    roll(u,dt,Math.abs(u.v)>.4&&Math.abs(u.s)<flat+1?Math.sign(u.v)*2.4:0);if(Math.abs(u.v)<.2&&Math.abs(u.s)<.5)u.v=5
    set(u.other,u.s,u.on?-1.4:-.9,u.v)
  },
  use:{label:'Drop in',reach:2,run(thing,tools){
    const u=thing.userData,me=new T.Group(),you=cat('stand',.9,[0,.16,0]),st={s:-(flat+arc),v:.5,z:.7};if(u.on)return
    you.rotation.y=Math.PI/2;u.on=true;me.add(u.board(),you);thing.add(me)
    let spin=0,best=0
    ride(tools,{hint:'Hold Space through the bottom to pump. Left and right spin in the air. E to stop',exit:'Stop',up:'Pump',
      left(){u.on=false;you.geometry.dispose();me.traverse(m=>{if(m.isMesh&&m!==you)m.geometry.dispose()});me.removeFromParent();place(thing,tools,0,3.4)},
      frame(camera,dt,input,session){
        const pump=(input.up||input.y>.2)&&Math.abs(st.s)<flat+1.2
        roll(st,dt,pump?Math.sign(st.v)*6:0)
        const over=Math.abs(st.s)-flat-arc
        if(over>0){spin+=input.x*dt*8;best=Math.max(best,over)}
        else{if(Math.abs(spin)>5)session.big(Math.round(Math.abs(spin)/Math.PI)*180+'!');else if(best>1.3)session.big('Big air!');if(best>0||spin)session.said=session.time;spin=0;best=0}
        if(session.time-(session.said??-9)>1.2)session.big('')
        set(me,st.s,st.z,st.v,spin)
        toLand(thing,tools,p0.set(st.s*.25,2.7,9.4));toLand(thing,tools,p1.set(me.position.x*.6,1.6+Math.max(0,me.position.y-2)*.6,0))
        camera.position.lerp(p0,session.time<.1?1:ease(dt,5));camera.lookAt(p1)
      }})
  }}
}
function roll(o,dt,push){
  const a=Math.abs(o.s),t=clamp((a-flat)/R,0,Math.PI/2),pull=a<flat?0:-Math.sign(o.s)*9.8*Math.sin(t)
  o.v=clamp(o.v+(pull+push-o.v*.06)*dt,-10.4,10.4);o.s+=o.v*dt
}
function set(o,s,z,v,spin=0){
  const [x,y,t]=pipe(s);o.position.set(x,y+.07,z)
  // Nose along the ramp, tipped to the slope.
  o.rotation.order='ZYX';o.rotation.z=t;o.rotation.y=Math.PI/2+spin
}

// Football.
const football={
  name:'football pitch',also:['soccer pitch','soccer field','football field','goal'],about:'Run into the ball to kick it. Two keepers, two goals and a score.',options:{width:15,long:24,color:'#d5402f',second:'#3a6ea5'},size:[17,2.7,27],moves:true,
  make({width:w,long:l,color,second}){
    const thing=new T.Group(),draw=p=>{
      for(let i=0;i<8;i++)p.box('grass',i%2?'#6f9a45':'#628c3c',[0,.012,-l/2+(i+.5)*l/8],[w+1.4,.024,l/8+(i===0||i===7?0:0)])
      const white='#f6f3ea',stripe=(x,z,a,b)=>p.box('paint',white,[x,.03,z],[a,.012,b])
      both(s=>{
        stripe(s*w/2,0,.1,l);stripe(0,s*l/2,w,.1);stripe(0,s*(l/2-3),6.4,.1);both(k=>stripe(k*3.2,s*(l/2-1.5),.1,3))
        // Goals, with a net you can see through.
        const z=s*l/2,g=1.9,h=2.1,c='#fbf8f0'
        both(k=>p.bar('paint',c,[k*g,0,z],[k*g,h,z],.065).bar('paint',c,[k*g,0,z+s*1.3],[k*g,h,z+s*.5],.035).bar('paint',c,[k*g,h,z],[k*g,h,z+s*.5],.035))
        p.bar('paint',c,[-g,h,z],[g,h,z],.065).bar('paint',c,[-g,.03,z+s*1.3],[g,.03,z+s*1.3],.035)
        if(p.fine){for(let i=1;i<14;i++){const x=-g+i*g/7;p.bar('rope',c,[x,0,z+s*1.3],[x,h,z+s*.5],.009,3).bar('rope',c,[x,h,z+s*.5],[x,h,z],.009,3)}
          for(let i=1;i<9;i++){const y=i*h/9,d=mix(1.3,.5,i/9);p.bar('rope',c,[-g,y,z+s*d],[g,y,z+s*d],.009,3);both(k=>p.bar('rope',c,[k*g,y,z],[k*g,y,z+s*d],.009,3))}}
        for(const k of [-1,1]){p.bar('paint',white,[s*w/2,0,k*l/2],[s*w/2,1.4,k*l/2],.03).box('canvas',k>0?color:second,[s*w/2+.2,1.22,k*l/2],[.4,.3,.02])}
      })
      stripe(0,0,w,.1);p.add(new T.TorusGeometry(2.4,.05,4,40).rotateX(Math.PI/2),'paint',white,[0,.03,0],undefined,[1,.2,1]).rod('paint',white,[0,.03,0],.14,.012)
    }
    const field=moving(build(draw),draw,1,65);thing.add(field)
    const ball=build(p=>{p.ball('paint','#f8f5ee',[0,0,0],.28);for(let i=0;i<12;i++){const y=1-i/5.5,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4;p.ball('paint',dark,[Math.cos(a)*r*.215,y*.215,Math.sin(a)*r*.215],.085)}})
    ball.position.set(0,.28,0);thing.add(ball)
    const keepers=[-1,1].map(s=>{const k=riders([{at:[0,0,0],size:1,pose:'cheer',shape:s<0?'bear':'frog',color:s<0?second:color}]);k.position.z=s*(l/2-.5);k.rotation.y=s>0?Math.PI:0;thing.add(k);return k})
    Object.assign(thing.userData,{ball,keepers,v:new T.Vector3(),w,l,score:[0,0],rest:0,last:null});return thing
  },
  solids:({width:w,long:l})=>[-1,1].flatMap(s=>[-1.9,1.9].map(x=>({x,z:s*(l/2+.6),w:.2,d:1.3,top:2})).concat({x:0,z:s*(l/2+1.3),w:3.8,d:.2,top:1})),
  update(thing,dt,time,clock,tools){
    const u=thing.userData,{ball,v,w,l}=u,b=ball.position
    const h=toBlock(thing,tools,p0.copy(tools.hero.position));h.y=0
    u.last??=h.clone()
    const run=p1.copy(h).sub(u.last).divideScalar(Math.max(dt,.001));run.clampLength(0,12);u.last.copy(h)
    const dx=b.x-h.x,dz=b.z-h.z,d=Math.hypot(dx,dz)
    if(u.rest<=0&&d<.95&&b.y<1.6&&run.length()>.6){
      const k=run.length()*.75+4.2;v.set(dx/(d||1)*k*.6+run.x*.55,2.2+run.length()*.22,dz/(d||1)*k*.6+run.z*.55)
    }
    v.y-=14*dt;b.addScaledVector(v,dt)
    if(b.y<.28){b.y=.28;v.y=Math.abs(v.y)>1.2?-v.y*.55:0;v.x*=Math.exp(-dt*.9);v.z*=Math.exp(-dt*.9)}
    ball.rotation.x+=v.z*dt/.28;ball.rotation.z-=v.x*dt/.28
    if(Math.abs(b.x)>w/2+.4){b.x=Math.sign(b.x)*(w/2+.4);v.x*=-.6}
    u.keepers.forEach((k,i)=>{
      const s=i?1:-1,z=s*(l/2-.5),x=clamp(b.x,-1.5,1.5);k.position.x+=clamp(x-k.position.x,-dt*1.9,dt*1.9);k.position.y=Math.abs(Math.sin(time*5+i))*.12
      if(Math.abs(b.z-z)<.55&&Math.abs(b.x-k.position.x)<.62&&b.y<1.7&&v.z*s>0){v.z=-s*(4+Math.random()*3);v.x+=(b.x-k.position.x)*5;v.y=2.4}
    })
    if(u.rest>0){if((u.rest-=dt)<=0){b.set(0,3,0);v.set(0,0,0)}else v.multiplyScalar(Math.exp(-dt*3));return}
    if(Math.abs(b.z)>l/2+.15){
      const s=Math.sign(b.z)
      if(Math.abs(b.x)<1.85&&b.y<2.1){u.score[s>0?0:1]++;u.rest=2.2;tools.say('Goal!  '+u.score.join(' : '))}
      else{b.z=s*(l/2+.15);v.z*=-.6}
    }
  }
}

// Basketball.
const basket={
  name:'basketball hoop',also:['basketball','basketball court','hoop'],about:'Stop the marker in the green to sink it.',options:{color:'#e87f3a'},size:[6,4.3,7],moves:true,
  make({color}){
    const thing=new T.Group(),z=-2.6,draw=p=>{
      p.box('concrete','#6f8f86',[0,.02,.3],[6,.04,6.6]);both(s=>p.box('paint','#f6f3ea',[s*1.2,.045,-1],[.08,.01,3.4]));p.box('paint','#f6f3ea',[0,.045,.7],[2.48,.01,.08])
      p.add(new T.TorusGeometry(1.2,.04,4,24,Math.PI).rotateX(Math.PI/2),'paint','#f6f3ea',[0,.045,.7],undefined,[1,.2,1])
      p.bar('steel','#4b5257',[0,0,z-.7],[0,3.2,z-.7],.11).bar('steel','#4b5257',[0,3.1,z-.7],[0,3.55,z-.05],.07).soft('paint','#2a5c7d',[0,.7,z-.7],[.42,1.4,.42],.12)
      p.soft('paint','#fbf8f0',[0,3.75,z],[2,1.3,.07],.03).box('paint',color,[0,3.6,z+.045],[.72,.05,.01]).box('paint',color,[0,3.98,z+.045],[.72,.05,.01]);both(s=>p.box('paint',color,[s*.34,3.79,z+.045],[.05,.42,.01]).box('paint',dark,[s*.98,3.75,z+.03],[.03,1.3,.03]))
      p.hoop('paint',color,[0,3.3,z+.42],.34,.028,ahead).box('steel','#8d9497',[0,3.3,z+.07],[.2,.05,.12])
      for(let i=0;i<12;i++){const a=i/12*TAU,b=a+TAU/12,c=a-TAU/12;for(const e of [b,c])p.bar('rope','#fbf8f0',[Math.cos(a)*.33,3.28,z+.42+Math.sin(a)*.33],[Math.cos(e)*.21,2.82,z+.42+Math.sin(e)*.21],.009,3)}
    }
    thing.add(moving(build(draw),draw))
    const ball=build(p=>{p.ball('paint','#d2702c',[0,0,0],.23);for(const r of [[0,0,0],[Math.PI/2,0,0],[0,Math.PI/2,0]])p.hoop('paint',dark,[0,0,0],.231,.006,r)});ball.position.set(1.2,.27,1.4);thing.add(ball)
    Object.assign(thing.userData,{ball});return thing
  },
  solids:()=>[{x:0,z:-3.3,w:.5,d:.5,top:3}],closing(){},
  use:{label:'Shoot hoops',reach:3,at:[0,1],run(thing,tools){
    const u=thing.userData,you=cat('stand',.95);if(u.on)return
    u.on=true;thing.add(you);you.position.set(0,0,1.5);you.rotation.y=Math.PI
    let t=0,shot=null,score=0,row=0,wide=.24,mid=.62
    ride(tools,{hint:'Press Space when the marker is in the green. E to stop',exit:'Stop',up:'Shoot',steer:false,
      left(){u.on=false;gone(you);u.ball.position.set(1.2,.27,1.4);place(thing,tools,1.6,2.6);if(score)tools.say(score+(score===1?' basket!':' baskets!'))},
      frame(camera,dt,input,session){
        t+=dt*(1+row*.12);const m=.5+.5*Math.sin(t*2.6),b=u.ball.position
        if(!shot){
          session.meter(m,mid-wide/2,mid+wide/2)
          b.set(0,1.75+Math.sin(session.time*3)*.05,1.2);you.position.y=0
          if(input.tapped){const off=(m-mid)/.5,good=Math.abs(m-mid)<wide/2;shot={t:0,good,from:b.clone(),to:new T.Vector3(good?0:off*.5+(off>0?.3:-.3),3.42,-2.18+(good?0:off*-.5)),v:new T.Vector3()};session.meter(null)}
        }else{
          shot.t+=dt;const k=shot.t/1.05
          you.position.y=Math.max(0,Math.sin(Math.min(1,k*2.4)*Math.PI)*.6)
          if(k<1){b.lerpVectors(shot.from,shot.to,k);b.y+=Math.sin(k*Math.PI)*1.9;shot.done=false}
          else{
            if(!shot.done){
              shot.done=true
              if(shot.good){score++;row++;wide=Math.max(.1,wide-.018);mid=.35+Math.random()*.5;shot.v.set(0,-2.4,0);session.big(row>2?row+' in a row!':['Swish!','Nice!','Basket!'][score%3])}
              else{row=0;wide=.24;shot.v.set((Math.random()-.5)*4+shot.to.x*3,3,2.4);session.big('Off the rim')}
            }
            shot.v.y-=11*dt;b.addScaledVector(shot.v,dt);if(b.y<.25){b.y=.25;shot.v.y=Math.abs(shot.v.y)*.62}
            if(k>2.3){shot=null;session.big('')}
          }
          u.ball.rotation.x-=dt*6
        }
        toLand(thing,tools,p0.set(1.5,2.6,5.6));toLand(thing,tools,p1.set(0,2.5,-2));camera.position.copy(p0);camera.lookAt(p1)
      }})
  }}
}

// Bowling.
const lane=13,racks=[[0,0],[-.32,-.55],[.32,-.55],[-.64,-1.1],[0,-1.1],[.64,-1.1],[-.96,-1.65],[-.32,-1.65],[.32,-1.65],[.96,-1.65]]
const bowling={
  name:'bowling lane',also:['bowling','bowling alley','tenpin'],about:'Pick your line, let it roll and knock down all ten.',options:{color:'#3a4f9c'},size:[4.4,2.7,17],moves:true,
  make({color}){
    const thing=new T.Group(),draw=p=>{
      p.box('varnish','#c9925a',[0,.1,0],[2.5,.2,lane+2]);for(let i=1;i<8;i++)p.box('varnish',i%2?'#b87d47':'#d29d66',[-1.25+i*.3125,.203,0],[.3,.006,lane+2])
      both(s=>{p.box('paint',dark,[s*1.44,.05,-.4],[.38,.1,lane+1]).soft('paint',color,[s*1.75,.2,0],[.26,.4,lane+2.4],.06);p.bar('chrome',silver,[s*1.75,.42,-lane/2],[s*1.75,.42,lane/2],.025)
        for(let i=0;i<3;i++)p.add(new T.ConeGeometry(.07,.3,3),'paint','#7c3a22',[s*(.35+i*.28),.21,1.4+i*.34],[-Math.PI/2,0,0],[1,1,.1])
        p.bar('paint',color,[s*1.9,0,-lane/2-.4],[s*1.9,2.7,-lane/2-.4],.09)})
      p.soft('paint',color,[0,2.35,-lane/2-.4],[4,.8,.3],.08).soft('paint',dark,[0,1,-lane/2-1.6],[3.6,2,.1],.03).box('paint',dark,[0,1.96,-lane/2-1],[3.8,.06,1.4]);for(let i=0;i<9;i++)p.ball('lamp','#ffd98a',[-1.7+i*.425,2.35,-lane/2-.22],.09)
      p.soft('steel','#8d9497',[2.45,.45,lane/2-.6],[.6,.1,1.6],.04);for(let i=0;i<4;i++)p.ball('paint',['#d5402f','#2a7f8a','#8a4a9c','#5d9a3c'][i],[2.45,.7,lane/2-1.15+i*.38],.18);both(s=>p.bar('steel','#8d9497',[2.45,0,lane/2-.6+s*.6],[2.45,.45,lane/2-.6+s*.6],.06))
    }
    thing.add(moving(build(draw),draw))
    const pins=racks.map(([x,z])=>{const g=new T.Group(),m=build(p=>p.lathe('paint','#fbf7ec',[[.07,0],[.13,.14],[.155,.3],[.12,.48],[.062,.64],[.06,.7],[.088,.8],[.08,.9],[.03,.97],[.001,.975]],[0,0,0],undefined,undefined,14).hoop('paint','#c8322a',[0,.63,0],.064,.013,ahead).hoop('paint','#c8322a',[0,.7,0],.063,.013,ahead));g.add(m);g.home=[x,z-lane/2+1.9];thing.add(g);return g})
    const ball=build(p=>p.ball('paint',color,[0,0,0],.27).ball('paint',dark,[.05,.23,.1],.035).ball('paint',dark,[-.05,.23,.1],.035).ball('paint',dark,[0,.25,.02],.035));thing.add(ball)
    Object.assign(thing.userData,{pins,ball});reset(thing.userData);return thing
  },
  solids:()=>[{x:0,z:0,w:3.8,d:lane+2.4,top:.7},{x:2.45,z:lane/2-.6,w:.6,d:1.6,top:1}],closing(){},
  use:{label:'Bowl',reach:2.5,at:[0,lane/2+1.4],run(thing,tools){
    const u=thing.userData,you=cat('stand',.95);if(u.on)return
    u.on=true;thing.add(you);you.position.set(0,.2,lane/2+.3);you.rotation.y=Math.PI;reset(u)
    let phase='aim',t=0,x=0,curve=0,z=0,down=0,rolls=0,wait=0,total=0
    ride(tools,{hint:'Left and right line you up. Space lets it roll. E to stop',exit:'Stop',up:'Roll',
      left(){u.on=false;gone(you);reset(u);place(thing,tools,0,lane/2+2);if(total)tools.say(total+' pins down!')},
      frame(camera,dt,input,session){
        t+=dt
        if(phase==='aim'){
          x=clamp(x+input.x*dt*1.5,-1,1);const m=.5+.5*Math.sin(t*2.3);session.meter(m,.42,.58)
          u.ball.position.set(x,.47,lane/2-.4);you.position.x=x+.25
          if(input.tapped){curve=(m-.5)*.23;z=lane/2-.4;phase='roll';session.meter(null)}
        }else if(phase==='roll'){
          z-=9.2*dt;x+=curve*9.2*dt
          if(Math.abs(x)>1.25){x=Math.sign(x)*1.44;curve=0}
          u.ball.position.set(x,Math.abs(x)>1.3?.33:.47,z);u.ball.rotation.x-=dt*30
          for(const p of u.pins)if(!p.hit){const dx=p.position.x-x,dz=p.position.z-z;if(Math.hypot(dx,dz)<.42&&Math.abs(x)<1.3){knock(p,dx*2.4,-1);curve-=dx*.03}}
          if(z<-lane/2-1.2){phase='count';wait=1.5}
        }else if((wait-=dt)<0){
          const now=u.pins.filter(p=>p.hit).length
          if(phase==='count'){
            rolls++;session.big(now===10?(rolls===1?'Strike!':'Spare!'):now===down?'Missed!':now-down+' down');total+=now-down;down=now;phase='show';wait=1.7
          }else{
            session.big('')
            if(down===10||rolls>1){reset(u);down=rolls=0}
            for(const p of u.pins)if(p.hit)p.visible=false
            phase='aim';x=0
          }
        }
        // Falling pins take their neighbors with them.
        for(const p of u.pins)if(p.hit&&p.visible){
          p.t+=dt;const k=Math.min(1,p.t*3.6);p.rotation.set(p.fz*k*1.5,0,-p.fx*k*1.5);p.position.y=.2+Math.sin(k*Math.PI)*.12+k*.09;p.position.x+=p.fx*dt*1.4*(1-k*.7);p.position.z+=p.fz*dt*2.2*(1-k*.7)
          if(k>.25&&!p.passed){p.passed=true;for(const q of u.pins)if(!q.hit){const dx=q.position.x-p.position.x,dz=q.position.z-p.position.z;if(dz<.1&&Math.hypot(dx-p.fx*.35,dz-p.fz*.4)<.46)knock(q,dx*1.7,-.9)}}
        }
        const f=phase==='aim'?0:clamp((lane/2-z)/lane,0,1)
        toLand(thing,tools,p0.set(x*.3+.3,2.3-f*.4,lane/2+3.6-f*7.4));toLand(thing,tools,p1.set(x*.2,.5,-lane/2+1))
        camera.position.lerp(p0,session.time<.1?1:ease(dt,5));camera.lookAt(p1)
      }})
  }}
}
function knock(p,x,z){const l=Math.hypot(x,z)||1;p.hit=true;p.t=0;p.passed=false;p.fx=x/l;p.fz=z/l}
function reset(u){for(const p of u.pins){p.hit=false;p.visible=true;p.rotation.set(0,0,0);p.position.set(p.home[0],.2,p.home[1])}u.ball.position.set(0,.47,lane/2-.4)}

// A hedge maze, drawn with text. # is hedge, * is the prize, anything else is path.
const maze0=['###########.###','#...#.....#...#','#.#.#.###.###.#','#.#...#...#...#','#.#####.###.#.#','#.....#.*.#.#.#','###.#.###.#.#.#','#...#.....#.#.#','#.#########.#.#','#...........#.#','###.#########.#','#...#.....#...#','#.###.###.#.#.#','#.....#.....#.#','#######.#######']
// Low enough that you can still see your own ears over the top.
const tall=1.45
const cells=grid=>{
  const rows=(Array.isArray(grid)?grid:String(grid).split('\n')).map(String).filter(r=>r.trim());return rows.length?rows:maze0
}
// Hedges as a few long boxes instead of one per letter.
const runs=rows=>{
  const out=[],used=new Set(),at=(r,c)=>rows[r]?.[c]==='#'
  rows.forEach((row,r)=>{for(let c=0;c<row.length;c++){if(!at(r,c))continue;let n=c;while(at(r,n))n++;if(n-c>1){out.push([r,c,1,n-c]);for(let k=c;k<n;k++)used.add(r+','+k)}c=n}})
  const wide=Math.max(...rows.map(r=>r.length))
  for(let c=0;c<wide;c++)for(let r=0;r<rows.length;r++){if(!at(r,c))continue;let n=r;while(at(n,c))n++;if(n-r>1||!used.has(r+','+c))out.push([r,c,n-r,1]);r=n}
  return out
}
const hedge=({grid,cell=1.6})=>{
  const rows=cells(grid),wide=Math.max(...rows.map(r=>r.length)),x=c=>(c-(wide-1)/2)*cell,z=r=>(r-(rows.length-1)/2)*cell,thick=cell*.62
  const walls=runs(rows).map(([r,c,h,w])=>({x:(x(c)+x(c+w-1))/2,z:(z(r)+z(r+h-1))/2,w:(w-1)*cell+thick,d:(h-1)*cell+thick,top:1.6}))
  let prize=null;rows.forEach((row,r)=>{const c=row.indexOf('*');if(c>=0)prize=[x(c),z(r)]})
  return {walls,prize,w:wide*cell,d:rows.length*cell}
}
const maze={
  name:'hedge maze',also:['maze','labyrinth'],about:'Draw it with text: # is hedge, a dot is path and * is the prize.',options:{grid:maze0,cell:1.7,color:'#4f7a38',prize:'Maze star'},size:[25.5,2.1,25.5],moves:true,
  make(o){
    const {walls,prize,w,d}=hedge(o),thing=new T.Group()
    // Leaves grow all over the hedges, one instanced clump for every bit of face.
    const near=new T.Group(),m=pileHedge(walls,o.color);near.add(m,build(p=>{p.box('gravel','#c2b59c',[0,.015,0],[w,.03,d]);for(const b of walls)p.box('grass','#38582a',[b.x,tall/2-.04,b.z],[b.w-.16,tall-.1,b.d-.16])}))
    const lod=new T.LOD();lod.addLevel(near,0);lod.addLevel(build(p=>{p.box('gravel','#c2b59c',[0,.015,0],[w,.03,d]);for(const b of walls)p.box('grass',o.color,[b.x,tall/2,b.z],[b.w,tall,b.d])}),60,.05);thing.add(lod)
    if(prize){
      const star=build(p=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU,r=i%2?.2:.46;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
        p.add(new T.ExtrudeGeometry(s,{depth:.08,bevelSize:.05,bevelThickness:.05,bevelSegments:2}).translate(0,0,-.04),'brass','#f0b83a')})
      star.position.set(prize[0],1.75,prize[1]);thing.add(star,build(p=>p.rod('limestone','#c3b59c',[prize[0],.4,prize[1]],.3,.8,undefined,.24).rod('limestone','#c3b59c',[prize[0],.84,prize[1]],.36,.1)))
      Object.assign(thing.userData,{star,prize})
    }
    return thing
  },
  solids:o=>hedge(o).walls,
  update(thing,dt,time,clock,tools){
    const u=thing.userData;if(!u.star)return
    u.star.rotation.y=time*1.4;u.star.position.y=1.75+Math.sin(time*2)*.08
    if(u.found)return
    const h=toBlock(thing,tools,p0.copy(tools.hero.position))
    if(Math.hypot(h.x-u.prize[0],h.z-u.prize[1])<1.15){u.found=true;tools.give({name:'Maze star',icon:'⭐'})}
  }
}
function pileHedge(walls,color){
  const seats=[],v=new T.Vector3()
  const rnd=i=>{const n=Math.sin(i*91.7+3.1)*43758.5;return n-Math.floor(n)}
  let k=0
  for(const b of walls){
    const around=[[b.w,0,b.d/2,0],[b.w,0,-b.d/2,Math.PI],[b.d,b.w/2,0,Math.PI/2],[b.d,-b.w/2,0,-Math.PI/2]]
    for(const [l,x,z,t] of around)for(let u=.16;u<l;u+=.4)for(let y=.16;y<tall;y+=.4){k++;const s=u-l/2+(rnd(k)-.5)*.2,c=Math.cos(t),n=Math.sin(t);seats.push([b.x+x+s*c,y+(rnd(k+9)-.5)*.2,b.z+z-s*n*(1),t,0])}
    for(let u=.16;u<b.w;u+=.4)for(let w=.16;w<b.d;w+=.4){k++;seats.push([b.x-b.w/2+u,tall-.04,b.z-b.d/2+w,rnd(k)*6,1])}
  }
  // A clump is a few folded leaves.
  const at=[],up=[],index=[]
  for(let i=0;i<4;i++){
    const a=i/4*TAU+.3,c=Math.cos(a),s=Math.sin(a),q=at.length/3,l=.27+.05*(i%2),w=.105
    at.push(0,0,0,c*l*.5-s*w,s*l*.5+c*w,.07,c*l*.5+s*w,s*l*.5-c*w,.07,c*l,s*l,.05)
    for(const n of [[c*.3,s*.3,.9],[c*.4-s*.3,s*.4+c*.3,.8],[c*.4+s*.3,s*.4-c*.3,.8],[c*.7,s*.7,.6]])up.push(...n)
    index.push(0+q,2+q,1+q,1+q,2+q,3+q)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(up,3));g.setIndex(index)
  const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide}),seats.length),o=new T.Object3D(),c=new T.Color()
  o.rotation.order='YXZ'
  seats.forEach(([x,y,z,t,top],i)=>{o.position.set(x,y,z);o.rotation.set(top?-Math.PI/2+rnd(i)*.5:-.3+rnd(i)*.5,t+(rnd(i+3)-.5)*.6,rnd(i+7)*6);o.scale.setScalar(.95+rnd(i+5)*.5);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(color).multiplyScalar(.72+rnd(i+1)*.6))})
  return m
}

// Race checkpoints.
const course=[[0,0],[18,-10],[14,-30],[-8,-34],[-22,-18],[-14,2]]
const race={
  name:'race checkpoints',also:['race track','race','checkpoints','race course','obstacle race'],about:'Gates in any order you list as [x, z]. Go through the first one and the clock starts. Run it or drive it.',
  options:{points:course,color:'#d5402f',laps:1,wide:6},size:[48,4.4,42],moves:true,
  make({points,color,laps,wide}){
    const list=(Array.isArray(points)&&points.length>1?points:course).map(p=>[+p[0]||0,+(p[2]??p[1])||0]),thing=new T.Group(),half=clamp(wide,3,14)/2
    const gates=list.map(([x,z],i)=>{
      const [a,b]=list[(i+1)%list.length],[c,d]=list[(i+list.length-1)%list.length],turn=Math.atan2(a-c,b-d),draw=p=>{
        both(s=>{
          p.bar('steel',silver,[s*half,0,0],[s*half,3.6,0],.09).rod('concrete','#b5b0a6',[s*half,.12,0],.38,.24)
          for(let k=0;k<5;k++)p.rod('paint',k%2?'#f6f1e4':i?color:dark,[s*half,.5+k*.42,0],.13,.42)
          p.box('canvas',i?color:'#f2b52c',[s*half,4.05,.02],[.03,.02,.02])
        })
        p.soft('paint',i?color:dark,[0,3.75,0],[half*2+.5,.7,.16],.05)
        if(!i)for(let k=0;k<Math.floor(half*4);k++)for(let r=0;r<2;r++){if((k+r)%2)both(s=>p.box('paint','#f6f1e4',[-half+.25+k*.5,3.6+r*.3,s*.085],[.5,.3,.01]))}
        else both(s=>{for(let k=-2;k<3;k++)p.box('paint','#f6f1e4',[k*half*.36,3.75,s*.085],[.12,.5,.01],[0,0,.5*s])})
      }
      const g=moving(build(draw),draw);g.position.set(x,0,z);g.rotation.y=turn;thing.add(g)
      return {x,z,turn}
    })
    const arrow=build(p=>p.rod('glow','#ffd24a',[0,.55,0],.16,.8).add(new T.ConeGeometry(.42,.7,4),'glow','#ffd24a',[0,-.15,0],[Math.PI,0,0]));thing.add(arrow)
    Object.assign(thing.userData,{gates,arrow,next:0,start:null,laps:Math.max(1,laps|0),lap:0,half,best:null,last:null});return thing
  },
  solids:({points,wide})=>{
    const list=(Array.isArray(points)&&points.length>1?points:course),h=clamp(wide,3,14)/2
    return list.flatMap((p,i)=>{const a=list[(i+1)%list.length],c=list[(i+list.length-1)%list.length],z=q=>+(q[2]??q[1]),t=Math.atan2(a[0]-c[0],z(a)-z(c));return [-1,1].map(s=>({x:p[0]+Math.cos(t)*h*s,z:z(p)-Math.sin(t)*h*s,w:.6,d:.6,top:3}))})
  },
  update(thing,dt,time,clock,tools){
    const u=thing.userData,g=u.gates[u.next],h=toBlock(thing,tools,p0.copy(tools.hero.position))
    u.arrow.position.set(g.x,5.1+Math.sin(time*4)*.2,g.z);u.arrow.rotation.y=time*2
    // Which side of the gate you are on, and whether you just crossed between its posts.
    const c=Math.cos(g.turn),s=Math.sin(g.turn),dx=h.x-g.x,dz=h.z-g.z,front=dx*s+dz*c,side=dx*c-dz*s
    const crossed=u.last!==null&&u.side===u.next&&Math.sign(front)!==Math.sign(u.last)&&Math.abs(front-u.last)<4&&Math.abs(side)<u.half
    u.last=front;u.side=u.next
    if(u.start!==null){u.start+=dt;if(u.start>240){stop(u);tools.say('The clock stopped. Go through the first gate to try again');return}}
    if(crossed){
      if(u.start===null){u.start=0;u.lap=0;clockFace(u);tools.say('Go!');u.next=1%u.gates.length}
      else if(u.next===0){
        if(++u.lap>=u.laps){
          const t=u.start,best=u.best===null||t<u.best;if(best)u.best=t
          tools.say((best?'Best time! ':'Finished! ')+t.toFixed(1)+' seconds');stop(u);u.next=0
        }else u.next=1
      }else u.next=(u.next+1)%u.gates.length
    }
    if(u.face){if(!thing.parent)stop(u);else u.face.textContent=u.start.toFixed(1)+' s　'+(u.next||u.gates.length)+' / '+u.gates.length}
  },
  closing(thing){stop(thing.userData)}
}
function clockFace(u){
  u.face?.remove()
  u.face=Object.assign(document.createElement('div'),{className:'plate'})
  u.face.style.cssText='position:absolute;left:50%;translate:-50%;top:var(--top);padding:9px 22px;border-radius:26px;font-size:20px;font-weight:700;z-index:7;pointer-events:none;color:#fff8df'
  document.getElementById('game')?.append(u.face)
}
function stop(u){u.face?.remove();u.face=null;u.start=null;u.next=0;u.last=null}
export const play=[swings,trampoline,skate,football,basket,bowling,maze,race].map(b=>({group:'fun',...b}))
