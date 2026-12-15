// Run with Node 22+ from the project directory.
import assert from 'node:assert/strict'
import {allowed,height} from './hall.js'
const doors=[{}, {position:{x:1}}]
const car={root:{position:{x:9,z:16}},open:false}
const can=(x,z,from=z)=>allowed(x,z,doors,[car],{z:from})
assert(!can(0,27))
doors[1].position.x=3
assert(can(0,27))
assert(!can(3,27))
assert(!can(-4,22))
assert(!can(7.7,23))
assert(!can(9,16))
assert(can(9,18))
car.open=true
assert(!can(9,18))
assert(!can(6,-19.2,-19.4))
assert(!can(2.3,-13))
assert(can(0,-13))
assert(!can(5,-26))
assert(!can(17,0))
assert.deepEqual([-8,-13.5,-19].map(height),[0,3,6])
console.log('PASS collisions and stairs')
