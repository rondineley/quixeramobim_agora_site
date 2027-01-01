const box=document.getElementById('portal')
let jobs=edition.jobs, stories=edition.stories, run=0
async function show(keep=false){
 const token=++run
 const path=location.hash.slice(1)||'/'
 const rows=withStories(combine(jobs,edition.posts),stories)
 const result=await render('https://local.invalid'+path,rows,'').text()
 if(token!==run)return
 const doc=new DOMParser().parseFromString(result,'text/html')
 const y=scrollY
 document.title=doc.title
 box.innerHTML=doc.body.innerHTML
 box.querySelector('.bar span:last-child').textContent='Edição de '+clock.format(new Date(edition.checkedAt)).replace(', ',' às ')
 for(const el of box.querySelectorAll('a')){
  const url=el.getAttribute('href')
  if(url==='/feed.xml'){el.remove();continue}
  if(url==='#'){el.onclick=e=>{e.preventDefault();scrollTo(0,0)}}
  else if(url.startsWith('/'))el.href='#'+url
  else {el.target='_blank';el.rel='noopener noreferrer'}
 }
 box.querySelector('form').onsubmit=e=>{e.preventDefault();location.hash='/?q='+encodeURIComponent(box.querySelector('input').value)}
 scrollTo(0,keep?y:0)
}
async function fetchEdition(){
 const r=await fetch('https://raw.githubusercontent.com/rondineley/quixeramobim_agora_site/main/edition.json',{cache:'no-store',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('Edição indisponível')
 const data=await r.json()
 if(data.posts?.length&&Date.parse(data.checkedAt)>Date.parse(edition.checkedAt)){
  edition=data
  jobs=data.jobs
  stories=data.stories
  if(!document.querySelector('input:focus'))await show(true)
 }
}
async function refresh(){
 const [j,s]=await Promise.allSettled([fetchJobs(),readStories()])
 if(j.status==='fulfilled')jobs=j.value
 if(s.status==='fulfilled')stories=s.value
 if(!document.querySelector('input:focus'))await show(true)
}
window.onhashchange=()=>show()
show()
fetchEdition().catch(console.warn).finally(refresh)
setInterval(refresh,interval)
setInterval(()=>fetchEdition().catch(console.warn),15*60*1000)
