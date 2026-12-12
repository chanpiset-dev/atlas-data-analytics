const fs=require('node:fs')
fs.mkdirSync('public',{recursive:true})
for(const name of ['index.html','style.css','metrics.js','catalog.js','charts.js','lesson.js','atlas.js'])fs.copyFileSync(name,'public/'+name)
const src='node_modules/katex/'
for(const name of ['katex.min.css','katex.min.js','fonts'])fs.cpSync(src+'dist/'+name,'public/'+name,{recursive:true})
fs.copyFileSync(src+'LICENSE','public/katex-LICENSE.txt')
