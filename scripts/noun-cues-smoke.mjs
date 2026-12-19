import {readFileSync} from 'node:fs'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const rows=read('src/noun-cues.ts').match(/const rows=`([\s\S]*?)`/)[1].split('\n').map(line=>line.split('|'))
const audio=JSON.parse(read('src/pinyin-audio.ts').match(/= (\{[\s\S]*\})/)[1])
const initials='b p m f d t n l g k h j q x zh ch sh r z c s y w'.split(' ')
const plain=s=>s.normalize('NFD').replace(/\u0308/g,'§').replace(/[\u0300-\u036f]/g,'').replace(/u§/g,'ü')
const zero={yi:'i',ye:'ie',ying:'ing',yu:'ü',yue:'üe',yun:'ün'}
if(rows.length!==47)throw new Error('未覆盖47个目标')
for(const [symbol,,text,pinyin,focus,focusPinyin,echo,syllable] of rows){
  if(!text.endsWith(focus))throw new Error(symbol+' 的例字没有收尾')
  const tokens=pinyin.split(' ')
  if(tokens.length!==Array.from(text).length||tokens.at(-1)!==focusPinyin)throw new Error(symbol+' 注音未对齐')
  const sound=plain(focusPinyin),initial=['zh','ch','sh',...initials].find(x=>sound.startsWith(x))||''
  const final=zero[sound]||sound.slice(initial.length)
  if((initials.includes(symbol)?initial:final)!==symbol)throw new Error(symbol+' 末字与目标声母／韵母不符')
  if(symbol!=='b'&&echo!==focusPinyin)throw new Error(symbol+' 例字录音与注音不同')
  if(plain(echo)!==syllable.slice(0,-1))throw new Error(symbol+' 音频音节与文字不同')
  const bytes=readFileSync(new URL('../assets/pinyin/'+syllable+'.mp3',import.meta.url))
  if(audio[symbol]!=='data:audio/mpeg;base64,'+bytes.toString('base64'))throw new Error(symbol+' 仍使用旧录音')
}
const expected={b:'一个萝卜',e:'一只小鹅',ui:'一只乌龟',an:'平平安安',ün:'一朵白云',eng:'一盏台灯'}
for(const [symbol,text] of Object.entries(expected))if(rows.find(row=>row[0]===symbol)?.[2]!==text)throw new Error(symbol+' 未采用用户示例')
console.log('47条名词／祝福语短句的收尾发音、注音与真人录音一致性通过')
