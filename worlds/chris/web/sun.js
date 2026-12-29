import * as T from './vendor/three.js'

// The sun and the time of day, shared by the sky, the water and every surface.
// It stands alone so those files never have to import each other in a circle.
// Materials and citizens share this world-space direction. The renderer
// updates the vector only when a sun or a camera district changes.
export const sunlight=new T.Vector3(-.81,.84,.47).normalize()
export const evening={afterglow:{value:0},nightfall:{value:0}}

// A short blue hour on either side of the night. The interpolation is
// continuous through midnight and tied to the saved game clock.
export function sunPhase(minutes){
  const hour=(minutes%1440)/60
  const f=hour<12?24-hour:hour
  const night=T.MathUtils.smoothstep(f,18.65,20.2)
  const gold=T.MathUtils.smoothstep(f,16.38,18.49)*(1-night)
  return {gold,night}
}
