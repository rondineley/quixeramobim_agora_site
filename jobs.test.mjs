import test from 'node:test'
import assert from 'node:assert/strict'
import {selectJobs,interval,combine,fetchJobs} from './jobs.mjs'
import {render} from './page.mjs'
import fs from 'node:fs'
const seed=JSON.parse(fs.readFileSync('seed.json'))
const date=new Date(Date.now()-10800000).toISOString().slice(0,10).split('-').reverse().join('/')
const post={identificacao_vagas:'123',ocupacao:'Atendente',qtde_vagas:2,municipio_trabalho:'Quixeramobim',data_disponibilidade:date}
const payload=(...vagas)=>({ultima_atualizacao:date,vagas})
test('Município de trabalho, identificadores distintos, vencimento e quadro vazio',()=>{
 assert.equal(interval,7200000)
 const rows=selectJobs(payload(post,post,{...post,identificacao_vagas:'124'},{...post,municipio:'Quixeramobim',municipio_trabalho:'Quixadá',identificacao_vagas:'125'}))
 assert.equal(rows.length,2)
 assert.equal(selectJobs(payload(post),Date.now()+8*86400000).length,0)
 assert.deepEqual(selectJobs(payload()),[])
 assert.throws(()=>selectJobs({}),/Formato/)
})
test('Painel, busca, anúncio e link oficial',async()=>{
 const rows=combine(selectJobs(payload(post)),seed)
 const page=path=>render('https://example.org'+path,rows,'').text()
 assert.match(await page('/tema/empregos'),/2 vagas em Quixeramobim/)
 assert.match(await page('/?q=atendente'),/sine-123/)
 assert.match(await page('/noticia/sine-123'),/vagas.idt.org.br.*municipio=Quixeramobim.*q=Atendente/)
 assert.match(await render('https://example.org/tema/empregos',seed,'').text(),/Sem vagas recentes/)
})
test('Falha de rede e remoção de vagas retiradas pelo IDT',async t=>{
 const mock=t.mock.method(globalThis,'fetch',async()=>new Response('',{status:503}))
 await assert.rejects(fetchJobs(),/503/)
 mock.mock.mockImplementation(async()=>Response.json(payload()))
 assert.deepEqual(await fetchJobs(),[])
})
