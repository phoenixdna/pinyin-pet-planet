import {readFile,writeFile} from 'node:fs/promises'
const root=new URL('../',import.meta.url)
const mapping=JSON.parse(await readFile(new URL('assets/phonics-map.json',root),'utf8')),data={}
for(const [symbol,sample] of Object.entries(mapping)){
  const path=sample==='ong-lesson'?'assets/phonics/ong-lesson.mp3':`assets/pinyin/${sample}.mp3`
  const bytes=await readFile(new URL(path,root));if(bytes.length<1000)throw new Error(`缺少拼音发音 ${symbol}`)
  data[symbol]=`data:audio/mpeg;base64,${bytes.toString('base64')}`
}
await writeFile(new URL('src/phonics-audio.ts',root),`// 声母课堂呼读音／韵母独立发音；来源与署名见 音频署名.md。\nexport const classroomPhonicsAudio:Record<string,string> = ${JSON.stringify(data)}\n`)
console.log('已嵌入 47 项课堂拼音读音，与例字音频分离')
const source=await readFile(new URL('src/noun-cues.ts',root),'utf8')
const cues=Object.fromEntries(source.match(/const rows=`([\s\S]*?)`/)[1].split('\n').map(row=>{const parts=row.split('|');return [parts[0],parts]}))
const endings=Object.fromEntries((await readFile(new URL('src/phonics-cues.ts',root),'utf8')).match(/const rows=`([\s\S]*?)`/)[1].split('\n').map(row=>{const [symbol,echo]=row.split('|');return [symbol,echo]}))
const examples={}
for(const [symbol,parts] of Object.entries(cues)){const bytes=await readFile(new URL(`assets/pinyin/${parts[7]}.mp3`,root));examples[symbol]=`data:audio/mpeg;base64,${bytes.toString('base64')}`}
const priority=['b','p','m','e','ui','eng','ong'],order=[...priority,...Object.keys(mapping).filter(s=>!priority.includes(s))]
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>拼音与例字发音对照</title><style>body{max-width:720px;margin:24px auto;padding:0 16px 45px;font-family:'Microsoft YaHei',sans-serif;color:#51445e;background:#f8f5fb}h1{font-size:24px}p{font-size:13px;line-height:1.8;color:#8b789b}.item{background:#fff;border:1px solid #e7dbf0;border-radius:18px;padding:18px;margin:15px 0}.item h2{margin:0 0 14px;color:#8263aa}.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}.pair strong{display:block;font-size:12px;margin-bottom:8px}.pair audio{width:100%;height:40px}small{display:block;color:#9b8da5;font-size:11px;line-height:1.7;margin-top:8px}@media(max-width:480px){.pair{grid-template-columns:1fr}}</style><h1>拼音发音 ≠ 例字整音节</h1><p>左侧听声母课堂呼读音或韵母独立发音；右侧听名词中的例字。声母用于认读时可用呼读音，拼读时要轻短。名词例字帮助联想，不能替代拼音的教学发音。</p><p>录音来源与处理见“音频署名.md”。此页供逐项审听，不把程序映射检查当作教学审音结论。</p>${order.map(symbol=>`<section class="item"><h2>${symbol}</h2><p><b>口诀：${cues[symbol][2]}，${Array(3).fill(endings[symbol]).join(' ' )}</b><br>例字保留原调；口诀末尾只重复本题拼音。</p><div class="pair"><div><strong>${Object.keys(mapping).indexOf(symbol)<23?'声母课堂呼读音':'韵母独立发音'}</strong><audio controls preload="none" src="${data[symbol]}"></audio><small>${symbol} · ${mapping[symbol]==='ong-lesson'?'ong 教学课例音轨':mapping[symbol]}</small></div><div><strong>例字“${cues[symbol][4]}” · ${cues[symbol][6]}</strong><audio controls preload="none" src="${examples[symbol]}"></audio><small>${cues[symbol][2]}</small></div></div></section>`).join('')}<script>document.addEventListener('play',event=>document.querySelectorAll('audio').forEach(audio=>{if(audio!==event.target)audio.pause()}),true)</script></html>`
await writeFile(new URL('发音对照.html',root),html)
