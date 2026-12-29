import {mainOf,stopOf,stops,placed} from './region.js'

// Each person's name, clothes, interest and favorite place survive a reload.
// Both the crew and recent conversations store small records, never scene objects.
const names=['Luz','Yuri','Theo','Rae','Noor','Isa','Max','Jordan','Gabi','Sal','Ren','Devi','Alex','Micah','Nico','Iris',
  'Jo','Asha','Charlie','Ari','Kris','Tess','Sage','Milo','Yuna','Hana','Kit','Val','Miles','Vic','Noel','River',
  'Toni','Lou','Skye','Taylor','Cam','Nat','June','Andi','Jun','Sid','Frances','Marin','Fran','Yuki','Dani','Leo']
const surnames=['Cruz','Morales','Diaz','Park','Silva','Sato','Yu','Singh','Bell','West','Santos','Nakamura',
  'Nguyen','Ortiz','Nolan','Patel','Flores','Kim','Ali','Brooks','Jones','Chen','Reyes','Davis','Ruiz']
const at=(a,i)=>a[i%a.length]
export const firstName=p=>at(names,p.id+Math.floor(p.id/89)*13)
export const fullName=p=>firstName(p)+' '+at(surnames,Math.floor(p.id/names.length)*3+p.id*17)

const here={
  newport:'Know how to tell when the ferry’s coming? Everybody on that side starts folding up their chairs.',
  chris:'You can see all the roads from here. I like to pick one without looking at the sign.',
  harrison:'I walked over this morning to see what’s new. There’s always something new.',
  vivian:'I came to see what she’s making. I ended up staying all day.',
  holden:'My shoes are full of grass. Worth it.',
  cole:'I took the long way around the island. This is my favorite stretch.'
}
const introductions={
  promenade:'I bring a book down here every day. I’ve been on the same page since Tuesday.',
  bridge:'I like to time it so a sail passes right under my feet.',
  avenue:'The last of the old cottage names are painted under the eaves. My favorite is Just Visiting.',
  beach:'I’ve been leaving my shoes with a different lifeguard every day. It’s a good way to learn names.',
  local:'This used to be my walk to work. Now I go the extra block to see what’s blooming.',
  painter:'Watch the shadow on the tower. It turns purple for seven minutes, just before the sun goes down.',
  angler:'I’ve been trying to draw the same fish for three days. He keeps turning around.',
  cafe:'Mira gets up before dawn to make the cinnamon doughnuts. She’ll save you one if you ask.',
  lantern:'My sister’s on the other side. If we blink our lights twice she’ll know it’s us.',
  candy:'I said one stick of taffy. They asked me how long.',
  roof:'My kitchen window faces the stairs. On Saturday mornings I pass pancakes straight through it.',
  ferry:'I count the bikes as they come off. Everybody tries to be the first one up the ramp.',
  banana:'Chocolate first. Then the peanuts. Then turn the banana before the whole thing slides off.',
  club:'My dad fell in love on that dock. He says he missed the ferry on purpose.',
  tide:'See that little nest under the rock? Yesterday there was nothing there.',
  music:'It’s the little pause before the last chord. That’s when everyone looks up from what they’re doing.',
  stage:'The first night here there were two of us on stage and three people in the crowd. I knew every face.',
  juice:'One of the trees next door makes pink juice. I save those oranges for the last glass.',
  market:'I keep trading recipes with the woman on the corner. Hers always start with “first, find a big table.”',
  seller:'I learned to stack oranges in a pyramid this morning. Only had to chase one down the street.',
  garden:'See the tiny holes in the leaves? The caterpillars found us.',
  citrus:'I pick a few extra for whoever’s passing. An orange tastes better when somebody hands it to you.',
  home:'I picked this place because of the steps. By the time the sun comes around there’s always someone to sit with.',
  marina:'I’ve seen that little striped boat go past three times and waved every time. We’re practically family.',
  pier:'I can tell who’s just come off the big wheel. They’re still holding hands.',
  runner:'I’m trying to see the whole island on foot. Today I got as far as that bench.'
}

const passing=[
  'I left my front door open so I could hear the band. Half my neighbors came over for breakfast.',
  'We used to have a name for the two days a week you could do whatever you wanted. I keep forgetting it.',
  'I’m on my way to meet a friend I haven’t seen in thirty years. She still calls me kid.',
  'My watch asks me to stop every hour. It took me months to work out how to turn that off. Now I miss it.',
  'When I moved in, I asked how long I could stay. My neighbor laughed and said, “It’s yours.”',
  'The cars will take you anywhere. I get out a few blocks early. There’s always someone to talk to.',
  'My little brother thinks every day is somebody’s birthday. He bakes a lot of cakes.',
  'I have a whole free afternoon and an orange in my pocket. That’s about as far as I’ve planned.',
  'Yesterday someone here asked me what I used to do for a living. First time in ten years.',
  'I thought I’d be the oldest person in the room. Then the woman next to me started talking about 1958.',
  'Someone left a box of old house keys outside my door. I’ve been trying to imagine the houses.',
  'I was halfway here before I remembered I could take a car. Seemed like a shame to get in one by then.'
]
const pupNames=['Biscuit','Echo','Waffles','Pepper','Mango','Mochi','Clover','Tuesday','Scout','Pico']
export const pupName=p=>at(pupNames,p.id*7+Math.floor(p.id/31))
const again=[
  'Robin, there you are. I tried taking the scenic route and ended up in the same place as you.',
  'Robin! I told somebody about our conversation. Just the good parts.',
  'You remembered my face. I was worried you’d walk right past.',
  'Oh, hey Robin. I’ve got a little time if you feel like talking.',
  'Robin! I like this part of living here. The strangers start turning into people I know.'
]
export function greeting(p,world,known=false){
  const n=p.id+Math.floor(p.id/29)
  if(p.pose==='pup'){
    const name=pupName(p)
    if(known)return name+' recognized you a block away, Robin. Look at that tail.'
    return at([
      name+' picked the route today. We’ve visited two sandwich shops and every tree on this block.',
      'Someone taught '+name+' to shake hands. Now it takes half an hour to get to the corner.',
      'Go ahead and say hello. '+name+' thinks everyone we pass is an old friend.'
    ],n)
  }
  if(known)return at(again,n)
  // Someone out for a walk in a land a family member built.
  if(p.section==='land')return n%4?at(passing,n*7):here[mainOf(world)]
  if(p.pose==='skate')return at([
    'It took me three weeks to learn to stop. Before that I just aimed for the softest hedge.',
    'You can borrow a board. First trick is to look where you want to go. The feet follow.',
    'I’ve had this deck since I was ten. My legs know what to do with it better than I do.'
  ],n)
  if(p.pose==='banana')return n%2?'I said I’d save half. I didn’t say which half.':'The trick is turning it faster than the chocolate melts.'
  if(p.pose==='pennant')return 'They gave me this little flag to wave when the Duffy comes in. Want a ride?'
  if(p.pose==='surf')return n%2?'If you see a board come in without me, tell it to wait.':'My aunt shaped this board by hand. I can still see her pencil marks.'
  if(p.pose==='balloon')return n%2?'My friends can always find me. I’m the one under the balloons.':'Pick a color. If it’s yellow, you’ll have to negotiate with my sister.'
  if(p.pose==='jog'&&n%3)return n%2?'My running partner just passed me. I’m letting him enjoy it.':'Hang on. I’m finding out how long I can run without a break.'
  if(n%5===0||!Object.hasOwn(introductions,p.role))return here[mainOf(world)]
  if(n%5<3)return introductions[p.role]
  return at(passing,Math.floor(n/5)*5+n*7)
}

// One question runs through the island. What do you choose when food,
// housing and travel are already provided?
const days=[
  ['I teach a machine to mend things badly. A perfect patch disappears. I like to see where the kite went through the tree.',
    'When I get back I’m stitching a tiny boat over the hole in my kite.'],
  ['I show new neighbors around. For the first hour I just answer the same question as many times as they ask it.',
    'My first question was whether the ocean was still there.'],
  ['I take the same picture of one tree every morning. I’ve missed two days in eleven years.',
    'I think a heron just landed in the exact spot I photograph.'],
  ['On Mondays I set a table for six, right outside my door. I only know who’s coming if it rains.',
    'Come by next Monday. Bring whoever you’re with.'],
  ['I’m learning my grandfather’s handwriting from an old grocery list. I can do the capital B now.',
    'He used to draw this whole harbor on the backs of envelopes.'],
  ['I thought I’d paint every day. Turns out I like mixing the colors better, so I do that for friends.',
    'That green under the boat. I’ve been trying to mix it for weeks.'],
  ['People send me recordings of sounds they miss. I found the squeak of an old screen door for someone yesterday.',
    'Wait, let me record the little slap the water makes under the bow.'],
  ['Every afternoon I help someone learn to swim. Once they can float we just lie there and talk.',
    'My first swimming lesson was right over there by the pilings.'],
  ['I build benches where I see people stop. I used to put them where I thought they ought to stop.',
    'Look, two people sitting on my bench. I got that one right.'],
  ['I run the last mile with people who hate running. When they slow down, I slow down too.',
    'I didn’t realize how good it would feel to sit down today.'],
  ['My brother and I grow the ugliest tomatoes on the coast. We’re getting quite a name for ourselves.',
    'Next time I’m bringing bread and a couple of those tomatoes.'],
  ['I’ve been making a guide to places where it’s nice to be alone. I meet so many people doing it.',
    'I’m leaving this spot out of the guide. Let’s keep it for us.'],
  ['For a year I did absolutely nothing. Now I play drums in a band with two people from my street.',
    'Hear the waves hitting the side? That’s the beat I was looking for.'],
  ['I’ve been asking my mom to teach me everything she remembers. This week it’s how to whistle through a shell.',
    'I think I’ll bring Mom here. She used to race sailboats.'],
  ['I help people find the patch of sky they could see from their old house. Sometimes the house is long gone.',
    'Out here you can almost see the sky from my old front porch.'],
  ['I’m teaching myself to be a beginner again. Today I had my first skating lesson and my first two falls.',
    'Do you think they’d let me try paddling one of those?'],
  ['My neighbor gave me a drawer full of nameless photographs. So far I’ve found three of the people in them.',
    'That little beach is in one of the pictures. I thought it was gone.'],
  ['I’m trying to grow a plum tree from a pit I carried around all winter. There’s one green leaf.',
    'When it gets big enough, I want to see the tree from here.'],
  ['I write directions for people going home for the first time. Things like “turn left when it smells like bread.”',
    'My directions from here would be simple. Keep going until you hear the ropes knocking against the masts.'],
  ['I have a friend who moved here the same day as me. On Thursdays we compare notes on the things we got wrong.',
    'I was sure I’d hate boats. That’ll give us something to talk about on Thursday.'],
  ['My sister and I take turns reading detective stories to Dad. He always knows who did it by page ten.',
    'Dad used to rent a boat like this on the first warm day in March.'],
  ['I make the signs people hold up when someone gets off the ferry. My favorite so far just said “FINALLY.”',
    'There’s the ferry. Look for the big yellow sign. I was up all night painting that.'],
  ['I learned to repair the old carousel. All the horses have a little door in the belly for the oil can.',
    'When the water lifts us up it feels a bit like the carousel.'],
  ['I was a bus driver. I still ride the first bus out on Sunday to see the sun come up over the pass.',
    'I forgot how nice it is to let somebody else do the steering.']
]
const storyIndex=(p,limit=days.length)=>Number.isInteger(p.story)&&p.story>=0&&p.story<days.length?p.story:(p.id*11+Math.floor(p.id/37))%limit
const interest=p=>days[storyIndex(p)]
export const thought=p=>interest(p)[1]
export function visitorRecord(p,world){
  const {id,role,profile,shade,seed,stature,width}=p
  return {world,id,role:Object.hasOwn(introductions,role)?role:'local',profile,shade,seed,stature,width,story:storyIndex(p)}
}
function restore(value,limit){
  const guests=[]
  if(Array.isArray(value))for(const p of value){
    if(guests.length===limit)break
    if(!p||!Number.isSafeInteger(p.id)||p.id<0||p.id>6000000||
      !Number.isInteger(p.profile)||p.profile<0||p.profile>5||!(p.shade>=0&&p.shade<1&&p.seed>=0&&p.seed<1)||
      !(p.stature>.8&&p.stature<1.2&&p.width>.8&&p.width<1.3)||
      ![p.shade,p.seed,p.stature,p.width].every(Number.isFinite)||guests.some(q=>q.id===p.id))continue
    // Older saves used the original 16 stories.
    if(typeof p.world!=='string'||typeof p.role!=='string')continue
    // Friends from a town that is gone moved to Chris Land.
    guests.push({...visitorRecord(p,placed(p.world)),story:storyIndex(p,16)})
  }
  return guests
}
export const readGuests=values=>restore(values,3)
export const readContacts=values=>restore(values,24)

// Put a walking companion beside Robin on the rides, even when they have
// no reserved seat on the Duffy. Keep the saved crew in its original order.
export function rideParty({walkWith,guests=[]}){
  return walkWith?[walkWith,...guests.filter(p=>p.id!==walkWith.id)]:guests
}

const alongTheWay={
  balboa:'I can smell the orange cream from here. Think they’d let us help pull a batch?',
  peninsula:'Last week I came here to fish. I went home knowing how to dance.',
  newport:'Want to pick out a house from the water? I always choose a different one on the way back.',
  chris:'Every road on the island starts here. You pick, I’ll follow.',
  harrison:'Let’s see how far we can get before one of us needs a snack.',
  vivian:'Slow down a little. I want to look at everything.',
  holden:'Race you to that road. I’ll give you a head start.',
  cole:'If we keep going this way we end up right back where we started. I love that.'
}

// A companion can lead Robin straight to a favorite activity. These are
// the same destinations used by tapping the sign or walking to the door.
const outings={
  newport:['Pick out a boat','duffy'],balboa:['Pull taffy together','kitchen'],peninsula:['Find the dance class','pavilion']
}
export const favoriteSpot=s=>outings[s.landing||s.world]

export function meetLocals({s,city,say,panel,close,travel,save,chime,mark,refresh,joinWalk,run}){
  function remember(guest){
    s.contacts=[guest,...s.contacts.filter(p=>p.id!==guest.id)].slice(0,24)
    if(s.contacts.length===3&&!s.familiar)mark('familiar')
    else save()
  }
  function invite(guest,speak,replace=s.guests.length){
    if(replace>=3){
      speak('Who’s giving up a seat?',[
        ...s.guests.map((q,i)=>[fullName(q),()=>invite(guest,speak,i)]),['Keep my crew',close]])
      return
    }
    s.guests[replace]=guest
    remember(guest)
    chime(660)
    const line=['There’s room for two more.','There’s room for one more.','That makes a full boat.'][s.guests.length-1]
    speak('I’ll meet you at the Duffy dock in '+stops.newport.name+'. '+line,[
      ['Head to the boat',sail],['See you there',close]])
  }
  function sail(){travel('newport','duffy')}
  function walkOption(guest,visitor){
    if(s.walkWith?.id===guest.id)return ['Finish our walk',()=>joinWalk()]
    const label=s.walkWith?'Walk with '+firstName(guest)+' instead':'Walk with me'
    return [label,()=>{
      remember(guest)
      chime(597)
      joinWalk(guest,visitor)
    }]
  }
  function treatOption(guest,speak,next,visitor){
    if(!s.frozenBanana||visitor?.pose==='banana')return []
    return [['Share a frozen banana',()=>{
      if(!s.frozenBanana)return
      s.frozenBanana=false
      s.snackFor={id:guest.id,until:s.minutes+8}
      if(visitor)visitor.offered=true
      remember(guest)
      if(!s.extraBanana)mark('extraBanana')
      chime(738)
      const reply=at([
        'Oh! Hold it over my napkin. You’ll want the bits of chocolate that fall off.',
        'I haven’t had one of these since the summer I moved here. Here, you get the first bite.',
        'Half each? Good. I was just trying to think of a reason to stop and talk to you.',
        'I grew up on the other side of the island. We used to take two buses and a ferry for one of these.'
      ],guest.id)
      speak(reply,next)
    }]]
  }
  function finishRun(p,banana,again){
    const guest=visitorRecord(p,'newport')
    const known=s.morningRun&&s.contacts.some(q=>q.id===guest.id)
    const line=at(known?[
      'One morning I counted a dog twice. Turns out he’d taken the ferry back.',
      'When they replace the dock, I want that plank for my front step.',
      'I saw the ferry captain yesterday. She still remembers my best time.',
      'I could tell it was you from halfway down the dock. I know your footsteps now.'
    ]:[
      'My first week here, I knew every dog on this stretch by name. Took me a month to learn the people.',
      'That loose board by the dock plays a B flat. I asked the crew to leave it in.',
      'I used to race the ferry to this stand. One day the whole top deck started cheering.',
      'I used to run alone. Then one morning I stopped to tie my shoe and four people stopped with me.'
    ],guest.id)
    if(!s.morningRun)mark('morningRun')
    remember(guest)
    city.greet(p)
    const speak=(line,choices)=>say(fullName(guest),-1,line,choices)
    const walk=walkOption(guest,p),stay=['Stay on the boardwalk',close]
    const snack=s.frozenBanana?treatOption(guest,speak,[walk,stay],p):[['Try a frozen banana',banana]]
    speak(line,[
      ...snack,walk,['Run together again',()=>again(guest)],stay])
  }
  function companion(p){
    const guest=p.friend
    const speak=(line,choices)=>say(fullName(guest),p.sprite,line,choices)
    const sailing=s.guests.some(q=>q.id===guest.id)?['Head to the boat',sail]:['Invite on a Duffy ride',()=>invite(guest,speak)]
    const stop=walkOption(guest)
    const spot=favoriteSpot(s)
    speak((alongTheWay[s.landing||s.world]??alongTheWay[mainOf(s.world)]),[
      ...(spot?[[spot[0],()=>travel(s.world,spot[1])]]:[]),
      ...treatOption(guest,speak,[['Keep walking',close],['What’s on your mind?',()=>speak(interest(guest)[0],[sailing,['Keep walking',close]])]]),
      ['What’s on your mind?',()=>speak(interest(guest)[0],[sailing,['Keep walking',close],stop])],
      sailing,['Keep walking',close],stop])
  }
  function visit(p){
    const friend=s.contacts.find(q=>q.id===p.id)||s.guests.find(q=>q.id===p.id)
    const guest=friend||visitorRecord(p,s.world)
    const name=fullName(guest)
    city.greet(p)
    const speak=(line,choices)=>say(name,-1,line,choices)
    const aboard=s.guests.some(q=>q.id===p.id)
    const trip=aboard?['Head to the boat',sail]:['Invite on a Duffy ride',()=>invite(guest,speak)]
    function ask(){
      remember(guest)
      speak(interest(guest)[0],[walkOption(guest,p),trip,['See you around',close]])
    }
    const chat=['How do you spend your days?',ask]
    const options=[chat,...treatOption(guest,speak,[chat,walkOption(guest,p),['See you around',close]],p)]
    if(p.role==='runner'&&p.section==='outings'&&run)options.push(['Join the morning run',()=>{
      remember(guest)
      run(guest)
    }])
    if(p.pose==='banana')options.push(['Where can I get one?',()=>travel('newport','banana')])
    if(p.pose==='pennant')options.push(['Find the Duffy dock',sail])
    if(p.pose==='pup')options.push(['Say hi to '+pupName(p),()=>{
      remember(guest)
      p.paw=true
      speak(pupName(p)+' is offering you a paw. That means you’re officially part of the walk.',[['Stay and talk',ask],trip,['Wave goodbye',close]])
    }])
    else if(p.pose==='skate'&&!s.ride)options.push(['Try a hoverboard',()=>{
      remember(guest)
      speak('Stay loose and squishy. Pick a point way out ahead of you and lean toward it.',[['Hop on',()=>{s.ride=true;refresh();close()}],['Maybe later',close]])
    }])
    if(s.landing==='balboa'&&p.role==='candy')options.push(['Where’s the candy kitchen?',()=>travel('newport','kitchen')])
    if(s.landing==='peninsula'&&p.role==='stage')options.push(['Teach me a step',()=>travel('newport','pavilion')])
    if(s.landing==='peninsula'&&p.role==='angler')options.push(['Where can I fish?',()=>travel('newport','balboaPier')])
    const line=aboard?'Robin! Still on for that ride around Balboa?':greeting(p,s.world,!!friend)
    speak(line,[...options,trip,['Wave goodbye',close]])
  }
  function contacts(){
    const options=s.contacts.map(p=>[fullName(p)+' · '+stopOf(p.world).name,()=>{
      const aboard=s.guests.some(q=>q.id===p.id)
      const message=(line,choices)=>panel(fullName(p),'<p>'+line+'</p>',choices)
      message(interest(p)[0],[
        walkOption(p),
        aboard?['Head to the boat',sail]:['Invite on a Duffy ride',()=>invite(p,message)],
        ['Visit '+stopOf(p.world).name,()=>travel(p.world)],
        ['Back to neighbors',contacts]])
    }])
    panel('Neighbors','<p>'+(options.length?'Choose someone for a walk or a boat ride.':'Tap someone nearby and ask how they spend their days. You can invite them out later from here.')+'</p>',[
      ...options,['Duffy crew',manage]])
  }
  function manage(){
    panel('Duffy crew','<p>Tap someone nearby to invite them on a harbor ride. You have three seats.</p>'+
      (s.guests.length?s.guests.map(q=>'<p><b>'+fullName(q)+'</b> · '+stopOf(q.world).name+'<br>'+interest(q)[0]+'</p>').join(''):''),
      [s.guests.length?['Go to the Duffy',()=>travel('newport','duffy')]:['Meet the neighbors',close],
        ...(s.contacts.length?[['See my neighbors',contacts]]:[]),
        ...s.guests.map((q,i)=>['Free '+firstName(q)+'’s seat',()=>{s.guests.splice(i,1);save();manage()}])])
  }
  return {visit,manage,contacts,companion,finishRun}
}
