// Plants, stones and water as blocks. land-nature.js draws them.
const tree=(kind,name,about,size,also=[])=>({name,also:[kind,...also],group:'nature',about,options:{},size,
  place:(x,z,{turn,size,y,color},{nature})=>lift(nature.tree(kind,x,z,{size,color,turn:turn||undefined}),y)})
const lift=(o,y)=>{o.position.y+=y||0;return o}
const thing=(name,about,options,size,place,also=[])=>({name,also,group:'nature',about,options,size,place:(x,z,o,{nature})=>lift(place(nature,x,z,o),o.y)})
export const blocks=[
  tree('oak','oak tree','A wide shady oak',[7,7,7],['tree','shade tree']),
  tree('maple','maple tree','A round maple. Make it orange for autumn',[6,7,6]),
  tree('birch','birch tree','A slim white birch',[4,7,4]),
  tree('blossom','blossom tree','Pink blossom that never falls',[6,5,6],['cherry tree','cherry blossom']),
  tree('pine','pine tree','A tall pine',[4,9,4],['fir','christmas tree','evergreen']),
  tree('cypress','cypress tree','A narrow dark cypress',[2,8,2]),
  tree('olive','olive tree','A twisted silver olive',[5,4,5]),
  tree('acacia','acacia tree','A flat-topped savanna tree',[8,6,8]),
  tree('palm','palm tree','A tall beach palm',[5,9,5],['coconut tree']),
  tree('cactus','cactus','A tall cactus with arms',[2,4,2]),
  tree('dead','bare tree','A tree without leaves',[5,6,5],['spooky tree']),
  tree('bush','bush','A round green bush',[2,1.3,2],['shrub','hedge']),
  tree('heather','heather','A low purple heather',[1,.6,1],['lavender']),
  thing('rock','A boulder',{},[2,1.4,2],(n,x,z,{size,color,turn})=>n.rock(size,x,z,{color,turn:turn||undefined}),['boulder','stone']),
  thing('tall grass','A patch of long grass',{radius:3,tall:.7},[6,.7,6],(n,x,z,{radius,size,...o})=>n.grass(x,z,radius*size,o),['grass']),
  thing('flower patch','Flowers all mixed, or in the color you ask for',{radius:2},[4,.5,4],(n,x,z,{radius,size,...o})=>n.flowers(x,z,radius*size,o),['flowers','flower bed','garden']),
  thing('pond','Clear water with stones and reeds',{radius:5},[10,.3,10],(n,x,z,{radius,size,...o})=>n.pond(x,z,radius*size,o),['lake','pool of water']),
  thing('stone wall','A dry-stone wall',{length:8,high:1},[8,1,.6],(n,x,z,{length,high,size,...o})=>n.wall(x,z,length*size,{...o,high:high*size}),['wall','garden wall']),
  thing('painted sign','A wooden sign with your words',{text:'Hello'},[2.4,2,.3],(n,x,z,{text,...o})=>n.sign(text,x,z,o),['sign','name sign'])
]
