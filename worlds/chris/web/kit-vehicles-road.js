// Everything with wheels. The front is +z. Each draw(p, o) is drawn twice:
// in full, and again with only its big pieces for the distance.
import * as T from './vendor/three.js'
import {TAU} from './kit-vehicles-parts.js'

const dark='#17191b',seatTan='#a8744a',silver='#d9dde0'
const across=[0,0,Math.PI/2],ahead=[Math.PI/2,0,0]
const both=f=>{f(-1);f(1)}
// Narrower toward the nose and tail, and leaning in above the waist.
const shapely=(long,tuck=.1,waist=9,lean=0)=>v=>{
  v.x*=(1-tuck*Math.min(1,Math.abs(v.z)/long)**3)*(1-lean*Math.max(0,v.y-waist))
}
function lamps(p,x,y,z,r=.13,back,by=y){
  both(s=>{
    p.rod('chrome','#ffffff',[s*x,y,z],r*1.2,.1,ahead).ball('lamp','#fff1cf',[s*x,y,z+.035],r,[1,1,.5])
    if(back!==undefined)p.soft('lamp','#c2281f',[s*x,by,back],[r*2.1,r*1.2,.07],.03)
  })
}
const wheelAt=(p,x,y,z,tilt=.5,r=.2)=>{
  p.hoop('paint',dark,[x,y,z],r,.022,[Math.PI/2-tilt-.6,0,0]).bar('chrome','#cfd4d6',[x,y,z],[x,y-.12,z+.3],.02).rod('paint',dark,[x,y,z],.06,.04,[-tilt+.3,0,0])
}
const seatAt=(p,color,x,y,z,w=.56)=>{
  p.soft('paint',color,[x,y,z],[w,.17,.56],.06).soft('paint',color,[x,y+.36,z-.3],[w,.66,.15],.06,[-.16,0,0]).soft('paint',color,[x,y+.76,z-.37],[w*.55,.17,.1],.04,[-.16,0,0])
}
const plate=(p,z,y=.46)=>p.soft('paint','#f1ede0',[0,y,z],[.5,.13,.03],.012)

function sedan(p,{color,trim,roof}){
  const cut=!roof
  p.side('paint',color,[[-2.2,.3,.08],['arch',-1.38,.36,.46],['arch',1.42,.36,.46],[2.26,.3,.1],[2.32,.6,.14],[2.12,.8,.2],[.86,.97,.12],
    ...cut?[[.72,.97,.03],[.62,.5],[-1.08,.5],[-1.18,.99,.05]]:[],[-2.05,.97,.16],[-2.3,.72,.12]],1.96,{soft:.07,bend:shapely(2.35,.13)})
  p.box('paint',dark,[0,.27,0],[1.6,.14,4])
  if(cut){
    both(s=>{
      p.side('paint',color,[[-1.24,.36],[.82,.36],[.82,.97,.05],[-1.24,.99,.05]],.13,{x:s*.905,soft:.04})
      p.box('chrome',silver,[s*.985,.8,-.55],[.03,.035,.24]).bar('paint',dark,[s*.976,.42,.72],[s*.976,.92,.72],.006,4).bar('paint',dark,[s*.976,.42,-.86],[s*.976,.92,-.86],.006,4)
      seatAt(p,trim,s*.43,.56,-.35);seatAt(p,trim,s*.4,.58,-.98,.5)
    })
    p.soft('paint',dark,[0,.88,.58],[1.66,.2,.3],.06).soft('paint',dark,[0,.6,-.2],[.2,.16,.9],.04)
    p.soft('canvas','#3a322c',[0,1.02,-1.42],[1.62,.16,.42],.07)
    // Raked screen in a slim chrome frame.
    p.box('glass','#6d8f9b',[0,1.23,.58],[1.5,.56,.018],[-.5,0,0])
    both(s=>p.bar('chrome',silver,[s*.8,.95,.76],[s*.73,1.49,.44],.024));p.bar('chrome',silver,[-.73,1.49,.44],[.73,1.49,.44],.024)
    wheelAt(p,.43,.98,.2)
  }else{
    const cabin=[[-1.72,.92],[1.0,.92],[.28,1.5,.16],[-1.06,1.52,.22]],lean=shapely(2.6,.1,.9,.3)
    p.side('glass','#33464f',cabin,1.78,{soft:.05,bend:lean})
    p.side('paint',color,[[.42,1.4,.05],[.24,1.53,.12],[-1.05,1.555,.2],[-1.3,1.38,.05],[-1.1,1.42],[.2,1.42]],1.66,{soft:.03,bend:lean})
    both(s=>{for(const [z,u] of [[-.36,-.4]])p.bar('paint',color,[s*.87,.95,z],[s*.72,1.45,u],.035);p.bar('paint',color,[s*.86,.95,.92],[s*.7,1.47,.28],.035);p.bar('paint',color,[s*.86,.95,-1.62],[s*.7,1.46,-1.1],.06)
      p.box('chrome',silver,[s*.985,.8,-.55],[.03,.035,.24])})
  }
  both(s=>{p.soft('paint',color,[s*1.08,1.02,.7],[.2,.15,.12],.05).box('glass','#8fa7b0',[s*1.08,1.02,.635],[.16,.11,.012])
    p.box('chrome',silver,[s*.978,.4,0],[.02,.045,1.7])})
  p.soft('chrome',silver,[0,.42,2.32],[1.72,.12,.1],.04).soft('chrome',silver,[0,.44,-2.3],[1.76,.12,.1],.04)
  p.soft('paint',dark,[0,.6,2.31],[.92,.15,.05],.03);for(let i=-3;i<4;i++)p.box('chrome',silver,[i*.12,.6,2.335],[.014,.13,.02])
  lamps(p,.68,.64,2.26,.125,-2.27,.75);plate(p,-2.335,.6)
  p.rod('chrome',silver,[-.6,.27,-2.28],.045,.2,ahead)
}
function truckCab(p,color,y=0,lift=1){
  p.side('paint',color,[[-2.55,.42,.06],['arch',-1.55,.42,.52*lift],['arch',1.62,.42,.52*lift],[2.5,.42,.1],[2.56,.8,.1],[2.4,1.1,.18],[1.05,1.2,.1],[-.35,1.2],[-.4,.62],[-2.55,.62]].map(q=>q[0]==='arch'?['arch',q[1],q[2],q[3]]:q),1.98,{soft:.06,bend:shapely(2.9,.07)})
  const lean=shapely(3,.02,1.1,.2)
  p.side('glass','#33464f',[[-.38,1.12],[1.12,1.12],[.66,1.82,.1],[-.36,1.84,.08]],1.82,{soft:.04,bend:lean})
  p.side('paint',color,[[-.44,1.74],[.72,1.74,.03],[.6,1.9,.1],[-.42,1.91,.08]],1.76,{soft:.03,bend:lean})
  both(s=>{
    p.bar('paint',color,[s*.9,1.16,1.1],[s*.78,1.82,.64],.045).bar('paint',color,[s*.9,1.16,-.36],[s*.78,1.82,-.36],.06)
    p.side('paint',color,[[-2.55,.6],[-.38,.6],[-.38,1.2,.03],[-2.55,1.2,.05]],.1,{x:s*.92,soft:.03})
    p.box('chrome',silver,[s*1,.98,-.1],[.03,.04,.22]).soft('paint',dark,[s*1.14,1.32,.86],[.2,.24,.12],.05)
    p.bar('paint',dark,[s*.99,.6,.94],[s*.99,1.14,.94],.006,4).bar('paint',dark,[s*.99,.6,-.3],[s*.99,1.14,-.3],.006,4)
  })
  p.soft('paint',color,[0,.92,-2.53],[1.84,.56,.1],.03).soft('paint',dark,[0,.68,-1.45],[1.76,.05,2.1],.02)
  p.soft('paint',dark,[0,.84,2.52],[1.36,.3,.08],.04);for(let i=0;i<4;i++)p.box('chrome',silver,[0,.74+i*.07,2.565],[1.24,.02,.02])
  p.soft('chrome',silver,[0,.5,2.58],[1.9,.17,.13],.05).soft('chrome',silver,[0,.5,-2.6],[1.84,.15,.12],.05)
  lamps(p,.8,.86,2.5,.13,-2.585,.95);plate(p,-2.67,.52)
}
function pickup(p,{color,load}){
  truckCab(p,color)
  if(load==='surfboards'){
    for(const [i,c] of ['#f4eee0','#ef8d4a','#3fa5a0'].entries())p.ball('paint',c,[-.45+i*.4,.86+i*.05,-1.42],1,[.24,.035,1.02],[-.16,.05*i,.1]).box('paint','#fdfaf0',[-.45+i*.4,.9+i*.05,-1.42],[.02,.012,1.8],[-.16,.05*i,.1])
  }else if(load){
    for(const [x,z,h] of [[-.42,-1,.5],[.4,-.95,.62],[-.38,-1.8,.44],[.36,-1.8,.5]]){p.box('wood','#b98a55',[x,.72+h/2,z],[.66,h,.62]);both(s=>p.box('wood','#8f6538',[x,.72+h/2,z+s*.32],[.68,.08,.03]))}
    for(let i=0;i<14;i++)p.ball('paint',['#e8872b','#d5402f','#9cb83a'][i%3],[-.4+(i%4)*.09+(i%2)*.7,1.26+(i%3)*.06-(i%2?0:.05),-1.1+((i*5)%7)*.06],.09)
  }
}
function racer(p,{color,trim,number}){
  // An open-wheeler: a needle nose, side pods, wings and a halo.
  p.loft('paint',color,[[-2.1,.2,.2,.5],[-1.5,.34,.38,.62],[-.7,.42,.44,.64],[.1,.42,.27,.5],[.9,.33,.23,.46],[1.9,.22,.14,.38],[2.5,.13,.07,.32]],(w,h,y)=>{
    const n=18,out=[];for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);out.push([Math.sign(c)*Math.abs(c)**.6*w,y+Math.sign(s)*Math.abs(s)**.7*h])}return out})
  both(s=>{
    p.side('paint',trim,[[-1.5,.2,.05],[.35,.2,.1],[.42,.52,.1],[-.2,.62,.1],[-1.5,.42,.1]],.5,{x:s*.62,soft:.08})
    p.soft('paint',dark,[s*.62,.4,.4],[.36,.22,.05],.05)
    for(const [z,y] of [[1.55,.42],[-1.6,.42]])for(const d of [-.22,.22])p.bar('paint',dark,[s*.2,y+(d>0?.05:-.06),z+d],[s*.84,y,z],.02,6)
    p.soft('paint',trim,[s*.98,.34,2.46],[.04,.26,.56],.015).soft('paint',trim,[s*.78,.92,-2.2],[.04,.56,.62],.015)
    p.soft('paint',dark,[s*.5,.78,.42],[.16,.09,.08],.03).bar('paint',dark,[s*.34,.68,.34],[s*.5,.78,.42],.012)
  })
  for(const [i,z] of [2.5,2.3].entries())p.soft('paint',i?trim:color,[0,.23+i*.07,z],[1.96,.03,.26],.012,[-.12-.1*i,0,0])
  p.soft('paint',color,[0,1.14,-2.24],[1.54,.035,.34],.015,[.24,0,0]).soft('paint',trim,[0,.98,-2.1],[1.54,.03,.24],.012,[.12,0,0]).box('paint',dark,[0,.7,-2.05],[.08,.5,.24])
  p.box('paint',dark,[0,.16,-.2],[1.4,.05,3.5])
  // Cockpit, its padded rim, the roll hoop and the halo.
  p.ball('paint','#0f1011',[0,.76,-.12],1,[.31,.1,.56]).side('paint',color,[[-1.7,.7],[-.56,.7],[-.62,1.26,.14],[-.9,1.28,.1],[-1.75,.84,.1]],.36,{soft:.08}).ball('paint',dark,[0,1.12,-.6],.1,[1.2,1,.5])
  p.tube('paint',dark,[[-.42,1.1,-.6],[-.44,1.16,-.1],[0,1.18,.42],[.44,1.16,-.1],[.42,1.1,-.6]],.035).bar('paint',dark,[0,1.17,.42],[0,.68,.62],.03)
  p.hoop('paint',dark,[0,.84,.26],.14,.02,[.3,0,0])
  p.rod('paint','#f6f1e4',[0,.62,1.38],.17,.02,[.2,0,0],.17).soft('lamp','#c2281f',[0,.42,-2.12],[.12,.2,.06],.02)
  if(number>0)for(let i=0;i<Math.min(3,number);i++)p.box('paint',dark,[(i-(Math.min(3,number)-1)/2)*.09,.636,1.38],[.035,.012,.2],[.2,0,0])
}
function kart(p,{color}){
  both(s=>{
    p.bar('steel',silver,[s*.34,.17,-.75],[s*.34,.17,.85],.028).bar('steel',silver,[s*.34,.17,.6],[s*.52,.2,.62],.022)
    p.side('paint',color,[[-.42,.12,.05],[.42,.12,.08],[.38,.34,.1],[-.42,.38,.1]],.24,{x:s*.56,soft:.06})
  })
  p.box('steel','#aeb4b7',[0,.15,.1],[.7,.02,1.2]).bar('steel',silver,[-.6,.18,-.62],[.6,.18,-.62],.025)
  p.side('paint',color,[[.72,.1,.05],[1.16,.1,.06],[1.2,.2,.06],[.94,.36,.08],[.72,.34,.05]],1.16,{soft:.05}).side('paint',color,[[.34,.3],[.72,.3],[.6,.68,.06],[.5,.7,.05]],.38,{soft:.05})
  p.soft('paint','#f4efe2',[0,.52,.64],[.26,.25,.02],.01,[-.32,0,0])
  p.soft('paint',dark,[0,.3,-.3],[.56,.12,.5],.05).soft('paint',dark,[0,.58,-.56],[.56,.56,.12],.05,[-.2,0,0])
  p.hoop('paint',dark,[0,.7,.24],.17,.022,[.9,0,0]).bar('steel',silver,[0,.69,.25],[0,.3,.62],.018)
  p.soft('steel','#8d9497',[.36,.38,-.6],[.28,.3,.34],.04).rod('paint',dark,[.36,.58,-.6],.09,.1).bar('steel','#777d80',[.3,.3,-.76],[-.2,.3,-.9],.04)
  p.tube('paint',dark,[[-.55,.24,-.86],[-.5,.24,-.98],[.5,.24,-.98],[.55,.24,-.86]],.035)
}
function monster(p,{color,flames}){
  p.at(0,.98,0,0,()=>truckCab(p,color,0,.7))
  if(flames)both(s=>{
    for(const [i,l] of [1.5,1.9,1.35].entries())p.side('paint',['#f6c02d','#f0862b','#f6c02d'][i],[[2.3,1.62+i*.15],[2.3,1.76+i*.15,.03],[2.3-l,1.8+i*.13]],.012,{x:s*(1.0-.002*i),soft:0})
  })
  for(const z of [-1.55,1.62]){
    p.rod('steel','#7b8184',[0,.86,z],.1,2.1,across).ball('steel','#8d9395',[0,.86,z],.24)
    both(s=>{
      p.bar('steel','#5e6467',[s*.6,.9,z],[s*.5,1.5,z-Math.sign(z)*.5],.05)
      // Springs you can see working.
      p.tube('paint','#f0c22d',Array.from({length:25},(_,i)=>[s*.78+Math.cos(i*1.05)*.1,.95+i*.024,z+Math.sin(i*1.05)*.1]),.018,false,90).bar('chrome',silver,[s*.78,.9,z],[s*.78,1.6,z],.03)
    })
  }
  p.tube('chrome',silver,[[-.8,1.9,-.55],[-.76,3.02,-.55],[.76,3.02,-.55],[.8,1.9,-.55]],.045)
  for(let i=0;i<4;i++)p.rod('paint',dark,[-.5+i*.333,3.1,-.52],.12,.1,ahead).ball('lamp','#fff1cf',[-.5+i*.333,3.1,-.46],.095,[1,1,.4])
}
function bus(p,{color}){
  const w=2.3
  p.side('paint',color,[[-4,.4,.1],['arch',-2.5,.48,.58],['arch',2.5,.48,.58],[4.02,.4,.12],[4.06,1.4,.2],[3.9,2.62,.1],[-4,2.62,.1]],w,{soft:.09})
  p.side('glass','#33464f',[[3.6,1.32],[4.09,1.32,.04],[3.955,2.36,.06],[3.6,2.36]],w-.3,{soft:.02})
  both(s=>{
    p.soft('glass','#33464f',[s*(w/2-.005),1.82,-.35],[.05,.92,6.6],.02)
    for(let i=0;i<7;i++)p.soft('paint',color,[s*(w/2+.012),1.82,-3.66+i*1.1],[.05,.98,.13],.02)
    p.box('paint','#f3ead3',[s*(w/2+.012),1.2,-.05],[.03,.09,7.7]).box('paint','#f3ead3',[s*(w/2+.012),2.52,-.05],[.03,.09,7.7])
    // The open top deck, with a rail all round.
    p.soft('paint',color,[s*(w/2-.06),2.95,-.05],[.09,.66,7.9],.04).bar('chrome',silver,[s*(w/2-.06),3.44,-3.95],[s*(w/2-.06),3.44,3.75],.028)
    for(let i=0;i<8;i++)p.bar('chrome',silver,[s*(w/2-.06),3.26,-3.95+i*1.1],[s*(w/2-.06),3.44,-3.95+i*1.1],.02)
    p.soft('paint',dark,[s*(w/2+.2),2.1,3.98],[.12,.42,.2],.05)
  })
  p.soft('paint',color,[0,2.95,-3.96],[w-.1,.66,.09],.04).soft('paint',color,[0,3,3.82],[w-.1,.76,.09],.04).box('glass','#6d8f9b',[0,3.6,3.82],[w-.3,.46,.02],[-.2,0,0])
  p.box('teak','#a8794c',[0,2.64,-.05],[w-.2,.05,7.8])
  for(let i=0;i<6;i++)both(s=>p.soft('paint','#2f6d86',[s*.56,2.92,-3.2+i*1.12],[.94,.14,.5],.05).soft('paint','#2f6d86',[s*.56,3.24,-3.46+i*1.12],[.94,.6,.1],.04,[-.1,0,0]))
  // A folding door on the kerb side, and a destination blind.
  p.box('paint',dark,[w/2+.02,1.45,3.1],[.02,1.9,.86]);for(const z of [2.9,3.3])p.box('glass','#48626d',[w/2+.035,1.45,z],[.02,1.7,.34])
  p.soft('paint',dark,[0,2.48,3.98],[1.3,.24,.06],.02);for(let i=0;i<5;i++)p.box('lamp','#ffc46b',[-.44+i*.22,2.48,4.015],[.12,.1,.01])
  p.soft('paint',dark,[0,.62,4.06],[1.5,.24,.05],.04).soft('chrome',silver,[0,.4,4.08],[2.2,.13,.09],.04).soft('chrome',silver,[0,.42,-4.04],[2.2,.13,.09],.04)
  lamps(p,.88,.86,4.02,.14,-4.04,1);plate(p,-4.07,.66)
}
function engine(p,{color}){
  const w=2.34,gold='#d9a441'
  p.side('paint',color,[[-3.9,.5,.06],['arch',-2.3,.54,.62],['arch',2.35,.54,.62],[3.9,.5,.1],[3.95,1.25,.12],[3.8,2.5,.16],[1.5,2.55,.1],[1.5,2.1],[-3.9,2.1,.08]],w,{soft:.07})
  p.side('glass','#33464f',[[3.4,1.42],[3.985,1.42,.04],[3.85,2.24,.05],[3.4,2.24]],w-.32,{soft:.02})
  both(s=>{
    for(const [z,l] of [[3.02,.66],[2.05,.74]])p.soft('glass','#33464f',[s*(w/2),1.84,z],[.04,.72,l],.02)
    // Roller shutters, hose reels and a chequer stripe.
    for(const [z,l] of [[.72,1.2],[-.62,1.2],[-3.25,.94]]){
      p.soft('steel','#b9bfc2',[s*(w/2),1.38,z],[.05,1.06,l],.02);for(let i=0;i<8;i++)p.box('steel','#8f9699',[s*(w/2+.028),.96+i*.12,z],[.01,.016,l-.06])
    }
    p.box('paint','#f5f0e2',[s*(w/2+.012),.76,.1],[.02,.12,7.5]);p.box('brass',gold,[s*(w/2+.012),2,-1.2],[.02,.05,5.2])
    p.soft('chrome',silver,[s*(w/2+.16),1.95,3.72],[.1,.4,.2],.04).bar('chrome',silver,[s*(w/2+.05),1.1,1.44],[s*(w/2+.05),1.9,1.44],.022)
    p.rod('lamp','#2f6df0',[s*.72,2.72,3.05],.16,.2).rod('chrome',silver,[s*.72,2.6,3.05],.19,.06)
    p.bar('chrome',silver,[s*(w/2-.1),2.32,-3.8],[s*(w/2-.1),2.32,1.3],.03);for(let i=0;i<5;i++)p.bar('chrome',silver,[s*(w/2-.1),2.1,-3.7+i*1.2],[s*(w/2-.1),2.32,-3.7+i*1.2],.022)
  })
  // The ladder, on its turntable.
  p.rod('steel','#8d9497',[0,2.22,-2.6],.5,.26)
  p.at(0,0,0,0,()=>{
    for(const [y,w2,z0,z1] of [[2.62,.36,-3.5,2.4],[2.78,.27,-3.3,3.4]]){
      both(s=>p.bar('chrome',silver,[s*w2,y,z0],[s*w2,y+.28,z1],.035).bar('chrome',silver,[s*w2,y+.2,z0],[s*w2,y+.46,z1],.022))
      for(let i=0;i<15;i++){const t=(i+.5)/15;p.bar('chrome',silver,[-w2,y+.28*t,z0+(z1-z0)*t],[w2,y+.28*t,z0+(z1-z0)*t],.018,5)}
    }
  })
  p.rod('brass',gold,[.55,2.42,-.5],.05,.6).rod('brass',gold,[.55,2.76,-.3],.05,.6,[1.3,0,0],.085)
  p.soft('chrome',silver,[0,.52,4],[2.3,.26,.16],.05).soft('paint',dark,[0,.98,3.96],[1.2,.3,.05],.04).rod('brass',gold,[0,1.24,3.98],.1,.08,ahead)
  p.soft('chrome',silver,[0,.52,-3.95],[2.24,.2,.12],.05).box('steel','#b9bfc2',[0,1.36,-3.91],[1.4,1.1,.03])
  lamps(p,.92,.98,3.92,.15,-3.93,.8)
}
function bicycle(p,{color}){
  const t=.022,crank=[0,.36,-.06],seat=[0,.92,-.26],head=[0,.98,.42],fork=[0,.76,.48]
  p.bar('paint',color,crank,seat,t).bar('paint',color,[0,.88,-.24],head,t).bar('paint',color,crank,fork,t*1.15).bar('paint',color,head,fork,t*1.2)
  both(s=>{
    p.bar('paint',color,[s*.05,.36,-.62],crank,t*.6).bar('paint',color,[s*.05,.36,-.62],[0,.84,-.23],t*.55)
    p.tube('chrome',silver,[fork,[s*.06,.7,.5],[s*.06,.36,.62]],t*.7).tube('chrome',silver,[[0,1.1,.4],[s*.16,1.12,.42],[s*.28,1.1,.28],[s*.29,1.09,.14]],.014).bar('paint','#5a3622',[s*.29,1.09,.22],[s*.29,1.09,.1],.022)
  })
  p.bar('chrome',silver,head,[0,1.1,.4],.017).bar('chrome',silver,seat,[0,1,-.28],.016)
  p.ball('paint','#6b4226',[0,1.02,-.3],.12,[.9,.36,1.25]).rod('chrome',silver,[.05,.36,-.06],.1,.012,across).box('paint',dark,[.09,.36,-.35],[.012,.13,.6])
  for(const [i,z] of [-.62,.62].entries())p.add(new T.TorusGeometry(.39,.015,6,18,2.2).rotateZ(.45).rotateY(Math.PI/2),'paint',color,[0,.36,z],[i?.1:1,0,0],[2.6,1,1])
  // A wicker basket and a bell.
  p.box('canvas','#b98a55',[0,.98,.66],[.36,.02,.26]);for(let i=0;i<4;i++)for(const [x,z,w,d] of [[0,.79,.38,.02],[0,.53,.38,.02],[-.18,.66,.02,.26],[.18,.66,.02,.26]])p.box('rope','#b08150',[x,1+i*.055,z],[w,.042,d])
  p.ball('brass','#d9a441',[-.16,1.15,.42],.035)
}
function scooter(p,{color}){
  p.side('paint',color,[[-.86,.3,.05],[-.34,.3,.05],[-.24,.78,.1],[-.5,.86,.1],[-.98,.72,.16],[-1.02,.5,.1]],.44,{soft:.11})
  p.soft('paint',color,[0,.27,.08],[.42,.07,.82],.03).soft('paint',dark,[0,.31,.08],[.34,.02,.6],.01)
  // The leg shield and mudguard.
  p.side('paint',color,[[.42,.26],[.54,.26,.05],[.74,1.02,.06],[.64,1.04,.04]],.6,{soft:.045,bend:v=>{v.z-=v.x*v.x*.5;v.x*=1-.3*Math.max(0,v.y-.6)}})
  p.ball('paint',color,[0,.4,.84],.26,[.42,.62,1]).bar('chrome',silver,[0,.95,.64],[0,.28,.86],.035)
  p.soft('paint',color,[0,1.1,.62],[.26,.2,.24],.08).rod('chrome',silver,[0,1.12,.75],.1,.05,ahead).ball('lamp','#fff1cf',[0,1.12,.77],.085,[1,1,.5])
  both(s=>{p.bar('chrome',silver,[0,1.16,.58],[s*.34,1.2,.46],.018).bar('paint',dark,[s*.28,1.19,.48],[s*.42,1.21,.42],.026).bar('chrome',silver,[s*.24,1.2,.5],[s*.34,1.42,.52],.009).rod('chrome',silver,[s*.35,1.45,.52],.06,.02,ahead)
    p.soft('chrome',silver,[s*.225,.5,-.72],[.02,.04,.36],.01)})
  p.soft('paint','#8a5636',[0,.92,-.42],[.38,.12,.66],.055).soft('lamp','#c2281f',[0,.68,-1],[.16,.09,.05],.03)
  p.soft('chrome',silver,[-.24,.24,-.6],[.12,.12,.5],.05).tube('chrome',silver,[[-.16,.9,-.76],[-.16,1.02,-1],[.16,1.02,-1],[.16,.9,-.76]],.016)
}
export const road={sedan,pickup,racer,kart,monster,bus,engine,bicycle,scooter}
