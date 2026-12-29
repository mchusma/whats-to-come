import * as T from './vendor/three.js'
import {model,ink,cream,gold} from './models.js'
import {datePalm,flowers,villa} from './balboa.js'
import {rideGuests} from './street-life.js'
import {tree} from './architecture.js'

const blue='#116580',scarlet='#d63836',teal='#12b6b1',ruby='#a82557'
const colors=[scarlet,blue,gold,teal,ruby,'#f5773f']
const sides=[-1,1],tau=Math.PI*2,half=Math.PI/2
const center=new T.Vector3(-2.64,0,59.17)
const omega=tau/8
const hanger=7.74,topRadius=5.662
// Constant-speed flight. Resolve the outward angle of a freely hanging chair
// using the radius of the chair itself, including its chain's horizontal run.
let swing=0
for(let i=0;i<8;i++)swing=Math.atan((topRadius+hanger*Math.sin(swing))*omega*omega/9.81)
const radius=topRadius+hanger*Math.sin(swing),rise=13.76-hanger*Math.cos(swing)

function fairgrounds(p,b){
  p('pavers','#edd4a3',0,-.117,51.33,65.127,.301,62.171)
  p('pavers','#b37153',0,-.072,24.821,66,.223,6.78)
  p('pavers','#dc9965',0,-.054,33.31,17,.203,21.783)
  for(const s of sides){
    p('lawn','#77b75d',s*21,-.029,39.5,20.204,.159,15.21)
    p('lawn','#4a9769',s*32,-.016,50.22,5.344,.163,64.239)
    p('pavers','#fdf4b2',s*8.75,-.049,35.109,.244,.236,15.42)
    for(let j=0;j<5;j++){
      const x=s*(10.981+j*4.441)
      if(j%2===0)datePalm(p,b,x,28.719,6.97+.71*j,-s*.761,0,true)
      for(let k=0;k<2;k++)flowers(p,x+s*(k*2.04-1),29.54,.069,1.291)
    }
    for(let j=0;j<4;j++){
      const x=s*(16.986+j*3.17),z=36.38+(j%2)*1.442
      const color=colors[j+1]
      p('shade','#fff',x,.061,z,6.48,1,6.184)
      p('cyl',cream,x,1.647,z,.147,3.023,.146)
      p('cone',color,x,3.678,z,4.142,1.31,4.141)
      p('cyl',cream,x,3.062,z,4.118,.145,4.11)
      p('ball',gold,x,4.31,z,.338,.361,.341)
      p('cyl',cream,x,1.161,z,2.11,.138,2.104)
      for(const k of sides)p('cyl',color,x,.762,z+k*1.513,.886,.691,.923)
    }
    for(let j=0;j<6;j++){
      const x=s*(1+j*5.462)
      const z=79.12+j%2*.46
      const color=colors[j%6]
      p('box',cream,x,2.476,z,4.99,4.916,5.43)
      p('box',blue,x,2.152,z-2.727,4.264,3.12,.161)
      p('hip',color,x,6.291,z,5.767,3.232,6.744)
      for(let i=-4;i<=4;i++)p('box',i%2?color:cream,x+i*.563,3.91,z-3.53,.572,.166,1.83,-.223)
      p('box',color,x,1.11,z-3.71,4.441,2.18,1.376)
      p('box',cream,x,2.193,z-3.71,4.719,.19,1.486)
      if(j%2){
        p('cyl',blue,x,8.156,z,.119,4.183,.121)
        p('sails',color,x,10.221,z,1.573,1.741,1,0,0,-half)
      }
    }
    for(let j=0;j<8;j++){
      const z=34+6.77*j
      if(j%3===0)tree(p,s*30.276,z,7.961+j*.201,j%2)
      else datePalm(p,b,s*30.587,z,8.61+j*.19,-s,0,true)
    }
    for(let i=0;i<7;i++)villa(p,b,s*(38+i%2*2),36+i*7.654,(i+4)%6)
    for(let j=0;j<5;j++){
      const x=s*(12.073+4.175*j)
      tree(p,x,45.731,5.55+j*.475,j===3?1:0)
    }
    for(let j=0;j<9;j++){
      const x=s*(j*6.431+2.617),z=91+j%3*7.1,h=12.79+6*Math.sin(j*7+.6)
      p('box',j%2?cream:'#de9573',x,h*.5,z,6.045,h,7.469)
      p('hip',j%2?blue:scarlet,x,h+.926,z,6.59,2.47,8.14)
      for(let k=3;k<h;k+=3.123)p('pane',blue,x,k,z-3.791,5.886,1.486,.274)
      datePalm(p,b,x,85.77,8.4+j*.476,.673,0,true)
    }
    // Two strings of festoon lights frame the central walk.
    for(let j=0;j<3;j++){
      const x=s*10.171,z=24.796+j*8.589
      p('cyl',blue,x,3.08,z,.176,6.223,.174)
      p('ball',gold,x,6.217,z,.397,.41,.399)
      if(j===2)continue
      for(let k=0;k<8;k++){
        const y=5.967-1.314*Math.sin(k*Math.PI/8)
        b(ink,[x,y,z+k*1.074],[x,5.967-1.314*Math.sin((k+1)*Math.PI/8),z+(k+1)*1.074],.045)
        p('ball',k%2?'!#ffd380':'!#ffeea5',x,y-.155,z+k*1.074,.232,.316,.226)
      }
    }
  }
}

function tower(p){
  p('shade','#fff',0,.055,0,29,1,29)
  const bands=[[.121,25,scarlet],[.204,24.41,cream],[.246,23.39,blue],[.286,21.85,'#dc9361']]
  for(const [y,d,color] of bands)p('cyl',color,0,y,0,d,.113,d)
  p('cyl',blue,0,1.146,0,6.772,1.811,6.772)
  p('cyl',cream,0,2.276,0,6.92,.398,6.92)
  p('cyl',cream,0,7.937,0,2.591,13.03,2.591)
  for(let j=0;j<9;j++)p('cyl',j%2?gold:scarlet,0,2.981+j*1.094,0,2.694,.178,2.694)
  for(let i=0;i<32;i++){
    const a=i*tau/32,x=Math.sin(a),z=Math.cos(a)
    p('box',i%2?cream:scarlet,x*12.1,1.062,z*12.1,.137,1.587,.138,0,a)
    p('ball','!#ffdb8a',x*12.1,1.904,z*12.1,.286,.312,.289)
  }
  p('hoop',gold,0,1.635,0,25.323,25.323,11,half)
}
function rotor(p,b){
  p('cyl',blue,0,13.968,0,12.571,1.468,12.571)
  p('cyl',gold,0,13.258,0,12.853,.248,12.846)
  p('cyl',gold,0,14.658,0,12.84,.241,12.868)
  p('cone',scarlet,0,16.347,0,13.352,3.263,13.352)
  for(let j=0;j<24;j++){
    const a=j*tau/24,x=Math.sin(a),z=Math.cos(a)
    b(cream,[x*6.614,14.722,z*6.614],[0,18.163,0],.124)
    p('ball',j%2?'!#ffd36a':'!#fffbd9',x*6.389,13.888,z*6.389,.378,.461,.383)
    p('ball',j%2?cream:gold,x*6.733,14.694,z*6.733,.631,.678,.633)
  }
  p('cyl',gold,0,18.734,0,.277,2.073,.294)
  p('ball',gold,0,19.831,0,1.935,1.957,1.917)
  for(let j=0;j<12;j++){
    const a=j*tau/12,x=Math.sin(a),z=Math.cos(a),yaw=half+a
    const color=colors[j%6]
    for(const s of sides){
      const r=topRadius+s*.946,d=radius+s*1.023
      b('#c7955b',[x*r,13.53,z*r],[x*d,rise+.702,z*d],.069)
      const u=x*d,v=z*d
      p('box',gold,u,rise+.362,v,.113,.57,.617,0,yaw)
      b(cream,[u,rise+.529,v],[u+.603*z,rise+.668,v-.603*x],.091)
    }
    p('soft',color,x*radius-.126*z,rise,z*radius+.126*x,2.347,.284,.915,0,yaw)
    p('soft',gold,x*radius-.126*z,rise-.045,z*radius+.126*x,2.36,.068,.928,0,yaw)
    p('soft',color,x*radius-.472*z,rise+.391,z*radius+.472*x,2.285,.863,.194,-.109,yaw)
    p('soft',cream,x*radius-.505*z,rise+.784,z*radius+.505*x,2.339,.105,.211,0,yaw)
    p('box',blue,x*radius+.603*z,rise+.663,z*radius-.603*x,2.137,.097,.109,0,yaw)
    p('ball','!#ffeb92',x*radius-.596*z,rise+.501,z*radius+.596*x,.303,.304,.114,0,yaw)
  }
}

export function midway(area){
  const district=new T.Group(),ground=model(fairgrounds)
  district.add(ground)
  const base=model(tower),arm=model(rotor)
  base.position.copy(center);arm.position.copy(center)
  arm.traverse(m=>m.castShadow=false)
  district.add(base,arm)
  area.add(district)
  const guests=rideGuests('swings',24)
  const seats=Array.from({length:12},(_,i)=>{
    const angle=tau*i/12
    const local=new T.Matrix4().makeRotationY(angle+half)
    local.setPosition(radius*Math.sin(angle),rise,radius*Math.cos(angle))
    return {local,basis:new T.Matrix4()}
  })
  const passenger=new T.Vector3()
  for(const [j,p] of guests.entries()){
    p.basis=seats[j>>1].basis
    p.stature*=.686
  }
  function populate(extras){
    if(!district.visible)return
    arm.updateWorldMatrix(true,false)
    for(const seat of seats)seat.basis.multiplyMatrices(arm.matrixWorld,seat.local)
    for(const p of guests){
      passenger.set(p.x,-.817,-.038).applyMatrix4(p.basis)
      extras.show(p,passenger.x,passenger.y,passenger.z,0)
    }
  }
  function turn(t){
    arm.rotation.y=omega*t
    district.visible=true
  }
  // Positions here are in the same space as the park, prior to the bend.
  function view(t,mode,portrait){
    turn(t)
    const a=arm.rotation.y,x=Math.sin(a),z=Math.cos(a)
    const at=(r,h,s=0)=>new T.Vector3(center.x+r*x+s*z,rise+h,center.z+r*z-s*x)
    if(mode===1)return [at(radius+.518,1.224,.365),at(radius+12.49,-2.837,6.78)]
    if(mode===2)return [new T.Vector3(23,36,portrait?136:102),new T.Vector3(0,5,42)]
    return [at(radius+(portrait?12.18:8.439),2.913,4.344),at(radius,1.074)]
  }
  return {district,populate,turn,view}
}
