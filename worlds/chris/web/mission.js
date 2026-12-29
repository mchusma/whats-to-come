import {model,setDetail} from './models.js'
import {datePalm,flowers} from './balboa.js'
import {movingModels} from './moving-models.js'
import {coastalRange} from './continental-divide.js'

const pi=Math.PI,tau=pi*2,both=[-1,1]
const shell='#fff0d0',cream='#fffaeb',stone='#e2b584',coral='#c15032',brick='#843d2b'
const jade='#008f8c',blue='#174865',door='#69412d',gold='#f3b84a',navy='#19384d'
const blossoms=['#db276e','#fc668a','#ad155b','#ff8780','#ce397e']

function vine(p,x,y,z,k,seed){
  for(let j=0;j<7;j++){
    const u=x+k*(Math.sin(j*2.4+seed)*.432+.21*j)
    const v=y+k*(.43*Math.cos(j*1.97+seed)-.68*Math.max(0,3-j))
    const w=z+k*Math.sin(j*4.51)*.22
    p('leaf',j%2?'#376634':'#3f883b',u,v,w,1.22*k,1.173*k,k,0,j)
    for(let i=0;i<3;i++){
      const a=i*2.396+j*3.97+seed
      p('leaf',blossoms[(i+j)%5],u+.458*Math.cos(a)*k,v+.42*Math.sin(a)*k,w+.317*k,.68*k,.631*k,.59*k,0,j+i)
    }
  }
}
function orange(p,b,x,z,h){
  b('#734734',[x,.35,z],[x+.249,h*.737,z+.27],.293)
  for(let j=0;j<5;j++){
    const a=2.4*j+x,r=j===4?0:h*.212
    const u=x+Math.cos(a)*r,w=z+Math.sin(a)*r,v=h*(j===4?.968:.771+.061*Math.cos(j))
    b('#835435',[x+.15,h*.392,z+.1],[u,v,w],.16)
    p('crown',['#3f873b','#78a849','#20694c','#509742','#92b444'][j],u,v,w,h*.516,h*.514,h*.488,0,j)
    for(let i=0;i<5;i++){
      const phi=i*2.4
      p('ball',i%3?'#f28119':'#ffbe32',u+h*.226*Math.sin(phi),v-h*(i*.045-.061),w+h*.23*Math.cos(phi),.276,.301,.274)
    }
  }
}
function star(p,x,y,z,w,lit,turn=0){
  p('box',lit?'!#ffd95c':gold,x,y,z,w*.614,w*.614,.08,0,0,turn+pi/4)
  p('box',lit?'!#ffd95c':gold,x,y,z+.01,w*.612,w*.612,.082,0,0,turn)
  p('cyl',lit?'!#fffbd2':cream,x,y,z+.066,w*.4,.082,w*.4,pi/2)
}
function church(p,b){
  p('pavers','#d59468',0,.006,-11.573,61,.079,13.081)
  for(let j=0;j<5;j++)p('box',j%2?shell:stone,0,j*.132,-8.638-j*.318,19.14-j*.544,.19,2.56)
  p('box',shell,0,5.122,-16.343,15.696,10.26,11.538)
  p('hip',coral,0,11.792,-16.343,16.321,3.193,12.436)
  p('box',cream,0,9.34,-10.676,15.132,.475,.94)
  p('box',stone,0,9.027,-10.336,14.652,.12,.531)
  p('box',shell,0,10.046,-10.888,10.132,2.694,1.173)
  p('cyl',shell,0,10.948,-10.921,6.598,1.238,6.59,pi/2)
  p('cyl',blue,0,10.857,-10.216,3.799,.387,3.799,pi/2)
  p('ring',gold,0,10.857,-9.961,3.525,3.525,5.76)
  star(p,0,10.857,-9.927,2.796,false)
  for(const s of both){
    for(let i=0;i<3;i++){
      const x=s*(1.961+i*1.741)
      p('box',stone,x,3.452,-10.059,1.051,5.782,.846)
      p('cyl',cream,x,3.364,-9.324,.858,5.277,.884)
      for(const y of [.996,5.739])p('box',shell,x,y,-9.384,1.165,.497,1.024)
    }
    p('box',door,s*.773,3.101,-10.435,1.491,5.146,.462)
    for(let j=0;j<4;j++)p('box',brick,s*.778,1.767+j*.955,-10.099,1.199,.821,.16)
    p('ball',gold,s*.329,2.426,-9.911,.144,.144,.144)
    p('lamp',navy,s*3.443,7.638,-10.413,1.455,2.181,.389)
    p('arch',shell,s*3.443,8.327,-10.007,1.961,1.131,.653)
    p('box',cream,s*3.443,6.503,-10.271,1.938,.248,.779)
  }
  p('arch',cream,0,5.208,-9.368,4.191,1.781,.963)
  p('box',stone,0,6.202,-9.367,12.66,.411,1.062)
  p('box',cream,0,6.43,-9.367,12.941,.227,1.296)
  for(const s of both){
    const x=s*8.454
    p('box',shell,x,5.736,-13.112,5.097,11.521,5.853)
    p('box',stone,x,.782,-13.112,5.474,1.498,6.33)
    p('box',cream,x,11.52,-13.112,5.489,.618,6.143)
    for(let j=0;j<2;j++){
      const h=4.079+j*4.791
      p('lamp',blue,x,h,-10.181,1.527,2.153,.148)
      p('arch',cream,x,h+.837,-9.969,2.209,1.321,.423)
      p('box',stone,x,h-1.133,-10.048,2.124,.272,.414)
      p('cyl',gold,x,h,-9.938,.084,2.211,.078)
    }
    p('box',door,x,14.228,-13.17,4.461,5.11,4.282)
    for(let j=0;j<4;j++){
      const a=j*pi/2,dx=Math.sin(a),dz=Math.cos(a)
      p('arch',shell,x+dx*2.39,15.4,-13.11+dz*2.388,4.969,2.45,.559,0,a)
      for(const k of both){
        const u=x+dx*2.391+dz*k*2.16,v=-13.119+dz*2.391-dx*k*2.16
        p('box',cream,u,13.056,v,.784,2.73,.756)
        p('box',stone,u,14.201,v,1.051,.32,.954)
        p('ball',shell,u,17.257,v,.624,.941,.623)
      }
    }
    p('box',stone,x,16.762,-13.116,5.514,.388,5.58)
    p('hip',coral,x,17.984,-13.116,5.886,2.161,5.99)
    p('cyl',gold,x,19.618,-13.116,.122,1.474,.123)
    p('ball',gold,x,20.323,-13.116,.391,.623,.383)
    vine(p,x-.963,2.412,-9.96,1.446,x)
    // Long arcades frame the bell towers.
    p('box',shell,20.311*s,2.621,-15.992,19.264,5.256,8.67)
    p('hip',coral,20.311*s,6.419,-14.757,19.661,2.633,11.713)
    for(let j=0;j<5;j++){
      const u=s*(12.611+j*3.819)
      p('box',door,u,2.27,-11.493,3.827,4.84,.623)
      p('arch',shell,u,4.316,-9.682,3.829,2.038,.896)
      p('box',shell,u+1.912*s,1.647,-9.711,.754,3.353,.841)
      p('box',stone,u+1.912*s,3.253,-9.71,.983,.221,1.167)
      p('lamp',blue,u,2.096,-11.138,1.576,3.918,.141)
      p('ball','!#ffe176',u,3.719,-9.793,.322,.434,.337)
      if(j%2)vine(p,u-.747,5.139,-9.187,1.142,j)
    }
    datePalm(p,b,s*14.302,-7.515,14.993+s*.725,-s*.642,.083)
    datePalm(p,b,s*25.329,-7.743,17.84-s*.917,s*2.337,.082)
    for(let j=0;j<9;j++)flowers(p,s*(11.856+2.134*j),-8.637,.093,1.283)
  }
}

function garden(p,b){
  p('pavers','#d9a479',0,-.086,11.121,57,.204,13.386)
  // A sun compass in the paving, inlaid flush with the walking surface.
  for(let i=0;i<4;i++){
    const r=8.57-[0,.33,.72,1.117][i]
    p('cyl',[brick,shell,jade,stone][i],0,.021+.003*i,12.219,r,.009,r)
  }
  for(let j=0;j<16;j++){
    const a=j*tau/16,x=Math.sin(a)*2.558,z=12.219+Math.cos(a)*2.558
    p('box',j%2?shell:coral,x,.037,z,.637,.017,1.428,0,a+.719)
  }
  p('cyl','#e98231',0,.041,12.219,3.952,.016,3.952)
  p('cyl','#feb836',0,.056,12.219,3.567,.018,3.567)
  for(const s of both){
    const x=s*18.961
    p('box',shell,x,.432,12.337,3.892,.851,3.781)
    p('box',coral,x,.853,12.337,4.14,.189,4.064)
    orange(p,b,x,12.437,6.043)
    for(let j=0;j<5;j++)flowers(p,x+1.28*Math.sin(j*1.256),12.437+1.2*Math.cos(j*1.256),.938,.851)
    datePalm(p,b,22.66*s,5.604,12.88+s*.726,-s*1.44,.054)
    datePalm(p,b,25.78*s,16.86,11.43-s*1.438,s*.841,.056)
    for(const side of [-1,1]){
      const u=5.63*s+side*1.186
      p('box',shell,u,.414,5.646,2.427,.876,1.836)
      flowers(p,u,5.636,.803,1.123)
    }
    const u=s*6.817
    p('cyl',navy,u,3.329,5.629,.177,6.62,.177)
    p('ball','!#ffec97',u,6.764,5.629,.544,.564,.551)
    for(let j=0;j<12;j++){
      const f=j/12,h=6.47+f*2.763-1.794*Math.sin(pi*f)
      const g=f+1/12,k=6.47+g*2.763-1.794*Math.sin(pi*g)
      p('sails',[coral,jade,'#f45177',gold][j%4],u+s*1.271*j,h,5.631,.858,1.102,1,0,0,pi)
      b(door,[u+s*1.271*j,h,5.631],[u+s*1.271*(j+1),k,5.631],.036)
    }
  }
  const x=-14.62,z=12.585
  p('cyl',brick,x,.298,z,5.528,.619,5.528)
  p('cyl',stone,x,.624,z,5.917,.221,5.917)
  p('cyl',jade,x,.709,z,5.454,.079,5.454)
  p('drum','#50d5b9',x,.768,z,4.841,.04,4.841)
  for(let j=0;j<18;j++){
    const a=j*tau/18
    p('box',j%2?jade:cream,x+2.77*Math.sin(a),.353,z+2.768*Math.cos(a),.654,.416,.092,0,a,.37)
  }
  p('cyl',shell,x,1.89,z,.641,2.871,.644)
  for(let j=0;j<2;j++){
    const d=2.541-j*1.08
    p('spire',stone,x,1.685+j*1.27,z,d,.763,d,0,0,pi)
    p('cyl',shell,x,2.123+j*1.27,z,d+.304,.241,d+.304)
    p('cyl',jade,x,2.248+j*1.27,z,d,.102,d)
  }
  // The mosaic workshop looks into the plaza, its nine stars face the player.
  p('box',blue,12.754,2.344,5.811,5.339,4.771,.571)
  p('hip',coral,12.754,5.11,5.811,5.769,.943,1.821)
  for(const s of both){
    p('box',stone,12.754+s*2.625,2.25,6.048,.376,4.643,.453)
    flowers(p,12.754+s*2.612,6.487,.034,1.34)
  }
  for(let i=0;i<9;i++){
    const x=12.755+(i%3-1)*1.389,y=3.792-Math.floor(i/3)*1.389
    p('box',i%2?jade:'#325581',x,y,6.128,1.314,1.319,.148)
    if([1,4,6,7].includes(i))star(p,x,y,6.226,1.17,false,i===4?.184:0)
  }
}

function foothills(p,b,rand,central){
  for(let i=0;i<18;i++){
    const x=rand()*65-32,z=-36-rand()*21,h=10.49+rand()*10.388
    p('leaf',['#717f48','#718b53','#77994a','#8fa343'][i%4],x,3.73,z,19+rand()*14,h,19.62,0,i)
    if(i%3!==1){
      p('box',i%2?shell:'#eab886',x,h*.475,z,6.416,h,5.017)
      p('hip',i%2?coral:'#944935',x,h+1.024,z,7.578,2.204,6.111)
      for(const s of both)p('lamp',blue,x+s*1.327,h-1.642,z+2.619,1.166,1.817,.177)
    }
  }
  for(let j=0;j<8;j++){
    const x=j*8.72-30,z=-24.3-rand()*7.77
    const h=rand()*3.11+9.1
    p('box',shell,x,h*.499,z,7.66,h,7.26)
    p('hip',coral,x,h+1.148,z,8.41,2.496,7.938)
    for(const k of [-1,0,1])p('pane',blue,x+2.316*k,h-1.854,z+3.66,1.182,1.929,.121)
    p('leaf','#205739',x+4.1,h*.51,z+3.973,2.968,h+rand()*10.818,2.913)
  }
  if(!central)for(let j=0;j<5;j++){
    const x=j*12.144-24,z=-14.251,h=6.11+rand()*5.814
    p('box',j%2?shell:stone,x,h*.5,z,10.74,h,9.918)
    p('hip',coral,x,h+1.371,z,11.581,2.918,10.917)
    for(const k of [-1,0,1]){
      p('lamp',blue,x+k*3.178,h-2.288,z+4.986,1.861,2.026,.234)
      p('box',door,x+k*3.178,1.876,z+4.973,1.87,3.679,.322)
      p('arch',cream,x+k*3.178,3.445,z+5.328,3.195,1.488,.473)
    }
    vine(p,x+2.41,4.614,-8.871,1.1,j)
    datePalm(p,b,x-5.41,-7.651,10+rand()*6,.672,.026,true)
    datePalm(p,b,x+2.531,12.431,9+rand()*6,-.883,.026,true)
  }
}

export function missionGarden(area,central,rand){
  const base=model((p,b)=>{
    foothills(p,b,rand,central)
    if(central){church(p,b);garden(p,b)}
  })
  area.add(base)
  if(!central){setDetail(base,120);return null}
  area.add(coastalRange())
  const mosaic=model(p=>{
    for(let i=0;i<9;i++)
      star(p,12.755+(i%3-1)*1.389,3.792-Math.floor(i/3)*1.389,6.339,1.221,true,i===4?.184:0)
  })
  const bells=both.map(s=>{
    const root=model(p=>{
      p('cyl',door,0,0,0,.241,.749,.243)
      p('spire','#b4762d',0,-.82,0,1.616,1.59,1.629)
      p('ball',gold,0,-.387,0,1.171,.97,1.183)
      p('cyl',gold,0,-1.604,0,2.073,.346,2.067)
      p('ball','#704123',0,-1.973,0,.481,.616,.471)
    })
    root.position.set(s*8.454,14.676,-10.394)
    root.traverse(m=>m.castShadow=false)
    area.add(root)
    return root
  })
  const drops=Array.from({length:44},()=>({}))
  const spray=movingModels(drops,(_,i,p)=>p('leaf',i%3?'#88eae5':'!#fff7bc',0,0,0,.162,.308,.151))
  area.add(mosaic,spray.group)
  let rings=0,started=-100
  function update(t,state){
    mosaic.visible=!!state.tile
    if(rings!==(state.bellRounds||0)){
      rings=state.bellRounds||0
      started=t
    }
    const power=Math.max(0,1-(t-started)/12)
    for(const [j,root] of bells.entries())root.rotation.z=Math.cos(t*5.16+j*pi*.67)*(.029+power*.865)
    for(const [i,drop] of drops.entries()){
      const k=i%2,u=(i*.271+t*(k?.756:1.139))%1
      const a=tau*(i%8)/8+t*.069
      const r=(k?1.99:.844)*u
      const h=3.474+u*(1-u)*(k?3.12:6.11)-u*(k?2.71:1.26)
      drop.transform.makeRotationZ(.73*(u-.5)).setPosition(-14.62+r*Math.sin(a),h,12.585+r*Math.cos(a))
    }
    spray.update()
    return state.tile||power>0
  }
  return {update}
}
