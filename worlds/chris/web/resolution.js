// The color pass runs at the full size of the canvas even when the scene
// is already capped in lens.js. Bound both on high-density desktop displays.
const budget=2400000
const steps=[1,.875,.75]
export function pixelRatio(width,height,density,step=0){
  const base=Math.min(density,1.5,Math.sqrt(budget/Math.max(1,width*height)))
  // A small screen at 1x is already cheap. Preserve at least a CSS pixel
  // per sample on phone-sized surfaces.
  const floor=Math.min(1,Math.sqrt(460800/Math.max(1,width*height)))
  return Math.min(base,Math.max(floor,base*steps[step]))
}

// Look only at frames requested by play. A menu pause or one slow scene
// load must not lower the resolution. Leave extra time before stepping back
// up to avoid reallocating the depth and color buffers in a busy street.
export function framePacing(){
  let step=0,last,frames=0,elapsed=0,late=0
  function reset(){
    frames=elapsed=late=0
  }
  return function sample(now){
    const interval=now-last
    if(interval<4)return step
    last=now
    if(!(interval<=200)){
      reset()
      return step
    }
    frames++
    elapsed+=interval
    if(interval>37)late++
    if(elapsed>=1400&&frames>=12&&late>frames*.54){
      step=Math.min(steps.length-1,step+1)
      reset()
    }else if(elapsed>=5400){
      if(elapsed/frames<22&&late<frames*.045)step=Math.max(0,step-1)
      reset()
    }
    return step
  }
}
