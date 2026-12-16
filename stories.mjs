const repo='rondineley/quixeramobim_agora_site'
const profile='https://www.instagram.com/empregosquixeramobim/'
export function storyPosts(files,now=Date.now()){
 const seen=new Set()
 const posts=[]
 for(const {name,sha,type,size} of files){
  if(type!=='file'||!(/^[a-f0-9]{40}$/.test(sha))||size<1||size>8*1024*1024||seen.has(sha))continue
  const match=/^(\d{4}-\d\d-\d\d)[-_ ]+([\p{L}\d _-]{1,100})\.(?:jpe?g|png|webp)$/iu.exec(name)
  if(!match)continue
  const [,date,role]=match
  const start=Date.parse(date+'T03:00:00Z')
  if(!Number.isFinite(start)||new Date(start).toISOString().slice(0,10)!==date||now<start||now-start>=7*86400000)continue
  const label=role.replace(/[-_ ]+/g,' ').trim()
  if(!label)continue
  seen.add(sha)
  posts.push({id:'story-'+sha.slice(0,16),date,title:label[0].toUpperCase()+label.slice(1),section:'Empregos',
   lead:'Vaga em Quixeramobim divulgada por @empregosquixeramobim. Consulte a imagem e confirme se a seleção continua aberta.',
   url:profile,image:'https://raw.githubusercontent.com/'+repo+'/main/stories/'+encodeURIComponent(name)+'?v='+sha})
 }
 return posts.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,80)
}
export async function readStories(){
 const r=await fetch('https://api.github.com/repos/'+repo+'/contents/stories?ref=main',{
  headers:{'User-Agent':'Quixeramobim-Agora','Accept':'application/vnd.github+json'},signal:AbortSignal.timeout(10000)})
 if(!r.ok)throw Error('Stories HTTP '+r.status)
 const files=await r.json()
 if(!Array.isArray(files))throw Error('Lista de imagens inválida')
 return storyPosts(files)
}
export function withStories(rows,stories){
 return [...stories.filter(x=>Date.now()-Date.parse(x.date+'T03:00:00Z')<7*86400000),...rows].sort((a,b)=>b.date.localeCompare(a.date))
}
