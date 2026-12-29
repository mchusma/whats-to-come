import {datePalm} from './balboa.js'
import {tree as streetTree} from './architecture.js'
import {citizen} from './cast.js'
import {daylight} from './daylight.js'
import * as T from './vendor/three.js'
import {model,bush,cream,glass,ink,gold,berry,aqua} from './models.js'

// A deliberately compressed sightline across Bunker Hill. The hills and
// skyline are part of the same block so they remain visible on the approach.
const terra='#cf6243', sage='#799d53', blue='#236a87', orange='#f96d1d'
const tau=Math.PI*2
const textMaterials=new Map()
const plane=new T.PlaneGeometry()
function sign(parent,words,x,y,z,w,h,color='#fff',back,rotation=0) {
  if(!textMaterials.has(words)){
    const c=document.createElement('canvas'),ctx=c.getContext('2d')
    c.width=768;c.height=128
    if(back){ctx.fillStyle=back;ctx.fillRect(0,0,768,128)}
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 113px Arial,sans-serif'
    ctx.fillStyle=color
    ctx.fillText(words,384,69,744)
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace
    textMaterials.set(words,new T.MeshBasicMaterial({map,alphaTest:.38}))
  }
  const label=new T.Mesh(plane,textMaterials.get(words))
  label.position.set(x,y,z);label.scale.set(w,h,1);label.rotation.y=rotation
  parent.add(label)
}

// Date palms, jacarandas and the flowers that fall onto the sidewalk.
function fan(p,b,x,z,h,lean=0,y=0) {
  const top=x+lean
  p('shade','#fff',x,y+.04,z,2.31,1,2.31)
  b('#896049',[x,y,z],[top,h+y,z],.26)
  p('ball','#725033',top,y+h-.53,z,.88,1.82,.85)
  for(let i=0;i<13;i++){
    const a=i*2.4+x, s=Math.sin(a), c=Math.cos(a)
    const level=(i%4)*.38
    const shade=['#146951','#208761','#519e47','#90bd44'][i%4]
    p('ball',shade,top+s*1.26,y+h+level-.37,z+c*1.26,.97,.32,3.46,.59-level*.96,a)
    p('leaf',shade,top+s*2.49,y+h+level*2-1.35,z+c*2.49,.69,.17,1.34,1.29-level*.68,a)
  }
}
function jacaranda(p,b,x,z,size=1) {
  const height=size*4.2
  p('shade','#fff',x,.05,z,4.1*size,1,4.1*size)
  b('#734436',[x,0,z],[x-.28,height,z],.42)
  for(let i=0;i<7;i++){
    const a=i*2.4,rad=size*(i===6?.28:2.07)
    const x1=x+rad*Math.sin(a), z1=z+rad*Math.cos(a),y=height+size*(i%3*.4+(i===6?1.35:0))
    b('#734436',[x-.18,height*.52,z],[x1,y,z1],.22)
    p('leaf',['#9361ce','#b682ed','#c998f7'][i%3],x1,y,z1,3.18*size,2.4*size,3.22*size)
    p('leaf','#d4a5ff',x1+.39,y+.72,z1+.56,1.95*size,1.66*size,2.28*size)
    for(let j=0;j<3;j++)p('box','#bd8cef',x+Math.sin(a*3+j)*(j+1),.064,z+Math.cos(2*a+j)*2,.26,.023,.14,0,j)
  }
}
function cottages(p,x,z,y,i){
  p('box',i%3?cream:'#ffa684',x,y+1,z,3.19,2.18,2.88)
  p('box',terra,x,y+2.2,z,3.57,.44,3.42,0,0,.09)
  p('box',blue,x,y+1.48,z+1.46,2.32,.65,.08)
  p('leaf','#397f58',x+1.7,y+1.37,z+.38,1.34,4.56,1.53)
}
function hills(p,b){
  for(let i=0;i<13;i++){
    const high=21+5*Math.cos(i*2.51)
    p('peak',i%2?'#557fa1':'#7894b8',-104+16*i,0,-89+Math.sin(i*2)*5,63,high*2,27,0,i*2.6)
    p('ball',i%2?'#537e7b':'#4f7e77',-105+16*i,0,-75,45,(high-5)*2,18)
  }
  for(let i=0;i<6;i++)p('ball',i%2?'#94ae68':'#748c56',-68+i*17,-2,-79,50,34+6*Math.sin(i*2),55)
  p('ball',sage,-27,0,-68,51,40,36)
  for(let i=0;i<41;i++){
    const x=-38+i*.87
    const y=Math.sqrt(Math.max(0,1-((x+27)/25.5)**2-.54**2))*20
    if(y>6)p('leaf',i%2?'#588345':'#85ae49',x,y,-58.3,2.45,1+Math.cos(i*2.2)*.6,1.7)
  }
  for(let i=0;i<11;i++){
    const x=-47+i*4.18,y=6.5+3*Math.sin(i*.27)
    p('ball',i%2?'#b5bd60':'#7aa75e',x,0,-51,21,y*2,28)
    cottages(p,x,-51,y-.51,i)
  }
  for(let i=0;i<12;i++){
    const x=-60+i*5.02,y=3+1.1*Math.sin(i)
    p('ball','#75a456',x,0,-38,16.6,y*2,22)
    cottages(p,x,-38,y-.42,i)
  }
  // A public observatory stands on the next ridge.
  p('ball','#659451',-3,0,-60,24,26,25)
  p('box',cream,-3,13.94,-60,14,2,5.55)
  for(const j of [-1,0,1]){
    const x=-3+j*5.42,r=j===0?4.7:2.53
    p('cyl',cream,x,14.56,-60,r+.33,2.23,r+.33)
    p('ball','#316b6a',x,15.54,-60,r,r,r)
    p('box',blue,x,14.2,-57.14,2.04,.98,.089)
  }
  for(let i=0;i<5;i++)p('box',cream,-4.45+i*.72,14.16,-57, .25,1.77,.6)
  for(let i=0;i<4;i++)fan(p,b,-8+i*3.25,-43,4+i%2,.5,2.7)
}
function towers(p){
  for(const [x,z,w,h,c] of [
    [37,-41,7,16,'#89aabc'],[28,-48,7,24,'#5896ac'],[21,-52,6,17,'#bca6a1'],
    [15,-36,6,16,'#547798'],[3,-50,5,14,'#75aabc'],[9,-59,6,21,'#7299ae'],
    [-7,-37,5,8,'#dcad95'],[23,-31,6,12,'#5d879f']
  ]){
    p('box',c,x,h*.5,z,w,h,w)
    for(let i=1;i<h;i+=1.48){
      p('box','#386481',x,i,z+w*.5,w*.93,.88,.2)
      p('box','#a5cee0',x-w*.5,i,z,.22,.88,w*.94)
    }
    for(let i=-2;i<=2;i++)p('box',c,x+w*.19*i,h*.5,z+w*.5+.11,.13,h,.11)
    p('box',cream,x,h,z,w+.22,.35,w+.24)
  }
  // Stepped cylindrical crown and the neighboring tapered spire.
  for(const [y,r,h] of [[0,7.2,16],[16,6.46,4],[20,5.34,2.42],[22.42,4.2,2.22]]){
    p('cyl','#63829d',9,y+h*.5,-41,r,h,r)
    for(let j=0;j<h;j+=1.3)p('cyl','#d0dce1',9,y+j,-41,r+.19,.18,r+.19)
    for(let j=0;j<12;j++){
      const a=j*tau/12
      p('box',cream,9+r*.485*Math.sin(a),y+h*.5,-41+r*.485*Math.cos(a),.24,h,.36,0,a)
    }
  }
  p('cyl',cream,9,24.71,-41,4.54,.33,4.54)
  p('soft','#448da8',19.4,11,-44,5.92,22,6.8)
  for(let i=0;i<17;i++)p('box','#84bed2',19.4,i*1.19+.91,-40.57,5.5,.23,.12)
  p('box',cream,19.4,21,-44,6.01,1,6.95,0,0,.32)
  p('cyl',cream,22.14,25.36,-44,.24,7.39,.24)
  p('ball','!#ffdba3',22.14,29,-44,.44,.44,.44)
  for(let j=0;j<3;j++){
    const y=8.3+j*2.46
    p('cyl',cream,1,y,-29,6.8,.41,6.8)
    p('cyl','#2b8391',1,y-1.23,-29,5.2,2.46,5.2)
    for(let i=0;i<7;i++)p('leaf','#69a934',1+Math.sin(i)*2.8,y+.17,-29+Math.cos(i)*2.8,2,1,1.4)
  }
  p('cyl',blue,1,3.25,-29,5,6.5,5)
}

// Curved concert hall cladding catches the light along each folded edge.
function shellGeometry(){
  const pos=[],rgb=[],idx=[]
  for(const [x,z,w,h,flair,curve,lean] of [
    [-14,-14,6,7,-3,1.3,-2],[-11,-16,6,9.65,3,2.4,1],[-7,-17,6,9,-1,2.3,-3],
    [-4,-15,9,10,2,2.1,1],[-1,-13,6,8,4,1.41,3],[-11,-11,7,6,1,1.84,-2],
    [-6,-10.9,7.4,7.12,-3,1.33,1],[-3.33,-10.47,5,5.72,2,1.34,-1.9]
  ]){
    const start=pos.length/3
    for(let j=0;j<=8;j++)for(let i=0;i<=20;i++){
      const u=i/20,v=j/8,s=Math.sin(u*Math.PI)
      pos.push(x+(u-.5)*w+lean*v*v,2.45+(h+flair*(u-.5)-2.45)*v,z+curve*s*(.52+v)+v*v*1.1)
      const reflect=.5+.5*Math.sin(u*5+flair+v)
      rgb.push(.54+.43*reflect,.62+.33*reflect,.74+.20*reflect)
      const a=start+21*j+i
      if(i<20&&j<8)idx.push(a,a+1,a+21,a+1,a+22,a+21)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}
let shell
function musicHall(p){
  p('box','#2a546b',-7,2,-15.6,18,4,12.5)
  for(let j=-8;j<=8;j++)p('box','#88c9d9',-7+j,1.82,-9.32,.86,2.56,.14)
  for(let i=0;i<4;i++)p('box','#fff5d9',-7,.08+i*.14,-8.25-i*.45,17,.19,4)
  for(let i=-4;i<=4;i++)p('box','#e8ece8',-7+1.88*i,1.92,-8.6,.16,2.92,.2)
  p('soft','#fff9e0',-6.8,3.05,-9.05,18,.42,3.52)
  p('box',ink,-6.8,2.71,-7.37,8,.82,.14)
}
const incline={x:8,z:-7,rise:6.87,length:17}
export function railPosition(f,side){
  return [incline.x+side*1.22,.44+incline.rise*f,incline.z-incline.length*f]
}
function railway(p,b){
  for(const side of [-1,1]){
    for(const k of [-1,1]){
      const x=incline.x+side*1.22+k*.72
      b('#553837',[x,.35,-7],[x,7.22,-24],.17)
    }
    for(let i=0;i<=18;i++){
      const [x,y,z]=railPosition(i/18,side)
      p('box','#7b4831',x,y-.25,z,2.04,.15,.41,.38)
    }
    const x=8+side*2.63
    for(let j=0;j<23;j++)p('box','#fcdaa0',x,j*.148,-7-j*.74,1.18,.296*j+.18,.86)
    for(let j=0;j<5;j++)bush(p,8+side*3.96,-7-j*3.6,2,true,j*1.42)
  }
  p('box','#a77c51',8,3.53,-27,14,7,7)
  p('box','#69ad44',8,7,-27,14,.4,7)
  for(let i=0;i<4;i++){
    const x=1.8+i*3.95
    p('cyl','#754830',x,8.1,-27,.32,2.61,.32)
    p('leaf','#68a03f',x,9.94,-27,3.28,3.22,3.28)
    for(let j=0;j<7;j++)p('ball','#ff9b15',x+Math.sin(j*2.4)*1.45,9.84+Math.cos(j*3.41)*.66,-27+Math.cos(j*2.4)*1.47,.53,.53,.53)
  }
  for(const k of [-1,1]){
    p('box','#cd5430',8+k*2.5,9,-24,.62,4,.91)
    p('cyl',cream,8+k*2.5,11,-24,.88,.54,.88)
  }
  p('box',orange,8,11.08,-24,6,.82,1.14)
  p('ring',gold,8,11.92,-24,1.57,1.57,3)
  for(let j=0;j<3;j++)p('box',cream,8,11.63+j*.19,-24,5.91-j*.71,.2,1.2)
}
function cableCar(){
  return model(p=>{
    p('box',ink,0,.11,0,1.75,.33,2.44)
    p('soft',orange,0,.72,0,2.08,1.05,2.91)
    p('box','#243e56',0,1.5,0,1.88,.97,2.62)
    p('soft','#ed5420',0,2.04,0,2.34,.34,3.03)
    for(const sign of [-1,1]){
      p('box',gold,0,.83,sign*1.46,2,.12,.05)
      p('ball','!#fff395',0,.67,sign*1.48,.28,.28,.12)
      for(let j=-1;j<=1;j++){
        p('box',gold,j*.87,1.57,sign*1.34,.13,.97,.12)
        p('box',gold,sign*.96,1.57,j*1.19,.13,.97,.13)
      }
    }
  })
}
function plaza(p,b){
  // Stone and glazed tile sunburst on the old surface parking lot.
  const z=11.53
  p('shade','#fff',-8.86,.06,8.41,6.21,1,3.49)
  p('shade','#fff',8.7,.06,7.22,6.6,1,3.7)
  for(const [j,c] of ['#bc6443',cream,'#368893',cream,'#e8aa4d'].entries())
    p('cyl',c,0,.02+j*.01,z,9.22-j*.53,.035,9.22-j*.53)
  for(let i=0;i<20;i++){
    const a=i*tau/20
    p('leaf',i%2?'#eb783a':'#fff2ba',Math.sin(a)*2.15,.084,z+Math.cos(a)*2.15,.65,.025,2.25,0,a)
    p('box',cream,Math.sin(a)*3.93,.077,z+Math.cos(a)*3.93,.22,.024,.28,0,a)
  }
  p('cyl','#f4ce51',0,.073,z,2.85,.059,2.85)
  for(let j=-3;j<=3;j++)p('box','#fff8d8',-5+j*.58,.041,0,.34,.017,7.45)
  for(const side of [-1,1]){
    const x=side*14.5
    p('soft',cream,x,.4,12,3.23,.89,11.4)
    for(let j=0;j<7;j++)bush(p,x,7.6+j*1.42,1.39,true,.83)
    jacaranda(p,b,x,13.75,1.12)
    jacaranda(p,b,side*19,-8,1.29)
    for(let j=0;j<4;j++){
      fan(p,b,side*(13.8+j*4.6),5.54,10+(j%3)*2.8,side*.72)
      bush(p,side*(12+j*5),5.44,1.42,true)
    }
    fan(p,b,side*16.33,-7.22,14.1,-1.21)
    p('soft',cream,side*10.81,.31,17.79,7.08,.66,1.8)
    for(let j=0;j<5;j++)bush(p,side*(8.12+j*1.33),17.79,1.4,true,.59)
    for(const k of [-1,1]){
      p('box',ink,side*9.9+k*.82,.27,16.45,.12,.56,.55)
      p('box','#b75436',side*9.9,.55,16.45+k*.135,2.42,.12,.23)
    }
  }
  for(const x of [-9.75,11]){
    p('cyl',ink,x,2.65,5.71,.129,5.3,.129)
    p('ball','!#fff9de',x,5.41,5.71,.51,.68,.51)
  }
  // A piano in the shade, with its keyboard facing into the plaza.
  p('box','#215e66',-8.95,1.25,8.1,3.35,2.56,1.21)
  p('box',aqua,-8.95,2.5,8.1,3.56,.17,1.27)
  p('box',cream,-8.95,1.27,8.95,3.23,.18,.49)
  for(let i=0;i<22;i++)if(i%7!==2&&i%7!==6)p('box',ink,-10.41+i*.14,1.4,8.87,.09,.14,.31)
  for(let i=0;i<5;i++)p('ball',i%2?berry:gold,-10.31+i*.66,1.89,8.72,.44,.44,.12)
  p('soft','#985438',-8.95,.58,9.9,1.66,.21,.73)
  for(const i of [-1,1])p('box',ink,-8.95+i*.59,.27,9.9,.14,.56,.39)
  // Community fruit stand.
  p('box','#ac6441',8.61,.71,7.17,4.23,1.45,1.52)
  for(const side of [-1,1])p('cyl',ink,8.61+side*1.94,2.19,7.17,.11,2.8,.11)
  for(let i=-4;i<=4;i++)p('box',i%2?cream:'#f58c29',8.61+i*.55,3.36,7.17,.55,.19,2.78,.17)
  for(let i=0;i<28;i++)p('ball',[orange,gold,'#97bd31'][i%3],6.85+i%10*.38,1.54+(i%4)*.048,6.76+Math.floor(i/10)*.48,.48,.48,.48)
  for(let i=0;i<12;i++){
    const x=(i<6?-9.55:6.64)+(i%6)*.65
    p('ball',i%2?'!#ffde83':'!#fff0b8',x,3.26+.64*Math.cos(i*tau/5),6.03,.19,.22,.19)
  }
}
export function downtown(area){
  if(!shell)shell=new T.Mesh(shellGeometry(),daylight('metal'))
  const concert=shell.clone()
  concert.castShadow=concert.receiveShadow=true
  area.add(concert)
  area.add(model((p,b)=>{
    hills(p,b);towers(p);musicHall(p);railway(p,b);plaza(p,b);southView(p,b)
  }))
  sign(area,'HOLLYWOOD',-20.55,15.32,-54,17.1,3.26)
  sign(area,'GRAND AV',-9.75,4.31,5.81,3.11,.73,'#fff','#137447')
  sign(area,'ANGELS FLIGHT',8,11.12,-23.39,5.3,.77)
  sign(area,'GRAND  •  FREE CONCERT',-6.8,2.71,-7.28,7.34,.61,'#ffdf78')
  sign(area,'NARANJAS',8.61,.85,7.95,3.35,.65,'#fbf0bf','#317954')
  const cars=[cableCar(),cableCar()]
  area.add(...cars)
  cars.forEach(c=>c.traverse(m=>m.castShadow=false))
  return {cars,...neighborhood(area)}
}
export function updateDowntown(d,t,progress){
  gather(d,t,!!d.encore,!!d.shared)
  const u=progress??T.MathUtils.clamp(.5-.65*Math.cos(t*.41),0,1)
  d.cars[0].position.set(...railPosition(u,-1))
  d.cars[1].position.set(...railPosition(1-u,1))
}

// A few neighbors out on Grand. Their walking cycles stop as they gather
// beside the piano. Keeping them behind the play area leaves a clear route.
function neighbor(index){
  const person=citizen(index,true)
  person.add(model(p=>p('shade','#fff',0,.10,0,2.1,1,1.8)))
  person.scale.setScalar(index%3===0?.67:.88)
  return person
}
function neighborhood(area){
  const neighbors=Array.from({length:6},(_,i)=>neighbor(i))
  area.add(...neighbors)
  const festival=model((p,b)=>{
    for(const side of [-1,1]){
      let last
      for(let j=0;j<17;j++){
        const x=side*(.59*j),y=5.43-Math.cos(j*Math.PI/16)*.96
        if(last)b('#6c5351',last,[x,y,6.01],.031)
        last=[x,y,6.01]
        p('box',[berry,gold,aqua,'#ef89b3'][j%4],x,y-.33,6.01,.49,.59,.054,0,0,.08*side)
        p('ball','!#fff5ac',x,y,6.06,.14,.14,.14)
      }
    }
  })
  for(const side of [-1,1]){
    const flags=model((p,b)=>{
      const x=side*9.55
      b('#804728',[x,.15,6],[x,6.61,6],.092)
      for(let i=0;i<4;i++) {
        const z=i*2-3
        p('box',cream,side*19,.26,z,.78,.69,1.94)
        bush(p,side*19,z,1.2,i%2===1,.55)
      }
    })
    festival.add(flags)
  }
  const oranges=model(p=>{
    p('box','#a75223',-6.7,.49,7.81,1.27,.94,1.27)
    for(let j=0;j<12;j++)p('ball',orange,-7.07+j%3*.38,1+(j>=9?.26:0),7.43+Math.floor(j/3)%3*.38,.42,.42,.42)
  })
  area.add(festival,oranges)
  return {neighbors,festival,oranges}
}
function gather(d,t,encore,shared){
  d.festival.visible=encore
  d.oranges.visible=shared
  if(encore&&d.gatheredAt===undefined)d.gatheredAt=d.returnVisit?t-5:t
  const audience=[[-5.8,10.68],[-6.81,12.2],[-8.67,12.5],[-9.91,11.77],[-5.54,8.33],[-7.28,10.19]]
  d.neighbors.forEach((person,i)=>{
    const a=t*.2+i*1.89
    const x=(i%2?1:-1)*(i<3?13.2+Math.sin(a)*7.3:8.2+Math.sin(a)*3.95)
    const z=i<3?-5.49:13.2+.81*(i-3)
    const u=encore?T.MathUtils.smoothstep(t-d.gatheredAt,0,2.5+i*.33):0
    const [tx,tz]=audience[i]
    const stride=Math.sin(t*8.7+i)*(1-u)
    person.position.set(T.MathUtils.lerp(x,tx,u),Math.abs(stride)*.06+u*.14*Math.abs(Math.sin(a*14)),T.MathUtils.lerp(z,tz,u))
    person.rotation.y=encore?Math.atan2(-8.95-person.position.x,8.14-person.position.z):Math.sign(Math.cos(a))*(i%2?1:-1)*1.39
    person.userData.animate(t,stride,0,encore&&u>.91&&i%3===0)
  })
}

// The other side of the plaza comes into view from the railway. A roof
// garden sits on the old concrete parking decks.
function orchard(p,b,x,z){
  p('box','#efe5ca',x,2.79,z,19,5.6,11.88)
  for(const s of [-1,1]){
    for(let i=0;i<2;i++)p('box','#497184',x,i*2.55+1.54,z+s*6,18,1.66,.17)
    for(let i=0;i<7;i++)p('box',cream,x+(i-3)*2.9,2.81,z+s*6.11,.59,5.71,.42)
  }
  p('box','#73ac58',x,5.77,z,19.34,.46,12.34)
  for(let i=-2;i<=2;i++)for(const j of [-1,1]){
    const a=x+i*3.55,d=z+j*2.92
    p('cyl','#935038',a,7,d,.37,2.2,.37)
    p('leaf','#397f49',a,8.62,d,3.36,3.35,3.34)
    p('leaf','#76b43d',a,9.39,d,3.19,1.9,3.28)
    for(let k=0;k<9;k++)p('ball',k%2?orange:'#ffae1f',a+1.54*Math.sin(k*2.4),8.41+Math.cos(k*4.3)*.74,d+1.54*Math.cos(k*2.4),.43,.43,.43)
  }
  b('#774e33',[x-10,6,z],[x-10,9.14,z],.19)
  p('box',aqua,x-9.19,8.79,z,1.75,.97,.12)
}
function southView(p,b){
  orchard(p,b,-8,57)
  for(let i=-3;i<=3;i++){
    const x=i*9
    fan(p,b,x,46,8+(i%3)*1.19,-.49)
    jacaranda(p,b,x+4.5,43,.89)
    p('leaf','#7e9a70',x*3,0,113,59,44+Math.cos(i*2)*11,49)
    const h=18+Math.sin(i*3.7)*11
    p('box',i%2?'#e5b590':'#7eabc8',x,h*.5,77,7.59,h,8.7)
    for(let j=0;j<h;j+=2)p('box',blue,x,j,72.48,7.26,1.25,.55)
  }
  for(let i=0;i<3;i++)cottages(p,9+i*5,52,0,i)
}
// Boulevards west of downtown, with shopfronts, a garden cinema and
// a tile mural the length of the former loading dock.
function apartments(p,x,z,i){
  const h=(i%3===0?5.48:8.38)
  p('box',[cream,'#ffb991','#97cbc2'][i%3],x,h/2,z,10.72,h,9)
  p('box',terra,x,h,z,11.35,.45,9.47)
  for(let j=0;j<2;j++) {
    const s=j?1:-1
    p('box',blue,x+s*2.53,1.66,z+4.56,4.48,2.59,.19)
    p('box','#218c86',x+s*2.57,3.07,z+5,4.61,.14,1.33,.24)
    for(let level=4.75;level<h;level+=2.9){
      p('box',glass,x+s*2.62,level-.46,z+4.52,3.5,1.41,.27)
      p('box',cream,x+s*2.62,level-1,z+4.89,4.46,.14,1.22)
      bush(p,x+s*3.7,z+5,.68,true,level-.99)
    }
  }
  if(i%2)for(let j=-2;j<=2;j++)bush(p,x+j*1.83,z+3.72,1.1,j%2===0,h+.17)
  else for(let j=-1;j<=1;j++)p('box','#377288',x+j*3.05,h+.87,z,2.88,.18,5.23,.24)
}
function mural(p,x,z){
  p('box','#067779',x,2.77,z,26,5.57,1.88)
  p('cyl','#ffe56c',x,3,z+1,4.33,.14,4.33,Math.PI/2)
  for(let i=0;i<13;i++){
    const a=x+(i-6)*1.98
    const high=1.64+Math.cos(i*1.78)*.91
    p('ball','#5ac6d1',a,0,z+1.17,5.1,high*2.4,.22)
    p('ball','#1b6998',a,0,z+1.29,4.57,high*1.47,.19)
    if(i%2===0)for(let j=0;j<5;j++){
      const u=j*tau/5
      p('ball',j%2?'#ffb61e':orange,a+Math.sin(u)*.64,high+.55+Math.cos(u)*.64,z+1.44,1.13,1.56,.16,0,0,-u)
    }
  }
}
function cinema(p){
  p('soft','#fff3d1',0,4,-14,15,8.1,12)
  p('box',ink,0,2,-7.98,12,3.9,.13)
  p('soft',terra,0,4,-7.29,14,.64,3.77)
  p('soft','#ffdb82',0,4.89,-7.29,13.87,1.14,3.61)
  for(let i=0;i<3;i++)p('box','#f9b149',0,5.44+i*.33,-7.29,14.7,.17,4)
  for(let i=0;i<5;i++){
    const h=12-1.33*Math.abs(i-2)
    p('soft',i%2?cream:'#368487',(i-2)*1.18,h*.5,-12,1.26,h,5.86)
  }
  p('ring',gold,0,10,-8.89,2.17,2.17,2.25)
  for(let i=-2;i<=2;i++)p('box',cream,i*2.28,2,-7.71,.18,3.85,.24)
}
function bridge(p,b,height){
  // The road deck keeps its bends. Every arch foot follows that same curve.
  for(let x=-30;x<30;x+=2){
    const z=height(x+1)
    for(const side of [-1,1]){
      p('box','#259eac',x+1,.04,z+side*31,2.05,.15,51)
      if(x%6===0)bush(p,x,z+side*10,1.42,true)
      if(x%4===0)p('box',cream,x+2,.38,z+side*4.51,4.19,.67,.38)
    }
  }
  for(const side of [-1,1])for(const offset of [-30,0]){
    let last
    for(let i=0;i<=12;i++){
      const x=offset+i*2.5
      const y=.72+7.45*Math.sin(Math.PI*i/12)
      const z=height(x)+side*(4.62+y*.23)
      const here=[x,y,z]
      if(last)b(cream,last,here,.83)
      b('#c7d9dc',[x,.68,height(x)+side*4.49],here,.13)
      last=here
    }
  }
}
export function boulevard(area,delta,height){
  const onBridge=delta===120
  area.add(model((p,b)=>{
    if(onBridge){bridge(p,b,height);return}
    for(const i of [-2,-1,0,1,2]){
      const x=12*i
      if(delta===-120&&i===0)cinema(p)
      else if(delta===-60&&i===0)mural(p,0,-9.54)
      else if(delta!==-60||Math.abs(i)===2) apartments(p,x,-15,i+2)
      const z=height(x)
      fan(p,b,x+3,z+6.62,12+Math.cos(i*4)*2.74,1.1)
      fan(p,b,x-3,z-6.42,10+Math.sin(i*4)*2.3,-1.38)
      if(i%2)jacaranda(p,b,x,z+11.64)
      else bush(p,x,z+12.37,1.98,true)
      for(let j=0;j<4;j++){
        const dx=x-5+2.3*j
        bush(p,dx,height(dx)+6.72,.83,j%2===0)
      }
      p('leaf','#8ca076',x,0,-72,49,29+Math.sin(i*3)*15,38)
    }
    if(delta===-60||delta===60)orchard(p,b,0,-26)
  }))
  if(delta===-120)sign(area,'WESTWOOD    •    CINEMA',0,4.9,-5.46,12,1.01,'#72361d')
}

// The pier entrance faces Ocean Avenue. Its painted blue crossbar is also
// visible to passengers on the inland route.
export function santaMonica(area){
  const arch=model((p,b)=>{
    for(const s of [-1,1]){
      p('cyl','#1c5787',4.4*s,2.67,0,.34,5.47,.34)
      p('cyl',cream,4.4*s,.56,0,.68,1.08,.68)
      p('ball','!#fff4b7',4.4*s,5.49,0,.56,.56,.56)
      b('#1c5787',[4.4*s,3.53,0],[2.69*s,5.22,0],.24)
    }
    for(let i=0;i<18;i++){
      const y=a=>5.33+1.33*Math.sin(a*Math.PI/18)
      b(aqua,[i*.48-4.32,y(i),0],[(i+1)*.48-4.32,y(i+1),0],.23)
      if(i%2)p('ball','!#fff5d1',i*.48-4.32,y(i),.119,.17,.17,.17)
    }
    p('soft','#1d5683',0,5.14,0,8.65,1.41,.39)
    p('soft',aqua,0,4.39,0,8.84,.13,.41)
    p('soft','#2272a4',0,4.05,0,3.42,.78,.38)
  })
  sign(arch,'SANTA MONICA',0,5.13,.211,7.92,1.04)
  sign(arch,'P I E R',0,4.03,.21,2.69,.62,'#ffec98')
  arch.rotation.y=1.452
  arch.position.set(-15.551,0,16.03)
  area.add(arch)
  area.add(model((p,b)=>{
    p('shade','#fff',-11,.05,7.4,7.9,1,4.2)
    for(const i of [-1,1]){
      const x=i*13
      p('box','#318db3',x,1.41,24.95,2.47,2.78,2.47)
      p('box','#5cbee2',x,3.15,24.95,3.22,2.3,2.8)
      p('box','#21456a',x,3.55,24.95,3.28,.56,2.9)
      p('box',cream,x,4.38,24.95,3.94,.27,3.46,.17)
      p('box','#87d2ed',x,2.04,24.95,4.59,.27,4.62)
      p('box',cream,x+1.29,5.63,24.95,.093,3.33,.093)
      p('box',berry,x+1.98,6.39,24.95,1.37,.73,.088)
      b(cream,[x+1.62,2.17,24.95],[x+5,-.18,24.95],.35)
      // A painted waterline runs down both edges of the boardwalk.
      for(let j=0;j<3;j++)p('box',[aqua,cream,gold][j],x,.05,17.34+j*.21,25.92,.031,.2)
    }
    for(let i=0;i<16;i++){
      const x=-25+i*3.22
      p('box','#fff5bd',x,.05,16.22,1.19,.034,.092)
    }
    for(let i=0;i<2;i++){
      const x=-7.5-i*2.2
      p('box','#a86736',x,.83,6.66,1.38,1.66,1.07)
      for(let j=0;j<8;j++)p('ball',j%2?gold:orange,x+Math.cos(j*2.5)*.44,1.71+Math.sin(j)*.09,6.66+Math.sin(2.5*j)*.32,.37,.38,.39)
    }
    streetTree(p,8.3,-6.2,6.304,1)
    streetTree(p,-15.1,-7.7,6.732,1)
    for(let i=0;i<3;i++)datePalm(p,b,-19-i*5,9,9+i*2.55,-.37)
    // Coffee and tacos on the shady side of the van.
    p('box',glass,-8.5,1.53,7.39,.12,.91,1.72)
    p('box',cream,-8.42,1.03,7.39,.09,.18,2.01)
    p('box',berry,-8.39,2.19,7.39,.22,.26,2.17)
    p('box',cream,-11,2.38,7.46,4.38,.14,1.97)
    p('box','#076a71',-10.71,2.69,7.83,3.09,.73,1.47)
    for(let j=0;j<2;j++){
      const x=-7.96-j*2.54
      p('cyl',ink,x,.54,11,.139,1.08,.139)
      p('cyl',cream,x,1.03,11,1.61,.13,1.61)
      for(const k of [-1,1]){
        p('cyl',terra,x+.61*k,.34,11.83,.45,.61,.45)
        p('cyl',gold,x+.61*k,.63,11.83,.59,.16,.59)
      }
    }
  }))
  sign(area,'TACOS',-9.146,2.7,7.83,1.44,.47,'#fff6c8',null,Math.PI/2)
  sign(area,'OCEAN AVE',-9.92,4.25,5.88,3.01,.72,'#fff','#147450',.91)
  const skaters=[neighbor(1),neighbor(4)]
  for(const person of skaters) person.add(model(p=>{
    p('soft',aqua,0,-.06,0,.51,.09,1.45)
    for(const s of [-1,1])p('cyl',ink,0,-.15,s*.46,.23,.51,.23,0,0,Math.PI/2)
  }))
  area.add(...skaters)
  return skaters
}
export function skate(skaters,t){
  skaters.forEach((person,i)=>{
    const a=t*.22+i*2.443+.83
    person.position.set(23.5*Math.sin(a),.23,15.6+i*1.33)
    person.rotation.y=Math.cos(a)>0?1.57:-1.57
    person.rotation.z=Math.sin(a*6)*.06
    person.userData.animate(t,.41*Math.max(0,Math.sin(a*15)),Math.sin(a)*.24)
  })
}
