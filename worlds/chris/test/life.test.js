import test from 'node:test'
import assert from 'node:assert/strict'
import {readPlan,proposal,newportWorld,metres,boardwalkStart} from '../web/neighborhood.js'
import {morningClub,morningRoute} from '../web/run-club.js'
import {bringFriend,keepPace} from '../web/walking.js'
import {xy,distance} from '../web/world.js'
import {westStories} from '../web/postcards.js'
import {streetGuide} from '../web/story.js'
import {harborHour} from '../web/day-clock.js'
import {dockGathering,harborCrowd,townCrowd,plazaCrowd,promenade,streetClock,theaterCrowd,pauseWalker,resumeWalker} from '../web/street-life.js'
import {clearance} from '../web/boulevard.js'
import {surfRun,steer,buoys} from '../web/surf-course.js'
import {firstName,thought,readGuests,readContacts,visitorRecord,meetLocals,rideParty} from '../web/locals.js'
import {stops} from '../web/region.js'

test('Newport has more than ten times its original fourteen background walkers and a separate harbor crowd',()=>{
  const residents=townCrowd(readPlan())
  const visitors=harborCrowd()
  const mainland=residents.concat(dockGathering('market'))
  assert.ok(mainland.filter(p=>p.route&&!p.route.counter).length>=140)
  assert.ok(visitors.some(p=>p.section==='island'&&p.pose==='wave'))
  assert.ok(visitors.some(p=>p.section==='peninsula'&&p.pose==='sit'))
  assert.equal(new Set(residents.map(p=>p.id)).size,residents.length)
  assert.ok(plazaCrowd('coast',true).length>=50)
  assert.ok(plazaCrowd('metro',false).length>=60)
  assert.ok(plazaCrowd('vegas',false).some(p=>p.pose==='dance'))
  const all=mainland.concat(visitors)
  for(const key of Object.keys(stops)){
    if(key==='newport')continue
    const plaza=plazaCrowd(key,false)
    assert.ok(plaza.length>=10)
    all.push(...plaza)
  }
  assert.equal(new Set(all.map(p=>p.id)).size,all.length)
})

test('the preview attracts the right people and leaves unrelated street journeys intact',()=>{
  const plan=readPlan(),before=townCrowd(plan),after=townCrowd(proposal(plan,3,'grove'))
  assert.ok(after.filter(p=>p.lot===2).length>before.filter(p=>p.lot===2).length)
  assert.ok(after.some(p=>p.lot===2&&p.role==='juice'))
  assert.ok(after.some(p=>p.lot===3&&p.role==='citrus'))
  const a=before.find(p=>p.route),b=after.find(p=>p.id===a.id)
  assert.deepEqual(promenade(a,18.5),promenade(b,18.5))
  assert.ok(theaterCrowd(16).length>20)
  assert.ok(plazaCrowd('metro',false,true).length>plazaCrowd('metro',false,false).length)
})

test('street clocks change arrivals by time while keeping walking pairs together through a chat',()=>{
  const clock=streetClock()
  const street=townCrowd(readPlan())
  const a=street.find(p=>p.route?.pair)
  const b=street.find(p=>p.id===a.route.pair.right)
  const afternoon=clock(0,960)
  const start=promenade(a,0,true,afternoon).x
  const before=clock(.1,1172)
  const evening=promenade(a,.1,false,before).x
  assert.ok(Math.abs(start-evening)>1)
  const arriving=streetClock()
  assert.ok(Math.abs(promenade(a,0,false,arriving(0,1172)).x-evening)<.001)
  pauseWalker(a,.1)
  const hold=clock(10.1,1172)
  assert.equal(hold,before)
  assert.equal(promenade(a,10.1,false,hold).x,evening)
  assert.ok(Math.abs(promenade(b,10.1,false,hold).x-evening)<.31)
  resumeWalker(a,10.1)
  assert.equal(promenade(a,10.1,false,hold).x,evening)
  const morning=streetClock()(0,570)
  for(const p of street){
    if(!p.route)continue
    promenade(p,0,false,morning)
    const {counter,ax,az,dx,dz}=p.route
    if(counter)assert.ok(Math.abs(p.x)<16&&p.z< -60&&p.z> -65)
    else{
      const progress=((p.x-ax)*dx+(p.z-az)*dz)/(dx*dx+dz*dz)
      assert.ok(progress>=-.00001&&progress<=1.00001)
    }
    assert.ok(p.pace>=0&&p.pace<=1)
  }
})

test('a conversation pauses just one walker, who can resume in place',()=>{
  const p=townCrowd(readPlan()).find(a=>a.route)
  const start={...promenade(p,2)}
  p.held=2
  promenade(p,40)
  assert.equal(p.x,start.x)
  delete p.held
  p.delay=38
  promenade(p,40)
  assert.equal(p.z,start.z)
  assert.ok(Math.abs(p.x-promenade(p,41).x)>.1)
})

test('a shuttle predicts crossings in its own lane and gives way in either direction',()=>{
  const car={x:0,z:1.34,speed:8,sign:1,half:3.17}
  assert.ok(clearance(car,{x:7,z:1.3})<3)
  assert.ok(clearance(car,{x:14,z:5,vz:-1.5})<10)
  assert.equal(clearance(car,{x:14,z:5,vz:1.5}),Infinity)
  assert.equal(clearance(car,{x:-8,z:1.3}),Infinity)
  assert.ok(clearance({...car,sign:-1},{x:-8,z:1.3})<4)
  assert.equal(clearance(car,{x:8,z:4.2}),Infinity)
})

test('Duffy guests keep appearance and personal stories across saves, with only three places',()=>{
  const visitors=townCrowd(readPlan()).slice(0,4)
  const records=visitors.map(p=>visitorRecord(p,'newport'))
  const restored=readGuests(JSON.parse(JSON.stringify([null,records[0],...records])))
  assert.deepEqual(restored,records.slice(0,3))
  assert.equal(firstName(restored[0]),firstName(visitors[0]))
  assert.equal(thought(restored[1]),thought(visitors[1]))
  assert.deepEqual(readGuests([{...records[0],shade:1}]),[])
  assert.equal(readGuests([{...records[0],world:'missing'}])[0].world,'chris')
})

test('a remembered neighbor can join a Duffy trip after reload without being in the current district',()=>{
  const visits=townCrowd(readPlan()).slice(0,26).map(p=>visitorRecord(p,'newport'))
  const contacts=readContacts(JSON.parse(JSON.stringify([null,visits[0],...visits])))
  assert.deepEqual(contacts,visits.slice(0,24))
  const s={world:'newport',guests:[],contacts}
  let options
  const panel=(_,body,choices)=>{options=choices}
  const locals=meetLocals({s,panel,save(){},chime(){},close(){}})
  locals.contacts()
  options[6][1]()
  options.find(([label])=>label==='Invite on a Duffy ride')[1]()
  assert.deepEqual(s.guests,[visits[6]])
  assert.deepEqual(s.contacts[0],visits[6])
  assert.equal(s.contacts.length,24)
})

test('the Malibu course can be steered through every gate and brings six more spectators back',()=>{
  const run=surfRun(),straight=surfRun()
  for(let i=0;i<240;i++){
    run.aim=buoys[run.next]?.lane??0
    steer(run,.075)
    steer(straight,.075)
  }
  assert.ok(run.finished&&straight.finished)
  assert.equal(run.score,buoys.length)
  assert.equal(straight.score,2)
  const quiet=plazaCrowd('malibu',true),busy=plazaCrowd('malibu',true,true)
  assert.equal(busy.length,quiet.length+6)
  assert.ok(busy.slice(-6).every(p=>p.pose==='dance'||p.pose==='wave'))
})

test('daylight changes the crowd without reusing a resident identity or putting the audience beyond the pier',()=>{
  assert.equal(harborHour(570),'running')
  assert.equal(harborHour(960),'market')
  assert.equal(harborHour(1230),'lights')
  assert.equal(harborHour(1440+126),'lights')
  const night=dockGathering('lights',true)
  assert.ok(night.some(p=>p.pose==='dance'))
  for(const p of night.filter(p=>p.section==='island')){
    assert.ok(p.x>=-34.49&&p.x<=9.67)
    assert.ok(p.z>=-23.97&&p.z<=-20.33)
  }
  const all=[...townCrowd(readPlan()),...harborCrowd(),...dockGathering('running'),...dockGathering('market'),...night]
  assert.equal(new Set(all.map(p=>p.id)).size,all.length)
})

test('the morning run borrows three real runners, waits for detours and follows a clear route',()=>{
  const {places,ground}=newportWorld(readPlan())
  const start=xy(places.find(p=>p.id==='morning'))
  assert.ok(distance(start,boardwalkStart('morning'))<72)
  assert.deepEqual(streetGuide({world:'newport',minutes:570}),['newport','morning','Join the morning run'])
  assert.notEqual(streetGuide({world:'newport',minutes:570,morningRun:true})[1],'morning')
  const roster=dockGathering('running')
  const captain=visitorRecord(roster[2],'newport')
  const friend=morningClub().members[0]
  const group=morningClub(captain,friend)
  assert.equal(group.members[0].id,captain.id)
  assert.equal(group.members.length,3)
  assert.equal(group.ids.size,3)
  assert.ok(!group.ids.has(friend.id))
  for(const id of group.ids)assert.ok(roster.some(p=>p.id===id))
  let last=start
  group.follow(...metres(start),0)
  assert.equal(morningRoute.length,3)
  for(const point of morningRoute){
    assert.ok(ground.clear(last,point))
    group.follow(...metres(point),.05)
    assert.ok(group.members.every(p=>p.pose==='jog'&&p.pace>0))
    last=point
  }
  for(let step=0;step<240;step++)group.follow(72,-113,.05)
  for(const p of group.members){
    assert.equal(p.pose,'wait')
    assert.ok(p.pace<.001&&Number.isFinite(p.angle))
    assert.ok(p.x<17&&p.z>-65&&p.z< -61)
  }
})

test('morning run leaders take turns unless a particular runner invites Robin',()=>{
  const s={world:'newport',minutes:570,contacts:[]}
  let line
  const leaders=[],stories=new Set()
  const locals=meetLocals({s,city:{greet(){}},say:(_name,_sprite,text)=>{line=text},
    save(){},mark:key=>{s[key]=true}})
  for(let i=0;i<5;i++){
    const leader=morningClub(null,null,s.contacts).members[0]
    locals.finishRun(leader)
    leaders.push(leader.id)
    stories.add(line)
  }
  assert.ok(s.morningRun)
  assert.equal(stories.size,5)
  assert.equal(new Set(leaders.slice(0,4)).size,4)
  assert.equal(leaders[4],leaders[0])
  assert.equal(morningClub(s.contacts[0],null,s.contacts).members[0].id,leaders[0])
})

test('a morning run ends with the same person, a chance to share a snack and a walk together',()=>{
  const s={world:'newport',minutes:575,contacts:[],frozenBanana:true}
  const runner=morningClub().members[0]
  let choices,walking,partner
  const locals=meetLocals({s,city:{greet:p=>{partner=p}},say:(_name,sprite,_line,options)=>{
    assert.equal(sprite,-1)
    choices=options
  },save(){},chime(){},mark:id=>{s[id]=true},joinWalk:(friend,p)=>{walking=friend;assert.equal(p,runner)}})
  locals.finishRun(runner)
  assert.equal(partner,runner)
  assert.deepEqual(readContacts(s.contacts),[visitorRecord(runner,'newport')])
  const select=label=>choices.find(([text])=>label===text)[1]()
  select('Share a frozen banana')
  assert.equal(s.snackFor.id,runner.id)
  select('Walk with me')
  assert.equal(walking.id,runner.id)
  assert.equal(s.contacts.length,1)
})

test('a walking companion can pass on the narrow Duffy landing and be dismissed without changing the crew',()=>{
  const town=newportWorld(readPlan()),hero={x:715.5,y:823,moving:false}
  const [one,two]=townCrowd(readPlan()).slice(0,2).map(p=>visitorRecord(p,'newport'))
  const locals=town.people.slice()
  bringFriend(town,hero,locals,one,[715.5,882])
  const p=locals.at(-1)
  const move=(person,[x,y],speed,dt)=>{
    const d=Math.hypot(x-person.x,y-person.y),k=d?Math.min(1,dt*speed/d):1
    person.x+=(x-person.x)*k;person.y+=(y-person.y)*k
    return k===1
  }
  for(let i=0;i<20;i++){
    keepPace(p,town,hero,locals,i/20,.05,325,move)
    assert.ok(distance(town.ground.project(xy(p)),xy(p))<.001)
    assert.ok(distance(xy(p),xy(hero))>45)
  }
  assert.ok(p.x-hero.x>78)
  bringFriend(town,hero,locals,two)
  assert.equal(locals.filter(p=>p.friend).length,1)
  assert.equal(locals.at(-1).friend.id,two.id)
  bringFriend(town,hero,locals,null)
  assert.deepEqual(locals,town.people)
})

test('volunteers and stargazers join the existing crowd at the four inland stops',()=>{
  for(const id of ['pasadena','bernardino','barstow','baker']){
    const before=plazaCrowd(id,false),after=plazaCrowd(id,false,true)
    assert.ok(after.length>=before.length+8)
    assert.equal(new Set(after.map(p=>p.id)).size,after.length)
    assert.deepEqual(after.slice(0,before.length),before)
  }
})


test('a walking companion can share a park ride without being counted twice or taking a Duffy reservation',()=>{
  const [a,b,c,d]=townCrowd(readPlan()).slice(0,4).map(p=>visitorRecord(p,'newport'))
  const guests=[a,b,c]
  assert.deepEqual(rideParty({guests,walkWith:{...c}}),[c,a,b])
  assert.deepEqual(rideParty({guests,walkWith:d}),[d,a,b,c])
  assert.deepEqual(rideParty({walkWith:a}),[a])
  assert.deepEqual(rideParty({guests}),[a,b,c])
  assert.deepEqual(guests,[a,b,c])
})

test('the loading area stays clear of the moving Sunwheel gondolas',()=>{
  const plaza=plazaCrowd('anaheim',false)
  const deck=plaza.filter(p=>p.z<0&&p.x<-10)
  assert.ok(deck.some(p=>p.pose==='wave'))
  for(const p of deck){
    for(const t of [0,1,3,5,7,11]){
      promenade(p,t)
      assert.ok(Math.abs(p.x+17)>6||Math.abs(p.z+5.912)>1.6)
    }
  }
})

test('a walking pair stops together, resumes in place and leaves passersby moving',()=>{
  const people=townCrowd(readPlan())
  const a=people.find(p=>p.route?.pair)
  const b=people.find(p=>p.id===a.route.pair.right)
  const other=people[0]
  assert.equal(a.route.pair,b.route.pair)
  const sample=t=>[a,b,other].map(p=>{
    const {x,z}=promenade(p,t)
    return [x,z]
  })
  const start=sample(3)
  assert.ok(distance(start[0],start[1])<1.62)
  pauseWalker(a,3)
  pauseWalker(a,5)
  const held=sample(12)
  assert.deepEqual(held.slice(0,2),start.slice(0,2))
  assert.notDeepEqual(held[2],start[2])
  resumeWalker(a,12)
  resumeWalker(b,12)
  assert.deepEqual(sample(12),held)
  const moving=sample(13)
  assert.notDeepEqual(moving[0],held[0])
  assert.notDeepEqual(moving[1],held[1])
})

test('boardwalk lines take turns at both windows and carry the correct item away',()=>{
  const daily=townCrowd(readPlan())
  const market=dockGathering('market')
  for(const side of [-1,1])for(const busy of [false,true]){
    const queue=(busy?daily.concat(market):daily).filter(p=>p.route?.counter===side)
    assert.equal(queue.length,busy?7:3)
    const line={},served=new Set(),held=new Set()
    const host=daily.find(p=>p.station?.counter===side)
    assert.ok(host)
    host.station.line=line
    for(const p of queue)p.route.line=line
    const duration=side>0?4.73:5.24
    const prop=side>0?'banana':'pennant'
    for(let j=0;j<queue.length*20;j++){
      const t=j*duration/20
      promenade(host,t,busy)
      for(const p of queue){
        const {x,z,angle,pace,pose}=promenade(p,t,busy)
        assert.ok([x,z,angle,pace].every(Number.isFinite))
        assert.ok(x*side>7.55&&x*side<19&&z<=-60.78&&z>=-65)
        if(pose==='chat')served.add(p.id)
        if(pose===prop)held.add(p.id)
      }
      if(host.serve>.1){
        const matching=queue.filter(p=>p.serve>.1)
        assert.equal(matching.length,1)
        const guest=matching[0]
        assert.ok(Math.abs(guest.serve-host.serve)<1e-6)
        assert.deepEqual([guest.pose,host.pose].sort(),[prop,'offer'].sort())
        assert.ok(Math.abs(guest.x-host.x)<.7&&Math.abs(guest.z-host.z)<1.5)
      }
      for(const a of queue)for(const b of queue)if(a.id<b.id)
        assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.76)
    }
    assert.equal(served.size,queue.length)
    assert.deepEqual(held,served)
    const positions=t=>[host,...queue].map(p=>{
      const {x,z,serve,pose,angle}=promenade(p,t,busy)
      return [x,z,serve,pose,angle]
    })
    const start=positions(4)
    pauseWalker(queue[0],4)
    assert.deepEqual(positions(8),start)
    resumeWalker(queue[0],8)
    assert.deepEqual(positions(8),start)
  }
})

test('a boardwalk snack can be carried out, shared exactly once, and remembered after a reload',()=>{
  let options,toast,boat=false
  const s={world:'newport',contacts:[],guests:[],minutes:960}
  const show=(name,sprite,line,buttons)=>{options=buttons}
  const ui={s,city:{greet(){}},mark:key=>{s[key]=true},save(){},chime(){},close(){},say:show,
    notify:message=>{toast=message},duffy(){boat=true}}
  const take=name=>options.find(([label])=>label===name)[1]()
  const shore=westStories(ui)
  shore.banana()
  take('Take one to share')
  assert.ok(s.frozenBanana)
  assert.match(toast,/share/)
  const visitor=townCrowd(readPlan()).find(p=>p.role==='marina'&&p.pose==='chat')
  const locals=meetLocals(ui)
  locals.visit(visitor)
  take('Share a frozen banana')
  assert.equal(s.frozenBanana,false)
  assert.ok(visitor.offered)
  assert.ok(s.extraBanana)
  assert.deepEqual(s.snackFor,{id:visitor.id,until:968})
  const restored=readContacts(JSON.parse(JSON.stringify(s.contacts)))
  assert.equal(restored[0].id,visitor.id)
  locals.visit(visitor)
  assert.ok(!options.some(([label])=>label==='Share a frozen banana'))
  shore.banana()
  take('Take one aboard')
  assert.ok(boat&&s.frozenBanana)
  s.walkWith=restored[0]
  locals.companion({friend:s.walkWith,sprite:8})
  take('Share a frozen banana')
  assert.equal(s.frozenBanana,false)
  assert.equal(s.contacts.length,1)
})
