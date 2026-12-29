import {sculpture,fixture} from './cast.js'

// Extra shapes are built once at human scale (one figure is 180 units tall).
// The equipment is a separate instance batch per shape, so the other walkers
// don't pay the vertex cost. New variants use the walker’s existing seed.
const paper='#fff0cf',ink='#2d2231',navy='#1f3c5e',coral='#ea4a35',gold='#ffbf33',teal='#10a99f'
const sides=[-1,1]

function pup({oval:o,line,part,polish}){
  // A small dog trotting on the outside of its person's lane.
  const coat='#c9782f',chest='#ffe3b8',ear='#823a21'
  part(1)
  o(coat,0,28,-3,14.2,14,22.5,0,0,0,.9)
  o(chest,0,26,10,12.6,14.4,13)
  o(coat,0,37,11,12.4,12,11)
  line(coral,3.7,[0,41,1],[11.6,40,8],[11.8,37.4,17],[0,35,24],[-11.8,37.4,17],[-11.6,40,8],[0,41,1])
  o(gold,.6,32.4,26.4,4.3,4.5,2.3)
  part(2)
  o(coat,0,52,14,18.6,16.8,15.8,0,0,0,.92)
  o(chest,0,47,26,9.4,6.8,7)
  o('#ff7b82',.8,41.4,30,3.7,5,2,-.1,0,-.25)
  for(const s of sides){
    o(ear,s*17.4,50,11.4,5.6,13.4,8,s*.27,.114*s,.108)
    o(chest,s*4,46.6,29,5,4.4,5)
    o(chest,s*7.7,61.4,25.6,3.4,1.8,1.7,-s*(s>0?.4:.2))
    polish(1)
    o(ink,s*7.9,53.6,28,3.1,3.6,2.3,0,s*.3)
    polish(0)
  }
  polish(1)
  o(ink,0,50.6,34,4.5,3.4,3)
  polish(0)
  part(3)
  line(coat,4.6,[0,31,-21],[0,37,-29],[0,45,-33])
  o(chest,0,48,-33.4,5.2,6.8,5.4,0,0,-.2)
  for(const a of sides)for(const s of sides){
    const x=s*7.8,z=a>0?12:-15
    part(a>0?4:5)
    o(coat,x,17,z,5.8,13,6.4)
    o(chest,x,4,z+1.7,6.2,4.1,7.3,0,0,0,.86)
  }
  part(6)
  line(navy,1.25,[34,92,28],[43,64,30],[58,44,40],[73,40,54])
}
function skate({oval:o,line,part}){
  // A longboard. The wheels and trucks stay on the pavement under the lean.
  part(7)
  o(gold,0,7.7,0,16.2,2.2,56,0,0,0,.7)
  o(teal,0,9.4,0,15.6,2.3,55.4,0,0,0,.7)
  // Two rolled stripes pressed into the grip.
  for(const z of [-31,31])line(coral,1.15,[-13,11.1,z],[0,11.4,z+1],[13,11.1,z])
  for(const j of sides){
    const z=36*j
    line(ink,2.3,[-11,5.2,z],[0,5.3,z],[11,5.2,z])
    for(const k of sides){
      o(coral,k*12,5.2,z,4.4,5.4,5.4,0,0,0,.82)
      o(paper,k*16,5.2,z,1.5,2.3,2.3)
    }
  }
}
function surf({oval:o,line,part}){
  part(8)
  o(gold,32.4,95.8,7,5.2,29.4,114,0,0,-.079,.86)
  o(teal,35,96,7,4.6,26,110,0,0,-.079,.86)
  line(paper,2.1,[39.6,104,-92],[40.6,97,5],[39.6,89,104])
  o(coral,41,94,-76,12,3.2,11,0,.324)
  // A sun squashed onto the nose.
  o(coral,38.6,91,70,2.4,12,12)
  o(gold,40.4,91,70,1.8,8,8)
}
function balloon({oval:o,line,part,polish}){
  for(let j=0;j<3;j++){
    const x=36+(j-1)*27,z=36+(j===1?-14:1),y=j===1?266:228+j*5
    const color=[coral,gold,teal][j]
    part(9)
    line(paper,.62,[32,117,39],[(x+32)*.5,(117+y)*.5,(z+39)*.5],[x,y-20,z])
    part(10+j)
    o(color,x,y,z,20,23.6,19.6,.08*(j-1))
    o(color,x,y-24.5,z,4.4,3.1,4.2)
    o(paper,x-8,y+10,z+15.4,3.1,5.6,2.4,.35)
  }
}

// The two counter souvenirs share a grip in the raised right hand.
function banana({oval:o,line,part}){
  part(14)
  line('#e6bd80',2.1,[28,115,38],[28,139,38])
  line(gold,6.3,[28.6,138,38],[27,147,38],[28.4,157,38])
  // A thick chocolate coat with a drip, then sprinkles pushed in.
  o('#6e2c22',27.8,154.6,38,7.9,9.6,7.8,.12)
  o('#6e2c22',30.4,146.8,42,2.5,5,2.3)
  for(let i=0;i<9;i++){
    const a=i*2.32,y=149+i*1.25,r=7.7*Math.sqrt(1-((y-154.6)/11)**2)
    o([paper,'#ff799b','#5ad1c2'][i%3],27.8+Math.cos(a)*r,y,38+Math.sin(a)*r,1.05,2.1,1.05,i,0,i*1.7)
  }
}
function pennant({oval:o,line,part}){
  part(14)
  line('#e6bd80',1.8,[28,114,38],[28,184,38])
  o(gold,28,186,38,4.1,4,4.1)
  // Fat pats squeezed together make a flag that flutters at its free end.
  for(let i=0;i<6;i++)o([teal,paper,coral][i%3],32.6+i*5.1,169,39+Math.sin(i*.9)*2.6,4.3,14.2-i*2,2.5,i%2?.05:-.06,0,0,.8)
}
function bib({form,oval:o,part}){
  // A sash for the running club, a unit ring that every belly stretches to
  // fit. The mint ground rings travel in the same batch.
  part(15)
  form('#fff3d6',0,0,.8,[[-7,29.5],[-6,32],[6,32],[7,29.5]])
  form('#10b8aa',0,0,.8,[[-3.4,31],[-2.6,33],[2.6,33],[3.4,31]])
  part(16)
  form('#82ffde',0,0,1,[[2.4,46.1],[2.4,42.768]])
}
function blade({oval:o,line,part}){
  part(13)
  line('#e6bd80',3.2,[0,0,0],[0,-160,0])
  line(coral,4.4,[-7,0,0],[7,0,0])
  o(teal,0,-176,0,14,27,4.4,0,0,0,.84)
  o(gold,0,-188,2.6,11,3.2,2.6)
}

// A fat roll for a windy day. Like the sash it is a ring that fits anyone.
function scarf({form,line,oval:o,part}){
  part(17)
  form(paper,0,0,1,[[-6,28.5],[-5,32.4],[0,34],[5,32.4],[6,28.5]])
  part(18)
  o(paper,15,-3,31,6.4,6.6,5)
  line(paper,5.4,[15,-3,31],[17,-13,34.5],[18.4,-24,34.5],[19.4,-36,34])
}
// Rain on the ground and what comes up when somebody lands in it.
function splash({oval:o,part,polish}){
  const water='#8cc7e6'
  part(20);polish(1)
  o(water,0,.6,4,52,1.1,40)
  part(21)
  for(let i=0;i<9;i++){
    const a=i*.698,r=34+i%3*7
    o(water,Math.cos(a)*r,3,Math.sin(a)*r,2.4+i%2,3.6+i%3,2.4+i%2)
  }
  polish(0)
}

export const equipment={pup,skate,surf,balloon,blade,banana,pennant,bib,scarf,splash}
export function makeGear(key,far){
  const m=sculpture(far?900:50)
  equipment[key](m)
  return m.finish()
}

// Foreground hands have individual poses. Use the same banana as the
// crowd, centered at the grip so the wrist can move during conversation.
let treatShape
export function carryTreat(actor,visible){
  const d=actor.userData
  if(visible&&!d.treat){
    treatShape??=makeGear('banana').translate(-28,-125,-38)
    actor.children[0].add(d.treat=fixture(treatShape,'hand',d.uniforms,[0,1,1,1]))
  }
  if(d.treat)d.treat.visible=!!visible
}
export function showTreat(actor,state,p,hero,busy=false){
  const held=p===hero?state.frozenBanana:p.friend&&state.snackFor?.id===p.friend.id&&state.snackFor.until>state.minutes
  carryTreat(actor,!busy&&held)
}
