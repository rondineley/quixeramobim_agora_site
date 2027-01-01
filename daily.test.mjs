import test from 'node:test'
import assert from 'node:assert/strict'
import {headlines} from './daily.mjs'
const source='https://quixeramobimagora.com.br'
const post={id:1234,link:source+'/noticia/',date_gmt:'2026-12-30T01:00:00',title:{rendered:'Futsal em Quixeramobim'},_embedded:{'wp:featuredmedia':[{source_url:source+'/wp-content/uploads/foto.jpg'}]}}
const now=Date.parse('2027-01-01T12:00:00Z')
test('A edição diária filtra por cidade, valida os links e preserva a data inicial',()=>{
 const rows=headlines([post,post,{...post,id:2,title:{rendered:'Outra cidade'}},{...post,id:3,title:{rendered:'Quixeramobim'},link:'https://example.com/'}],[],now)
 assert.equal(rows.length,1)
 assert.equal(rows[0].date,'2026-12-29')
 assert.equal(rows[0].section,'Esportes')
 assert.deepEqual(headlines([post],rows,now+100000),rows)
 assert.throws(()=>headlines([]))
})
