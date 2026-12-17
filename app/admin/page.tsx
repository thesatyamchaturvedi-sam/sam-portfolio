'use client'
import {useState,useEffect} from 'react'
const blank={skills:{name:'',category:'',icon:'CodeXml'},projects:{title:'',description:'',tags:'',githubUrl:'',liveUrl:'',status:'Prototype',featured:true},contacts:{platform:'',label:'',value:'',url:''}}
export default function Admin(){
 const [data,set]=useState<any>(),[msg,status]=useState(''),[busy,wait]=useState(false)
 async function call(action:string,extra={}){
 wait(true);status('')
 try{
 const res=await fetch('/api/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...extra})})
 if(!res.ok){if(action!=='load')status(res.status===429?'Try again in a minute.':res.status===401?'Check credentials or sign in again.':'Check required names and URLs. Use HTTPS or /local paths.');return}
 set(action==='logout'?null:await res.json());if(action==='save')status('Changes published.')
 }catch{status('Connection failed. Retry.')}finally{wait(false)}
 }
 useEffect(()=>{call('load')},[])
 function change(){set({...data});status('Unpublished changes')}
 function fields(obj:any):React.ReactNode{return Object.keys(obj).filter(k=>!['id','order'].includes(k)).map(k=>{
 const v=obj[k],label=k.replace(/([A-Z])/g,' $1')
 if(typeof v==='object')return <fieldset key={k}><legend>{label}</legend>{fields(v)}</fieldset>
 return <label key={k}>{label}{typeof v==='boolean'?<input type="checkbox" checked={v} onChange={()=>{obj[k]=!v;change()}}/>:<textarea rows={v.length>70?4:1} value={v} onChange={e=>{obj[k]=e.target.value;change()}}/>}</label>
 })}
 return <div className="admin"><a href="/">← Portfolio</a><h3>Portfolio admin</h3>
 {!data?<form className="glass" onSubmit={e=>{e.preventDefault();call('login',Object.fromEntries(new FormData(e.currentTarget)))}}><input type="email" name="email" placeholder="Email" required/><input type="password" name="password" placeholder="Password" required/><button disabled={busy}>Sign in</button> {msg}</form>:<>
 <div className="glass sticky top-2 z-10"><button disabled={busy} onClick={()=>call('save',{data})}>Publish changes</button><button onClick={()=>call('logout')}>Sign out</button> {msg}</div>
 <details className="glass"><summary>Profile, videos & chatbot</summary>Stats use value|label. Enter an HTTPS URL or site path for files.{fields(data.profile)}</details>
 {Object.entries(blank).map(([group,template])=>{
 const list=data[group]
 return <details className="glass" key={group}><summary>{group} ({list.length})</summary>
 {list.map((item:any,i:number)=><fieldset key={i}>{fields(item)}
 {[-1,1].map(d=><button key={d} disabled={!list[i+d]} onClick={()=>{list.splice(i+d,0,...list.splice(i,1));change()}}>{d<0?'↑ Move up':'↓ Move down'}</button>)}
 <button onClick={()=>{list.splice(i,1);change()}}>Remove</button></fieldset>)}
 <button onClick={()=>{list.push({...template});change()}}>+ Add entry</button></details>})}</>}</div>
}
