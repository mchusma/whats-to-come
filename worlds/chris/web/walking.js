import {distance,pathTo,project,xy} from './world.js'
import {firstName} from './locals.js'

// One reserved slot in the small foreground cast. Only the contact is
// saved. Placement, walking paths and pose all belong to the current town.
export const companionSlot=8

function beside(world,hero,people,side,companion){
  const gap=97
  let best,max=-Infinity
  for(const [x,y] of [[side,.05],[-side,.05],[side*.72,.69],[-side*.72,.69],[0,-1.33],[0,1.33]]){
    const q=project(world.ground,[hero.x+gap*x,hero.y+y*gap])
    let room=distance(xy(hero),q)
    for(const p of people)if(!p.friend)room=Math.min(room,distance(xy(p),q))
    for(const place of world.places){
      // Leave space for the action pinned above each landmark.
      const xGap=Math.abs(place.x-q[0])
      if(Math.abs(place.y-q[1])<gap*1.49)room=Math.min(room,xGap+gap*.264)
    }
    // Prefer the nearer side. Changing sides by walking through Robin is
    // much more noticeable than stopping half a step behind them.
    const crossing=companion&&((companion.x-hero.x)*(q[0]-hero.x)<0)
    const aligned=Math.abs(q[0]-hero.x)/gap
    const score=Math.min(gap,room)+.692*gap*(aligned-1)-(x*side<0?gap*.047:0)-(crossing?gap*.226:0)
    if(score>max){best=q;max=score}
    if(score>=gap*.979)break
  }
  return best
}

export function bringFriend(world,hero,people,friend,point){
  const i=people.findIndex(p=>p.friend)
  if(i>=0)people.splice(i,1)
  if(!friend)return
  const x0=point?project(world.ground,point):null
  const side=x0&&x0[0]<hero.x?-1:1
  const [x,y]=x0&&distance(x0,xy(hero))>69?x0:beside(world,hero,people,side)
  const name=firstName(friend)
  people.push({id:'walkingFriend',friend,name,sprite:companionSlot,x,y,side,
    path:[],route:[],next:0,left:x>hero.x,action:'Talk to '+name,icon:'chat',stride:0})
}

// Catch up through the same walkable openings as Robin. In a narrow gap
// follow single file. When Robin stops, find an open spot at their side.
export function keepPace(p,world,hero,people,t,dt,speed,move){
  const d=distance(xy(hero),xy(p)),gap=97
  if(d>gap*9){
    // An instant visit to a building jumps the whole party to its door.
    ;[p.x,p.y]=beside(world,hero,people,p.side)
    p.path=[];p.next=0
    return
  }
  if(Math.abs(p.x-hero.x)>gap*.29)p.side=p.x<hero.x?-1:1
  if(d<gap*.65){
    // Robin can turn back or step sideways faster than a following path
    // refresh. Ease off the line of travel without crossing a kiosk wall.
    const dx=p.x-hero.x,dy=p.y-hero.y,step=Math.min(gap*.65-d,dt*speed*1.16)
    const [x,y]=project(world.ground,[p.x+step*(d>1?dx/d:p.side),p.y+step*(d>1?dy/d:0)])
    p.x=x;p.y=y;p.next=0
  }
  if(t>=p.next||p.walking!==hero.moving||p.ground!==world.ground){
    const walking=!!hero.moving
    p.ground=world.ground
    const goal=walking?xy(hero):beside(world,hero,people,p.side,p)
    p.walking=walking
    p.next=t+(walking?.282:.813)
    p.path=distance(xy(p),goal)>gap*.117?pathTo(world.ground,xy(p),goal):[]
  }
  if(!p.path.length||p.walking&&d<gap*.906)return
  const x0=p.x,y0=p.y
  const pace=hero.moving?speed*1.099:Math.min(374,143+d*1.457)
  let next=p.path[0]
  if(!p.walking&&d<gap*1.38){
    const angle=Math.atan2(p.y-hero.y,p.x-hero.x)
    const target=Math.atan2(next[1]-hero.y,next[0]-hero.x)
    const change=Math.atan2(Math.sin(target-angle),Math.cos(target-angle))
    if(Math.abs(change)>.719){
      const turn=angle+.707*Math.sign(change)
      const around=project(world.ground,[hero.x+gap*.87*Math.cos(turn),hero.y+gap*.87*Math.sin(turn)])
      if(distance(around,xy(p))>gap*.116)next=around
    }
  }
  if(move(p,next,pace,dt)&&next===p.path[0])p.path.shift()
  p.stride+=Math.hypot(p.x-x0,p.y-y0)/23.8
}
