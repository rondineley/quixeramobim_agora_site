import {readStories,withStories} from './stories.mjs'
let stories=[]
import http from 'node:http'
import fs from 'node:fs'
import {render} from './page.mjs'
import {update} from './news.mjs'
import {combine,fetchJobs,interval} from './jobs.mjs'
let posts=JSON.parse(fs.readFileSync('seed.json'))
let jobs=JSON.parse(fs.readFileSync('vacancies.json'))
async function refresh(){
 await Promise.all([
  readStories().then(r=>{stories=r}).catch(console.error),
  update(posts).then(r=>{posts=r}).catch(console.error),
  fetchJobs().then(r=>{jobs=r}).catch(console.error)
 ])
}
if(process.argv.includes('--refresh')){
 await refresh()
 setInterval(refresh,interval)
}
const port=Number(process.env.PORT||8787)
http.createServer(async(req,res)=>{
 const r=render('http://localhost:'+port+req.url,withStories(combine(jobs,posts),stories),fs.readFileSync('style.css','utf8'))
 res.writeHead(r.status,Object.fromEntries(r.headers))
 res.end(await r.text())
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
