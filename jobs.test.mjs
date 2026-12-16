import test from 'node:test'
import assert from 'node:assert/strict'
import {fetchJobs,selectJobs,interval} from './jobs.mjs'
import {render} from './page.mjs'
import fs from 'node:fs'
const seed=JSON.parse(fs.readFileSync('seed.json'))
const post={id:'123',caption:'Vaga para atendente em Quixeramobim',permalink:'https://www.instagram.com/p/TEST/',timestamp:new Date().toISOString()}
test('Filtro local, duplicatas, prazo e anúncio original',async()=>{
 assert.equal(interval,7200000)
 const rows=selectJobs([post,post])
 assert.equal(rows.length,1)
 for(const caption of ['Vaga encerrada em Quixeramobim','Vaga em Fortaleza @empregosquixeramobim','Feriado em Quixeramobim'])assert.equal(selectJobs([{...post,caption}]).length,0)
 assert.equal(selectJobs([post],Date.now()+8*86400000).length,0)
 const page=path=>render('https://example.org'+path,[...rows,...seed],'').text()
 assert.match(await page('/tema/empregos'),/atendente/)
 assert.ok((await page('/noticia/ig-123')).includes(post.permalink))
 assert.match(await render('https://example.org/tema/empregos',seed,'').text(),/Ainda não há vagas/)
})
test('Meta simulada e configuração ausente',async t=>{
 assert.equal(await fetchJobs({}),null)
 t.mock.method(globalThis,'fetch',async url=>{
  assert.ok(url.searchParams.get('fields').includes('business_discovery.username(empregosquixeramobim)'))
  return Response.json({business_discovery:{username:'empregosquixeramobim',media:{data:[post]}}})
 })
 assert.equal((await fetchJobs({META_TOKEN:'test',IG_USER_ID:'123'})).length,1)
})
