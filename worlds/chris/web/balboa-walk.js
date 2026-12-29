import {mapPoint} from './neighborhood.js'

// Navigation uses the same metres as the two ferry piers. The cross streets
// are narrow and the water is on three sides, so describe only the planks
// and paths where someone can stand. A shared strip is a walking connection.
const island=[
  [-11.46,10.324,-8.54,16.213],                 // ferry ramp
  [-14.208,-22.894,-6.664,10.781],              // Marine Avenue
  [-36.434,-7.051,11.721,-4.037],               // to the canal
  [-30.497,9.49,5.841,11.064],                // saltwater taffy
  [-33.58,-23.573,8.418,-22.572],               // clock house terrace
  [-11.883,-23.18,-9.341,-20.046],
  [-7.655,-27.34,-6.359,-22.73],
  [-30.556,-27.318,-29.459,-22.776]
]
const peninsula=[
  [19.91,37.88,22.092,43.113],                  // Fun Zone landing
  [-10.842,41.691,28.495,43.343],               // boardwalk
  [11.947,42.867,12.913,53.734],                // paddle shop arcade
  [25.566,42.643,26.164,53.752],
  [11.98,52.093,26.126,53.531],
  [12.26,52.788,16.761,58.655],
  [24.273,52.86,26.317,58.826],
  [-93.11,57.366,56.619,59.731],                // oceanfront path
  [-.061,58.933,3.466,101.813],
  [-5.278,101.044,1.409,104.561]                   // Balboa Pier
]
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
function paths(areas){
  const rects=areas.map(([a,b,c,d])=>[...mapPoint(a,b),...mapPoint(c,d)])
  function project(p){
    let best,min=Infinity
    for(const [a,b,c,d] of rects){
      const q=[clamp(p[0],a,c),clamp(p[1],b,d)],gap=dist(p,q)
      if(gap<.0001)return p
      if(gap<min){best=q;min=gap}
    }
    return best
  }
  // Clip a proposed shortcut against each rectangle. It is walkable if
  // their intervals on the segment cover the entire distance.
  function straight(from,to){
    const spans=[]
    for(const rect of rects){
      let lo=0,hi=1
      for(let i=0;i<2;i++){
        const delta=to[i]-from[i]
        if(Math.abs(delta)<.00001){
          if(from[i]<rect[i]-.001||from[i]>rect[i+2]+.001)hi=-1
          continue
        }
        const a=(rect[i]-from[i])/delta,b=(rect[i+2]-from[i])/delta
        lo=Math.max(lo,Math.min(a,b))
        hi=Math.min(hi,Math.max(a,b))
      }
      if(hi>=lo)spans.push([lo,hi])
    }
    spans.sort((a,b)=>a[0]-b[0])
    let u=0
    for(const [start,end] of spans){
      if(start>u+.00001)return false
      u=Math.max(u,end)
    }
    return u>=.99999
  }
  const gates=[]
  for(const [i,a] of rects.entries())for(const b of rects.slice(0,i)){
    const x=Math.max(a[0],b[0]),y=Math.max(a[1],b[1])
    const u=Math.min(a[2],b[2]),v=Math.min(a[3],b[3])
    if(x<=u&&y<=v)gates.push([(x+u)/2,(y+v)/2])
  }
  const exits=new Map(gates.map(a=>[a,gates.filter(b=>a!==b&&straight(a,b))]))
  function route(from,end){
    const start=project(from),goal=project(end)
    if(straight(start,goal))return [goal]
    const paths=new Map([[start,[]]]),cost=new Map([[start,0]]),pending=new Set([start])
    while(pending.size){
      let a,shortest=Infinity
      for(const p of pending){
        const n=cost.get(p)+dist(p,goal)
        if(n<shortest){a=p;shortest=n}
      }
      if(straight(a,goal))return [...paths.get(a),goal]
      pending.delete(a)
      for(const b of exits.get(a)??gates.filter(g=>straight(a,g))){
        const length=cost.get(a)+dist(a,b)
        if(length>=(cost.get(b)??Infinity))continue
        paths.set(b,[...paths.get(a),b]);cost.set(b,length);pending.add(b)
      }
    }
    return []
  }
  return {project,route,clear:straight}
}

function place(id,action,x,z,icon){
  const [u,v]=mapPoint(x,z)
  return {id,action,x:u,y:v,icon}
}
const dock=(x,z)=>place('duffy','Board the Duffy',x,z,'sail')
const lanes={}
export function ashore(stop){
  if(stop!=='balboa'&&stop!=='peninsula')return
  const balboa=stop==='balboa'
  const ground=lanes[stop]??=paths(balboa?island:peninsula)
  const places=balboa?[
    dock(-10,15.97),place('taffy','Visit the taffy shop',-2.361,10.239,'fruit'),
    place('clockHouse','Meet the morning club',-22.844,-22.916,'spark'),
    place('canal','Watch the Grand Canal',11.231,-5.58,'fish'),
    place('kitchen','Pull saltwater taffy',-18.35,10.239,'home')
  ]:[
    dock(21,38.17),place('funZone','Ride the bay wheel',19.434,43.191,'spark'),
    place('pavilion','Visit the pavilion',.031,42.886,'home'),
    place('balboaPier','Fish off the pier',-1.264,103.613,'fish')
  ]
  const course=(balboa?
    [[-11,10],[-11,-5.54],[-32,-5.54],[-10,-22.971],[5,-22.87],[9,-5.43],[-10,14]]:
    [[19.422,42.336],[12.293,49.2],[14.188,58.511],[32.5,58.01],[2,58.01],[1.51,79.372],[1.731,98.681]]
  ).map(([x,z])=>mapPoint(x,z))
  return {id:'newport',west:true,landing:stop,course,name:balboa?'Balboa Island':'Balboa Peninsula',
    people:[],places,ground,spawn:balboa?mapPoint(-10,14.886):mapPoint(21,39.573)}
}

// Choose a view over the water for a tapped destination. Manual steering
// and the rotate button keep the camera fully in the player's hands.
export function shoreAngle(id){
  if(id==='clockHouse')return Math.PI-.197
  if(id==='canal')return -1.479
  if(id==='taffy')return -.233
  if(id==='kitchen')return .278
  if(id==='funZone'||id==='pavilion')return Math.PI+.107
  if(id==='balboaPier')return -.267
}

export function harborGuide(s){
  if(s.landing==='balboa'){
    if(!s.taffy)return ['newport','taffy','Try saltwater taffy']
    if(!s.earlyClub)return ['newport','clockHouse','Walk to the clock house']
    if(!s.lockWatch)return ['newport','canal','Find the Grand Canal']
  }else if(s.landing==='peninsula'){
    if(!s.bayWheel)return ['newport','funZone','Ride the bay wheel']
    if(!s.pavilion)return ['newport','pavilion','Visit the pavilion']
    return ['newport','balboaPier','Fish off the pier']
  }
  return ['newport','duffy','Board the Duffy']
}

export function visitBalboa(id,{s,close,mark,panel,travel,fish,rides}){
  const visit=to=>()=>travel('newport',to)
  const back=['Back to the Duffy',visit('duffy')]
  if(id==='kitchen'){
    return panel('The candy kitchen','<p>Two people in white aprons are hauling on opposite ends of a rope of candy. One offers you a pair of gloves. “Take my end for a minute?”</p>',
      [['Pull and fold',()=>{
        mark('taffyPull')
        panel('One more pull','<p>The orange ribbon turns almost white. Thousands of tiny air pockets. “That’s what makes it soft. Here, try the batch you made.”</p>',
          [['Taste it warm',()=>{s.saltwater='orange';mark('taffy');close()}],['Visit the shop across the street',visit('taffy')]])
      }],['Try a piece at the shop',visit('taffy')],['Keep walking',close]])
  }
  if(id==='taffy'){
    function taste(flavor){
      s.saltwater=flavor
      mark('taffy')
      const line=flavor==='orange'?'For a second you’re on the back seat of a car. Your mother is peeling an orange in the front.':'The first bite is cool. Then you remember where you left your bike in the summer of 2014.'
      panel('A taste of home','<p>'+line+'</p><p>The woman at the counter wraps a second piece. “That one’s for whoever you sit next to.”</p>',
        [['Walk to the clock house',visit('clockHouse')],['Stay on Marine Avenue',close],back])
    }
    return panel('Saltwater Taffy','<p>A striped ribbon of candy stretches and folds behind the glass. Somebody has written the date of the first batch on the wall. 1931.</p>',
      [['Try orange cream',()=>taste('orange')],['Try peppermint',()=>taste('mint')],['Keep walking',close]])
  }
  if(id==='clockHouse'){
    function pour(){
      const line=s.saltwater?'You split the last piece of taffy. Your new friend smooths out the wrapper and folds it into a tiny boat.':'Someone slides a cup of tea toward you. Nobody asks what you used to do for a living.'
      delete s.saltwater
      mark('earlyClub')
      panel('The morning club','<p>'+line+'</p><p>“Come back tomorrow. Your turn to put the chairs out.”</p>',
        [['Walk down to the canal',visit('canal')],['Watch the harbor',close],back])
    }
    return panel('The clock house','<p>Every day someone puts out chairs by the clock house. There’s a little card on each table. “If you’re new, please join us.”</p>',
      [[s.saltwater?'Share the other piece':'Pull up a chair',pour],['Walk back to the shops',visit('taffy')],back])
  }
  if(id==='canal'){
    mark('lockWatch')
    return panel('The Grand Canal','<p>It looks like a street between two rows of houses. Then a boat sails down it, close enough to hear the people aboard deciding what to make for dinner.</p>',
      [back,['Stay by the water',close]])
  }
  if(id==='funZone')return rides.bayWheel()
  if(id==='pavilion'){
    mark('pavilion')
    return panel('The pavilion','<p>An old couple is teaching the afternoon dance class. The man catches you counting steps under your breath. “Don’t worry. You’re allowed to make up a few.”</p>',
      [['Join the class',()=>{s.ride=false;mark('danceClass');close()}],['Walk out to the pier',visit('balboaPier')],back])
  }
  if(id==='balboaPier')return panel('Balboa Pier','<p>A row of anglers has been keeping a tally of fish since sunrise. They measure each one, draw it in a notebook and let it go.</p>',
    [['Cast a line',fish],['Back to the Fun Zone',visit('funZone')],back])
}
