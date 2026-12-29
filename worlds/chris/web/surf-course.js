// Lane offsets are measured from the crest. A course takes sixteen
// seconds. Every gate can be reached on a touch screen with a single drag.
export const surfDuration=16
export const buoys=[0,-2.58,2.38,1.73,-2.49,.41,2.186].map((lane,i)=>({lane,time:(i+1)*2.113}))
export const surfStart=-13.458, surfSpeed=4.172
export const surfX=t=>surfStart+t*surfSpeed
export const halfGate=1.613
export const trackWidth=3.648
export function surfRun(){
  return {t:0,lane:0,aim:0,lean:0,score:0,next:0,passed:[],finished:false}
}
export function steer(run,dt){
  if(run.finished)return
  run.t=Math.min(run.t+dt,surfDuration)
  const turn=Math.min(trackWidth,Math.max(-trackWidth,run.aim))-run.lane
  const ease=1-Math.exp(-dt*5.7)
  run.lane+=Math.max(-dt*6.7,Math.min(dt*6.7,turn*ease))
  run.lean+=(Math.max(-1,Math.min(1,turn))-.126*run.lane-run.lean)*ease
  const gate=buoys[run.next]
  if(gate&&run.t>=gate.time){
    const across=Math.abs(run.lane-gate.lane)<halfGate
    if(across)run.score++
    run.passed.push(across)
    run.next++
  }
  run.finished=run.t>=surfDuration
}
