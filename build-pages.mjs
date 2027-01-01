import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const code=['art.mjs','jobs.mjs','stories.mjs','page.mjs','browser.mjs'].map(p=>read(p)
 .replace(/^import .*$/gm,'').replaceAll('export ','').replace("'User-Agent':'Quixeramobim-Agora',",'')).join('\n')
const data=JSON.stringify(JSON.parse(read('edition.json'))).replaceAll('<','\\u003c')
const script='let edition='+data+'\n'+code.replaceAll('</script>','<\\/script>')
new Function(script)
fs.writeFileSync('index.html','<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quixeramobim Agora</title><meta name="description" content="Notícias de Quixeramobim, reportagens locais, editais e vagas de emprego do IDT/SINE."><style>'+read('style.css')+'</style></head><body><div id="portal"></div><script>'+script+'</script></body></html>')
