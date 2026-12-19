const assert=require('node:assert/strict')
let store={riot:'{"id":2,"wave":3,"score":999}',riotPad:'{',riotXP:'{"2":230}'}
global.localStorage={getItem:k=>store[k],setItem:(k,v)=>store[k]=v}
const {profile,parse,persist,load}=require(process.argv[2]+'/save.js')
assert.equal(profile.checkpoint.score,999)
store.riot11='{"id":9,"wave":2,"metro":true,"score":1122}'
assert.equal(load().checkpoint.district,1)
assert.equal(profile.xp[2],230)
persist();profile.coins=4;persist();assert.equal(load().coins,4)
store.riot12='bad';assert.equal(load().coins,0)
assert.throws(()=>parse('{"schema":12}'))
assert.throws(()=>parse(JSON.stringify({...profile,volume:[40,0]})))
assert.deepEqual(parse(JSON.stringify(profile)),profile)
console.log('save migration, validation and fallback passed')
const {submitScore}=require(process.argv[2]+'/save.js')
let prior={...profile,boards:undefined,records:[135,0,744]}
assert.deepEqual(parse(JSON.stringify(prior)).boards,[[135],[],[744]])
for(const n of [10,100,0,60,115,60,80,40])submitScore(0,n)
assert.deepEqual(profile.boards[0],[115,100,80,60,60])
assert.throws(()=>parse(JSON.stringify({...profile,boards:[[115,80,110],[],[]]})))
assert.deepEqual(parse(JSON.stringify(profile)),profile)
assert.throws(()=>parse(JSON.stringify({...profile,paths:[0,1,2,3]})))
assert.deepEqual(parse(JSON.stringify({...profile,paths:undefined})).paths,[0,0,0,0])
