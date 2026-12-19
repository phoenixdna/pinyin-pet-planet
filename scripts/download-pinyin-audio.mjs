import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cueSource=await readFile(resolve(root,'src/noun-cues.ts'),'utf8')
const cueRows=cueSource.match(/const rows=`([\s\S]*?)`/)?.[1]
if(!cueRows)throw new Error('找不到名词口诀数据')
const map=Object.fromEntries(cueRows.split('\n').map(row=>{const fields=row.split('|');return [fields[0],fields[7]]}))
const dest = resolve(root,'assets/pinyin')
await mkdir(dest,{recursive:true})
const unique = [...new Set(Object.values(map))]
const failed=[]
for(const syllable of unique){
  const file=resolve(dest,`${syllable}.mp3`)
  try { const existing=await readFile(file); if(existing.length>1000)continue } catch {}
  const url=`https://api.github.com/repos/hugolpz/audio-cmn/contents/24k-abr/syllabs/cmn-${syllable}.mp3`
  try {const response=await fetch(url,{headers:{'Accept':'application/vnd.github+json'},signal:AbortSignal.timeout(10000)});if(!response.ok)throw new Error(String(response.status));const result=await response.json();if(result.encoding!=='base64'||!result.content)throw new Error('missing audio');const bytes=Buffer.from(result.content,'base64');if(bytes.length<1000)throw new Error('empty');await writeFile(file,bytes)} catch(error){failed.push(`${syllable}: ${error.message}`)}
}
console.log(`已取得 ${unique.length-failed.length}/${unique.length} 个不同音节。`)
if(failed.length)throw new Error('缺失：'+failed.join(', '))
await writeFile(resolve(root,'scripts/pinyin-syllables.txt'),unique.join('\n')+'\n','utf8')
const data={}
for(const [letter,syllable] of Object.entries(map)){
  try{const bytes=await readFile(resolve(dest,`${syllable}.mp3`));data[letter]=`data:audio/mpeg;base64,${bytes.toString('base64')}`}catch{}
}
await writeFile(resolve(root,'src/pinyin-audio.ts'),`// 仅用于例字整音节，禁止当作声母或韵母本音。录音：Chen Wang，audio-cmn，CC BY-SA。\nexport const exampleSyllableAudio: Record<string,string> = ${JSON.stringify(data)}\n`)
