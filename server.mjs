import express from 'express'
import {randomBytes,randomUUID,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
import {mkdirSync} from 'node:fs'
import {createStore,assert,cleanItems} from './store.mjs'
import {catalog} from './client/src/game.js'
const prod=process.argv.includes('--prod')
const hash=value=>createHash('sha256').update(value).digest('hex')
const derive=promisify(scrypt)
const app=express()
mkdirSync('data',{recursive:true})
const store=createStore(process.env.DATABASE||'data/waybound.sqlite')
const {run,one,get,transaction}=store
const limits=new Map()
setInterval(()=>{limits.clear();run('DELETE FROM sessions WHERE expires<?',Date.now())},60000).unref()
function limit(key,max){
 const n=(limits.get(key)||0)+1;limits.set(key,n);assert(n<=max,'Please wait a minute and try again.',429)
}
const ai=Boolean(process.env.AI_ENDPOINT&&process.env.AI_MODEL)
async function interpret({text,mode}){
 assert(ai&&typeof text==='string'&&text.length<=2000,'AI unavailable.')
 const prompt=mode==='color'?'Choose one representative color hue (0 red to 360) matching this theme. Return only JSON {"hue":number}.':'Convert to JSON {"items":[{"name":"Run","minutes":0,"km":0,"kg":0,"reps":[]}]}. Use only these names: '+catalog.map(x=>x.name).join(', ')+'. Reps is a number array with one entry per set. Use 0 for missing scalar values. Never invent performance.'
 const r=await fetch(process.env.AI_ENDPOINT,{method:'POST',signal:AbortSignal.timeout(12000),headers:{'content-type':'application/json',...(process.env.AI_TOKEN?{Authorization:'Bearer '+process.env.AI_TOKEN}:{})},body:JSON.stringify({model:process.env.AI_MODEL,messages:[{role:'system',content:prompt},{role:'user',content:text}],max_tokens:1100})})
 const result=JSON.parse((await r.json()).choices[0].message.content)
 if(mode==='color'){assert(Number.isFinite(result.hue)&&result.hue>=0&&result.hue<=360);return {hue:result.hue}}
 return {items:cleanItems(result.items,true)}
}
app.disable('x-powered-by')
app.use('/api',express.json({limit:'80kb'}),(req,res,next)=>{
 res.set('Cache-Control','private,no-store')
 assert(req.is('application/json')&&req.method==='POST'&&(!req.headers.origin||new URL(req.headers.origin).host===req.headers.host),'Use the Waybound app.',403)
 limit(req.ip,300)
 next()
})
app.post('/api/game',async(req,res)=>{
 const b=req.body
 const prev=hash(req.headers.cookie?.match(/(?:^|; )waybound=([a-f0-9]+)/)?.[1]||'')
 const uid=one('SELECT uid FROM sessions WHERE hash=? AND expires>?',prev,Date.now())?.uid
 function issue(user){
 const token=randomBytes(32).toString('hex')
 run('DELETE FROM sessions WHERE hash=?',prev)
 run('INSERT INTO sessions VALUES(?,?,?)',hash(token),user.id,Date.now()+2592000000)
 res.cookie('waybound',token,{httpOnly:true,sameSite:'lax',secure:req.secure||process.env.SECURE_COOKIES==='1',maxAge:2592000000})
 return store.state(user)
 }
 let data
 if(['register','login'].includes(b.action)){
 limit(req.ip+'auth',15)
 assert(typeof b.handle==='string'&&/^[a-zA-Z0-9_]{3,16}$/.test(b.handle),'Use 3–16 letters, numbers or underscores.')
 assert(typeof b.password==='string'&&b.password.length>=10&&b.password.length<=200,'Use a password of 10–200 characters.')
 const existing=one('SELECT id,secret FROM users WHERE handle=?',b.handle)
 let salt=(b.action==='login'&&existing?.secret?.split('.')[0])||randomBytes(16).toString('hex')
 const key=await derive(b.password,salt,64)
 data=transaction(()=>{
 if(b.action==='register')return issue(store.create(b.handle,salt+'.'+key.toString('hex'),b.zone))
 assert(existing?.secret&&timingSafeEqual(key,Buffer.from(existing.secret.split('.')[1],'hex')),'Check your username and password.',401)
 return issue(get(existing.id))
 })
 }else if((!uid&&b.action==='state')||b.action==='logout'){
 limit(req.ip+'demo',20)
 data=transaction(()=>issue(store.create('demo-'+randomUUID(),null,b.zone,true)))
 }else{
 assert(uid,'Session expired. Reload to sign in.',401)
 if(b.action==='interpret'){
 limit(uid+'ai',8)
 try{return res.json(await interpret(b))}catch{assert(false,'Could not reach the interpreter.',503)}
 }
 data=transaction(()=>b.action==='state'?store.state(get(uid)):store.action(get(uid),b))
 }
 res.json({...data,ai})
})
app.use('/api',(e,req,res,next)=>{
 if(!e.status)console.error(e.message)
 res.status(e.status||500).json({error:e.status&&e.expose!==false&&e.type!=='entity.parse.failed'?e.message:'Could not save. Check the details and try again.'})
})
if(prod)app.use(express.static('dist'))
else{
 const {createServer}=await import('vite')
 const vite=await createServer({server:{middlewareMode:true}})
 app.use(vite.middlewares)
}
app.listen(+process.env.PORT||5173,process.env.HOST||'127.0.0.1',()=>console.log('Waybound ready on port '+(process.env.PORT||5173)))

