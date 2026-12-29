// The spot in the pictures of ground, weather and time of day. make.mjs shows it in its own
// browser, in the place of Chris Land's build.js. No land uses this file.
export const look={}
export function build({blocks,land,nature,view,weather}){
  land.ground('meadow')
  blocks.add('beach cottage',-7.5,-9,{turn:.45,color:'#d9a441'})
  nature.tree('oak',7.5,-13,{size:1.15})
  nature.tree('birch',11,-5,{size:.75})
  nature.rock(.8,4.2,-3.2);nature.rock(.45,5.2,-2.6)
  nature.flowers(5.6,-4.6,1.3)
  blocks.add('bench',2.2,-7.6,{turn:-.3})
  blocks.add('street lamp',-1.2,-6)
  view(camera=>{camera.position.set(1.5,2.6,9.5);camera.lookAt(0,2.2,-10)})
  // For make.mjs to change what is seen.
  globalThis.library={land,weather}
}
