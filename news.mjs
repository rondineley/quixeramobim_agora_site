const base='https://www.quixeramobim.ce.gov.br'
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;|\s+/g,' ').trim()
const names=/\b(cacs|fundeb|sus|ce|pnab|iptu|ufc|ifce)\b/gi
export function sentence(s){
 if(s!==s.toUpperCase())return s
 return s.slice(0,1)+s.slice(1).toLowerCase().replace(names,x=>x.toUpperCase()).replace(/quixeramobim/g,'Quixeramobim').replace('cultura viva','Cultura Viva').replace('conferência nacional de saúde','Conferência Nacional de Saúde')
}
async function read(path){
 const r=await fetch(base+path,{signal:AbortSignal.timeout(8500),redirect:'manual'})
 if(!r.ok)throw Error('Prefeitura HTTP '+r.status)
 return r.text()
}
export function coverFrom(doc){
 const src=doc.match(/property=["']og:image["']\s+content=["']([^"']+)/i)?.[1]
 if(!src)return
 try{
  const u=new URL(src,base)
  if([base,'https://filesystem.assesi.com.br'].includes(u.origin)&&!u.username&&!u.password)return u.href
 }catch{}
}
export async function update(old=[]){
 const pages=await Promise.allSettled([read('/informa.php'),read('/secretaria.php?sec=22')])
 const html=pages.map(p=>p.value||'').join('')
 const matches=[...html.matchAll(/class="tag_news">\s*#([^<]+)<\/span>\s*<h4[^>]*>\s*<a class="LinkInforma3" href="(\/informa\/(\d+)\/[\w-]+)">\s*<strong>(.*?)<\/strong>/gs)]
 if(!matches.length)throw Error('Formato desconhecido')
 const map=new Map(old.map(a=>[a.id,a]))
 for(const [,tag,path,id,raw] of matches.slice(0,18)){
  const title=sentence(clean(raw))
  if(!title||map.get(id)?.cover&&map.get(id)?.publishedAt&&map.get(id)?.title===title&&map.get(id).url===base+path)continue
  try{
   const doc=await read(path)
   const date=doc.match(/bi-calendar-event[^>]*><\/i>\s*(\d\d)\/(\d\d)\/(\d{4})/)
   if(!date)throw Error('Sem data')
   const lead=clean(doc.match(/class=['"]p-abre['"]>(.*?)<\/p>/s)?.[1]||'')
   const section=/cultura/i.test(title)?'Cultura':/edital|concurso/i.test(title)?'Editais':clean(tag)
   map.set(id,{id,cover:coverFrom(doc),publishedAt:map.get(id)?.publishedAt||new Date().toISOString(),title,section,url:base+path,date:date[3]+'-'+date[2]+'-'+date[1],lead:sentence(lead.length>165?lead.slice(0,162).replace(/\s+\S*$/,'')+'…':lead)})
  }catch(e){console.warn(id,e.message)}
 }
 if(!map.size)throw Error('Nenhum boletim válido')
 return [...map.values()].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id).slice(0,100)
}
