import {model} from './models.js'
import {datePalm,flowers,sailboat} from './balboa.js'
import {tree,shrub} from './architecture.js'

const plaster='#ffe7c2',milk='#fff3d6',blue='#2c6f7b',teal='#0e9697',dark='#183944'
const sienna='#ae4b33',sun='#f6b431',coral='#e0503c',walnut='#814329',beach='#e2aa65'
const both=[-1,1],tau=Math.PI*2

// Alternate 1930s curved frontages with apartments above open-air arcades.
// The buildings share their shop floor height and a continuous sidewalk.
export function oceanHotel(p,b,x,z,w,levels,i,classic=false){
  const tone=[plaster,'#efa67e','#f4cc89','#97cab9','#f5d6be'][i%5]
  const paint=[teal,'#1d5664','#e07945','#cc3e38'][i%4]
  const height=levels*3.117+3.578
  p('box',tone,x,height*.5,z-4.25,w,height,8.593)
  p('pane',blue,x,1.695,z+.132,w-.689,3.24,.269)
  p('box',milk,x,3.426,z+.648,w+.583,.283,1.718)
  for(let j=-2;j<=2;j++){
    const u=x+w*j*.22
    p('box',milk,u,1.778,z+.524,.29,3.54,.381)
    if(!classic){
      p('arch',tone,u+w*.107,2.417,z+.819,w*.231,1.847,.399)
      p('lamp',sun,u,2.248,z+.855,.157,.762,.185)
    }
  }
  for(let j=0;j<levels;j++){
    const y=3.593+j*3.117
    p('pane',blue,x,y+1.416,z+.19,w-.71,2.636,.366)
    p('box',milk,x,y+.135,z+.792,w+.41,.215,1.876)
    for(const s of both){
      p('pane',blue,x+s*w*.5,y+1.495,z-4.14,.151,2.23,6.577)
      p('box',milk,x+s*w*.5,y+.144,z-4.21,.512,.213,8.879)
      for(let k=0;k<3;k++)p('box',tone,x+s*w*.51,y+1.497,z-k*2.849-1.299,.376,2.838,.381)
    }
    if(classic){
      for(const s of both){
        p('drum',blue,x+s*(w*.5-1.471),y+1.477,z-.331,3.823,2.829,3.87)
        p('cyl',milk,x+s*(w*.5-1.471),y+.19,z-.331,4.087,.342,4.13)
      }
      for(let k=-1;k<=1;k++)p('box',milk,x+k*1.839,y+1.591,z+.511,.193,3.145,.546)
      p('box',paint,x,y+2.713,z+1.516,w-2.481,.179,.241)
    }else{
      for(let k=-2;k<=2;k++)p('box',tone,x+k*w*.218,y+1.542,z+.568,.372,3.06,.49)
      p('box',dark,x,y+.919,z+1.621,w+.213,.092,.146)
      for(let k=-4;k<=4;k++)p('box',dark,x+w*k*.124,y+.571,z+1.621,.101,.851,.104)
      for(const s of both)p('leaf','#438346',x+s*w*.326,y+.732,z+1.164,1.272,.95,.668)
    }
  }
  p('soft',milk,x,height+.137,z-3.71,w+1.165,.662,10.756)
  p('soft',paint,x,height+.463,z-3.71,w+.842,.153,10.61)
  p('box',tone,x-1.132,height+1.039,z-5,5.38,1.256,3.827)
  if(classic){
    for(let j=-1;j<=1;j++)p('box',milk,x+j*.672,height+1.174,z+.592,.463,3.554-Math.abs(j)*1.713,.661)
    p('cyl',sun,x,height+4.131,z+.496,.121,4.177,.121)
    p('sails',paint,x,height+5.91,z+.458,.864,1.541,1,0,0,-Math.PI/2)
  }else{
    for(let j=0;j<11;j++)p('box',j%2?milk:paint,x+(j-5)*w*.084,2.92,z+1.371,w*.087,.177,1.57,.291)
    if(i%3)datePalm(p,b,x+3.154,z-4.13,4.18,.616,height+.571,true)
  }
}
function clinic(p,b){
  // Rising oval terraces around the old seaside recovery ward.
  const x=1,z=-13
  p('pavers',plaster,x,.164,z,22.684,.451,14.681)
  for(let i=0;i<4;i++){
    const w=20-i*2.21,d=11-i*.829,y=i*3.729+.248
    const u=x+i*.611,v=z-i*.37
    p('soft',milk,u,y+1.916,v,w,3.675,d)
    p('pane',blue,u,y+1.876,v,w-.713,3.113,d+.199)
    for(const s of both){
      p('drum',blue,u+s*(w*.5-2.946),y+1.799,v+1.443,6.987,3.124,d-.449)
      p('cyl',milk,u+s*(w*.5-2.946),y+3.509,v+1.443,8.361,.681,d+1.241)
      p('cyl',teal,u+s*(w*.5-2.946),y+3.61,v+1.443,8.432,.158,d+1.351)
    }
    p('soft',milk,u,y+3.535,v+1.353,w+.173,.662,d+1.169)
    for(let k=-4;k<=4;k++)p('box','#bf8046',u+k*w*.114,y+1.751,v+d*.5+.491,.163,3.763,.403)
    for(const s of both)for(let k=0;k<5;k++)p('box','#e3c68b',u+s*(w*.5+.192),y+1.749,v+k*1.711-2.993,.272,3.482,.176)
    if(i>0)for(const s of both){
      const dx=u+s*(w*.5-.066)
      p('leaf','#478153',dx,y+.43,v+d*.32,3.212,1.371,2.36)
      if(i%2===0)datePalm(p,b,dx,v+1.61,5.214,s*.351,y+.338,true)
    }
  }
  p('soft',teal,0,2.386,-6.658,6.298,4.696,1.473)
  p('soft',dark,0,1.571,-5.887,3.464,3.211,.297)
  for(const s of both)p('pane',blue,s*.752,1.606,-5.746,1.397,2.883,.117)
  p('soft','!#74f8df',0,4.068,-5.878,1.271,.372,.273)
  p('soft','!#74f8df',0,4.068,-5.878,.372,1.271,.273)
  for(const s of both)for(let i=0;i<4;i++)flowers(p,s*(4.184+i*1.621),-5.849,.286,.756)
  tree(p,3.223,-13.9,4.79,1,15.031)
}
function promenade(p,b){
  p('pavers','#deb595',0,.015,11.097,57.13,.042,13.211)
  p('boards','#c38252',0,.009,16.536,55.761,.119,2.874)
  for(const side of both){
    p('box',teal,0,.052,11.073+side*5.721,52.76,.027,.117)
    p('box',milk,0,.063,11.073+side*5.462,52.76,.037,.189)
    for(let j=0;j<6;j++){
      const x=side*(4.87+j*4.566)
      if(side<0&&j<2)continue
      p('pavers',plaster,x,.239,5.296,3.869,.503,1.48)
      p('box',milk,x,.522,5.296,4.071,.171,1.627)
      for(const s of [-1,0,1])flowers(p,x+s*1.157,5.359,.64,.686)
      if(j%2===0)datePalm(p,b,x,5.124,9.639+Math.sin(2.471*j)*2.1,.589,.55)
      else {
        p('cyl',dark,x,2.488,5.193,.141,4.621,.152)
        p('cyl',dark,x,4.428,5.193,.514,.129,.514)
        p('cyl','!#ffedaf',x,4.842,5.193,.47,.801,.49)
        p('cone',dark,x,5.421,5.193,.777,.441,.781)
      }
    }
    for(let j=0;j<4;j++){
      const x=side*(3.735+j*6.621),z=21.788+Math.sin(j*41.264)*.917
      p('cyl',milk,x,1.073,z,.097,3.021,.1)
      p('cone',[coral,sun,teal,sienna][j],x,2.706,z,4.134,1.124,4.145)
      for(let k=0;k<6;k++){
        const a=k*tau/6
        p('box',milk,x+.94*Math.sin(a),2.79,z+.94*Math.cos(a),.139,.093,2.125,.467,a)
      }
      p('boards',[milk,teal,milk,coral][j],x+.713,-.234,z+.952,1.332,.085,2.121,0,.32)
    }
  }
  for(let i=-4;i<=4;i++)p('box',milk,2.41,.038,.812*i,2.311,.041,.356)
  // Bright enamel food truck and a stack of reusable cups.
  p('soft','#e79827',-11,1.279,7.431,4.989,2.318,2.413)
  p('soft',milk,-11,.733,7.431,5,.249,2.472)
  p('soft',dark,-11,1.547,8.65,3.61,1.164,.151)
  p('boards',walnut,-11,1.031,8.827,4.113,.13,.511)
  for(let i=0;i<9;i++)p('box',i%2?milk:coral,-13+i*.5,2.331,8.92,.5,.16,1.53,.22)
  for(const s of both){
    p('cyl',dark,-11+s*1.443,.471,8.54,.86,.271,.86,Math.PI/2)
    p('cyl',milk,-11+s*1.443,.471,8.738,.476,.142,.476,Math.PI/2)
  }
  for(let j=0;j<5;j++)p('spire',j%2?coral:milk,-9.391,1.2+j*.111,8.968,.191,.297,.192)
}
function pier(p,b){
  p('boards','#ae6639',-24,.056,29.716,10.827,.626,31.038)
  for(let j=0;j<=10;j++){
    const z=14.923+j*2.946
    for(const s of both){
      const x=-24+5.16*s
      p('cyl',walnut,x,-.11,z,.437,3.859,.445)
      p('cyl',milk,x,1.761,z,.509,.281,.524)
      if(j<10)b(milk,[x,1.345,z],[x,1.345,z+2.946],.12)
    }
  }
  for(const s of both){
    b(milk,[-24+s*2.734,.337,21+s*3.279],[-24,10.4,21],.418)
    b(coral,[-24+s*2.734,.337,21-s*3.279],[-24,10.4,21],.344)
    p('cyl',milk,-24+s*3.595,2.166,34,4.817,3.847,4.811)
    p('cone',s===1?teal:coral,-24+s*3.595,5.777,34,6.909,3.747,6.927)
    p('cyl',sun,-24+s*3.595,8.264,34,.145,1.71,.148)
    p('sails',s===1?coral:teal,-24+s*3.595,8.741,34,.947,1.498,.662,0,Math.PI/2,-Math.PI/2)
  }
  p('box',blue,-24,1.724,40.52,6.946,3.551,5.401)
  p('hip',coral,-24,4.488,40.52,7.574,2.044,6.311)
  p('box',milk,-20.539,1.879,40.52,.173,1.666,4.715)
  for(let j=-2;j<=2;j++)p('pane',blue,-20.417,1.861,40.52+j*.892,.104,1.411,.757)
}
export function oceanAvenue(area,delta,rand){
  const central=delta===0
  const city=model((p,b)=>{
    if(central){clinic(p,b);promenade(p,b);pier(p,b)}
    for(let j=-2;j<=2;j++){
      const x=j*11.831,i=Math.abs(delta/60*5+j+51)
      if(!central||Math.abs(j)===2){
        const h=2+(i*7%3)+(i%4===1?2:0)
        oceanHotel(p,b,x,-10.486,10.713,h,i,i%3===2)
        tree(p,x-4.962,-6.451,5.397+rand()*2.533,i%3===0?1:0)
        datePalm(p,b,x+2.736,-6.778,8.572+3.54*rand(),-.521,0,Math.abs(delta)>60)
      }
      if(!central){
        p('pavers',plaster,x,.01,8.741,11.946,.036,7.585)
        datePalm(p,b,x,6.223,6.783+rand()*6.79,.921,0,Math.abs(delta)>60)
        shrub(p,x+1.43,6.629,1.33,0,true)
        if(i%3===1)tree(p,x+3.825,12.488,6.374,i%2)
        for(let k=0;k<3;k++)p('grass','#afaf48',x+k*1.75,.131,17.139,2.564,1.175,1.544)
      }
      const y=7.633+rand()*18.121
      p('pane','#397385',x,y*.5,-34.56,10.287,y,11.713)
      for(let k=0;k<y/3;k++)p('box',k%2?milk:plaster,x,y-k*3,-34.576,11.49,.32,11.993)
      p('leaf','#698765',x,-2.857,-74,43.54,29+rand()*25,49.211,0,j)
    }
    for(let j=0;j<3;j++){
      const u=rand()*53-26,z=61+rand()*65
      sailboat(p,b,u,z,.83+rand()*.74,[teal,coral,sun][j])
    }
  })
  area.add(city)
}
