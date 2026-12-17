import {PrismaClient} from '@prisma/client'
import {cookies} from 'next/headers'
import {createHash} from 'node:crypto'
const g=globalThis as typeof globalThis & {db?:PrismaClient}
export const db=g.db??=new PrismaClient()
export const digest=(s:string)=>createHash('sha256').update(s).digest('hex')
export async function authorized(){
 const key=(await cookies()).get('sid')?.value
 return !!key && !!await db.adminUser.findFirst({where:{session:digest(key),expires:{gt:new Date()}}})
}
export async function content(){
 const sort={orderBy:{order:'asc' as const}}
 const [profile,skills,projects,contacts]=await db.$transaction([db.profile.findFirstOrThrow(),db.skill.findMany(sort),db.project.findMany(sort),db.contactLink.findMany(sort)])
 return {profile,skills,projects,contacts}
}
export type Data=Awaited<ReturnType<typeof content>>
