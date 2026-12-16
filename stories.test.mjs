import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {storyPosts,readStories} from './stories.mjs'
import {render} from './page.mjs'
const sample={type:'file',size:300,name:'2026-12-16-auxiliar-de-loja.png',sha:'a'.repeat(40)}
const now=Date.parse('2026-12-16T15:00Z')
test('Somente anúncios recentes em imagem, sem duplicatas',()=>{
 const entries=[sample,sample,{...sample,sha:'b'.repeat(40),name:'2026-12-16-erro.svg'}]
 assert.equal(storyPosts(entries,now).length,1)
 assert.equal(storyPosts(entries,now-86400000).length,0)
 assert.equal(storyPosts(entries,now+7*86400000).length,0)
})
test('Imagem individual, mural, busca e atribuição',async()=>{
 const [post]=storyPosts([sample],now)
 const items=[post,...JSON.parse(fs.readFileSync('seed.json'))]
 const get=p=>render('https://example.org'+p,items,'').text()
 for(const path of ['/tema/empregos','/?q=auxiliar','/noticia/'+post.id]){
  const html=await get(path)
  assert.ok(html.includes('<img src="'+post.image+'"'))
  assert.match(html,/Auxiliar de loja/)
 }
 assert.match(await get('/noticia/'+post.id),/og:image/)
 assert.match(await get('/'),/Empregos em Quixeramobim/)
})
test('Falha do GitHub preserva a lista anterior e coleção vazia remove posts',async t=>{
 const mock=t.mock.method(globalThis,'fetch',async()=>new Response('',{status:503}))
 await assert.rejects(readStories(),/503/)
 mock.mock.mockImplementation(async()=>Response.json([]))
 assert.deepEqual(await readStories(),[])
})
