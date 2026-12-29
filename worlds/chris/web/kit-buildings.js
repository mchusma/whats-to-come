// Buildings for any land: homes, a town, landmarks, a castle, and plain pieces
// to make your own. Each file adds its own list.
import {homes} from './kit-buildings-homes.js'
import {town} from './kit-buildings-town.js'
import {wonders} from './kit-buildings-wonders.js'
import {castles} from './kit-buildings-castle.js'
import {modular} from './kit-buildings-modular.js'

export const blocks=[...homes,...town,...wonders,...castles,...modular]
