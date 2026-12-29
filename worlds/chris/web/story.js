import {harborHour} from './day-clock.js'

// Little things worth remembering. The journal shows the ones you have done.
export const memories={
  morningRun:['Three short stops','The others slowed down when I did. Somewhere between the dock and the banana stand I stopped thinking about how to put one foot in front of the other.'],
  harborLights:['Someone on the other shore','We sent a little constellation up over Balboa. A light blinked twice in a window across the water. I blinked ours twice, too.'],
  sideBySide:['Someone to turn to','I turned to say “look at that” and someone was there. We walked the rest of the way very slowly.'],
  familiar:['Three names','This morning I could have walked this whole island without recognizing a face. Now there are three people I can call.'],
  extraBanana:['The second one','I’d been wondering how you make a friend in a place where nobody needs anything. Today I started with a frozen banana.'],
  waveBack:['Across the water','I waved at a stranger from the boat. They waved back. For a second I felt like I’d lived here all my life.'],
  company:['An empty seat','I asked a stranger how they spend their days. By the time we took the boat out, I had a reason to look forward to tomorrow.'],
  cruise:['Two extra laps','A few strangers came aboard for a ride. We talked so long we missed our own stop. Twice.'],
  firstBlock:['My first block','This morning I made a change to Balboa. By the time I walked over, the neighbors had already found it.'],
  groveVisit:['All summer','Sol taught me to twist an orange off the stem. My hands smelled like summer all day.'],
  press:['A glass of juice','I turned the handle at the market. A little of the juice ran down my arm. The first glass went to someone else.'],
  neighbor:['On the steps','Juno wanted to know what makes a first day easier. No one had asked me before.'],
  windshow:['Sails in the sky','The boat is gone. Its sails are flying over the neighborhood in six different colors.'],
  taffyPull:['A pair of gloves','I stretched a ribbon of candy until it changed color. There was a warm piece in my pocket all the way up Marine Avenue.'],
  taffy:['A paper twist','The first thing I remembered was the taste. The rest came a little later.'],
  earlyClub:['One more chair','There’s always an extra seat at the clock house table. I said I’d put the chairs out tomorrow.'],
  lockWatch:['A street made of water','I watched someone take a boat home through the narrow canal between the islands.'],
  bayWheel:['A turn above the bay','From the top I could follow my whole afternoon. The ferry, the beach, the boat going back.'],
  danceClass:['Borrowed steps','My feet got the steps wrong. The woman next to me copied them anyway.'],
  reefGarden:['Shelter','I helped plant a tide pool. The first fish to call it home was no bigger than my thumbnail.'],
  lookout:['The sky button','From the roof, the houses and boats looked small enough to hold in one hand.'],
  fish:['Catch and release','I held a little heartbeat in my hands. Then I let it go.'],
  islandSail:['Full circle','From the boat, the whole island fits in my palm. When we came back around, I knew which land was mine.'],
  circuit:['Wind in my ears','No prizes. No crowd. Just the joy of going too fast.']
}
export const fishNames=['Sunfin','Glasswing','Midnight veil']
export const count=s=>Object.keys(memories).filter(k=>s[k]).length

// The next thing to try in Balboa. The other lands speak for themselves.
export function streetGuide(s,lights=false){
  if(s.world!=='newport')return null
  if(!s.landing&&!s.morningRun&&harborHour(s.minutes)==='running')return ['newport','morning','Join the morning run']
  if(lights&&!s.harborLights)return ['newport','welcome','Light the harbor']
  if(!s.cruise)return ['newport','duffy','Drive a Duffy']
  return null
}
// The first thing a new player sees, in whichever land they start.
export const hello=touch=>'<p>Hi! You live here now, and everyone is glad you came.</p><p>'+
  (touch?'Drag to walk around and tap people to say hi.':'Walk with the arrow keys or WASD, and click people to say hi.')+
  ' Follow a road out of town to visit the next land, or open the map to see all six.</p>'
