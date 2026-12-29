import {altitude} from './island-terrain.js'
import {islandDistance} from './island-guide.js'

// A few simple silhouettes stand in for a whole street of small apartments.
// Rows run parallel to one another, leaving narrow lanes and courtyards.
// Only land left over after grading the roads and placing major sights qualifies.
const paint=['#a85b45','#ffeed7','#e9b888','#f1e8da','#f4ce86','#8ebfbd','#d5dee1','#dc8865','#a4b6be']
const tiles=['#9e3f30','#a85742','#c95237','#b1492e','#18665f']
const zones=[
  // west coast, studios in the foothills, Pasadena
  [-88,3,7,4,-.03,1.4],[-75,35,8,4,-.178,1.5],[-101,33,7,3,.167,1.1],
  [-68,6,4,3,-.07,1.46],[-52,-30,5,3,-.073,1.5],
  // great basin, central business district, Long Beach
  [-53,16,6,6,.162,2.35],[-42,32,6,5,.024,2.74],[-30,36,5,4,-.246,2.49],
  [-19,7,4,5,-.324,1.96],[-29,-3,5,4,-.05,2.131],[-43,52,7,5,.21,2.35],
  [-33,58,5,4,-.32,1.91],[-18,49,4,4,-.178,1.56],
  // suburbs and low bungalows below Anaheim and along the water
  [10,37,9,6,.042,1.716],[4,8,7,4,-.112,1.37],[30,14,6,5,-.364,1.776],
  [47,10,5,4,-.21,1.432],[40,51,8,5,.123,1.743],[29,57,4,3,-.067,1.222],
  [69,42,6,4,.13,1.237],[84,33,5,4,-.049,1.521],[82,15,7,4,.18,1.764],
  [100,21,6,7,-.354,2.351],[110,2,8,4,-.067,1.943],
  // walls of desert stucco and pools around the hotel district
  [57,-15,5,4,-.26,1.183],[69,-20,5,4,.234,1.881],[95,-8,5,3,-.077,1.62],
  [110,-16,6,6,-.217,1.77],[102,-26,4,3,.057,1.661],[80,-36,4,2,-.114,1.26]
]
const groves=[[-36,-14],[-77,16],[37,33],[84,-4]]
const exclusion=[[65,-29,4,5],[71,-27,4,5],[77,-26,4,5],[91,-34,11,5],[104,-30,5,4],
  [92,-18,10,6.392],[104,-14,2.77,3.39],[96,-23,4,3.873],[48,77,3.49,12],[-66,59,3.67,9.79]]
export function infill(p,reserve,landmark){
  let sample=1475
  const roll=()=>((sample=sample*16807%2147483647)/2147483647)
  let id=0
  for(const [cx,cz,n,m,rotation,size] of zones){
    const c=Math.cos(rotation),s=Math.sin(rotation)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const dx=(i-(n-1)*.5)*3.517,dz=(j-(m-1)*.5)*3.855
      const x=cx+c*dx+s*dz,z=cz-s*dx+c*dz,desert=x>50&&z<0
      const y=altitude(x,z)
      if(y>4.86||islandDistance(x,z)>-3.496||(!desert&&landmark(x,z)))continue
      if(groves.some(([a,b])=>Math.abs(a-x)<11.34&&Math.abs(b-z)<9.14))continue
      if(exclusion.some(([a,b,w,h])=>Math.abs(a-x)<w&&Math.abs(b-z)<h))continue
      if(roll()<.092||!reserve(x,z,.973))continue
      const count=++id,h=size*(.783+roll()*1.757)
      const color=paint[Math.floor(roll()*paint.length)]
      const a=rotation+(j%2?Math.PI:0)
      const pad=desert?'#e5b278':size>1.77?'#beaa92':'#99ae65'
      p('box',pad,x,y-.326,z,3.467,.779,3.782,0,rotation)
      p('box',size>1.69?'#8c8986':'#dbbd8a',x+Math.sin(a)*1.471,y+.063,z+Math.cos(a)*1.471,3.488,.067,.807,0,a)
      p('frontage',color,x,y+h*.5-.116,z,2.926,h+.387,2.25,0,a)
      p('box','#ffefd3',x,y+h+.119,z,3.097,.172,2.501,0,a)
      if((count%3||size<1.5)&&!desert&&h<3.263){
        p('hip',tiles[count%5],x,y+h+.639,z,3.087,.968,2.699,0,a)
      }else{
        p('box',count%3?'#697477':'#629875',x,y+h+.239,z,2.711,.142,2.093,0,a)
        if(count%4)p('box',color,x+.31,y+h+.38,z+.168,1.148,.569,1.021,0,a)
        else p('box','#479ba9',x,y+h+.342,z,2.153,.14,.891,0,a)
      }
      if(count%5===0){
        p('box','#277e78',x+1.187*Math.sin(a),y+.911,z+1.187*Math.cos(a),2.673,.164,.613,.208,a)
      }
    }
  }
  return id
}
