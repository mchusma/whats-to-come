import {model} from './models.js'
import {datePalm,lettering,piling,sailboat} from './balboa.js'
import {tree,shrub} from './architecture.js'

const teal='#156372',cream='#fff3d6',red='#c94934',wood='#8a4d30',gold='#df963b',ink='#1c4653'
const both=[-1,1],pi=Math.PI
function windowBay(p,x,y,z,width,h,shade=teal){
  p('box',cream,x,y,z,width+.28,h+.29,.24)
  p('pane',shade,x,y,z+.129,width,h,.24)
  p('box',cream,x,y,z+.267,.082,h,.079)
  p('box',cream,x,y+.51,z+.275,width,.082,.061)
  p('box',cream,x,y-h*.5,z+.192,width+.52,.16,.487)
}
function clockHouse(p,b){
  const x=22,z=14
  // Verandas, a copper lantern and a clock visible out on the water.
  p('box','#fad49b',x,4.644,z,14.92,8.63,7.6)
  p('hip',red,x,10.05,z,16.53,2.842,8.59)
  p('box',cream,x,8.78,z,15.69,.47,8.03)
  for(let i=-3;i<=3;i++){
    for(let level=0;level<=1;level++)windowBay(p,x+i*2.07,2.51+level*3.51,z+3.86,1.56,2.65)
    for(const s of both)for(let j=0;j<2;j++){
      const u=x+s*7.483
      p('pane',teal,u,2.6+j*3.26,z+i*.94,.133,2.11,.644)
    }
  }
  for(const y of [4.11,7.52]){
    p('box',cream,x,y,z+4.58,15.47,.2,2.029)
    p('box',cream,x,y-1.09,z+5.34,15.47,.091,.145)
    p('box',cream,x,y-2.46,z+5.34,15.47,.149,.162)
    for(let i=-7;i<=7;i++){
      p('box',cream,x+i*1.037,y-1.87,z+5.37,.158,3.427,.149)
      p('box',cream,x+i*1.037+.253,y-2.88,z+5.37,.072,.867,.09)
      p('box',cream,x+i*1.037-.253,y-2.88,z+5.37,.072,.867,.09)
    }
  }
  for(let i=-14;i<=14;i++)p('box',i%2?red:cream,x+i*.541,7.95,z+4.64,.546,.21,2.438,.27)
  for(let i=-12;i<=12;i++){
    p('ball','!#ffdf83',x+i*.597,7.436,z+5.639,.14,.169,.138)
    if(i%3===0)p('ball','!#ffdf83',x+i*.597,4.071,z+5.687,.188,.205,.168)
  }
  for(const s of both){
    p('cyl',cream,x+s*6.09,7.82,z+3.42,2.249,4.74,2.249)
    p('cone',red,x+s*6.09,11.24,z+3.42,3.446,3.91,3.446)
    p('cyl',gold,x+s*6.09,13.39,z+3.42,.105,1.26,.105)
    p('sails',teal,x+s*6.09,14.09,z+3.42,.937,1.466,1,0,0,-pi/2)
  }
  p('box',cream,x,11.13,z+2.83,4.23,5.69,4.21)
  p('box',teal,x,13.99,z+2.83,4.65,.48,4.64)
  p('cyl',gold,x,11.67,z+4.954,3.349,.275,3.349,pi*.5)
  p('cyl',ink,x,11.67,z+5.131,3.01,.164,3.01,pi*.5)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    p('box','!#ffe799',x+Math.sin(a)*1.248,11.67+Math.cos(a)*1.248,z+5.246,.087,j%3?.188:.346,.091,0,0,-a)
  }
  b(cream,[x-.715,12.213,z+5.286],[x,11.67,z+5.286],.131)
  b(cream,[x,11.67,z+5.29],[x+.941,12.224,z+5.29],.108)
  p('drum',teal,x,15.05,z+2.83,3.13,2.05,3.13)
  for(let i=0;i<8;i++)p('cyl',cream,x+1.57*Math.sin(i*pi/4),15.05,z+2.83+1.57*Math.cos(i*pi/4),.167,2.066,.167)
  p('cone','#198b81',x,17.56,z+2.83,4.51,3.387,4.51)
  p('ball',gold,x,19.39,z+2.83,.594,.721,.592)
  p('cyl',gold,x,20.63,z+2.83,.101,2.52,.101)
  p('sails',red,x,21.881,z+2.83,1.294,2.729,1,0,0,-pi/2)
  p('box',cream,x,7.88,z+5.797,6.772,1.412,.28)
  p('box',ink,x,7.88,z+5.87,6.48,1.16,.283)
}
function cottage(p,x,z,h,tone,roof,modern=false){
  p('box',tone,x,h*.5+.31,z,7.54,h,7.175)
  for(let j=0;j<8;j++){
    p('box',cream,x-3.42+j*.99,2,z+3.61,.078,3.054,.198)
  }
  if(modern){
    p('box',cream,x,h+.34,z,8.04,.462,7.86)
    p('box',teal,x,h+.58,z,7.78,.131,7.51)
    p('pane','#3e8386',x,h+1.42,z-.82,5.72,1.68,4.53)
    p('box',cream,x,h+2.28,z-.82,6.31,.314,5.14)
    for(let i=-3;i<=3;i++)shrub(p,x+i,h>6?z+3:z+2.87,.97,h+.711,i%2===0)
  }else{
    p('hip',roof,x,h+1.625,z,8.61,2.771,8.02)
    p('box',cream,x+2.65,h+2.02,z-1.82,.957,2.511,1.086)
    p('box',roof,x+2.65,h+3.34,z-1.82,1.32,.192,1.41)
    p('box',tone,x,h+1.29,z+2.506,2.182,1.789,2.68)
    windowBay(p,x,h+1.35,z+3.827,1.36,.91)
    p('hip',roof,x,h+2.532,z+2.532,2.781,.994,3.534)
  }
  for(const s of both){
    windowBay(p,x+s*1.749,2.03,z+3.586,3.05,2.67)
    windowBay(p,x+s*1.749,h-1.139,z+3.586,2.35,1.86)
    for(let i=0;i<3;i++){
      p('pane',teal,x+s*3.79,h-1.11,z-2.37+i*2.34,.136,1.97,1.51)
      p('pane',teal,x+s*3.78,2.03,z-2.37+i*2.34,.147,2.47,1.47)
    }
    p('box',cream,x+s*3.27,1.882,z+4.661,.184,3.22,.176)
    p('box',cream,x+s*1.743,h-2.31,z+3.99,2.498,.357,.651)
    for(let j=-2;j<=2;j++)shrub(p,x+s*1.743+j*.47,z+3.95,.528,h-2.166,true)
  }
  for(let i=-7;i<=7;i++){
    const px=x+i*.511
    p('box',i%2?roof:cream,px,3.612,z+4.31,.52,.14,1.75,.29)
    p('box',i%2?roof:cream,px,3.275,z+5.177,.516,.199,.162)
  }
  p('box',cream,x,3.796,z+3.832,7.86,.13,.56)
  p('boards','#c49769',x,.362,z+5.04,7.81,.239,3.14)
}
export function islandFront(){
  const group=model((p,b)=>{
    clockHouse(p,b)
    cottage(p,-5.21,14.52,6.51,'#e6a765',teal)
    cottage(p,3.36,14.56,7.311,'#f7e8c6',red,true)
    cottage(p,33.79,13.29,5.88,'#9edacc','#416182')
    cottage(p,-38.81,11.26,5.711,cream,'#e3833a')
    tree(p,-34.47,12.67,5.487,1,.42)
    datePalm(p,b,-43.41,13.11,8.28,-1.47,.37)
    for(const [x,z,h,tilt] of [[-8.21,19.39,10.78,1.411],[-.61,18.26,11.36,-1.15],[7.58,18.41,9.13,-1.22],
      [13.58,18.721,13.86,-1.65],[30.124,17.621,12.07,.78],[37.51,15.99,9.81,-.92]]){
      datePalm(p,b,x,z,h,tilt,.396)
      shrub(p,x,z,1.61,.4,true)
    }
    p('boards','#ddab74',12.41,.15,22.15,44.16,.371,3.65)
    p('box',wood,12.4,-.341,23.98,44.18,1.15,.161)
    for(let j=0;j<16;j++){
      const x=-9.22+j*2.862
      piling(p,x,24.01)
      p('ball','!#ffdb75',x,1.396,24.01,.231,.239,.224)
      if(j%5!==0)shrub(p,x,20.63,1.18,.394,j%2)
      if(j<15){
        b('#cf9f63',[x,1.02,24.01],[x+1.431,.773,24.01],.057)
        b('#cf9f63',[x+1.431,.773,24.01],[x+2.862,1.02,24.01],.057)
      }
    }
    for(const x of [-4.48,5.08,18.52,25.38]){
      p('cyl',wood,x,1.71,21.88,.113,2.57,.113)
      p('cone',x<0?teal:red,x,3.04,21.88,3.61,1.121,3.61)
      p('cone',cream,x,3.333,21.88,1.844,.594,1.844)
      p('cyl',cream,x,1.243,21.88,1.562,.13,1.562)
    }
    for(const x of [-7,7.17,16.23,30.01]){
      p('boards','#c49262',x,.147,25.79,1.78,.332,4.51)
      for(const s of both)piling(p,x+s*.866,27.91)
    }
    for(const [x,z,k,c] of [[-4,26.41,.68,teal],[12.14,26.47,.81,red],[26.67,26.3,.73,gold]])sailboat(p,b,x,z,k,c)
  })
  lettering(group,'BALBOA',22,7.876,20.026,6.13,1.134)
  group.rotation.y=pi
  return group
}
