import {readFileSync} from 'node:fs'
import ts from 'typescript'
const root=new URL('../',import.meta.url),read=path=>readFileSync(new URL(path,root),'utf8')
const mapping=JSON.parse(read('assets/phonics-map.json'))
const phonics=JSON.parse(read('src/phonics-audio.ts').match(/= (\{[\s\S]*\})/)[1])
const examples=JSON.parse(read('src/pinyin-audio.ts').match(/= (\{[\s\S]*\})/)[1])
if(Object.keys(phonics).length!==47)throw new Error('课堂发音不完整')
for(const [symbol,id] of Object.entries(mapping)){
  const path=id==='ong-lesson'?'assets/phonics/ong-lesson.mp3':`assets/pinyin/${id}.mp3`
  if(phonics[symbol]!=='data:audio/mpeg;base64,'+readFileSync(new URL(path,root)).toString('base64'))throw new Error(symbol+'课堂录音映射错误')
}
const expected={b:'bo1',p:'po1',m:'mo1',f:'fo1',d:'de1',t:'te1',n:'ne1',l:'le1',o:'o1',e:'e1',ui:'wei1',eng:'eng1',ong:'ong-lesson'}
for(const [symbol,id] of Object.entries(expected))if(mapping[symbol]!==id)throw new Error(symbol+'呼读音或独立韵母映射回退')
for(const symbol of ['m','d','n','l','q','a','o','e','ui','eng','ong'])if(phonics[symbol]===examples[symbol])throw new Error(symbol+'仍拿例字音替代拼音音')
const review=read('发音对照.html')
if((review.match(/<audio /g)||[]).length!==94)throw new Error('缺少47组拼音／例字对照')
console.log('47项独立课堂发音映射、与例字隔离、关键错误回归和94个审听入口通过（不代表完成教学审音）')

// 加载真实的题库与核对函数，验证不再把名词末字作为三遍拼音的答案。
const modules=new Map()
async function localModule(path){
  if(modules.has(path))return modules.get(path)
  let source=read(path)
  for(const item of [...source.matchAll(/from ['"](.\/[^'"]+)['"]/g)]){
    const resolved=new URL(item[1]+'.ts',new URL(path,root))
    const relative=resolved.href.slice(root.href.length)
    source=source.replace(item[0],`from '${await localModule(relative)}'`)
  }
  const result=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}})
  const url='data:text/javascript;base64,'+Buffer.from(result.outputText).toString('base64');modules.set(path,url);return url
}
const {compareChant,questionFor}=await import(await localModule('src/training-questions.ts'))
const {phonicsCues}=await import(await localModule('src/phonics-cues.ts'))
for(const [symbol,good,bad] of [['m','mo','马'],['d','de','滴'],['q','qi','球'],['a','a','马'],['ui','wei','龟'],['iu','you','牛'],['eng','eng','灯'],['ong','ong','钟']]){
  const body=questionFor(symbol).line.text
  if(!compareChant(symbol,body+good.repeat(3)).correct)throw new Error(symbol+' 正确拼音三遍被拒绝')
  if(compareChant(symbol,body+bad.repeat(3)).correct)throw new Error(symbol+' 仍接受例字整音节代替本题拼音')
  if(compareChant(symbol,body+good.repeat(2)).correct)throw new Error(symbol+' 未读够三遍也通过')
}
for(const [symbol,echo] of Object.entries({d:'dē',m:'mō',r:'rī',ui:'uī',iu:'iū',eng:'ēng',ong:'ōng'}))if(phonicsCues[symbol].echo!==echo)throw new Error(symbol+' 口诀收尾文字不是要求的第一声')
console.log('口诀收尾拼音文字、三遍识别与错误整音节拒绝检查通过（不包含声学声调评分）')
