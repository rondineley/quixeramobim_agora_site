export const interval=2*60*60*1000
export const portal='https://vagas.idt.org.br/?municipio=Quixeramobim'
const city=s=>String(s).trim().toLowerCase()==='quixeramobim'
const clean=s=>typeof s==='string'?s.trim().replace(/\s+/g,' ').slice(0,140):''
function iso(s){
 if(!/^\d\d\/\d\d\/\d{4}$/.test(s))return ''
 const d=s.split('/').reverse().join('-')
 return Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d)?d:''
}
export function recent(rows,now=Date.now()){
 return rows.filter(a=>{
  const age=now-Date.parse(a.date+'T03:00:00Z')
  return a.id.startsWith('sine-')&&age>=0&&age<7*86400000
 })
}
export function selectJobs(payload,now=Date.now()){
 if(!Array.isArray(payload?.vagas)||!iso(payload.ultima_atualizacao)||
   (payload.vagas.length&&!payload.vagas.some(v=>v.municipio_trabalho&&v.identificacao_vagas)))throw Error('Formato IDT inesperado')
 const result=new Map()
 for(const v of payload.vagas){
  if(!city(v.municipio_trabalho))continue
  const code=String(v.identificacao_vagas)
  const count=Number(v.qtde_vagas)
  const title=clean(v.ocupacao)
  const date=iso(v.data_disponibilidade||v.data)
  if(!/^\d{1,20}$/.test(code)||!Number.isSafeInteger(count)||count<1||!title||!date)continue
  const experience=clean(v.experiencia)
  const details=[clean(v.tipo_contratacao),clean(v.escolaridade),experience,v.pcd==='exclusiva'?'Exclusiva para PcD':''].filter(Boolean)
  result.set(code,{id:'sine-'+code,code,section:'Empregos',title,count,experience,date,
   lead:[count+(count===1?' vaga':' vagas')+' em Quixeramobim',...details].join(' · '),
   url:portal+'&q='+encodeURIComponent(title)})
 }
 return recent([...result.values()],now)
}
export async function fetchJobs(){
 const r=await fetch('https://vagas.idt.org.br/api/vagas',{redirect:'manual',signal:AbortSignal.timeout(18000)})
 if(!r.ok)throw Error('IDT HTTP '+r.status)
 return selectJobs(await r.json())
}
export function combine(jobs,posts){
 return [...recent(jobs),...posts.map(a=>/^empregos?$/i.test(a.section)?{...a,section:'Empregos'}:a)]
  .sort((a,b)=>b.date.localeCompare(a.date))
}
