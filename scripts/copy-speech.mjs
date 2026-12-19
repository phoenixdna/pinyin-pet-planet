import {readFileSync,copyFileSync,mkdirSync} from 'node:fs'
const manifest=JSON.parse(readFileSync('assets/speech-manifest.json','utf8'))
const folder=process.argv.includes('--dev')?'web/public/speech':'dist/speech'
mkdirSync(folder,{recursive:true})
for(const path of Object.values(manifest.sources)){
  const name=path.split('/').at(-1);copyFileSync('assets/speech/'+name,folder+'/'+name)
}
console.log(`已复制${Object.keys(manifest.sources).length}条词句音频；发布时必须包含speech目录`)
