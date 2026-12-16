import http from 'node:http'
import fs from 'node:fs'
import {render} from './page.mjs'
import {update} from './news.mjs'
const seed=JSON.parse(fs.readFileSync('seed.json'))
const rows=process.argv.includes('--refresh')?await update(seed):seed
http.createServer(async(req,res)=>{
 const r=render('http://localhost:8787'+req.url,rows,fs.readFileSync('style.css','utf8'))
 res.writeHead(r.status,Object.fromEntries(r.headers))
 res.end(await r.text())
}).listen(8787,'127.0.0.1',()=>console.log('http://127.0.0.1:8787'))
