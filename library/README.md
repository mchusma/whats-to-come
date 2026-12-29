# The library

Everything you can use to build on the island, with its name: ready blocks, clay characters, materials, plants, ground and weather. Find something you like, then ask Claude for it by name ("put a hot air balloon by the pond") or copy the line of code into your land's `build.js`.

- [Ready blocks](#ready-blocks): [buildings](#buildings), [vehicles](#vehicles), [fun](#fun), [characters](#characters), [street](#street), [nature](#nature)
- [Characters you can design](#characters-you-can-design): [shapes](#shapes), [styles](#styles), [hats](#hats), [things to hold](#things-to-hold), [colors](#colors)
- [Materials](#materials)
- [Ground](#ground)
- [Weather](#weather) and [times of day](#times-of-day)
- [Add your own](#add-your-own)
- [Keep this library right](#keep-this-library-right)

The code lines use helpers that `build` hands you. Name the ones you need at the top of `build.js`:

```js
export function build({ blocks, person, clay, real, land, nature, weather, T, scene }) {
  // your lines go here
}
```

`x` is east, `z` is south and sizes are a little under a metre. People are 2 tall.

## Ready blocks

`blocks.add(name, x, z, options)` puts one down. All of them take `turn`, `size`, `color` and `y`, and the lists show what else each one takes. A color changes the main part.

### Buildings

![Every ready building with its name](pictures/buildings.webp)

```js
blocks.add('beach cottage', 8, -12, { turn: .4, color: '#d9a441' })
```

<!-- list buildings -->
<details>
<summary>All 43 names, sizes and options</summary>

| Name | What it is | Width x height x depth | Options |
|---|---|---|---|
| `beach cottage` | A small painted house by the sea with a porch, shutters and flower boxes. | 8.4 x 6.9 x 8.5 | color, trim, door, roof, width, sign, lit |
| `family house` | A two floor house with a front gable, a garage and a chimney. | 14.3 x 9.7 x 10.2 | color, trim, door, roof, floors, width, garage, lit |
| `modern house` | White boxes, warm wood and big glass, with a terrace on the roof. | 12.4 x 7.3 x 9.2 | color, wood, width, sign, lit |
| `log cabin` | Round logs, a stone chimney and an open door. Go in and sit by the fire. | 9.4 x 5.8 x 9.3 | color, roof, door, rug, width, lit |
| `barn` | A big red barn with white cross doors, a hay loft and a weather vane. | 9.9 x 11.3 x 13.9 | color, trim, roof, width, length, open, sign, lit |
| `farmhouse` | A tall white farmhouse with a porch all along the front and dormer windows. | 10.9 x 10.5 x 11 | color, trim, door, roof, width, floors, lit |
| `treehouse` | A little house up in a great tree, with a ladder, a rope swing and a lookout. | 11.7 x 9.9 x 10.2 | color, roof, leaves, height, flag, lit |
| `corner shop` | A brick shop with big windows, a striped awning and a flat upstairs. | 8.5 x 8.5 x 9.6 | color, trim, front, sign, awning, floors, width, lit |
| `cafe` | A cafe with its door open: counter, cakes, tables and warm lamps inside. | 9.3 x 4.5 x 9.4 | color, trim, awning, sign, chairs, width, lit |
| `pizza place` | A brick pizza place with a giant slice on the roof. | 9.3 x 7.6 x 9.4 | color, trim, awning, sign, width, lit |
| `ice cream stand` | A little hatch under a giant ice cream cone. | 5.6 x 9.1 x 5 | color, trim, awning, sign, scoops, lit |
| `town hall` | A grand stone hall with columns and a clock tower. | 18.7 x 22.4 x 16 | color, trim, roof, door, flag, sign, width, lit |
| `school` | A brick school with a bell on the roof and a big front door. | 23.2 x 12.9 x 14 | color, trim, door, roof, sign, floors, width, lit |
| `library` | A quiet stone library with tall round windows and steps. | 16.8 x 10.1 x 14.5 | color, trim, roof, door, sign, width, lit |
| `fire station` | Red doors, a hose tower and a big bell, ready to go. | 12.9 x 14.5 x 14.3 | color, trim, door, sign, doors, lit |
| `hospital` | A bright hospital with a heart sign and a landing pad on the roof. | 22 x 18.9 x 13.7 | color, trim, sign, floors, width, lit |
| `apartment block` | Homes stacked up high, each with a balcony and flowers. | 15.1 x 20.1 x 10.7 | color, trim, balcony, floors, width, sign, lit |
| `glass skyscraper` | A shining glass tower. Give it as many floors as you like, up to 45. | 18 x 96.8 x 16 | color, frame, floors, width, sign, crown, lit |
| `warehouse` | A big workshop with a zigzag roof, roller doors and a yard lamp. | 16.6 x 8.7 x 15.3 | color, trim, door, sign, width, length, open, lit |
| `stadium` | A big oval stadium. Walk in through the gate and onto the pitch. | 61.6 x 12.4 x 51 | color, seats, second, width, sign, lit |
| `lighthouse` | A tall striped lighthouse. Its beam sweeps the sea all night. | 13.7 x 25.4 x 9.3 | color, stripe, roof, height, lit |
| `windmill` | A stone windmill with great turning sails. | 15.8 x 19.7 x 7 | color, roof, sails, height, speed, lit |
| `greenhouse` | A glass house full of plants. The door is open. | 7.1 x 5.2 x 12.5 | color, plants, flowers, width, length, lit |
| `space base dome` | A dome from another planet with an airlock, a dish and solar wings. | 22.1 x 13.5 x 18.1 | color, accent, glow, width, sign, lit |
| `temple` | An old marble temple with a painted roof. Step up and walk between the columns. | 13.2 x 10.7 x 17.2 | color, roof, gold, width, length, lit |
| `ruin` | What is left of a very old place: broken columns, an arch and ivy. | 13.1 x 5.8 x 10.7 | color, leaves, width, lit |
| `bridge` | A bridge to walk across. kind: wood, stone or steel. It runs away from you. | 6.3 x 3.7 x 18.2 | color, kind, length, width, lit |
| `pier` | A wooden pier out over the water with lamps, benches and a little hut. | 9.8 x 6 x 31.2 | color, hut, roof, length, width, flag, lit |
| `tunnel` | A lit tunnel through a grassy hill. Roads and people fit through. | 22.3 x 8.2 x 21.6 | color, grass, length, width, lit |
| `castle` | A whole castle: walls, four towers, a gate to walk through and a keep behind. | 33.9 x 22.7 x 29.8 | color, roof, flag, size, lit |
| `castle keep` | The great hall of a castle. The door is open: throne, tables and a wheel of candles. | 13 x 20.3 x 11.2 | color, roof, flag, rug, width, lit |
| `castle wall` | A length of castle wall with teeth on top. | 10 x 7.3 x 1.8 | color, lit, length, height |
| `castle tower` | A round tower with a pointed roof, or teeth if roof is false. | 6 x 21.6 x 6 | color, lit, roof, flag, height, width |
| `castle gate` | Two towers with a gate to walk through. open: false shuts it. | 11.4 x 12.8 x 5.4 | color, lit, flag, open |
| `wall` | A plain wall, any length and height. kind: siding, brick, stucco, wood, limestone, drystone, concrete or paint | 4 x 3 x 0.2 | color, kind, inside, trim, length, height |
| `window wall` | A wall with windows. windows says how many. | 4 x 3 x 0.4 | color, kind, inside, trim, length, height, windows, window, shutters, flowers, lit |
| `door wall` | A wall with a door to walk through. open: false shuts it. | 4 x 3 x 1.8 | color, kind, inside, trim, length, height, door, open, wide, lit |
| `floor` | A floor or a ceiling. Raise it with y for upstairs. walk: true makes it a deck to stand on, but then nobody can go under it. kind: teak, wood, paving, concrete or paint | 4 x 0.1 x 4 | color, kind, width, length, walk |
| `stairs` | Steps going up and away from you, with a rail. They reach one storey. | 1.9 x 4.2 x 4.7 | color, trim, kind, width, height, rail |
| `roof` | A roof to put on walls with y: 3. style: gable, hip or flat | 8.9 x 2.3 x 7.1 | color, kind, style, wall, trim, width, length, pitch |
| `column` | A column to hold something up. kind: limestone, wood or paint | 0.7 x 3 x 0.7 | color, kind, height, width |
| `arch` | An arch to walk through. | 4.3 x 4.4 x 1.3 | color, trim, kind, width, height, depth, opening |
| `fence` | A fence. style: picket, rail, wall or iron | 4 x 1.2 x 0.1 | color, style, length, height |

</details>
<!-- end -->

Source: `worlds/chris/web/kit-buildings*.js`

### Vehicles

You can climb into these and drive, sail or fly them.

![Every ready vehicle with its name](pictures/vehicles.webp)

```js
blocks.add('hot air balloon', -10, 4)
```

<!-- list vehicles -->
<details>
<summary>All 17 names, sizes and options</summary>

| Name | What it is | Width x height x depth | Options |
|---|---|---|---|
| `car` | An open-top car to drive. roof: true closes it. | 2.1 x 1.6 x 4.7 | color, trim, roof |
| `pickup` | A pickup with a load in the back: crates, surfboards or nothing. | 2.2 x 2 x 5.3 | color, load |
| `race car` | A very fast open-wheeled racer. | 2 x 1.3 x 5.1 | color, trim, number |
| `go kart` | A buzzing little kart that turns on a coin. | 1.5 x 1 x 2.3 | color |
| `monster truck` | Enormous wheels. Space makes it leap. | 2.9 x 3.3 x 5.3 | color, flames |
| `bus` | An open-top double decker full of creatures. | 2.7 x 3.9 x 8.4 | color, riders |
| `fire engine` | Ladder, lights and a hose. Hold Space to spray water. | 2.8 x 3.4 x 8.1 | color |
| `bicycle` | A town bike with a wicker basket. | 0.7 x 1.3 x 1.9 | color |
| `scooter` | A round little motor scooter. | 0.9 x 1.6 x 2.1 | color |
| `sailboat` | Sail it round the bay. On land it slides into the sea when you board. | 2.2 x 6.9 x 5.7 | color, sail, stripe |
| `speedboat` | Varnished decks and a big engine. | 2.2 x 1.6 x 5.8 | color, trim |
| `hot air balloon` | Floats up over the whole island. Space lights the burner. | 7.2 x 12.2 x 7.2 | color, second, third |
| `small plane` | Speed up, then hold Space to take off. | 10.4 x 2.6 x 6 | color, trim |
| `helicopter` | Goes straight up and hovers anywhere. | 2.4 x 2.8 x 6.6 | color, trim |
| `rocket` | Three, two, one. Goes up past the clouds and comes back down on its pad. | 5.2 x 8.4 x 5.2 | color, trim |
| `submarine` | Brass portholes and a periscope. Shift dives, Space comes up. | 2.6 x 2.8 x 6.2 | color, trim |
| `train` | A steam train that puffs round its own track with creatures aboard. Climb on for a ride. | 27 x 2.4 x 17 | color, trim, second, coaches, width, depth, points, speed |

</details>
<!-- end -->

Source: `worlds/chris/web/kit-vehicles*.js`

### Fun

Rides and games that already work.

![Every ready ride and game with its name](pictures/fun.webp)

```js
blocks.add('ferris wheel', 20, -20)
```

<!-- list fun -->
<details>
<summary>All 19 names, sizes and options</summary>

| Name | What it is | Width x height x depth | Options |
|---|---|---|---|
| `roller coaster` | Give it a list of [x, height, z] points and it builds the track. It runs by itself, and you can ride in front. | 34 x 12.5 x 24 | points, color, track, supports, cars |
| `ferris wheel` | Turns slowly with creatures in every cabin and lights up at night. Ride it for the view. | 17 x 17.4 x 5 | radius, color, cabins |
| `carousel` | Carved horses that rise and fall under a striped top. Hop on one. | 9 x 6.4 x 9 | color, second, horses |
| `slide` | A shiny playground slide with a roofed top. | 1.7 x 5.1 x 6.2 | color, second |
| `water slide` | A tower, two and a bit turns of wet slide, and a pool to land in. | 10 x 10 x 15 | color, second |
| `zip line` | Climb the tower and fly down the wire. long and high set the size. | 3 x 10 x 38 | long, high, color |
| `creature cannon` | Fires creatures across the land. Climb in and it fires you. | 2.4 x 2.9 x 4.2 | color, power |
| `swings` | Three swings on a wooden frame. Two are busy, one is yours. Pump to go higher. | 6.6 x 3.9 x 3 | color |
| `trampoline` | Tap Space as you land to bounce higher, and use the arrows to flip. | 4.6 x 1.1 x 4.6 | color |
| `skate ramp` | A wooden half pipe. Pump to fly out of the top. | 11 x 3.6 x 5 | color |
| `football pitch` | Run into the ball to kick it. Two keepers, two goals and a score. | 17 x 2.7 x 27 | width, long, color, second |
| `basketball hoop` | Stop the marker in the green to sink it. | 6 x 4.3 x 7 | color |
| `bowling lane` | Pick your line, let it roll and knock down all ten. | 4.4 x 2.7 x 17 | color |
| `hedge maze` | Draw it with text: # is hedge, a dot is path and * is the prize. | 25.5 x 2.1 x 25.5 | grid, cell, color, prize |
| `race checkpoints` | Gates in any order you list as [x, z]. Go through the first one and the clock starts. Run it or drive it. | 48 x 4.4 x 42 | points, color, laps, wide |
| `fireworks` | A box of rockets. Light it for a show. nightly: true sets it off by itself after dark. | 2.2 x 1.8 x 1.6 | nightly, color |
| `treasure chest` | Creaks open and gives whoever opens it something for their bag. | 1.7 x 1.3 x 1.1 | item, icon, color |
| `campfire` | Log seats, clay campers and marshmallows. It lights the ground at night. | 6.4 x 1.9 x 6.4 | campers |
| `music stage` | A band, a light show and speakers. Start the music and everybody dances. | 11 x 6.4 x 9 | color, crowd |

</details>
<!-- end -->

Source: `worlds/chris/web/kit-fun*.js`

### Characters

They move, talk and each do a trick. Give them your own `name` and `says`. `does` is `'dance'`, `'wave'`, `'sleep'`, `'follow'` or `'guard'`: a dragon with `does: 'follow'` walks beside you everywhere.

![Every ready character with its name](pictures/characters.webp)

```js
blocks.add('pirate', 6, 2, { name: 'Captain Crumb', says: ['I buried a sandwich here.'] })
```

<!-- list characters -->
<details>
<summary>All 36 names</summary>

| Name | What it is |
|---|---|
| `pirate` | A clay pirate who swings a cutlass and has a parrot |
| `wizard` | A clay wizard who taps a staff and makes stars fly around |
| `robot` | A clay robot who does the robot, one stiff bit at a time |
| `astronaut` | A clay astronaut who floats up as if there were no gravity |
| `chef` | A clay chef who flips a pancake very high |
| `knight` | A clay knight who salutes with a sword and shield |
| `princess` | A clay princess who twirls and waves a star wand |
| `king` | A clay king who takes a very grand bow |
| `alien` | A clay alien who gets lifted in a wobbly beam |
| `superhero` | A clay superhero who zooms up with one fist in the air |
| `ninja` | A clay ninja who spins with nunchucks and vanishes in a puff |
| `football player` | A clay football player who throws a perfect spiral and does a victory dance |
| `skater` | A clay skater who rolls on a skateboard and does a kickflip |
| `surfer` | A clay surfer who balances on a wave that is not there |
| `farmer` | A clay farmer who pulls up an enormous carrot |
| `firefighter` | A clay firefighter who sprays water from a hose |
| `doctor` | A clay doctor who checks your heart with a giant stethoscope |
| `teacher` | A clay teacher who taps the board and pops up a sum |
| `shopkeeper` | A clay shopkeeper who juggles apples |
| `dj` | A clay dj who scratches records and bounces to the beat |
| `scientist` | A clay scientist who shakes a flask until it goes pop |
| `explorer` | A clay explorer who spots something far away and jumps for joy |
| `monster` | A clay monster who roars, then feels bad about it |
| `mermaid` | A clay mermaid who flicks her tail and splashes |
| `ghost` | A clay ghost who swoops up and says boo |
| `snowman` | A clay snowman who its head pops off and lands again |
| `dragon` | A clay dragon who puffs a little flame |
| `dinosaur` | A clay dinosaur who stomps and roars |
| `dog` | A clay dog who chases his own tail |
| `cat` | A clay cat who wiggles, then pounces |
| `horse` | A clay horse who rears up and neighs |
| `penguin` | A clay penguin who flaps so hard he nearly flies |
| `bear` | A clay bear who jumps up and down with ideas |
| `bunny` | A clay bunny who waves a flower and hops in a circle |
| `imp` | A clay imp who makes a little planet circle its head |
| `frog` | A clay frog who does one enormous leap |

</details>
<!-- end -->

Source: `worlds/chris/web/kit-characters-cast.js`

### Street

![Every ready street piece with its name](pictures/street.webp)

```js
blocks.add('street lamp', -4, 6)
```

<!-- list street -->
<details>
<summary>All 40 names, sizes and options</summary>

| Name | What it is | Width x height x depth | Options |
|---|---|---|---|
| `bench` | A slatted bench to sit on | 2.1 x 1 x 0.7 | length, back, arms |
| `cafe table` | A small round table with cups | 0.8 x 0.9 x 0.8 | r, cups |
| `cafe chair` | A light chair | 0.5 x 1 x 0.6 |  |
| `umbrella` | A big shade umbrella | 3.2 x 3.1 x 3.2 | r, height |
| `cafe set` | A table with chairs and an umbrella | 3.2 x 3.1 x 3.2 | chairs, shade |
| `picnic table` | A long wooden table with benches | 2.1 x 0.9 x 1.9 | length |
| `street lamp` | An iron lamp that lights up at night | 1.4 x 4.7 x 0.5 | height, arms |
| `modern lamp` | A tall slim lamp that lights up at night | 1.7 x 5.8 x 0.4 | height |
| `solar lamp` | A lamp with its own solar panel | 1.1 x 4.2 x 0.8 | height |
| `string lights` | Little lights hanging between two poles | 7 x 0 x 0.1 | to, sag, poles |
| `fire pit` | A ring of stone with a real fire | 1.5 x 1.1 x 1.5 | r, lit |
| `parked bicycle` | A bicycle leaning on its stand | 2.1 x 1.3 x 1.9 | basket, rack |
| `bike rack` | Hoops with bikes parked in them | 2.7 x 1 x 0.9 | hoops, bikes |
| `surfboard rack` | A row of surfboards | 4.1 x 3.4 x 1 | boards |
| `paddle board` | A board lying on the sand | 0.9 x 0.3 x 3.7 | upright |
| `kite rack` | Bright kites on a stand | 3.8 x 2.3 x 1.2 | kites |
| `planter` | A box full of plants | 1.7 x 1.3 x 1 | length, depth, height, plant |
| `bollard` | A short iron post | 0.3 x 1.1 x 0.3 | kind |
| `bin` | A place for litter | 0.7 x 1.6 x 0.7 |  |
| `mailbox` | A painted mailbox | 0.6 x 1.5 x 0.6 |  |
| `fire hydrant` | A stout red hydrant | 0.5 x 0.9 x 0.5 |  |
| `parking meter` | An old coin meter | 0.2 x 1.6 x 1.1 | twin |
| `drinking fountain` | Cold water for anyone | 0.9 x 1.5 x 0.5 |  |
| `news stand` | Boxes of papers and comics | 1.6 x 1.3 x 0.5 |  |
| `chalkboard` | A folding board with chalk writing | 0.8 x 1.2 x 0.6 | title, lines |
| `hanging sign` | A painted sign on an arm. Put it on a wall with y | 0.3 x 0.4 x 1.4 | text, small |
| `awning` | A striped shade for a shop front. Put it on a wall with y | 3.5 x 0 x 2 | length, out |
| `fruit crate` | A crate of fruit | 0.6 x 0.3 x 0.4 | fruit |
| `fruit stand` | A market stall piled with fruit | 2.8 x 2.6 x 1.9 | length |
| `ice cream cart` | A cart with a striped top | 2.4 x 3 x 3.5 |  |
| `robot kiosk` | A friendly helper robot stand | 1.4 x 2.8 x 1 |  |
| `fountain` | A stone fountain with a splash | 3.6 x 2.4 x 3.6 | r |
| `life ring` | A life ring on a post | 1.1 x 2 x 0.6 | post |
| `cleat` | An iron cleat for a boat rope | 0.8 x 0.2 x 0.6 | line |
| `rope coil` | A neat coil of rope | 0.8 x 0.4 x 0.8 | r, turns |
| `dock box` | A lidded box for boat things | 1.5 x 0.7 x 0.8 | length |
| `piling` | A wooden post out of the water | 0.6 x 1.5 x 0.6 | height |
| `railing` | Rope, cable or timber railing | 3 x 1.3 x 0.2 | kind, length, height |
| `flag pole` | A tall pole with a waving flag | 2.2 x 9.4 x 1.4 | height |
| `moored sailboat` | A small sailboat that rocks at its mooring | 6.1 x 8 x 2.3 | length, sails |

</details>
<!-- end -->

Source: `worlds/chris/web/kit-street.js` has the names, and `worlds/chris/web/street-kit-pieces.js` has the shapes.

### Nature

Trees, plants, stones and water.

![Every tree, plant and stone with its name](pictures/nature.webp)

```js
blocks.add('blossom tree', -8, -6, { size: 1.2 })
```

<!-- list nature -->
<details>
<summary>All 19 names, sizes and options</summary>

| Name | What it is | Width x height x depth | Options |
|---|---|---|---|
| `oak tree` | A wide shady oak | 7 x 7 x 7 |  |
| `maple tree` | A round maple. Make it orange for autumn | 6 x 7 x 6 |  |
| `birch tree` | A slim white birch | 4 x 7 x 4 |  |
| `blossom tree` | Pink blossom that never falls | 6 x 5 x 6 |  |
| `pine tree` | A tall pine | 4 x 9 x 4 |  |
| `cypress tree` | A narrow dark cypress | 2 x 8 x 2 |  |
| `olive tree` | A twisted silver olive | 5 x 4 x 5 |  |
| `acacia tree` | A flat-topped savanna tree | 8 x 6 x 8 |  |
| `palm tree` | A tall beach palm | 5 x 9 x 5 |  |
| `cactus` | A tall cactus with arms | 2 x 4 x 2 |  |
| `bare tree` | A tree without leaves | 5 x 6 x 5 |  |
| `bush` | A round green bush | 2 x 1.3 x 2 |  |
| `heather` | A low purple heather | 1 x 0.6 x 1 |  |
| `rock` | A boulder | 2 x 1.4 x 2 |  |
| `tall grass` | A patch of long grass | 6 x 0.7 x 6 | radius, tall |
| `flower patch` | Flowers all mixed, or in the color you ask for | 4 x 0.5 x 4 | radius |
| `pond` | Clear water with stones and reeds | 10 x 0.3 x 10 | radius |
| `stone wall` | A dry-stone wall | 8 x 1 x 0.6 | length, high |
| `painted sign` | A wooden sign with your words | 2.4 x 2 x 0.3 | text |

</details>
<!-- end -->

`nature.tree('maple', x, z, { size: 1.2, color: '#d9792b' })` plants the same trees. Its kinds:

<!-- list trees -->
`oak` `maple` `blossom` `birch` `acacia` `olive` `dead` `pine` `cypress` `palm` `cactus` `bush` `heather`
<!-- end -->

Source: `worlds/chris/web/kit-nature.js` has the names, `worlds/chris/web/land-plants.js` has the plants, and `worlds/chris/web/land-nature.js` puts them in the land.

## Characters you can design

Mix a shape, a style, a color, a hat and something to hold. Leave any of them out and one is picked for you. For a giant or a pet that you move yourself, `clay.creature({ shape: 'bear', color: 'teal', size: 6 })` takes the same choices.

```js
person({ name: 'Bramble', x: -6, z: 4, shape: 'mushroom', style: 'spotted', color: 'plum', hat: 'sprout', holding: 'umbrella', says: ['Mind my toes.'] })
```

Source for all of these: `shared/clay.js`

### Shapes

![Every clay shape with its name](pictures/shapes.webp)

```js
person({ name: 'Noodle', x: 2, z: 4, shape: 'longneck' })
```

<!-- list shapes -->
`bear` `cat` `bunny` `frog` `plain` `imp` `ball` `pear` `drop` `dumpling` `egg` `block` `star` `mushroom` `cactus` `noodle` `longneck`
<!-- end -->

### Styles

![Every clay style with its name](pictures/styles.webp)

```js
person({ name: 'Pip', x: 2, z: 4, shape: 'bear', style: 'toothy' })
```

<!-- list styles -->
`lump` `tiny` `noodle` `spotted` `striped` `belly` `sleepy` `cyclops` `toothy` `fuzzy` `coiled`
<!-- end -->

### Hats

![Every clay hat with its name](pictures/hats.webp)

```js
person({ name: 'Marzipan', x: 2, z: 4, hat: 'party' })
```

<!-- list hats -->
`beret` `bobble` `graduate` `party` `bow` `sprout` `antennae` `headphones` `dinosaur`
<!-- end -->

### Things to hold

![Everything a clay character can hold, with its name](pictures/holding.webp)

```js
person({ name: 'Fig', x: 2, z: 4, holding: 'balloon' })
```

<!-- list holding -->
`balloon` `umbrella` `candle` `magnifier` `flower` `doughnut` `beachball` `palette` `gift` `ring`
<!-- end -->

### Colors

Use a name or any color code, such as `'#ff8800'`.

![Every clay color with its name](pictures/colors.webp)

```js
person({ name: 'Olive', x: 2, z: 4, color: 'mustard' })
```

<!-- list colors -->
`tomato` #dd3322, `coral` #ee6a50, `orange` #ee7a1c, `mustard` #e9ab1d, `olive` #8f9322, `green` #3f9a2b, `forest` #1f7048, `sage` #5f8a72, `teal` #14a096, `sky` #4fb2e2, `cobalt` #3e49cc, `blue` #3f6da3, `violet` #7f3fc4, `lilac` #b79ae6, `plum` #ab1f67, `pink` #ee7fa3, `peach` #f2a583, `charcoal` #403d4a, `cream` #f0dfbd
<!-- end -->

## Materials

Real brick, wood, metal and more for shapes of your own. The second word is a color, and you can leave it out.

![Every material on something made of it, with its name](pictures/materials.webp)

```js
const wall = new T.Mesh(new T.BoxGeometry(4, 3, .3), real('brick', '#a04030')); wall.position.set(5, 1.5, -8); scene.add(wall)
```

<!-- list materials -->
`paint` `teak` `wood` `varnish` `siding` `stucco` `brick` `paving` `concrete` `asphalt` `sand` `grass` `soil` `rock` `rooftile` `metalroof` `bark` `shingle` `limestone` `drystone` `palmbark` `redsoil` `gravel` `meadow` `path` `desert` `dune` `snow` `leaf` `palm` `canvas` `rope` `brass` `chrome` `steel` `solar` `glass` `lamp`
<!-- end -->

Source: `worlds/chris/web/land-real.js` has the names and usual colors, `worlds/chris/web/surfaces.js` has how each one looks, and `worlds/chris/web/art/real/` has the photographs.

## Ground

What the whole land is covered with. It also picks the grass and what grows on the far hills.

![Every kind of ground with its name](pictures/grounds.webp)

```js
land.ground({ kind: 'savanna' })
```

<!-- list grounds -->
`meadow` `autumn` `savanna` `heath` `sand` `desert` `snow` `stone` `soil`
<!-- end -->

Source: `worlds/chris/web/land-terrain.js`

## Weather

The weather changes by itself. This asks for some, for as many game minutes as you like. A game minute is a real second.

![Every kind of weather with its name](pictures/weather.webp)

```js
weather.set('snow', 60)
```

<!-- list weather -->
`clear` `fair` `windy` `overcast` `fog` `drizzle` `rain` `storm` `snow`
<!-- end -->

To look at one, add it to the address: `http://127.0.0.1:4288/worlds/chris/web/?start=chris&weather=storm`

Source: `worlds/chris/web/weather.js` has the kinds, and `worlds/chris/web/rain.js` draws the rain and snow.

## Times of day

A whole day takes 24 minutes and is the same for every land. `clock.night` and `clock.gold` go from 0 to 1, so things can light up or go to sleep.

![The same place at six times of day](pictures/times.webp)

```js
every(() => { lamp.visible = clock.night > .5 })
```

To look at one, add it to the address: `http://127.0.0.1:4288/worlds/chris/web/?start=chris&at=18:15`

Source: `worlds/chris/web/sky.js` and `worlds/chris/web/sun.js`

## Add your own

Made something good? Keep it in your own land, in `worlds/<your land>/blocks.js`, and use it as often as you like:

```js
// worlds/<your land>/blocks.js
export function candyLamp({ T, scene, real }, x, z, color = '#ff5a8a') {
  const lamp = new T.Group()
  const pole = new T.Mesh(new T.CylinderGeometry(.08, .1, 3, 12), real('paint', '#f4efe4'))
  const sweet = new T.Mesh(new T.SphereGeometry(.5, 24, 16), real('lamp', color))
  pole.position.y = 1.5; sweet.position.y = 3.3
  lamp.add(pole, sweet); lamp.position.set(x, 0, z)
  scene.add(lamp)
  return lamp
}
```

```js
// worlds/<your land>/build.js
import { candyLamp } from './blocks.js'

export function build(kit) {
  candyLamp(kit, 4, 6)
  candyLamp(kit, 8, 6, '#5ad1c8')
}
```

You can look in anyone else's `blocks.js` and copy what you like into yours. Copy it, don't import it, because its owner may change it.

Everything pictured above is shared by all six lands, so it changes only when Chris asks. Then the file to change is the one named under each picture. For ready blocks, the top of `worlds/chris/web/blocks.js` explains what a block needs.

## Keep this library right

After a shared thing is added or changed, start the island with `npm start` and run this in another terminal:

```
node library/make.mjs
```

It draws the pictures again and refreshes the lists from the code. Add names to draw only some, such as `node library/make.mjs hats materials`. It needs Chrome, Edge or Chromium on the computer and installs nothing. The game itself doesn't need it.

A new material shows up on a plain cube until it gets a piece of its own in `library/pieces.js`.
