import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {render} from './page.mjs'
import {update} from './news.mjs'
const seed=JSON.parse(fs.readFileSync('seed.json'))
const get=path=>render('https://example.org'+path,seed,'')
test('Capa, arquivo e links oficiais',async()=>{
 assert.equal(get('/').status,200)
 for(const a of seed)assert.ok((await get('/noticia/'+a.id).text()).includes(a.url))
 assert.equal(get('/noticia/0').status,404)
 assert.match(await get('/?q=saude').text(),/Conferência Nacional/)
 assert.ok(!(await get('/?q=%3Cscript%3E').text()).includes('<script>'))
 assert.match(await get('/sitemap.xml').text(),/noticia\/2019/)
 assert.equal((await get('/feed.xml').text()).match(/<item>/g).length,seed.length)
})
test('Coleta sem duplicação e proteção contra mudanças na fonte',async t=>{
 const entry='<span class="tag_news"> #Edital </span><h4><a class="LinkInforma3" href="/informa/2020/teste"><strong>TESTE</strong></a></h4>'
 const mock=t.mock.method(globalThis,'fetch',async url=>new Response(url.endsWith('.php')?entry+entry:'<i class="bi-calendar-event"></i> 10/12/2026'))
 const result=await update(seed)
 assert.equal(result.length,seed.length+1)
 assert.equal(result[0].date,'2026-12-10')
 mock.mock.mockImplementation(async()=>new Response(''))
 await assert.rejects(update(result),/Formato desconhecido/)
})
