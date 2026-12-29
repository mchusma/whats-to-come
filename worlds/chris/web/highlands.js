import * as T from './vendor/three.js'
import {model,setDetail,tree,bush} from './models.js'
import {observatory} from './island-cities.js'
import {mountains} from './continental-divide.js'
import {citizen,companionSeat} from './cast.js'
import {summitTrip} from './island-guide.js'
import {lettering,flowers,datePalm} from './balboa.js'
import {reflectable} from './reflection.js'

const cream='#fff3cf',paper='#fcf9ea',wood='#814829',fir='#21574e',plank='#b46436'
const red='#c44029',ink='#183846',teal='#398c87',brass='#efa539',stone='#ab9a7f'
const both=[-1,1],tau=Math.PI*2
function spruce(p,x,y,z,h,snow=false){
  const colors=['#337756','#1f624f','#23664c','#408348','#487b52']
  const seed=Math.sin(x*5.719+z*2.763)*.5+.5
  const width=h*(.39+seed*.181)
  p('spire','#7a4b31',x,y+h*.269,z,h*.068,h*.661,h*.069)
  p('fir',colors[Math.floor(seed*4.998)],x,y+h*.583,z,width,h*.874,width,0,seed*5)
  if(snow)p('fir','#d8e9dd',x,y+h*.902,z,width*.404,h*.328,width*.409,0,seed*5)
  p('shade',cream,x,y+.036,z,width*1.72,1,width*1.65)
}
const lakeShell=new T.PlaneGeometry(92,62).rotateX(-Math.PI/2)
const lakeSurface=new T.ShaderMaterial({
  uniforms:{clock:{value:0},shoreline:{value:null},mirrorVP:{value:new T.Matrix4()}},
  vertexShader:`
    varying vec3 world;
    varying vec2 ground;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      ground=position.xz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
  fragmentShader:`
    varying vec3 world;
    varying vec2 ground;
    uniform float clock;
    uniform sampler2D shoreline;
    uniform mat4 mirrorVP;
    void main(){
      vec2 uv=ground/vec2(43.,27.);
      float radius=length(uv)+.039*sin(uv.x*12.+uv.y*4.)+.033*sin(uv.y*9.-uv.x*5.);
      if(radius>1.)discard;
      float tide=sin(ground.y*1.23+ground.x*.602+clock*1.41);
      float wave=sin(ground.y*3.84+1.67*tide-clock*1.85)+.7*sin(ground.x*3.4-clock);
      float ripple=sin(ground.y*19.4+.62*clock+1.51*wave)+sin(ground.y*4.37+wave+1.54*clock);
      vec4 plane=mirrorVP*vec4(world,1.);
      vec2 p=.5*plane.xy/plane.w+.5+vec2(.0019*wave,.0046*ripple);
      vec3 reflected=texture2D(shoreline,clamp(p,.002,.998)).rgb;
      vec3 water=mix(vec3(.019,.171,.266),vec3(.086,.654,.579),smoothstep(.69,1.,radius));
      water+=.015*(ripple+wave*.61);
      float incidence=normalize(cameraPosition-world).y;
      water=mix(water,reflected,(1.-smoothstep(.01,.76,incidence))*.623+.079);
      water+=smoothstep(2.086,2.6,ripple+.439*wave)*vec3(.65,.67,.57);
      gl_FragColor=vec4(water,1.);
    }`})
function spireCabin(p,b,x,y,z,k,roof=red){
  const part=(key,col,u,v,w,dx,dy,dz,rx=0,ry=0,rz=0)=>p(key,col,x+k*u,y+k*v,z+k*w,k*dx,k*dy,k*dz,rx,ry,rz)
  const post=(col,u,v,w,h,r=.239)=>part('box',col,u,v+h*.5,w,r,h,r)
  part('box','#574b40',0,.47,0,8.79,1.36,5.817)
  part('box',plank,0,2.193,0,8.348,2.717,5.543)
  for(let j=0;j<9;j++)part('box',j%2?'#904a29':'#b96636',0,1+j*.301,0,8.491,.157,5.695)
  part('box',wood,0,3.57,0,8.67,.304,5.966)
  part('box',wood,0,2.426,3.147,2.063,2.981,1.383)
  for(const s of both){
    part('box',ink,s*.467,2.37,3.863,.8,2.659,.144)
    part('pane',teal,s*.472,2.707,3.96,.75,1.484,.147)
    for(const u of [1.832,3.273]){
      part('box',cream,s*u,2.231,2.898,1.284,1.916,.28)
      part('pane','#437284',s*u,2.266,3.044,1.164,1.71,.172)
      part('box',wood,s*u,2.19,3.166,1.24,.09,.12)
      part('box',cream,s*u,2.19,3.15,.098,1.7,.12)
    }
    part('box','#543e31',s*2.08,4.989,0,5.62,.34,8.34,0,0,-s*.627)
    part('tiles',roof,s*2.08,5.118,0,5.82,.25,8.49,0,0,-s*.627)
    for(let i=0;i<7;i++)part('box',roof,s*2.114,5.274,(i-3)*1.297,5.86,.142,.071,0,0,-s*.627)
    post(wood,s*3.83,.566,3.878,3.176,.29)
    post(wood,s*1.238,.666,3.956,4.869)
    post(cream,s*1.232,4.367,4.263,.829,.249)
    part('box','!#ffcf7a',s*1.23,4.351,4.34,.225,.534,.231)
  }
  for(let j=0;j<12;j++)part('box',j%2?wood:plank,0,3.718+j*.236,.136,8.132-j*.713,.253,5.653)
  part('cyl',ink,0,5,3.04,1.727,.26,1.727,Math.PI/2)
  part('ring',cream,0,5,3.22,1.759,1.759,3.333)
  part('box',wood,0,5,3.21,.132,1.69,.163)
  part('box',wood,0,5,3.21,1.69,.132,.163)
  part('box','#795845',2.885,5.673,-1.14,1.161,3.95,1.023)
  part('box',stone,2.885,7.527,-1.14,1.331,.31,1.276)
  part('boards',plank,0,.682,3.88,9.026,.58,2.092)
  for(let j=0;j<4;j++)part('box',wood,0,.199*j+.12,5.982-j*.347,2.74,.24,.519)
}
const windowForm=new T.BoxGeometry(3.281,2.058,4.85)
const windowGlass=new T.MeshBasicMaterial({color:'#6cb9d4',transparent:true,opacity:.199,depthWrite:false})
function cabin(color){
  const c=model((p,b)=>{
    p('soft',ink,0,-1.628,0,3.078,.346,4.722)
    p('soft',color,0,-1.512,0,3.392,.269,4.978)
    for(const s of both){
      p('box',color,0,-1.063,2.436*s,3.273,.952,.146)
      p('box',color,s*1.628,-1.063,0,.164,.952,4.847)
    }
    p('box',wood,0,-1.45,0,3.18,.13,4.82)
    for(const s of both){
      p('box',ink,s*1.567,.372,0,.078,.103,4.78)
      p('box',ink,0,-.041,s*2.341,3.113,.073,.071)
      p('box',ink,s*1.581,-.533,0,.091,.071,4.509)
      p('box',ink,s*.794,1.921,0,.079,.071,3.911)
      p('box',ink,s*1.651,-1.166,0,.075,.416,1.962)
      p('box',color,s*1.696,-1.166,0,.036,.378,1.781)
    }
    p('soft',cream,0,1.453,0,3.524,.337,5.049)
    p('soft',color,0,1.711,0,3.079,.3,4.611)
    for(const s of both){
      p('box',cream,0,-.748,s*2.487,2.844,.132,.071)
      p('box',ink,0,.379,s*2.436,.108,2.141,.113)
      p('box',cream,s*1.696,-.78,0,.071,.147,4.235)
      for(const j of [-1,0,1]){
        p('box',ink,s*1.653,.341,j*1.061,.117,2.185,.116)
        p('box',color,s*1.647,.341,j*2.381,.167,2.138,.14)
      }
      b(ink,[0,1.763,s*1.611],[0,2.747,0],.18)
      p('cyl',ink,0,3.665,s*.577,.389,.601,.405,0,0,Math.PI/2)
      p('soft','!#fff897',s*1.09,-1.127,2.485,.442,.217,.113)
    }
    p('box',ink,0,3.18,0,.294,1.061,.33)
    p('box',ink,0,3.572,0,.41,.21,1.687)
  })
  const glass=new T.Mesh(windowForm,windowGlass)
  glass.position.y=.351
  const person=citizen(color===red?0:4)
  person.position.set(-.951,-1.38,-.61)
  person.rotation.y=-.94
  person.scale.setScalar(.732)
  c.add(glass,person)
  c.userData.person=person
  c.rotation.y=Math.atan2(43,56)
  c.traverse(o=>o.castShadow=false)
  return c
}
function tramway(p,b){
  for(const side of [0,1]){
    const point=u=>{
      const [x,y,z]=summitTrip(u)
      return [x+4.518*side,y+3.824,z-3.47*side]
    }
    for(let i=0;i<28;i++)b(ink,point(i/28),point((i+1)/28),.089)
    for(const u of [0,1]){
      const [x,y,z]=point(u)
      const ground=u?25:0
      for(const s of both)b('#2e5258',[x+s*2.951,ground,z],[x+s*2.134,y+.96,z],.43)
      p('box',red,x,y+.311,z,5.131,.682,1.093)
      p('box',ink,x,y-.096,z,2.861,.383,1.248)
      p('box',stone,x,ground+1.832,z,7.862,3.884,7.23)
      p('boards',plank,x,ground+3.777,z,8.429,.411,7.63)
      for(let i=0;i<13;i++)p('box',wood,x,ground+.144+i*.29,z+6.066-i*.218,3.63,.35,.47)
    }
  }
  p('box',fir,11.747,10.968,-10.481,14.229,.961,7.531,0,Math.atan2(43,56))
  p('box',cream,11.747,10.312,-10.481,14.414,.343,7.702,0,Math.atan2(43,56))
}
function ridgeForest(p,b,rand){
  for(let i=0;i<67;i++){
    const x=rand()*130-65,z=-60-rand()*30
    const dx=(x+36)*.048,dz=(z+71)*.073
    const h=4+21*Math.max(0,1-dx*dx-dz*dz)
    const y=1.1+h*.782
    p('leaf',i%3?'#376958':'#477053',x,-.471,z,11.737,y*2,10.522,0,.63*i)
    spruce(p,x,y-1.56,z,6+rand()*7.953,i%4===0)
    if(i%2===0)p('leaf','#477039',x+.53,y-.831,z,5.771,2.64,5.916)
  }
  p('spire','#516659',-34,9,-71,24.56,31.85,22.96)
  p('cyl','#7c9847',-34,24.82,-71,15.648,1.166,14.227)
  for(let i=0;i<16;i++){
    const a=tau*i/16,x=-34+Math.cos(a)*8.59,z=-71+Math.sin(a)*8.282
    p('leaf',i%3?'#648b5a':'#767764',x,7.481,z,8.362,24.336+Math.sin(i)*6.287,9.223,0,i,.22*Math.cos(a))
    if(i>4)spruce(p,x,15.39,z,8.988,!!(i%3))
  }
  for(const side of both)for(let j=0;j<24;j++){
    const x=-5+side*(42+rand()*16.951),z=-19-rand()*53
    p('leaf','#40784b',x,0,z,13.37,4.582+rand()*9.371,13.178,0,j)
    spruce(p,x,3.4,z,8.914+rand()*8.41)
  }
  spireCabin(p,b,-37,25.261,-72,.982,red)
  for(let j=0;j<52;j++){
    const a=tau*j/52
    const x=-6+43*Math.cos(a),z=-41+27*Math.sin(a)
    if(Math.abs(x+.79)<2.85&&z>-21)continue
    p('leaf',j%3===0?'#bdb498':'#847e70',x,.042,z,4.236,1.587+rand()*2.22,4.54)
    if(z< -22&&Math.abs(x)>23&&j%3!==0)spruce(p,x,.622,z,7.134+rand()*5.281)
    if(z<-21)for(let m=0;m<3;m++){
      const u=x+Math.cos(m*2.15)+Math.sin(j)*2.73,v=z+Math.sin(m*2.15)+Math.cos(j)*2.73
      p('leaf',['#766b55','#898778','#9e927b'][m],u,.139,v,1.71,.48+rand()*1.973,1.63,0,j)
      if(j%2===0)p('grass','#86a134',u,.263,v,1.931,1.013,1.123)
    }
  }
  for(const [x,z] of [[-22,-36],[13,-48],[-3,-63]]){
    p('leaf','#8ba562',x,.491,z,10.893,2.673,7.88)
    for(let j=0;j<5;j++)spruce(p,x+Math.cos(j*2.4)*2.63,.791,z+Math.sin(j*2.39)*1.75,4.658+rand()*5.446)
    p('leaf','#afa283',x+2.81,.227,z+2.42,3.51,1.66,3.91)
  }
}
function lake(area,rand){
  const shore=model((p,b)=>{
    spireCabin(p,b,-13,.047,-14.23,1.728,'#ae3d2c')
    tramway(p,b)
    ridgeForest(p,b,rand)
    for(let i=0;i<37;i++){
      let x=rand()*54-27,z=-8.37-rand()*12.63
      if(x>-21&&x<-6||x>4&&x<19||x>-4&&x<5)continue
      spruce(p,x,-.06,z,6.733+rand()*8.53)
    }
    for(let i=0;i<6;i++){
      const z=-10-i*2.539
      p('boards',wood,-.784,.493,z,2.61,.276,2.564)
      for(const s of both){
        p('cyl',wood,-.784+s*1.28,.398,z,.207,1.893,.212)
        p('cyl',cream,-.784+s*1.28,1.29,z,.252,.176,.251)
      }
    }
    for(const s of both){
      p('hull',cream,-.784+s*2.591,.522,-21,4.053,.77,1.972,0,Math.PI/2)
      for(let j=-1;j<=1;j++)p('box',wood,-.784+s*2.591,.796,-21+j,1.769,.143,.419)
    }
    p('pavers','#b98c6b',-.71,.171,-7.357,3.064,.32,6.076)
    for(const s of both){
      for(let j=0;j<4;j++){
        const x=-.71+s*(2.794+j*.307),z=-6.347-j*1.774
        p('leaf',j%2?'#8b9372':'#888371',x,.164,z,1.381,.946+j*.31,1.166)
        flowers(p,x+.46*s,z+.631,.11,.886)
      }
    }
    p('box',fir,-13.02,5.671,-6.74,11.723,1.688,.181)
    p('box',fir,8.517,4.458,-4.746,6.41,1.14,.347)
    for(const s of both){
      p('box','#503931',8.517+s*2.332,2.296,-4.78,.269,4.561,.283)
      p('shade',cream,8.6+s*2.381,.023,-4.676,2.255,1,1.973)
    }
  })
  const water=new T.Mesh(lakeShell,lakeSurface)
  water.position.set(-5,.194,-41.7)
  const up=cabin(red),down=cabin('#f2a436')
  area.add(water,shore,up,down)
  const ridge=mountains()
  area.add(ridge)
  reflectable(shore);reflectable(ridge)
  lettering(area,'PINE  LAKE',-13,5.643,-6.592,9.5,1.683)
  lettering(area,'AERIAL  TRAM',8.517,4.451,-4.538,5.912,1.197)
  const beside=companionSeat(up,-.832,-1.38,.528,-1.041,.685)
  let passenger
  function pose(f,mode=0,friend){
    passenger=friend?.id
    beside(friend,f*21,f>.52&&f<.624)
    up.position.set(...summitTrip(f))
    down.position.set(...summitTrip(1-f)).add(new T.Vector3(4.518,0,-3.47))
    up.visible=mode!==1
    up.userData.person.userData.animate(f*21,0,.24,f>.42&&f<.59)
    down.userData.person.userData.animate(f*21,0,.2,f>.41&&f<.594)
  }
  pose(.294)
  return {pose,up,water:lakeSurface.uniforms,get passenger(){return passenger}}
}
function mountainPlaza(p,b,lake){
  for(let i=-12;i<=12;i++){
    const x=i*1.631,z=18.852+Math.sin(i*.766)*.231
    const size=.661+.447*Math.abs(Math.cos(i*3.741))
    p('leaf',i%2?'#577c38':'#78a238',x,.187,z,2.517,size*.96,1.171)
    p('grass','#98b037',x,.121,z,size*1.491,size*1.328,size*1.373)
    if(i%2===0)flowers(p,x+.33,z,.264,size*.77)
    if(lake&&Math.abs(i)>6&&i%4===0)spruce(p,x,.219,z,6.651)
  }
  for(let i=-4;i<=4;i++){
    p('box',paper,0,.033,.84*i,2.315,.047,.471)
    p('box',paper,8.892,.037,.84*i,2.368,.044,.468)
  }
  const finish=lake?'#bc9172':'#deb78f'
  p('pavers',finish,0,.019,11.437,49.728,.037,12.44)
  for(const z of [6.844,15.938])p('box',cream,0,.049,z,44.734,.019,.176)
  p('cyl',lake?wood:'#a46148',0,.063,11.424,7.47,.058,7.47)
  p('cyl',lake?'#ad8059':'#e5b480',0,.095,11.424,6.64,.027,6.647)
  for(let j=0;j<16;j++){
    const a=j*tau/16
    p('box',j%2?brass:cream,Math.sin(a)*2.33,.111,11.424+Math.cos(a)*2.33,.188,.021,j%2?.627:1.944,0,a)
  }
  for(const s of both){
    for(let j=0;j<3;j++){
      const x=s*(7.364+j*6.97),z=5.431
      p('box',stone,x,.381,z,3.111,.646,1.268)
      p('box',cream,x,.73,z,3.258,.191,1.466)
      p('box',wood,x,.776,z,2.846,.224,1.021)
      for(let k=-1;k<=1;k++)flowers(p,x+k*.791,z,.842,.479)
      if(!j)continue
      b(ink,[x,0,z],[x,3.742,z],.147)
      p('box',ink,x,3.691,z,.628,.116,.624)
      p('box','!#ffe69e',x,3.971,z,.496,.55,.463)
      p('hip',fir,x,4.417,z,.842,.421,.873)
      if(lake)spruce(p,x+s*2.039,.081,z-.081,6.32+j*1.372)
      else datePalm(p,b,x+2.142,z,10.364,s*.686)
    }
    p('box',lake?wood:stone,s*16.93,.286,12,1.885,.607,7.353)
    for(let j=0;j<5;j++){
      const z=9.21+j*1.442
      bush(p,s*16.93,z,.814,j%2===0,.55)
    }
    for(let j=0;j<2;j++){
      const x=s*(6.871+j*14.51),z=17.183
      p('box',wood,x,.443,z,3.636,.19,.864)
      for(const a of both)p('box',ink,x+a*1.386,.332,z,.153,.652,.946)
      for(let k=0;k<3;k++)p('box',plank,x,.681+k*.18,z+.363,3.597,.15,.116)
    }
  }
}
function sunset(area,rand){
  const terrace=model((p,b)=>{
    // The three copper domes face a broad, fan-shaped Art Deco terrace.
    for(let i=0;i<7;i++)p('box',i%2?'#e2c896':cream,0,.189*i+.082,-14.582-i*.783,24.79-i*.629,.22,18.256)
    observatory(p,b,0,1.198,-18.01,1.43)
    for(const s of both){
      for(let j=0;j<7;j++){
        const x=s*(3.5+1.742*j),z=-11.986
        p('box',cream,x,3.844,z,.686,5.221,1.196)
        p('box',brass,x,6.184,z,1.267,.169,1.321)
        p('box','!#ffe290',x,4.27,z+.655,.23,1.476,.241)
        p('box',fir,x,2.216,z+.594,.812,.803,.211)
      }
      p('box',stone,s*10.639,.898,-8.329,7.394,.938,2.08)
      for(let i=-3;i<=3;i++)flowers(p,s*10.639+i*.88,-8.311,1.259,.671)
      for(let i=0;i<7;i++){
        const x=s*(15.883+rand()*12.461),z=-8.37-rand()*12.63
        datePalm(p,b,x,z,7.56+rand()*6.513,s*.673)
      }
      for(let i=0;i<17;i++){
        const x=s*(28+rand()*37.463),z=-22-rand()*45.233
        p('leaf',i%2?'#759156':'#788e51',x,-1.712,z,19+rand()*9,10+rand()*17,18+rand()*16,0,i)
        tree(p,x,z,.962+rand()*1.484,false)
      }
    }
    p('box',fir,0,6.568,-11.14,12.29,1.259,.209)
    p('box',brass,0,7.321,-11.155,13.054,.247,.35)
    // The evening sign and old studio water tower share the western ridge.
    p('leaf','#577045',-32,3.11,-35,42.83,28.271,31.214)
    for(let i=0;i<7;i++){
      const x=-42+i*3.711
      p('box',wood,x,14.521,-24,.364,8.369,.356)
      b(wood,[x,12.651,-28.115],[x,18.511,-23.916],.226)
    }
    for(const s of both)for(const i of both)b(wood,[27+s*3.348,0,-28+i*3.35],[27+s*2.193,11.23,-28+i*2.18],.45)
    p('cyl',cream,27,13.43,-28,7.946,5.48,7.93)
    p('cone',red,27,17.52,-28,9.548,3.062,9.55)
  })
  area.add(terrace)
  lettering(area,'SUNSET',-31,17.663,-23.607,24.923,5.919)
  lettering(area,'OBSERVATORY',0,6.531,-10.98,11.917,1.39)
  return {}
}
export function mountainStop(area,id,central,rand){
  const alpine=id==='summit'
  if(!central){
    const grove=model((p,b)=>{
      for(let i=0;i<46;i++){
        const x=rand()*59.4-29.7,z=-16.1-rand()*95
        if(alpine){
          if(z>-66&&z<-17)continue
          spruce(p,x,0,z,6.72+rand()*9.633,i%7===0)
        }else{
          p('leaf',i%2?'#699456':'#829450',x,-1.65,z,19.433,9.136+rand()*13.642,17.428)
          tree(p,x,z,1.1+rand()*.672,i%5===0)
        }
      }
      for(let i=0;i<11;i++){
        const x=rand()*58-29,z=21+rand()*27
        if(alpine)spruce(p,x,0,z,3.657+rand()*10.274)
        else tree(p,x,z,1.193+rand()*.793)
      }
    })
    if(alpine)reflectable(grove)
    setDetail(grove,100)
    area.add(grove)
    return {}
  }
  area.add(model((p,b)=>mountainPlaza(p,b,alpine)))
  return alpine?lake(area,rand):sunset(area,rand)
}
