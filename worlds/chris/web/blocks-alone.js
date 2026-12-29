// One block by itself with no game running, for pictures of the blocks.
//   await loadBlocks(); const b = alone('beach cottage', { color: 'red' })
//   scene.add(b.group); each frame: b.tick(camera, dt); when done: b.close()
import * as T from './vendor/three.js'
import {clay} from '../../../shared/clay.js'
import {blocksFor,loadBlocks,blockList} from './blocks.js'
import {natureFor} from './land-nature.js'
import {streetFor} from './land-street.js'
import {realFor} from './land-real.js'
import {release} from './land-host.js'
import {weather} from './weather.js'
import {evening} from './daylight.js'

export {loadBlocks,blockList}
export function alone(name,options={},{minutes=720}={}){
  const group=new T.Group(),root=new T.Group(),planted=new T.Group(),none=()=>()=>{}
  group.add(root,planted)
  const clock={minutes,get night(){return evening.nightfall.value},gold:0}
  const nature=natureFor({root,planted}),street=streetFor({land:'blocks',root,planted,solid:none})
  const tools={T,scene:root,clay,nature:nature.api,street:street.api,real:realFor('blocks'),weather,clock,hero:{position:new T.Vector3(0,0,9),go(){}},
    passport:{bag:[]},solid:none,use:none,touch:none,every:none,say(){},give(){},page(){},view(){},sky(){},person:()=>null,crowd:none}
  const blocks=blocksFor({root,planted,tools,solid:none,use:none})
  tools.blocks=blocks.api
  const thing=blocks.api.add(name,0,0,options)
  let time=0
  function tick(camera,dt=.016){
    time+=dt
    nature.tick(dt,camera.position);street.tick(camera,time,dt);blocks.tick(camera,dt,time,clock)
  }
  const camera=new T.PerspectiveCamera();camera.position.set(0,2,8);camera.updateMatrixWorld()
  tick(camera,1)
  return {group,thing,tick,close(){blocks.clear();street.clear();nature.clear();release(root);group.removeFromParent()}}
}
