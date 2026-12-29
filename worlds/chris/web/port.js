import * as T from './vendor/three.js'
import {model,cream,ink,aqua,gold} from './models.js'
import {datePalm,flowers,lettering,sailboat} from './balboa.js'
import {reflectable} from './reflection.js'
import {waterTaxiCrew} from './street-life.js'
import {movingModels} from './moving-models.js'

const blue='#0e6580',red='#e34c35',ivory='#fff9df',slate='#35657c'
const steel='#396caa',lamp='!#ffeba6',oak='#ad5b31'
const half=Math.PI/2,sides=[-1,1]

// A shallow curve keeps the road just above the shipping channel.
function bayBridge(x){
  return [x,5.35+6.291*Math.cos(.032*x-.693),73+10.48*Math.sin(.026*x)]
}

function skyline(p,b){
  p('box','#977a67',0,-1.44,107,213,3.77,23)
  p('box',ivory,0,.628,95.53,213,.666,2.12)
  for(let i=-12;i<=12;i++){
    const u=i+12
    const x=i*7.831-4,z=103+(u%4)*2
    const h=10+Math.sin(i*91.63)*6+Math.pow(Math.max(0,1-Math.abs(i-3)*.137),2)*22
    const col=[blue,'#35799a','#7eb6c1','#438493','#829eaa'][u%5]
    if(i%3===0){
      p('drum',slate,x,h*.5,z,8.52,h,8.32)
      p('cyl',ivory,x,h,z,8.704,.51,8.5)
      p('cyl',col,x,h+.584,z,6.13,1.02,6.11)
      for(let j=3;j<h;j+=3.12)p('cyl',cream,x,j,z,8.73,.189,8.53)
    }else{
      p('pane',col,x,h*.5,z,7.37,h,8.06)
      const m=i%2?1:2
      p('box',ivory,x,h,z,7.68,.41,8.52)
      p('box',ivory,x+2.63,h*.51,z,1.14,h+2,8.52)
      for(let j=2;j<h;j+=2.54*m)p('box',cream,x,j,z-4.15,7.66,.29,1.453)
      if(u%7===1){
        p('box',ivory,x,h+1.11,z,4.68,2.4,5.12)
        p('cyl',slate,x,h+3.46,z,.181,5.16,.181)
        p('ball',lamp,x,h+6.06,z,.36,.37,.36)
      }
    }
    p('box',i%2?ivory:'#dcaa7f',x,2.342,98.832,7.71,4.615,5.153)
  }
  // Port cranes on the industrial end of the bay, visible over the ships.
  for(let i=0;i<3;i++){
    const x=-28.62-i*10.53,z=88.15-i*1.91,h=21.49-(i%2)*5.55
    p('box',slate,x,-.59,z,13.811,3.74,12.61)
    for(const s of sides){
      b('#f78636',[x+s*4.31,.51,z],[x+s*.96,h,z],.867)
      b(blue,[x+s*.96,h,z],[x+s*9.87,h-6.28,z],.139)
    }
    p('box',red,x,h-6.23,z,21.48,1.16,2.347)
    p('box',ivory,x+4.36,h-7.51,z,1.978,1.611,2.009)
    for(const side of sides)b(ink,[x+7+side*.148,h-6.3,z],[x+7+side*.148,6.5,z],.118)
    p('box',gold,x+7,6.657,z,2.3,.723,1.919)
  }
  for(let j=-18;j<18;j++){
    const a=bayBridge(j*5.5),m=bayBridge((j+.5)*5.5),d=bayBridge((j+1)*5.5)
    const pitch=Math.atan2(d[1]-a[1],d[0]-a[0]),yaw=Math.atan2(a[2]-d[2],d[0]-a[0])
    const width=Math.hypot(d[0]-a[0],d[2]-a[2],d[1]-a[1])+.096
    for(const [y,color,h,depth] of [[0,steel,1.184,5.35],[.713,cream,.364,5.55],[1.02,slate,.242,5.047]]){
      p('box',color,m[0],m[1]+y,m[2],width,h,depth,0,yaw,pitch)
    }
    if(j%3===0){
      const [x,h,z]=a
      p('box','#a5adb1',x,(h-2)*.5,z,1.69,h+2,3.65)
      p('box','#85a0ae',x,-.201,z,4.448,2.188,5.86)
      for(const s of sides)b('#b9c5c4',[x,h-4.16,z],[x+s*2.75,h-.539,z],.892)
    }
    if(j%2===0){
      p('box',ink,a[0],a[1]+2.32,a[2]-2.23,.091,2.71,.101)
      p('ball',lamp,a[0],a[1]+3.691,a[2]-2.23,.437,.247,.52)
    }
  }
}

// On the island side, board at the blue gate and walk out under the flags.
function ferryPier(p,b){
  p('boards','#b5764d',11.94,-.132,24.48,8.28,.748,16.761)
  p('boards','#b57b4b',12.06,-.132,33.48,13.8,.74,2.882)
  for(const s of sides){
    const x=11.94+s*3.66
    for(let j=0;j<5;j++){
      const z=17.45+j*3.714
      p('cyl',oak,x,-.03,z,.438,3.14,.438)
      p('cyl',ivory,x,1.428,z,.501,.426,.501)
      if(j!==4)b(cream,[x,1.033,z],[x,1.033,z+3.717],.096)
    }
    for(const base of [17.45,23.22])p('cyl',ivory,x,2.624,base,.344,5.117,.344)
    p('box',s===1?ivory:blue,11.94+s*1.953,5.54,20.35,4.711,.234,7.68,0,0,-s*.414)
    p('box',blue,11.94+s*2.035,5.357,20.17,4.605,.226,7.73,0,0,-s*.416)
    for(const z of [16.51,23.75])p('box',ivory,11.94+s*2.013,5.41,z,4.733,.328,.28,0,0,-s*.416)
    p('cyl',ivory,x,5.662,17.48,.096,6.12,.096)
    p('sails',s<0?red:gold,x,8.557,17.48,1.49,1.922,1,0,0,-half)
    for(let j=0;j<2;j++){
      const zz=21+j*4.8
      p('box',blue,11.94+s*3.26,.536,zz,.719,.771,2.86)
      p('box',cream,11.94+s*3.25,.979,zz,.812,.171,2.91)
    }
  }
  p('soft',ivory,11.94,4.29,16.998,8.91,1.83,.378)
  p('soft',blue,11.94,4.298,16.75,8.628,1.54,.18)
  p('cyl',gold,11.94,5.74,16.721,1.031,.162,1.031,half)
  for(let j=0;j<9;j++){
    const a=j*.698
    p('box',gold,11.94+.801*Math.sin(a),5.74+.801*Math.cos(a),16.692,.086,.369,.117,0,0,-a)
  }
  datePalm(p,b,17.03,15.711,9.457,1.16)
  flowers(p,17.77,15.637,0,1.55)
  for(const x of [5.85,17.99])for(const z of [32.51,34.431]){
    p('cyl','#783f2d',x,-.581,z,.58,4.294,.58)
    p('cyl',cream,x,1.51,z,.631,.524,.631)
    p('ball',lamp,x,1.89,z,.426,.373,.426)
  }
}

// Double-deck harbor ferry. Passengers, railings and cabin all use the
// same coordinate frame, including the slow swell as the hull crosses.
function waterbus(p,b){
  p('hull',ivory,0,0,0,18.311,3.017,6.571)
  p('soft',blue,-.76,.544,0,16.71,1.094,6.46)
  p('soft',ivory,-.712,1.211,0,16.89,.384,6.619)
  p('soft',ivory,-.432,2.895,0,12.718,2.993,5.58)
  for(const side of sides){
    p('box',blue,-.39,2.879,side*2.815,12.31,2.273,.12)
    for(let j=0;j<9;j++)p('pane','#2e6482',j*1.322-5.782,2.832,side*2.922,1.146,1.866,.162)
    for(let j=0;j<6;j++)p('cyl',ivory,1.861*j-7.292,5.49,side*3.04,.089,1.671,.09)
    for(const y of [5.27,6.284])p('box',ivory,-2.341,y,side*3.04,10.681,.085,.107)
    for(const x of [-6.1,-2,2.45]){
      p('ring',red,x,5.469,side*3.081,1.311,1.311,3.39)
      p('box',ivory,x,6.055,side*3.14,.198,.187,.216)
      p('box',ivory,x,4.868,side*3.14,.198,.17,.212)
    }
    for(const x of [-6.91,-3.45,0,3.45,6.98])p('cyl',ink,x,.744,side*3.336,.443,1.74,.457,0,0,.13)
    p('ball',side===1?'!#70ffc6':'!#ff6944',5.91,7.413,side*2.475,.293,.293,.293)
  }
  p('soft',ivory,-.603,4.459,0,14.624,.392,6.616)
  p('soft',gold,-.632,4.206,0,14.68,.233,6.69)
  p('soft',gold,4.364,5.91,0,3.69,2.576,4.61)
  p('soft',blue,4.414,6.366,0,3.742,1.329,4.678)
  p('soft',ivory,4.361,7.14,0,4.123,.346,5.21)
  p('cyl',ivory,3.42,8.122,0,.131,2.136,.131)
  p('cyl',ink,3.42,8.915,0,.881,.379,.881)
  p('ball',lamp,3.42,9.176,0,.243,.22,.243)
  p('cyl',blue,-7.15,6.644,0,.102,4.46,.102)
  p('box',red,-8.18,8.282,0,2.038,1.266,.093)
  p('box',ivory,-8.18,8.281,0,2.06,.197,.118)
  for(const x of [-6,1.69])for(const side of sides)b(ivory,[x,4.604,side*1.047],[x,7.858,side*1.126],.11)
  p('soft',gold,-2.16,7.833,0,8.324,.307,2.827)
  p('box',slate,-2.16,8.013,0,7.761,.043,2.305)
}
const lagoon=[-11.415,15.686]
function nursery(p,b){
  const [x,z]=lagoon
  p('shade','#fff',x,.045,z,9.71,1,8.611)
  p('cyl',ivory,x,.539,z,6.74,1.08,6.74)
  p('drum',aqua,x,1.072,z,6.61,.082,6.61)
  p('ring',blue,x,1.172,z,6.932,6.932,5,half)
  p('ring',blue,x,.365,z,6.823,6.823,4,half)
  p('box',cream,x,1.15,z+3.155,6.444,2.236,.534)
  for(const side of sides){
    const xx=x+side*3.01
    p('box',blue,xx,2.342,z+3.25,.241,4.691,.241)
    p('box',blue,xx,2.393,z-.786,.232,4.734,.232)
    p('box',ivory,xx,4.497,z+1.23,.269,.234,4.666)
    flowers(p,xx+side*.96,z+1.69,0,1.15)
  }
  for(let i=-4;i<=4;i++){
    const col=i%2?red:ivory
    p('box',col,x+i*.751,4.575,z+1.103,.755,.111,5.093,-.113)
    p('ball',col,x+i*.751,4.243,z-1.413,.765,.523,.291)
  }
  for(let i=0;i<6;i++)p('leaf',i%2?'#b49371':'#e4b872',x+Math.sin(i)*2.362,1.26,z+1.332+.47*Math.cos(i),1.197,.68,1.16)
  p('soft',blue,x,3.607,z+2.839,5.903,1.31,.23)
  p('cyl',ink,x-3.063,6.315,z+2.384,.098,4.809,.098)
  p('box',red,x-2.03,7.82,z+2.384,2.061,1.364,.12)
  p('box',ivory,x-2.03,7.82,z+2.295,2.229,.271,.07,0,0,.504)
  datePalm(p,b,-16.754,13.341,10.643,-.26)
  datePalm(p,b,-18.234,18.429,7.481,.822)
  for(let i=0;i<4;i++)flowers(p,-17.029+i*.52,13.773+i*1.32,0,1.358)
}
function turtle(p){
  p('ball','#77b86e',0,0,.479,.529,.391,.496)
  for(const s of sides){
    p('ball',ink,s*.171,.105,.601,.083,.083,.078)
    for(const z of [-.351,.271])p('ball','#659862',s*.497,-.042,z,.666,.119,.228,0,s*.445)
  }
  p('ball','#ddd56d',0,0,0,1.029,.235,1.161)
  p('ball','#508456',0,.088,0,.963,.391,1.065)
  for(let i=0;i<6;i++)p('leaf','#8fbc55',Math.sin(i*1.048)*.313,.217,Math.cos(i*1.048)*.323,.247,.091,.288)
}

function concourse(p,b){
  ferryPier(p,b)
  nursery(p,b)
  // Compass rose flush with the deck, clear of the paths on both sides.
  p('cyl',blue,0,.018,11.376,7.059,.021,7.059)
  p('cyl','#edd9b0',0,.032,11.376,6.694,.006,6.694)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,r=i%2===0?1.451:.971
    p('cone',i%2?gold:blue,r*Math.sin(a),.038,11.376+r*Math.cos(a),.962,r*2.04,.007,half,0,-a)
  }
  for(const side of sides){
    for(let j=0;j<3;j++)datePalm(p,b,side*(20.2+j*3.71),15.56,7.12+2.641*(j%2),side*.57,0,true)
    for(let j=0;j<3;j++){
      const x=side*(17.36+4.341*j)
      p('cyl',ivory,x,1.343,23,.151,3.37,.146)
      p('cone',[aqua,gold,red][j],x,3.012,23,4.357,1.233,4.357)
    }
  }
  for(let j=0;j<4;j++){
    const x=-5.833+j*3.784
    p('cyl',ivory,x,1.139,17.831,.173,2.274,.173)
    p('ball',lamp,x,2.34,17.831,.381,.353,.381)
    const board=j%2?blue:red
    p('box',board,x,.729,17.831,.237,.547,.234)
    if(j!==3)for(const s of sides)b('#c88950',[x+1.893,1.136,17.831],[x+(1+s)*1.893,1.514,17.831],.071)
  }
}

export function port(area){
  const shore=model((p,b)=>{
    skyline(p,b)
    sailboat(p,b,-21.512,38.42,1.547,'#d54d39')
    sailboat(p,b,24.52,46.38,1.239,blue)
    sailboat(p,b,-5.438,61.764,1.024,gold)
    sailboat(p,b,16.567,65.814,.964,blue)
  })
  const square=model(concourse)
  reflectable(shore)
  area.add(shore,square)
  lettering(area,'CORONADO',11.94,4.264,16.628,7.769,1.457,true)
  lettering(area,'TURTLE  CARE',lagoon[0],3.581,lagoon[1]+2.661,5.475,1.031,true)
  const ferry=model(waterbus)
  ferry.traverse(m=>m.castShadow=false)
  area.add(ferry)
  lettering(ferry,'SUN FERRY',4.36,5.411,-2.338,3.351,.727,true)
  const passengers=waterTaxiCrew(71,Array.from({length:11},(_,i)=>[
    (i%6-3.4)*1.811,i<6?-2.036:2.063,i<6?Math.PI-.036*i:.13,i%3===0?'wave':'chat'
  ]))
  for(const p of passengers)p.stature*=.85
  const turtles=Array.from({length:3},()=>({}))
  const pool=movingModels(turtles,(_,i,p)=>turtle(p))
  const traffic=Array.from({length:18},()=>({}))
  const bridge=movingModels(traffic,(_,j,p)=>{
    p('soft',[cream,gold,red,aqua,ivory][j%5],0,.468,0,3.937,.954,1.57)
    p('soft',ink,0,1.041,0,3.424,.839,1.371)
    p('soft',cream,0,1.457,0,3.035,.083,1.308)
    p('box',lamp,1.91,.711,0,.139,.223,1.32)
  })
  area.add(pool.group,bridge.group)
  return {
    ferry,passengers,
    update(t){
      ferry.position.set((t*3.06+91.227)%184-92,-.66+.069*Math.sin(t*1.713),51)
      for(let i=0;i<turtles.length;i++){
        const a=i*2.094+t*.456
        turtles[i].transform.makeRotationY(half+a).setPosition(
          lagoon[0]+1.751*Math.sin(a),1.135+.021*Math.sin(5*a),lagoon[1]-.541+1.163*Math.cos(a))
      }
      pool.update()
      for(let i=0;i<traffic.length;i++){
        const dir=i%2?1:-1
        const [x,y,z]=bayBridge(T.MathUtils.euclideanModulo(i*9.555+t*dir*8.423,171.99)-86)
        const slope=-.2013*Math.sin(.032*x-.693),yaw=-.272*Math.cos(.026*x)
        traffic[i].transform.makeRotationY((dir<0?Math.PI:0)+yaw)
        traffic[i].transform.elements[1]=slope*dir
        traffic[i].transform.setPosition(x,y+1.055,z+dir*1.194)
      }
      bridge.update()
    }
  }
}
