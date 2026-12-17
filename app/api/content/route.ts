import {db,digest,authorized,content} from '../../db'
import {cookies} from 'next/headers'
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
const fail=(status=400)=>Response.json({ok:false},{status})
let attempts:number[]=[]
export async function POST(req:Request){
 if(new URL(req.headers.get('origin')||req.url).host!==req.headers.get('host')||!req.headers.get('content-type')?.startsWith('application/json'))return fail(403)
 try{
 const {action,email,password,data}=await req.json()
 const jar=await cookies()
 if(action==='login'){
 attempts=attempts.filter(t=>Date.now()-t<60000)
 if(attempts.length>=8)return fail(429)
 attempts.push(Date.now())
 const u=await db.adminUser.findUniqueOrThrow({where:{id:1}})
 const [salt,hash]=u.hash.split(':')
 if(typeof password!=='string'||password.length>512||!timingSafeEqual(await promisify(scrypt)(password,salt,64) as Buffer,Buffer.from(hash,'hex'))||email!==u.email)return fail(401)
 const key=randomBytes(32).toString('hex')
 await db.adminUser.update({where:{id:1},data:{session:digest(key),expires:new Date(Date.now()+28800000)}})
 jar.set('sid',key,{httpOnly:true,sameSite:'strict',secure:req.headers.get('origin')?.startsWith('https:'),maxAge:28800,path:'/'})
 }else{
 if(!await authorized())return fail(401)
 if(action==='logout'){
 jar.delete('sid')
 await db.adminUser.update({where:{id:1},data:{session:null}})
 }else if(action==='save'){
 const p=data.profile
 const str=(s:unknown)=>typeof s==='string'&&s.length<5000
 const url=(s:string)=>str(s)&&(!s||/^(\/[^/]|https:\/\/|mailto:)/i.test(s)&&!/[\\\s]/.test(s))
 if(!p.name.trim()||![p.name,p.title,p.subtitle,p.bio].every(str)||!url(p.resumeUrl)||!url(p.endpoint)||!p.endpoint||p.stats.length!==3||!p.stats.every(str)||!['home','skills','projects','contact'].every(k=>p.animationPaths[k]&&url(p.animationPaths[k])))return fail()
 const rows=(items:Record<string,string>[],key:string)=>items.map(({id,...item},order)=>{
 if(!item[key].trim()||Object.entries(item).some(([k,v])=>/url$/i.test(k)?!url(v):typeof v==='string'&&!str(v)))throw Error()
 return {...item,order}
 })
 await db.$transaction([db.profile.update({where:{id:1},data:{...p,id:1}}),db.skill.deleteMany(),db.project.deleteMany(),db.contactLink.deleteMany(),db.skill.createMany({data:rows(data.skills,'name') as any}),db.project.createMany({data:rows(data.projects,'title') as any}),db.contactLink.createMany({data:rows(data.contacts,'platform') as any})])
 }else if(action!=='load')return fail()
 }
 return Response.json(action==='logout'?{}:await content())
 }catch{return fail()}
}
