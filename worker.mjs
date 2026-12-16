import {DurableObject} from 'cloudflare:workers'
import {update} from './news.mjs'
import {render} from './page.mjs'
import seed from './seed.json'
import css from './style.css'

export class Archive extends DurableObject {
 async visit(){
  const posts=await this.latest()
  const now=Date.now()
  if(!this.updating && now >= (await this.ctx.storage.get('nextCheck')||0)){
   this.updating=true
   this.ctx.waitUntil(this.refresh().catch(e=>console.error(e)).finally(()=>{this.updating=false}))
  }
  return posts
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
