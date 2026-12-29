import * as T from './vendor/three.js'
import {model,setDetail} from './models.js'
import {datePalm,flowers,lettering,sailboat,gulls} from './balboa.js'
import {coastalRange} from './continental-divide.js'
import {reflectable} from './reflection.js'
import {flotilla} from './kayaks.js'

const sides=[-1,1],pi=Math.PI,tau=pi*2
const chalk='#fff9df',shell='#ffe8bf',tile='#b5452f',peach='#f3ae78',blue='#185569',ink='#142d4b'
const timber='#8e5036',gold='#ffaf1e',red='#ef5541',aqua='#21a995',mint='#93d4c2'
const colors=[aqua,red,gold,'#5295ab',mint,'#ba4c48']

// The rotunda faces back across the anchorage. The arcade follows a
// sixteen-sided footprint with a smaller gallery on the upper floor.
function rotunda(p,b){
  const x=-25.831,z=68.46
  p('cyl','#c0946f',x,-1.237,z,37.863,4.112,31.761)
  p('cyl','#608553',x,.51,z,35.681,.843,30.111)
  p('cyl',shell,x,1.006,z,30.662,.558,27.97)
  p('cyl',chalk,x,6.234,z,24.682,10.472,24.682)
  p('drum',ink,x,12.568,z,21.673,10.295,21.673)
  p('cyl',tile,x,8.846,z,25.411,.412,25.411)
  p('cyl',peach,x,9.334,z,25.564,.587,25.564)
  p('cyl',chalk,x,10.002,z,26.222,.928,26.222)
  p('cyl',chalk,x,17.76,z,24.354,1.305,24.354)
  p('cone',tile,x,20.877,z,25.29,5.502,25.29)
  p('cyl',gold,x,18.178,z,25.03,.283,25.03)
  p('ball',gold,x,23.772,z,.976,1.779,.976)
  for(let i=0;i<16;i++){
    const a=i*tau/16,dx=Math.sin(a),dz=Math.cos(a)
    function radial(type,c,r,y,w,h,d){
      p(type,c,x+r*dx,y,z+r*dz,w,h,d,0,a)
    }
    radial('lamp',blue,12.332,4.837,3.988,6.817,.411)
    radial('box',gold,12.549,4.783,.127,6.55,.066)
    radial('box',chalk,12.55,4.891,3.809,.216,.074)
    radial('box',chalk,12.55,2.576,3.809,.176,.072)
    radial('arch',chalk,12.281,7.293,4.938,3.038,.819)
    radial('box',shell,12.42,1.273,3.22,.572,.952)
    radial('lamp',ink,10.74,13.983,3.812,6.193,.122)
    radial('arch',chalk,11.495,15.917,4.575,2.579,1.216)
    radial('box',shell,11.658,10.674,4.712,1.37,.722)
    radial('box',blue,11.682,10.968,2.097,.733,.894)
    radial('box',gold,11.684,10.968,.567,.717,.964)
    radial('ball','!#ffea99',12.125,9.269,.382,.469,.387)
    const u=Math.sin(a+pi/16),v=Math.cos(a+pi/16)
    p('cyl',shell,x+12.348*u,3.642,z+12.348*v,.937,5.238,.936)
    p('cyl',chalk,x+11.635*u,12.513,z+11.635*v,.812,5.112,.812)
    p('cyl',peach,x+11.632*u,14.631,z+11.632*v,1.178,.466,1.178)
    b('#dd6e44',[x+12.355*dx,18.324,z+12.355*dz],[x,23.509,z],.103)
  }
  for(let j=0;j<7;j++){
    const a=pi-1.36+j*.437
    const u=x+15.64*Math.sin(a),v=z+13.14*Math.cos(a)
    p('cyl',timber,u,1.411,v,.271,2.869,.273)
    p('ball','!#ffc567',u,2.939,v,.497,.67,.496)
    flowers(p,u,v,.815,1.21)
    if(j%3===0)datePalm(p,b,u,v,8.27+j*.894,j%2?1.49:-1.42,.892,true)
  }
}
function terraces(p,b){
  for(const s of sides){
    const x=s*59
    p('cyl','#ae8052',x,-.836,72,55.42,2.762,72)
    p('cyl','#78904e',x,.066,72,54.63,1.802,69.411)
    p('leaf','#526e3d',x,4.921,81.761,52,28,48)
    for(let j=0;j<12;j++){
      const u=x+(j%4)*10.631-17.287,w=74+Math.floor(j/4)*8.762
      const h=16.32+16.21*Math.sin(j*2.416+s)*Math.cos(j*.623)
      p('leaf',['#718942','#658445','#888142','#9a7b50'][j%4],u,h*.227,w,25.048,h,28.141,0,j)
    }
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      const u=s*(21.422+i*6.416+j*2.362),v=56.594+j*10.63-9.582*Math.sin(i*.67+j*.091)
      if(s===-1&&i<3)continue
      const base=j*6.161+Math.sin(i*2.781+j)*1.84+4.61,h=4.176+(i%3)*1.196
      const f=[shell,chalk,'#f5bd6f','#8bc4c9','#ec9679',shell][(i+j*3)%6]
      p('leaf',j%2?'#799542':'#527a43',u,.41,v+3.919,14.14,base*2.323,18.43)
      p('box',f,u,base+h*.5-2.497,v,6.37,h+4.961,6.458)
      p('hip',i%4?tile:'#376478',u,base+h+.983,v,7.31,2.316,7.275)
      p('box',chalk,u,base+h-.106,v,7.431,.317,7.315)
      for(const k of sides){
        p('lamp',blue,u+k*1.537,base+h-1.832,v-3.278,1.727,2.128,.197)
        p('box',chalk,u+k*1.537,base+h-2.933,v-3.35,2.134,.21,.632)
      }
      p('box',chalk,u,base+h-3.217,v-3.814,6.492,.284,1.636)
      p('box',tile,u,base+h-1.983,v-4.558,6.525,.141,.178)
      for(let l=-3;l<4;l++)p('box',chalk,u+l*1.016,base+h-2.621,v-4.56,.144,1.324,.147)
      for(const k of sides)p('lamp',blue,u+k*1.18,base+h-4.762,v-3.233,1.483,1.877,.159)
      if(i%2)p('leaf','#397452',u+3.388,base+3.4,v,2.287,14.342,2.786)
      if(i%3===0)datePalm(p,b,u-1.726,v-4.081,7.683+j*.428,s*1.746,base-.92,true)
    }
  }
  for(let j=0;j<4;j++){
    const u=25.46+j*3.771
    p('leaf',j%2?'#99704c':'#82735c',u,1.154,48-j*1.846,11.279,7.17+j*2.316,14.866)
    p('leaf','#739449',u,3.429+j*.916,48-j*1.846,11.487,5.876,13.82)
  }
  for(const s of sides)for(let j=0;j<6;j++){
    const u=s*(13.617+j*4.27)
    p('leaf','#8c775c',u,-1.211,76.12-j*1.143,6.319,3.872+j*.474,7.471)
    p('leaf','#859257',u,.233+j*.19,76.536-j*1.143,6.486,2.15+j*.248,7.289)
  }
  const x=19,z=73
  p('spire',chalk,x,5.716,z,4.552,10.992,4.55)
  p('cyl',tile,x,4.711,z,4.021,2.941,4.032)
  p('cyl',blue,x,11.355,z,4.511,.621,4.527)
  p('cyl','!#ffca70',x,12.614,z,2.413,2.132,2.441)
  p('cone',tile,x,14.646,z,4.327,2.457,4.306)
}

function landing(p,b){
  p('box','#ad835f',0,-.872,11.238,60,1.56,14.61)
  p('pavers','#d49166',0,-.099,11.24,60,.233,14.561)
  p('boards','#daa168',0,-.087,17.175,60,.226,3.399)
  for(const s of sides){
    for(let j=0;j<6;j++){
      const x=s*(3.822+j*4.334)
      if(Math.abs(x-6)<4||Math.abs(x+12)<3)continue
      p('box',chalk,x,.53,18.331,4.441,1.062,.674)
      p('box',blue,x,1.122,18.336,4.397,.112,.71)
      p('box',chalk,x+1.92,.697,18.339,.576,1.512,.732)
      p('cyl',timber,x+1.921,-.31,19.219,.374,3.736,.378)
      p('cyl',chalk,x+1.922,1.575,19.219,.43,.334,.432)
      if(j%2===0){
        p('box',chalk,x,.521,16.653,4.113,1.017,1.846)
        for(const k of [-1,0,1])flowers(p,x+k*1.348,16.657,.98,1.079)
      }
    }
    for(let j=0;j<2;j++){
      const u=s*(16.806+7.562*j)
      datePalm(p,b,u,13.31,13.969+j*2.74,-s*1.987,.07)
      p('cyl',chalk,u,.437,13.31,4.161,.832,4.139)
      p('cyl',blue,u,.822,13.31,4.294,.096,4.311)
      for(let k=0;k<6;k++)flowers(p,u+Math.sin(k*1.047)*1.19,13.31+Math.cos(k*1.047)*1.19,.89,.933)
    }
    p('cyl',blue,s*9.342,2.682,15.802,.123,5.31,.119)
    p('ball','!#ffe696',s*9.342,5.421,15.802,.716,.833,.721)
  }
  for(const [x,end,width] of [[6.28,28.67,5.687],[-12.398,26.721,5.098]]){
    p('boards','#cb895a',x,.03,(end+17)*.5,width,.432,end-17)
    for(const side of sides)for(let j=0;j<4;j++){
      const z=18.931+j*(end-19.27)/3,u=x+side*(width*.5-.23)
      p('cyl',timber,u,-.177,z,.427,3.104,.426)
      p('cyl',chalk,u,1.356,z,.52,.332,.519)
    }
  }
  for(const s of sides){
    p('cyl',blue,6.28+s*2.822,2.573,17.921,.343,5.66,.339)
    p('cyl',gold,6.28+s*2.822,5.331,17.921,.552,.436,.551)
  }
  p('soft',blue,6.28,4.862,17.921,6.347,1.341,.351)
  for(let i=0;i<4;i++){
    const x=-17.314-i*.632,z=20.486+i*2.534
    p('hull',colors[i],x,-.569,z,6.122,.844,1.339,0,.112)
    p('ball',ink,x,-.197,z,2.112,.211,1.131,0,.112)
    b(timber,[-14.84,1.291,z],[x+2.731,-.241,z-.264],.047)
  }
}

function moored(p,b,x,z,j){
  const k=1+.19*Math.sin(j*4.265)
  p('hull',chalk,x,-.38,z,6.743*k,1.616*k,2.622*k)
  p('soft',colors[j%6],x,.108,z,5.116*k,.469*k,2.228*k)
  p('soft',chalk,x-.578,.421,z,3.493*k,.94*k,1.836*k)
  for(const s of sides)p('pane',blue,x-.596,.591,z+s*.922*k,2.945*k,.386*k,.116)
  if(j%2===0){
    b(chalk,[x,.561,z],[x,7.636*k,z],.106)
    b(shell,[x,1.446,z],[x+2.679*k,1.454,z],.36)
    b(timber,[x,7.118*k,z],[x-.847*k,.686,z],.038)
    p('sails',colors[j%6],x,7.519*k,z,.914,1.314,1,0,0,-pi*.5)
  }
  p('ball',red,x+3.851,-.655,z+1.024,.761,.761,.762)
}
function submersible(p,b){
  p('ball',gold,0,0,0,13.72,4.381,4.587)
  p('ball',blue,0,-.857,0,13.496,3.544,4.374)
  for(const side of sides){
    for(let j=-2;j<=2;j++){
      const d=side*(2.21-.1*j*j)
      p('cyl',chalk,j*2.124,.36,d,1.698,.338,1.698,pi/2)
      p('drum',blue,j*2.124,.36,d+side*.148,1.391,.386,1.391,pi/2)
      p('ball','!#92e8f7',j*2.124-.275,.741,d+side*.352,.345,.293,.109)
    }
    p('soft',red,-5.185,-.68,side*2.074,2.729,.314,2.789,0,-side*.681)
  }
  p('box',gold,-.703,2.152,0,3.721,2.156,2.469)
  p('pane',ink,-.516,2.895,0,3.514,1.004,2.591)
  p('soft',chalk,-.704,3.456,0,4.135,.365,2.837)
  p('cyl',blue,-1.649,4.498,0,.317,2.057,.321)
  b(blue,[-1.649,5.45,0],[-.849,5.45,0],.397)
  p('ball','!#fff37a',-.815,5.45,0,.374,.346,.377)
  p('box',red,-5.713,.596,0,1.151,2.971,.332,0,0,.42)
}


export function avalon(area,central,rand){
  if(!central){
    const row=model((p,b)=>{
      for(let i=0;i<5;i++){
        const x=i*12-24,h=6.231+rand()*5.171
        p('box',i%2?shell:peach,x,h*.5,-14.053,10.884,h,9.72)
        p('hip',tile,x,h+1.133,-14.053,11.498,2.388,10.451)
        for(const k of [-1,0,1]){
          p('lamp',blue,x+k*3.25,h-1.873,-9.139,1.646,1.984,.186)
          p('arch',chalk,x+k*3.45,3.651,-8.786,3.471,1.956,.584)
        }
        datePalm(p,b,x+4.237,13.187,11.271+rand()*3.349,1.113,.015,true)
      }
    })
    setDetail(row,97);area.add(row)
    return null
  }
  const hills=coastalRange()
  hills.rotation.y=pi;hills.position.set(149,-9.47,48)
  hills.scale.set(.48,.658,.849)
  const north=hills.clone()
  north.position.x=-147.5
  area.add(north)
  const pass=coastalRange()
  pass.scale.set(1.142,1.116,.69)
  area.add(pass)
  const shore=model((p,b)=>{
    terraces(p,b);rotunda(p,b)
    for(let i=-6;i<=6;i++){
      const x=i*8.641,w=7.831,h=6.672+rand()*8.221
      const z=-32.822-3.571*Math.sin(i*.877)
      p('box',i%2?peach:shell,x,h*.5,z,w,h,w)
      p('hip',i%3?tile:blue,x,h+1.353,z,w+.497,3.027,w+.314)
      for(const j of [-1,0,1]){
        p('lamp',blue,x+j*2.146,h-1.983,z+4,1.38,2.164,.143)
        p('lamp',blue,x+j*2.146,h-5.219,z+4,1.39,2.152,.153)
        p('arch',chalk,x+j*2.579,3.728,z+4.131,2.589,1.611,.614)
      }
      const v=h+3.618*rand()+3.859
      p('box',i%3?chalk:mint,x-2.275,v*.5,-46.656,w,v,w)
      p('hip',tile,x-2.275,v+1.238,-46.656,w+.527,2.902,w+.593)
      for(const s of sides)p('lamp',blue,x-2.275+s*1.717,v-2.137,-42.693,1.712,2.239,.148)
      if(i%2===0)datePalm(p,b,x+1.429,-20.561,h+2.63,i>0?-1:1,0,true)
    }
    for(let j=0;j<15;j++){
      const x=(j%5-2)*9.61+1.715*Math.cos(j*3.814)+(j>=10?5.383:j>=5?-4.138:0)
      const z=j<5?44.857+2.1*Math.sin(j*1.882):53.18+7.67*Math.floor((j-5)/5)+Math.sin(j)*1.873
      if(((x<-12||x>14)&&z>48)||Math.abs(x)<5.829)continue
      if(j===1||j===4||j===8||j===12)sailboat(p,b,x,z,.732+rand()*.269,colors[j%6])
      else if(j%3!==2)moored(p,b,x,z,j)
    }
    for(const [x,z] of [[-23.773,23.092],[22.44,22.25]])sailboat(p,b,x,z,1.092,colors[x<0?1:0])
    moored(p,b,-3.634,25.541,5)
    for(let i=0;i<23;i++){
      const x=11.236+Math.sin(i*tau/23)*6.486,z=20.866+Math.cos(i*tau/23)*2.922
      p('ball',i%2?gold:red,x,-.651,z,.591,.591,.591)
    }
  })
  setDetail(shore,100)
  reflectable(shore)
  const plaza=model(landing)
  const explorer=model(submersible)
  explorer.traverse(m=>m.castShadow=false)
  const birds=new T.Group()
  birds.position.set(-4.18,6.52,42.313)
  const fly=gulls(birds)
  area.add(shore,plaza,explorer,birds,hills)
  lettering(area,'AVALON',6.28,4.862,17.725,5.663,1.119,true)
  lettering(area,'AVALON',6.28,4.862,18.111,5.663,1.119)
  const boats=flotilla(area)
  function update(t,run){
    explorer.position.set(13.061,-.649+.14*Math.sin(t*1.618),23.371)
    explorer.rotation.set(.037*Math.sin(t*1.32),-.184,.026*Math.sin(t*2.172))
    fly(t);boats.update(t,run?.kayak)
  }
  return {update,populate:boats.populate}
}
