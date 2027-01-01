import {portal} from './jobs.mjs'
import {landscape,icon} from './art.mjs'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const day=a=>new Date(a.date+'T12:00Z').toLocaleDateString('pt-BR',{dateStyle:'long',timeZone:'America/Fortaleza'})
const clock=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Fortaleza',dateStyle:'short',timeStyle:'short'})
function timing(x){
 if(x.original){
  const [date,hour]=clock.format(new Date(x.original)).split(/,? /)
  return `<span class="dates"><time datetime="${esc(x.original)}">${date} às ${hour}</time><span>quixeramobimagora.com.br</span></span>`
 }
 if(!x.publishedAt)return '<time datetime="'+x.date+'">'+day(x)+'</time>'
 const [date,hour]=clock.format(new Date(x.publishedAt)).split(/,? /)
 return `<span class="dates"><time datetime="${x.date}">Fonte · ${day(x)}</time><time datetime="${esc(x.publishedAt)}">No portal · ${date} às ${hour}</time></span>`
}
function cover(x,featured=false){
 return `<img class="cover" src="${esc(x.cover)}" width="600" height="450" alt="${esc(x.title)}" ${featured?'fetchpriority="high"':'loading="lazy"'} decoding="async">`
}
const brand='Quixeramobim Agora'
const href=a=>'/noticia/'+a.id
const urlFor=s=>'/tema/'+encodeURIComponent(norm(s))
function editorial(a){
 if(a.code||a.image||a.original)return a
 if(a.id==='2020')return {...a,title:'Prefeitura divulga portaria sobre taxas de 2027 e prorrogação de alvarás de 2026',lead:'Consulte a Portaria SEAD nº 2812/001/2026 na página oficial do município.'}
 if(a.id==='2019'&&a.title.includes('2027/2030'))return {...a,title:'Quixeramobim divulga representantes do CACS-Fundeb para 2027 a 2030',lead:'A Prefeitura publicou a lista do conselho municipal e as atas das eleições dos representantes.',extra:'A página reúne também as indicações para o conselho e a portaria de nomeação. Para conferir os nomes, consulte os documentos na seção de links da publicação.'}
 const ref=a.lead.match(/edital nº?\s*([0-9/]+)/i)?.[1]
 if(ref&&a.title.includes('convocação'))return {...a,title:a.title+' para a seleção '+ref,lead:'A Prefeitura de Quixeramobim publicou uma convocação referente à seleção pública do edital nº '+ref+'. Consulte o anexo da publicação para conferir a lista de candidatos.'}
 if(a.id==='2016'&&a.lead.includes('creche'))return {...a,title:'Edital orienta inscrição para vagas em creches municipais'}
 return a
}
export function render(url,rows,css){
 const {origin,pathname:p,searchParams}=new URL(url)
 const data=rows.map(editorial)
 const send=(body,type='text/html',status=200)=>new Response(body,{status,headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'public, max-age=120','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; img-src https://raw.githubusercontent.com https://www.quixeramobim.ce.gov.br https://filesystem.assesi.com.br https://quixeramobimagora.com.br; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"}})
 const sections=[...new Set(['Empregos',...data.map(a=>a.section)])]
 if(p==='/robots.txt')return send('User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml','text/plain')
 if(p==='/sitemap.xml')return send('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',...sections.map(urlFor),...data.map(href)].map(x=>'<url><loc>'+esc(origin+x)+'</loc></url>').join('')+'</urlset>','application/xml')
 if(p==='/feed.xml')return send('<rss version="2.0"><channel><title>'+brand+'</title><link>'+origin+'</link><description>Vagas e boletins municipais</description>'+data.map(a=>`<item><title>${esc(a.title)}</title><link>${origin+href(a)}</link><guid>${origin+href(a)}</guid><description>${esc(a.lead)}</description></item>`).join('')+'</channel></rss>','application/rss+xml')
 const q=(searchParams.get('q')||'').trim().slice(0,100)
 const section=sections.find(s=>urlFor(s)===p)
 const story=data.find(a=>href(a)===p)
 const home=p==='/'&&!q
 const missing=!story&&!section&&p!=='/'&&p!=='/ultimas'
 const headline=missing?'Página não encontrada':story?.title||(section==='Empregos'?'Empregos em Quixeramobim':section)||(q?'Busca por “'+q+'”':home?'Notícias de Quixeramobim, Ceará':'Últimas notícias')
 const desc=story?.lead||(section==='Empregos'?'Vagas de emprego em Quixeramobim e links para os anúncios originais.':'')||'Acompanhe os boletins de Quixeramobim, no Sertão Central do Ceará. Educação, editais, cultura e saúde com links para a fonte oficial.'
 const list=data.filter(a=>(!section||a.section===section)&&norm([a.title,a.section,a.lead].join(' ')).includes(norm(q)))
 const news=data.filter(x=>!x.code&&!x.image)
 const a=news[0]||data[0]
 const vacancies=data.filter(x=>x.code)
 const total=vacancies.reduce((n,x)=>n+x.count,0)
 const label=total===1?'1 vaga':total+' vagas'
 const banner=total?`<a href="/tema/empregos" class="jobbar"><b>${label} em Quixeramobim</b><span>IDT/SINE · Ver oportunidades →</span></a>`:''

 const imageTag=x=>`<img src="${esc(x.image)}" alt="Anúncio de emprego em Quixeramobim — ${esc(x.title)}" loading="lazy" decoding="async">`
 const card=x=>`<a class="item" href="${href(x)}">${x.image?imageTag(x):x.cover?cover(x):icon(x.section)}<div><small>${x.code?"IDT/SINE · "+esc(x.code):esc(x.section)}</small><h3>${esc(x.title)}</h3>${x.code?"<div>"+esc(x.experience)+"</div>":""}${timing(x)}</div></a>`
 const hero=`<a class="hero${a.cover?' illustrated':''}" href="${href(a)}">${landscape()}${a.cover?cover(a,true):''}<div class="copy"><small>${esc(a.section)}</small>${timing(a)}<h2>${esc(a.title)}</h2><p>${esc(a.lead)}</p><b>Ler notícia &nbsp; →</b></div></a>`
 const grid=arr=>'<div class="grid">'+arr.map(card).join('')+'</div>'
 const jobsLink='<a class="cta" href="https://www.instagram.com/empregosquixeramobim/">Ver @empregosquixeramobim no Instagram ↗</a>'
 const images=list.filter(x=>x.image)
 const wall=`<section class="wall"><div class="line"><h2>Vagas do Instagram</h2></div><p>Divulgadas por <a href="https://www.instagram.com/empregosquixeramobim/">@empregosquixeramobim ↗</a></p>${images.length?'<div class="postgrid">'+images.map(x=>`<a href="${href(x)}">${imageTag(x)}<h3>${esc(x.title)}</h3><time>${day(x)}</time></a>`).join('')+'</div>':'<p>Sem imagens publicadas nos últimos sete dias.</p>'}</section>`
 const jobsPage=wall+`<div class="jobbox"><small>Quadro do IDT/SINE</small><h2>${total?label+' em Quixeramobim':'Consulte as oportunidades'}</h2><p>Confira a data de cada oferta e confirme a disponibilidade no IDT/SINE antes de se deslocar.</p><a class="cta" href="${portal}">Consultar o IDT/SINE ↗</a></div>`+(total?grid(vacancies):'<p>Sem vagas recentes importadas. Consulte o quadro oficial acima.</p>')+(list.some(x=>!x.code&&!x.image)?'<h2>Boletins da Prefeitura</h2>'+grid(list.filter(x=>!x.code&&!x.image)):'')
 const article=x=>x.original?`<article><small><a href="${urlFor(x.section)}">${esc(x.section)}</a></small><h1>${esc(x.title)}</h1>${timing(x)}<figure>${cover(x,true)}<figcaption>Imagem e reportagem · quixeramobimagora.com.br</figcaption></figure>${x.lead.startsWith('Confira a reportagem')?'':'<p>'+esc(x.lead)+'</p>'}<a class="cta" href="${esc(x.url)}">Ler a reportagem na fonte ↗</a><aside>Seleção automática de notícias locais. A autoria e o conteúdo da matéria são do veículo de origem.</aside><a href="/">← Voltar à capa</a></article>`:x.image?`<article class="story"><a href="/tema/empregos">← Empregos em Quixeramobim</a><h1>${esc(x.title)}</h1><time>${day(x)}</time><p>${esc(x.lead)}</p><a href="${esc(x.image)}">${imageTag(x)}</a>${jobsLink}</article>`:x.code?`<article><small><a href="/tema/empregos">Empregos</a></small><h1>${esc(x.title)}</h1>${timing(x)}<p>${esc(x.lead)}</p><a class="cta" href="${esc(x.url)}">Consultar no IDT/SINE ↗</a><aside>IDT/SINE · Oferta nº ${esc(x.code)}. Confirme a disponibilidade com a unidade de atendimento. Nunca pague para participar de uma seleção.</aside><a href="/tema/empregos">← Ver outras vagas</a></article>`:`<article><small><a href="${urlFor(x.section)}">${esc(x.section)}</a></small><h1>${esc(x.title)}</h1>${timing(x)}${x.cover?`<figure><a href="${esc(x.cover)}">${cover(x,true)}</a><figcaption>Imagem da Prefeitura de Quixeramobim · Horário de Brasília</figcaption></figure>` :icon(x.section)}<p>${esc(x.lead||'A Prefeitura de Quixeramobim divulgou a publicação acima. Veja o conteúdo na fonte oficial.')}</p>${x.extra?'<p>'+esc(x.extra)+'</p>':''}<a class="cta" href="${esc(x.url)}">Ver publicação da Prefeitura ↗</a><aside>Este boletim foi gerado a partir de dados da Prefeitura de Quixeramobim. Confira prazos e possíveis retificações diretamente na fonte.</aside><a href="/">← Voltar à capa</a></article>`
 const title=esc(headline+' | '+brand)
 const canonical=esc(origin+p)
 const schema={'@context':'https://schema.org','@type':story?'NewsArticle':'CollectionPage',url:origin+p,name:headline,...story&&{headline,datePublished:story.original||story.publishedAt||story.date,image:story.cover||story.image,isBasedOn:story.url,author:{'@type':'Organization',name:story.original?'quixeramobimagora.com.br':brand}}}
 return send(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${esc(desc)}">${(story?.cover||story?.image)?'<meta property="og:image" content="'+esc(story.cover||story.image)+'">':''}<meta property="og:title" content="${title}"><meta property="og:type" content="${story?'article':'website'}"><meta property="og:url" content="${canonical}"><meta property="og:description" content="${esc(desc)}"><link rel="canonical" href="${canonical}"><link rel="alternate" type="application/rss+xml" href="/feed.xml">${q||missing?'<meta name="robots" content="noindex">':''}<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script><style>${css}</style>
 <body><div class="bar"><div><span>Quixeramobim · CE</span><span>${new Date().toLocaleDateString('pt-BR',{timeZone:'America/Fortaleza',dateStyle:'long'})}</span></div></div>
 <header><a class="brand" href="/"><svg viewBox="0 0 52 46" aria-hidden="true"><circle cx="26" cy="25" r="18" fill="#f59b34"/><path d="M0 29Q11 20 26 29T52 28V45H0" fill="#fffdf8"/><path d="M1 31Q12 23 26 31T51 30M5 39Q14 33 26 39T46 39" fill="none" stroke="#11635a" stroke-width="4"/></svg>Quixeramobim <em>Agora</em></a><form action="/" role="search"><input aria-label="Buscar notícias" type="search" name="q" placeholder="Buscar notícias" maxlength="100" value="${esc(q)}"><button aria-label="Buscar"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg></button></form></header>
 <nav>${[['Início','/'],['Últimas','/ultimas'],...sections.map(s=>[s==='Empregos'?'Empregos em Quixeramobim':s,urlFor(s)]),['RSS ↗','/feed.xml']].map(([s,u])=>`<a href="${u}" ${p===u&&!q?'class="on" aria-current="page"':''}>${esc(s)}</a>`).join('')}</nav>
 <main>${missing?'<h1>Página não encontrada</h1><a href="/">Voltar à capa</a>':story?article(story):home?'<h1 class="sr">'+brand+'</h1>'+hero+banner+'<div class="line"><h2>Últimas notícias</h2><a href="/ultimas">Ver todas →</a></div>'+grid(news.slice(1,7)):'<h1>'+esc(headline)+'</h1>'+(section==='Empregos'?jobsPage:list.length?grid(list):'<p>Nenhum resultado. Tente outro termo.</p><a href="/">Voltar à capa</a>')}</main>
 <footer><b>Quixeramobim Agora</b><p>Portal independente · Notícias locais, <a href="/tema/empregos">Vagas do IDT/SINE</a> e boletins da <a href="https://www.quixeramobim.ce.gov.br/informa.php">Prefeitura de Quixeramobim</a></p><a href="#">Voltar ao topo ↑</a></footer></body></html>`, 'text/html',missing?404:200)
}
