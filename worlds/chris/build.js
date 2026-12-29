// Chris Land: a solarpunk city of glass, timber and gardens round a tower that
// opens like a flower. The parts are in city/. Local metres, x east, z south, start at 0, 14.
import {T,model,sculpt,signs,seconds,evening,blooms,chance,polar,mix,lights,garden,furnish,grow,fern,put,frame,clearBeds} from './city/kit.js'
import {drops} from './city/glass.js'
import {coast} from './web/land-ground.js'
import {gates,land} from '../../shared/lands.js'
import {setDetail} from './web/models.js'
import {gather} from './web/gather.js'
import {ground,canal,roads,roadGap,lanes} from './city/ground.js'
import {theBloom} from './city/bloom.js'
import * as towers from './city/towers.js'
import * as street from './city/street.js'
import {railway,station,turbines,traffic} from './city/transit.js'
import {waterfront,sailing} from './city/shore.js'
import {play,playground,farmTower} from './city/play.js'
import {people} from './city/people.js'

// The camera looks up the avenue, so the flower fits in the first picture.
export const look={back:11,up:2.5,aim:4.35}

export function build(api){
  const {scene,every,solid,hero}=api,beads=[]
  every((dt,t)=>{seconds.value=t});clearBeds()
  // Lawns and long grass are planted here, so none comes up through the paving.
  api.land?.ground({kind:'meadow',color:'#76934a',grass:0})
  ground({...api,beads})
  const {lift}=theBloom(api);lift.dark=()=>Math.max(evening.nightfall.value,evening.afterglow.value*.3)

  // Each district is one mesh per surface and a few batches of straight pieces.
  const words=street.words;words.length=0
  const districts=[]
  function district(x,z,fn){
    const s=sculpt(),root=new T.Group(),pieces=gather(model((p,b)=>fn(s,p,b)))
    root.add(pieces);if(s.size)root.add(s.mesh())
    scene.add(root);districts.push([pieces,x,z]);return root
  }
  const {shop,stall,dome,cottage,tree,solarTree,lamp,bench,planter,crops,free}=street
  const {shopSites,stallSites,domeSites,cottageSites}=street

  district(0,0,(s,p,b)=>{
    // Plaza furniture. The middle stays open.
    for(let i=0;i<24;i++){
      const a=i*15+7.5,[x,z]=polar(a,22.6)
      if(roadGap(x,z)<4.2||Math.abs(x)<4&&z<0||lanes.some(l=>Math.abs((a-l+540)%360-180)<6))continue
      if(i%2)lamp(x,z,Math.atan2(-x,-z))
      else{const [u,v]=polar(a,22.2);bench(u,v,Math.atan2(-x,-z));solid(u,v,2,1.2);const [m,n]=polar(a+4.5,22.4);planter(p,m,n,1,i)}
    }
    for(const k of [-1,1])for(const z of [-23.5,-27.6]){planter(p,k*4,z,1.7,z);solid(k*4,z,1.7,1.7)}
    for(const [x,z] of roads)for(const d of [30,42,54,68])for(const k of [-1,1]){
      const u=x*d-z*k*3.9,v=z*d+x*k*3.9;if(z<0&&d<66)continue
      lamp(u,v,Math.atan2(z*k,-x*k),'lampSolar')
    }
    for(const [a,r] of [[20,25],[104,26.5],[163,25.4],[205,25.6]]){const [x,z]=polar(a,r);if(roadGap(x,z)>4)put('bicycle',x,.05,z,a),put('bicycle',x+.9,.05,z+.3,a+.2,1,'#2c7a72')}
  })
  // A timber board where each road leaves the plaza, with the land it leads to.
  district(0,0,(s,p)=>{
    for(const {to,way:[x,z]} of gates('chris')){
      const d=z?25.7:27.4,u=x*d-z*5.6,v=z*d+x*5.6,turn=Math.atan2(-x,-z),[q,,at]=frame(p,()=>{},u,v,turn),{name,color}=land(to)
      for(const k of [-1,1])q('box:wood','#6f4a2d',k*1.25,1.25,0,.14,2.5,.14)
      q('box:wood','#8d5c35',0,2.05,.02,2.9,.72,.1);q('box:lamp',color,0,1.63,.04,2.9,.06,.12);q('box:lamp','#ffe0a0',0,2.46,.06,2.5,.04,.08)
      const [m,n]=at(0,.085);words.push([name.toUpperCase(),m,2.05,n,turn,2.6,.5]);solid(u,v,z?2.9:.5,z?.5:2.9);planter(p,u-x*1.1,v-z*1.1,1.1,d+x)
    }
  })
  for(const [x,z] of roads)for(let d=25;d<76;d+=2.3)for(const k of [-1,1])if(z>=0||d<28||d>64)beads.push([x*d-z*k*3.25,.12,z*d+x*k*3.25,.13,'#ffdca0'])
  const inSide=(x,z,name)=>({NW:x<0&&z<-10&&Math.hypot(x,z)>0,NE:x>=0&&z<-10,S:z>=-10&&x>=0,W:z>=-10&&x<0})[name]
  const plant=(s,p,name)=>{
    for(let i=0;i<420;i++){
      const a=i*2.39996,r=24+Math.sqrt(i/420)*56,x=Math.cos(a)*r,z=Math.sin(a)*r
      if(!inSide(x,z,name))continue
      const pick=chance(i)
      if(pick<.36&&free(x,z,2.1)){tree(x,z,.72+.5*chance(i+5),pick<.07?1:pick<.13?2:pick<.2?3:0);solid(x,z,.8,.8);for(let j=0;j<3;j++)fern(x+Math.sin(j*2.1+i)*.7,.03,z+Math.cos(j*2.1+i)*.7,1.3,.8)}
      else if(pick<.42&&free(x,z,2.4))solarTree(s,x,z,5+2*chance(i+3),i)
      else if(pick<.52&&r>50&&free(x,z,3))crops(p,x,.02,z,4.4,3.4,Math.atan2(-x,-z),i)
      else if(pick<.8&&free(x,z,.4)){
        // A loose bed: two shrubs, ferns and one drift of flowers.
        const c=blooms[i%5];grow('bush',x,0,z,.9+.6*chance(i+8));grow('heather',x+1.2,0,z+.5,1.3,c)
        fern(x-1,.02,z+.6,1.8,1.3);fern(x+.4,.02,z-1,1.6,1.1)
        for(let j=0;j<4;j++)grow('flower',x+Math.sin(j*1.6+i)*1.7,.02,z+Math.cos(j*1.6+i)*1.7,1.6,c)
      }
    }
  }
  // Long grass and flowers where nobody walks, reeds along the water.
  for(let i=0;i<2600;i++){
    const a=i*2.39996,r=25+Math.sqrt(i/2600)*53,x=Math.cos(a)*r+chance(i),z=Math.sin(a)*r+chance(i+3),drift=Math.sin(x*.21+z*.13)+Math.sin(z*.27-x*.11)
    if(drift<-.2||!free(x,z,.05))continue
    if(i%5===0&&drift>.5)grow('flower',x,.02,z,1.7,blooms[Math.floor(Math.abs(x*.12+z*.07))%5]);else grow('tuft',x,.02,z,.7+.6*chance(i+1),i%3?'#6f9440':'#9aa85a')
  }
  const flies=[]
  for(const side of [-1,1])for(let i=5;i<46;i++)for(const k of [-1,1]){
    const [x,z]=canal(side,i/46),l=Math.hypot(x,z),m=1+k*2.75/l,u=x*m,v=z*m
    if(roadGap(u,v)<3.8||Math.abs(u)<4)continue
    fern(u,.03,v,1.3+.6*chance(i),1.1+.7*chance(i+k));if(i%3===0)grow('tuft',u,.03,v,1.7,'#7f9a4a');if(i%4===1)grow('flower',u,.03,v,1.8,blooms[i%5])
    flies.push([u,.6+chance(i)*1.6,v])
  }
  scene.add(drops(flies,{size:.34,color:'#ffe48a',opacity:.95,rise:1.4,additive:true,nightOnly:true}))
  const shops=(s,p,b,list)=>{for(const i of list)shop(s,p,b,...shopSites[i],i,solid)}
  const homes=(s,p,name)=>cottageSites.forEach(([x,z],i)=>{if(inSide(x,z,name))cottage(s,p,x,z,i,solid)})
  // A string of small warm bulbs that sags between two stalls.
  const bunting=(p,b,from,to,h,n)=>{
    const at=t=>[mix(from[0],to[0],t),h-1.1*Math.sin(t*Math.PI),mix(from[1],to[1],t)]
    for(let i=0;i<n*2;i++){b('#33393a',at(i/n/2),at((i+1)/n/2),.025);const [x,y,z]=at((i+.5)/n/2);beads.push([x,y-.12,z,.17,'#ffcf86',1.3])}
  }

  district(-32,-42,(s,p,b)=>{
    towers.northWest(s,p,b);for(let i=0;i<3;i++)stall(s,p,b,...stallSites[i],i,solid)
    bunting(p,b,stallSites[0],stallSites[1],3.5,7);bunting(p,b,stallSites[1],stallSites[2],3.5,7)
    dome(s,p,...domeSites[0],solid);homes(s,p,'NW');plant(s,p,'NW')
    const [ax,az]=towers.sites.leafA,[bx,bz]=towers.sites.leafB;solid(ax,az,10,7);solid(bx,bz,10,7)
  })
  district(34,-42,(s,p,b)=>{
    towers.northEast(s,p,b);towers.east(s,p);towers.highlands(s,p);solid(...towers.sites.bamboo,12,12);for(let i=3;i<6;i++)stall(s,p,b,...stallSites[i],i,solid)
    bunting(p,b,stallSites[3],stallSites[4],3.5,7);bunting(p,b,stallSites[4],stallSites[5],3.5,7)
    dome(s,p,...domeSites[1],solid);homes(s,p,'NE');plant(s,p,'NE')
    const [cx,cz]=towers.sites.cone,[sx,sz]=towers.sites.shell;solid(cx,cz,10.5,10.5);solid(sx,sz,12,12)
    const [x,z]=towers.sites.arch,l=Math.hypot(x,z);for(const k of [-1,1])solid(x-z/l*9.2*k,z+x/l*9.2*k,5,5)
  })
  district(38,36,(s,p,b)=>{
    towers.southEast(s,p);shops(s,p,b,[0,1,2]);dome(s,p,...domeSites[2],solid);farmTower(s,p);solid(...street.farmSite,7.6,7.6)
    station(s,p,b,solid,words);homes(s,p,'S');plant(s,p,'S');solid(60,36,4,4)
  })
  district(-40,30,(s,p,b)=>{
    towers.southWest(s,p);towers.west(s,p);shops(s,p,b,[3,4,5]);playground(s,p);homes(s,p,'W');plant(s,p,'W')
    solid(...towers.sites.pebbles,12,12);solid(...towers.sites.hive,12,12);solid(-36,37,5,5);solid(-57,37,4,4)
  })
  // Rails and turbines circle everything, so they are a layer of their own.
  district(0,0,(s,p,b)=>{railway(s,p,b,solid);turbines(s);towers.hills(s)})
  district(0,60,(s,p,b)=>waterfront(s,p,b,{...api,beads,coast}))
  sailing({...api,coast})
  // The pier can be walked: its planks, and the round end by the boat.
  const shore=coast(0)-7
  api.land.walk(0,(shore+79)/2,4,79-shore,{y:.17})
  for(const turn of [0,Math.PI/4])api.land.walk(0,81.6,5.9,5.9,{y:.15,turn})
  scene.add(signs(words),lights(beads));garden(api);furnish(api)

  const trains=traffic(api)
  play(api,{lift,trains})
  people(api)

  let wait=0
  every(dt=>{
    if((wait-=dt)>0)return;wait=.4
    for(const [root,x,z] of districts)setDetail(root,Math.hypot(hero.position.x-x,hero.position.z-z)*1.15)
  })
}
