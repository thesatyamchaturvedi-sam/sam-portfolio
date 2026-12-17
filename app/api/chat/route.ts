import {content} from '../../db'
export async function POST(req:Request){
 const body=await req.json().catch(()=>null)
 if(typeof body?.message!=='string'||body.message.length>1000)return new Response(null,{status:400})
 const {profile,skills,projects,contacts}=await content()
 if(!profile.chatbot)return new Response(null,{status:404})
 const q=body.message.toLowerCase()
 const reply=/project|work|churn|emotion/.test(q)?projects.map(p=>p.title+' — '+p.description).join('\n'):/skill|stack|python/.test(q)?skills.map(s=>s.name+' · '+s.category).join('\n'):/contact|email|hire/.test(q)?contacts.filter(c=>c.value).map(c=>c.platform+' — '+c.value).join('\n'):profile.bio+' Ask about skills, projects or contact details.'
 return Response.json({reply:reply||'No details published yet.'})
}
