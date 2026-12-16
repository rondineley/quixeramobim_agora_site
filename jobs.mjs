export const profile='empregosquixeramobim'
export const interval=2*60*60*1000
const maxAge=7*24*60*60*1000
export const recent=(rows,now=Date.now())=>rows.filter(x=>x.published<=now&&now-x.published<maxAge)
export function selectJobs(media,now=Date.now()){
 const jobs=new Map()
 for(const item of media){
  const {id,caption,permalink,timestamp}=item
  const published=Date.parse(timestamp)
  if(!/^\d+$/.test(id)||!Number.isFinite(published)||typeof caption!=='string')continue
  if(!/^https:\/\/(?:www\.)?instagram\.com\/(?:p|reel)\/[\w-]+\/?$/.test(permalink))continue
  const text=caption.replace(/\s+/g,' ').trim()
  if(!/quixeramobim/i.test(text.replace(/@empregosquixeramobim/gi,''))||!/vaga|contrat|oportunidade|seleção|estágio|emprego/i.test(text))continue
  if(/encerrad|preenchid|finalizad|cancelad|não há vagas|sem vagas|procuro emprego|busco emprego/i.test(text))continue
  const snippet=text.replace(/https?:\/\/\S+|\S+@\S+|(?:\+?\d[\s().-]*){8,}/gi,'').trim()
  if(!snippet)continue
  const lead=snippet.length>135?snippet.slice(0,132).replace(/\s+\S*$/,'')+'…':snippet
  const date=new Date(published-3*3600000).toISOString().slice(0,10)
  jobs.set(id,{id:'ig-'+id,section:'Empregos',title:'Vagas em Quixeramobim · '+lead.slice(0,66)+(lead.length>66?'…':''),lead,date,published,url:permalink})
 }
 return recent([...jobs.values()],now).sort((a,b)=>b.published-a.published)
}
export async function fetchJobs(env){
 if(!env.META_TOKEN||!/^\d+$/.test(env.IG_USER_ID||''))return null
 const url=new URL('https://graph.facebook.com/v23.0/'+env.IG_USER_ID)
 url.searchParams.set('fields','business_discovery.username('+profile+'){username,media.limit(50){id,caption,permalink,timestamp}}')
 const r=await fetch(url,{headers:{Authorization:'Bearer '+env.META_TOKEN},redirect:'manual',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('Meta HTTP '+r.status)
 const account=(await r.json()).business_discovery
 if(account?.username?.toLowerCase()!==profile||!Array.isArray(account.media?.data))throw Error('Perfil indisponível')
 return selectJobs(account.media.data)
}
