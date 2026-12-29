// Two customers walk away from the window and circle back round the
// promenade while the rest move up one place. The afternoon market adds
// four slots at the back, leaving the regulars' identities untouched.
const tau=2*Math.PI
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function counterLine(person,side,market=false){
  const begin=market?3:0,end=market?7:3
  for(let slot=begin;slot<end;slot++){
    const p=person(side*(10.6+slot*1.17),-61.23,0,side>0?'banana':'club','wait',.315)
    p.route={counter:side,slot}
    p.gait=1.57
  }
}

// The two volunteers work behind the counter. Share the customer clock
// so a conversation can pause an exchange even halfway through a gesture.
export function counterHosts(person){
  for(const side of [-1,1]){
    const host=person(side*10.6+.617,-59.793,Math.PI,'host','chat',.376)
    host.station={counter:side}
    host.profile=side>0?1:5
    host.seed=side>0?.218:.788
    host.shade=side>0?.292:.053
    host.stature=.985
    host.width=1
  }
}

export function shopVisit(p,t,market){
  const {counter:side,slot=0}=p.station||p.route
  const n=market?7:3
  const service=side>0?4.73:5.24
  const age=((t/service+(side>0?.52:.08)-slot)%n+n)%n
  const order=side>0?'banana':'pennant'
  const stage=age%1
  const reach=smooth((stage-.319)/.164)*smooth((.631-stage)/.107)
  if(p.station){
    const turn=smooth((stage-.61)/.19)-smooth((stage-.8)/.199)
    p.angle=Math.PI-.108-.95*turn+.108*reach
    p.pose=stage<.51||stage>.862?order:stage<.631?'offer':'chat'
    p.serve=reach
    return p
  }
  p.serve=age<1?reach:0
  const facing=-side*1.5
  const gap=1.17
  const front=10.6, curb=-61.23
  if(age<.65){
    p.x=side*front;p.z=curb
    p.angle=facing*smooth((age-.56)/.09)
    p.pace=0
    p.pose=age<.31?'chat':age<.51?'offer':order
  }else if(age<2.65){
    // Leave on the free side of the window. At each end the tangent
    // points along the queue, so there's no about-face at the join.
    const u=(age-.65)*.5
    const span=(n-2)*gap,r=1.86+span*.168
    const a=tau*u,c=Math.cos(a),s=Math.sin(a)
    const dx=side*(span-tau*r*c),dz=-1.474*tau*s
    p.x=side*(front+span*u-r*s)
    p.z=curb-1.474*(1-c)
    p.angle=Math.atan2(dx,dz)
    p.pace=Math.min(1,Math.hypot(dx,dz)/(2*service*p.gait),u*33,(1-u)*33)
    p.pose=age>1.97?'walk':order
  }else{
    const step=Math.floor(age),u=(age-step-.65)/.35
    const index=n-step-smooth(u)
    p.x=side*(front+index*gap)
    p.z=curb+.086*Math.sin(tau*index/(n-2))
    p.angle=facing*smooth(index*1.8)
    p.pace=u>0?.737*Math.sin(u*Math.PI):0
    p.pose=u>0?'walk':'wait'
  }
  return p
}
