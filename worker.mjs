import {fetchJobs,interval,recent} from './jobs.mjs'
import {DurableObject} from 'cloudflare:workers'
import {update} from './news.mjs'
import {render} from './page.mjs'
import seed from './seed.json'
import css from './style.css'

export class Archive extends DurableObject {
 async alarm(){
  await this.ctx.storage.setAlarm(Date.now()+interval)
  const jobs=await fetchJobs(this.env)
  if(jobs!==null)await this.ctx.storage.put('jobs',jobs)
 }
 async visit(){
  const db=this.ctx.storage
  if(this.env.META_TOKEN && this.env.IG_USER_ID && await db.getAlarm()===null){
   await db.setAlarm(Date.now()+1000)
  }
  const jobs=recent(await db.get('jobs')||[])

  const posts=await this.latest()
  const now=Date.now()
  if(!this.updating && now >= (await this.ctx.storage.get('nextCheck')||0)){
   this.updating=true
   this.ctx.waitUntil(this.refresh().catch(e=>console.error(e)).finally(()=>{this.updating=false}))
  }
  return [...jobs,...posts].sort((a,b)=>b.date.localeCompare(a.date))
 }
 async latest(){return await this.ctx.storage.get('posts')||seed}
 async refresh(){
  await this.ctx.storage.put('nextCheck',Date.now()+3600000)
  const posts=await update(await this.latest())
  await this.ctx.storage.put('posts',posts)
 }
}
const archive=env=>env.NEWS.get(env.NEWS.idFromName('quixeramobim'))
export default {
 async scheduled(event,env){await archive(env).refresh()},
 async fetch(request,env){
  const rows=await archive(env).visit().catch(err=>{console.error(err);return seed})
  return render(request.url,rows,css)
 }
}
