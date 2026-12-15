const validItem=x=>Number.isInteger(x)&&x>=0&&x<192&&tier(x)<=13,ordinary=x=>validItem(x)&&tier(x)>0,nat=x=>Number.isSafeInteger(x)&&x>=0,arr=(a,test)=>Array.isArray(a)&&a.every(test)
function valid(o){
if(!o||o.edition!==3||!arr(o.b,x=>x===null||validItem(x))||o.b.length!==63)return false
let gens=o.b.filter(x=>x!==null&&!tier(x))
return gens.length>=1&&new Set(gens).size===gens.length&&arr(o.b.concat(o.bag,o.quests),x=>x===null||validItem(x)&&gens.includes(type(x)*16))&&arr(o.bag,ordinary)&&o.bag.length<=o.cap&&o.cap<=60&&arr(o.quests,ordinary)&&o.quests.length===3&&arr(o.people,x=>nat(x)&&x<6)&&o.people.length===3&&[o.cap,o.coins,o.en,o.time,o.xp,o.done,o.merges].every(nat)&&o.en<=80&&typeof o.day==='string'&&typeof o.free==='boolean'&&[1,2,5,10].includes(o.mult)&&[0,12,40,80].includes(o.drop)&&arr(o.claims,nat)&&arr(o.seen,ordinary)
}

function type(x){return x>>4}
function tier(x){return x&15}
const origin="https://ga.bzzp.de"
export default {
 async fetch(req,env){
 const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization,content-type","Access-Control-Allow-Methods":"POST,OPTIONS","Access-Control-Max-Age":"86400","Cache-Control":"no-store"}
 const reply=(data,status=200)=>Response.json(data,{headers,status})
 if(req.method==="GET"&&new URL(req.url).pathname==="/health")return reply({ok:!!(await env.DB.prepare("SELECT 1 FROM players LIMIT 1").all()).success})
 if(req.headers.get("Origin")!==origin)return reply({},403)
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers})
 if(req.method!=="POST")return reply({},405)
 const token=req.headers.get("Authorization")||""
 if(!/^Bearer [0-9a-f]{48}$/.test(token))return reply({},401)
 if(!(Number(req.headers.get("Content-Length"))<=24576))return reply({},413)
 const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),x=>x.toString(16).padStart(2,'0')).join('')
 try{
 const {action,state,nickname,rev}=await req.json()
 if(action==="load"){
 const row=await env.DB.prepare("SELECT nickname,rev,state,updated FROM players WHERE id=?").bind(id).first()
 return row?reply({...row,state:JSON.parse(row.state)}):reply({},404)
 }
 if(!valid(state)||JSON.stringify(state).length>12000)return reply({},400)
 const now=Date.now(),json=JSON.stringify(state)
 if(action==="create"&&typeof nickname==='string'&&/^[\u4e00-\u9fffA-Za-z0-9_-]{1,14}$/.test(nickname)){
 let result=await env.DB.prepare("INSERT OR IGNORE INTO players(id,nickname,rev,state,updated) VALUES(?,?,1,?,?)").bind(id,nickname,json,now).run()
 return result.meta.changes?reply({rev:1,updated:now}):reply({},409)
 }
 if(action!=="save"||!nat(rev))return reply({},400)
 let result=await env.DB.prepare("UPDATE players SET previous=state,state=?,rev=rev+1,updated=? WHERE id=? AND rev=?").bind(json,now,id,rev).run()
 return result.meta.changes?reply({rev:rev+1,updated:now}):reply({},409)
 }catch{return reply({},500)}
 }
}