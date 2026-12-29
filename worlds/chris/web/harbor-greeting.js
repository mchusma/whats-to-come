// Pick the people who could see the Duffy when Robin raised a hand. Keep
// their identities through turns and camera cuts, even as a launch moves.
const handsFree=new Set(['walk','wait','chat','wave','sit'])
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function harborGreeting(start){
  const candidates=[],replies=new Map()
  let age=0,bow,collecting=true
  function begin(t,x,z){
    bow??={x,z}
    age=t-start
    for(const p of replies.values())p.lift=0
    return age<3
  }
  function interested(p){
    return collecting?handsFree.has(p.pose)&&p.section!=='ride'&&p.role!=='roof':replies.has(p.id)
  }
  function answer(p,x,z,screen){
    if(Math.abs(screen.x)>.94||screen.y<-.84||screen.y>.82||Math.abs(screen.z)>1)return 0
    if(collecting){
      const d=Math.hypot(bow.x-x,bow.z-z)
      if(d<3||d>39||z< -60.9||z>43)return 0
      // Skip the queues behind the two kiosks and the inland side of
      // Marine Avenue. The shops are between those people and the water.
      if(z< -55&&Math.abs(Math.abs(x)-10.6)<4.21)return 0
      if(p.section==='island'&&x<30&&z> -20&&z<8)return 0
      const score=d+Math.abs(screen.x)*7+p.seed*4
      candidates.push({id:p.id,score,seed:p.seed,x:screen.x,y:screen.y})
      return 0
    }
    const q=replies.get(p.id)
    if(!q)return 0
    const u=age-q.delay
    q.lift=smooth(u/.29)*smooth((1.58-u)/.34)
    q.x=screen.x
    q.y=screen.y
    return q.lift
  }
  function finish(w,h){
    if(collecting){
      collecting=false
      candidates.sort((a,b)=>a.score-b.score)
      // Prefer a bit of separation on screen over a whole boatload of
      // people waving at once. Shorter delays make it feel spontaneous.
      next:for(const q of candidates){
        for(const r of replies.values())if(Math.hypot((q.x-r.x)*w,(q.y-r.y)*h)<46)continue next
        q.delay=.28+.186*replies.size+.201*q.seed
        replies.set(q.id,q)
        if(replies.size===5)break
      }
      candidates.length=0
    }
    for(const p of replies.values())if(p.lift>.65)return true
    return false
  }
  // Three small glints make the gesture legible even on a narrow phone.
  function paint(c,w,h){
    c.save()
    c.lineCap='round'
    for(const q of replies.values()){
      if(!q.lift)continue
      const f=(age-q.delay)/1.58
      const x=w*(1+q.x)*.5,y=h*(1-q.y)*.5-5-9*f
      const size=4+5*f
      c.globalAlpha=q.lift*(1-f*f)
      c.beginPath()
      for(const a of [-.81,0,.81]){
        const dx=Math.sin(a)*size,dy=-Math.cos(a)*size
        c.moveTo(x+dx*.64,y+dy*.64)
        c.lineTo(x+dx*1.43,y+dy*1.43)
      }
      c.lineWidth=4;c.strokeStyle='#954215a3';c.stroke()
      c.lineWidth=2.4;c.strokeStyle='#fff5aa';c.stroke()
    }
    c.restore()
  }
  return {begin,interested,answer,finish,paint,get waving(){return age<1.63},get bow(){return bow}}
}
