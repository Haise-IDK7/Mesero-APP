const fs=require("fs"),assert=require("assert/strict")
let alarms,ls=''
const window={Device:{read:()=>ls,write:v=>{ls=v;return true},schedule:v=>alarms=JSON.parse(v),permit(){}}}
const document={addEventListener(){},querySelector(){return {style:{},scrollIntoView(){}}}}
const scrollTo=()=>{},scrollY=0,confirm=()=>true,setInterval=()=>{},setTimeout=()=>{}
eval(['menu','service'].map(s=>fs.readFileSync("assets/"+s+".js",'utf8')).join('\n')+`
for(let num=1;num<=29;num++){
 start();draft.num=num;draft.name='Prueba';draft.code='A'+num;draft.room=!!(num%2)
 accept();choose(0);choose(1);submitOrder();go('home')
}
assert.equal(Object.keys(alarms).length,29)
assert.equal(db.tables.length,29)
for(let num=1;num<=29;num++){
 openTable(0);deliver(0);toggle('paid');closeTable(false)
 assert.equal(db.closed.length,num-1)
 deliver(1);closeTable(false)
}
assert.equal(db.closed.length,29)
assert.equal(db.closed.reduce((x,t)=>x+t.sum,0),2030000)
assert.equal(db.tables.length,0)
assert.equal(Object.keys(alarms).length,0)
assert(!ls.includes('Prueba'))
console.log('29 mesas OK')
`)
