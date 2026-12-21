const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const server=require('./server')
before(()=>server.listen(0,'127.0.0.1'))
after(()=>server.close())

async function api(player,action,value,extra={}){
  const res=await fetch('http://127.0.0.1:'+server.address().port+'/api',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...player,action,value,...extra})
  })
  const data=await res.json()
  if(data.error)throw Error(data.error)
  return data.key ? {key:data.key,code:data.state.code}:data.state
}
async function pair(){
  const a=await api({name:'Ana'},'create')
  const b=await api({name:'Bia',code:a.code},'join')
  return [a,b]
}
test('preset permissions and unchanged classic defaults',async()=>{
  const [a,b]=await pair()
  for(const [mode,target,seconds] of [['classic',3,15],['blitz',1,5],['marathon',5,30]]){
    const s=mode==='classic'?await api(a,'state'):await api(a,'mode',mode)
    assert.deepEqual([s.mode,s.target,s.seconds],[mode,target,seconds])
  }
  await assert.rejects(api(b,'mode','cup'))
  await assert.rejects(api(a,'mode','unknown'))
  await assert.rejects(api({...a,key:'bad'},'state'))
  await api(a,'chat','Olá')
  await assert.rejects(api(a,'chat','Olá'))
})
test('cup scores exactly once, conceals coins and resets after trophy',async()=>{
  const [a,b]=await pair()
  await api(a,'mode','cup')
  await api(a,'start')
  await assert.rejects(api(a,'mode','classic'))
  for(let i=1;i<=3;i++){
    await assert.rejects(api(a,'coins',0))
    await api(a,'coins',2)
    assert.equal((await api(b,'state')).players[0].coins,null)
    await api(b,'coins',1)
    await api(a,'guess',3)
    await assert.rejects(api(b,'guess',3))
    const end=await api(b,'guess',4)
    assert.equal(end.phase,'end')
    assert.equal(end.players[0].coins,2)
    assert.equal((await api(a,'state')).podium[0].wins,i)
    await assert.rejects(api(b,'rematch'))
    const next=await api(a,'rematch')
    assert.equal(next.podium[0].wins,i%3)
  }
})
test('classic no-hit round, rotating turn and empty hands',async()=>{
  const [a,b]=await pair()
  await api(a,'start')
  for(const p of [a,b])await api(p,'coins',1)
  await api(a,'guess',1)
  await api(b,'guess',3)
  await api(a,'next')
  for(const p of [a,b])await api(p,'coins',0)
  await api(b,'guess',0)
  assert.equal((await api(a,'guess',1)).phase,'lonas')
  const s=await api(b,'lonas')
  assert.equal(s.players[1].score,1)
  assert.equal(s.phase,'result')
  assert.equal(s.podium,null)
})
test('quick pairing, read-only audience, reactions and reconnect',async()=>{
 const a=await api({name:'A'},'quick'), b=await api({name:'B'},'quick')
 assert.equal(a.code,b.code)
 const watch=await api({code:a.code},'watch')
 await api(a,'coins',1)
 await assert.rejects(api(watch,'coins',2))
 assert.equal((await api(watch,'state')).players[0].coins,null)
 assert.equal((await api(a,'state')).players[0].coins,1)
 await api(a,'reaction','🔥')
 assert.equal((await api(b,'state')).players[0].reaction,'🔥')
 await assert.rejects(api(a,'reaction','🔥'))
})
test('host migration and idle room expiry',()=>{
 const {heartbeat,cleanup}=require('./presence')
 const a={id:1,seen:1},b={id:2}
 const r={players:[a,b],host:1}
 heartbeat(r,b,25000);assert.equal(r.host,2)
 const rooms=new Map([[123,r]])
 cleanup(rooms,4000000);assert.equal(rooms.size,0)
})
test('team victory and survival',async()=>{
 for(const mode of ['teams','survival']){
  const players=await pair(),a=players[0]
  await api(a,'mode',mode)
  if(mode==='teams'){
   await api(a,'target',1)
   await assert.rejects(api(a,'start'))
   for(const name of ['C','D'])players.push(await api({code:a.code,name},'join'))
  }
  let s=await api(a,'start')
  for(let i=0;i<(mode==='teams'?1:2);i++){
   if(i)s=await api(a,'next')
   for(const p of players)s=await api(p,'coins',1)
   const order=i?[1,0]:[0,1,2,3]
   for(const j of order.slice(0,players.length))s=await api(players[j],'guess',j||players.length)
  }
  assert.equal(s.phase,'end')
  if(mode==='teams')assert.deepEqual(s.champions,[s.players[0].id,s.players[2].id])
  else assert.equal(s.players[1].lives,0)
 }
})
for(const size of [8,16])test('elimination bracket '+size,async()=>{
 const players=await pair(),a=players[0]
 await api(a,'mode','knockout')
 for(let i=2;i<size;i++)players.push(await api({code:a.code,name:'P'+i},'join'))
 let s=await api(a,'start')
 for(let i=1;i<size;i++){
  const [x,y]=s.players.flatMap((p,j)=>p.out?[]:[players[j]])
  await api(x,'coins',1);await api(y,'coins',1)
  await api(x,'guess',2);s=await api(y,'guess',1)
  assert.equal(s.bracket.length,i)
  if(i<size-1)s=await api(a,'next')
 }
 assert.equal(s.phase,'end')
})
