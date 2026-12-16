import {readStories,withStories} from './stories.mjs'
import {DurableObject} from 'cloudflare:workers'
import {fetchJobs,interval,combine} from './jobs.mjs'
import {update} from './news.mjs'
import {render} from './page.mjs'
import seed from './seed.json'
import snapshot from './vacancies.json'
import css from './style.css'

export class Archive extends DurableObject {
 async alarm(){
  const db=this.ctx.storage
  await db.setAlarm(Date.now()+interval)
  const results=await Promise.allSettled([
   readStories().then(rows=>db.put('stories',rows)),
   fetchJobs().then(rows=>db.put('sine',rows)),
   this.latest().then(update).then(rows=>db.put('posts',rows))
  ])
  for(const r of results)if(r.status==='rejected')console.error(r.reason)
 }
 async latest(){return await this.ctx.storage.get('posts')||seed}
 async visit(){
  const db=this.ctx.storage
  if(await db.getAlarm()===null)await db.setAlarm(Date.now()+1000)
  return withStories(combine(await db.get('sine')||snapshot,await this.latest()),await db.get('stories')||[])
 }
}
export default {
 async fetch(request,env){
  const archive=env.NEWS.get(env.NEWS.idFromName('quixeramobim'))
  const rows=await archive.visit().catch(err=>{console.error(err);return combine(snapshot,seed)})
  return render(request.url,rows,css)
 }
}
