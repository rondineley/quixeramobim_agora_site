import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {update} from './news.mjs'
import {fetchJobs} from './jobs.mjs'
import {readStories} from './stories.mjs'

const origin='https://quixeramobimagora.com.br'
const clean=s=>s.replace(/<[^>]+>/g,' ').replace(/&#(\d+);/g,(_,n)=>Number(n)<=1114111?String.fromCodePoint(Number(n)):'').replace(/&amp;/g,'&').replace(/&nbsp;|\s+/g,' ').trim()
function safeLink(value,prefix='/'){
 try{
  const url=new URL(value)
  if(url.origin===origin&&!url.username&&!url.password&&url.pathname.startsWith(prefix))return url.href
 }catch{}
}
export function headlines(items,old=[],now=Date.now()){
 if(!Array.isArray(items)||!items.length)throw Error('Feed regional inválido')
 const past=new Map(old.map(x=>[x.id,x]))
 const titles=new Set()
 const rows=[]
 for(const item of items){
  const title=clean(item.title?.rendered||'')
  const url=safeLink(item.link)
  const t=Date.parse(item.date_gmt+'Z')
  if(!url||!Number.isSafeInteger(item.id)||!Number.isFinite(t)||t>now||now-t>31*86400000)continue
  if(!/quixeramobim|quixeramobinense/i.test(title)||titles.has(title))continue
  const media=item._embedded?.['wp:featuredmedia']?.[0]
  const cover=safeLink(media?.media_details?.sizes?.medium_large?.source_url,'/wp-content/uploads/')||safeLink(media?.source_url,'/wp-content/uploads/')
  if(!cover)continue
  const id='regional-'+item.id
  if(rows.some(x=>x.id===id))continue
  const date=new Date(t-10800000).toISOString().slice(0,10)
  const section=/futsal|futebol|campeonato|esporte/i.test(title)?'Esportes':/fotografia|cultura|memória|história/i.test(title)?'Cultura':'Cidade'
  const lead=item.id===104832?'Uma fotografia em preto e branco mostra a antiga passagem do trem perto do atual Memorial Antônio Conselheiro.':'Confira a reportagem completa no portal de origem.'
  rows.push({id,title,section,url,cover,lead,date,original:new Date(t).toISOString(),publishedAt:past.get(id)?.publishedAt||new Date(now).toISOString()})
  titles.add(title)
 }
 return rows
}
async function regional(old){
 const r=await fetch(origin+'/wp-json/wp/v2/posts?per_page=30&_embed=wp:featuredmedia',{signal:AbortSignal.timeout(20000)})
 if(!r.ok)throw Error('Notícias regionais HTTP '+r.status)
 return headlines(await r.json(),old)
}
export async function build(){
 const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
 const old=fs.existsSync('edition.json')?read('edition.json'):{posts:read('seed.json'),jobs:read('vacancies.json'),stories:[]}
 const results=await Promise.allSettled([update(old.posts.filter(x=>!x.original)),regional(old.posts),fetchJobs(),readStories()])
 const [city,press,jobs,stories]=results.map((r,i)=>{
  if(r.status==='fulfilled')return r.value
  console.warn(['Prefeitura','Imprensa','IDT','Mural'][i],r.reason.message)
 })
 if(!city&&!press)throw Error('Sem fontes de notícias disponíveis')
 const map=new Map(old.posts.map(x=>[x.id,x]))
 for(const x of [...city||[],...press||[]])map.set(x.id,x)
 const posts=[...map.values()].sort((a,b)=>b.date.localeCompare(a.date)||(b.original||'').localeCompare(a.original||'')).slice(0,100)
 const edition={checkedAt:new Date().toISOString(),posts,jobs:jobs??old.jobs,stories:stories??old.stories}
 fs.writeFileSync('edition.json',JSON.stringify(edition,null,2)+'\n')
 console.log('Notícias',posts.length,'Vagas',edition.jobs.length,'Mural',edition.stories.length)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await build()
