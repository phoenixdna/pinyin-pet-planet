import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {pinyin,customPinyin} from 'pinyin-pro'
const root=new URL('../',import.meta.url)
const read=path=>readFile(new URL(path,root),'utf8')
const source=await read('src/word-curriculum.ts')
const basic=[...source.matchAll(/\['(.)','[^']+','[^']+','[^']+'\]/g)].map(m=>m[1])
if(new Set(basic).size!==100)throw new Error('初级字库不是原有100字')
// 轻声和常见多音词显式指定；自动注音仅在构建时使用，运行时无需第三方服务。
customPinyin({'爷爷':'yé ye','奶奶':'nǎi nai','弟弟':'dì di','妹妹':'mèi mei','伯伯':'bó bo','叔叔':'shū shu','婶婶':'shěn shen','姑姑':'gū gu','舅舅':'jiù jiu','宝宝':'bǎo bao','兄弟':'xiōng dì','眼睛':'yǎn jing','耳朵':'ěr duo','鼻子':'bí zi','嘴巴':'zuǐ ba','脑袋':'nǎo dai','头发':'tóu fa','骨头':'gǔ tou','指甲':'zhǐ jia','胳膊':'gē bo','膝盖':'xī gài','肚子':'dù zi','咳嗽':'ké sou','衣服':'yī fu','暖和':'nuǎn huo','明白':'míng bai','认识':'rèn shi','我们':'wǒ men','喜欢':'xǐ huan','故事':'gù shi','作业':'zuò yè','教室':'jiào shì','行李':'xíng li','银行':'yín háng','音乐':'yīn yuè','乐谱':'yuè pǔ','长颈鹿':'cháng jǐng lù','长臂猿':'cháng bì yuán','重量':'zhòng liàng','种子':'zhǒng zi','睡眠':'shuì mián','蒸煮':'zhēng zhǔ','奇数':'jī shù','数字':'shù zì','数数':'shǔ shù','羊绒':'yáng róng','旋律':'xuán lǜ','菖蒲':'chāng pú','玻璃':'bō li','蝴蝶':'hú dié'})
const blocks=(await read('assets/word-vocabulary.txt')).split(/\r?\n/).filter(line=>line&&!line.startsWith('#')).map(line=>{
  const [group,icon,type,list]=line.split('|');if(!list)throw new Error('词池行格式错误')
  const terms=list.split(/\s+/);for(const term of terms)if(!/^[\p{Script=Han}]+$/u.test(term))throw new Error('词池包含非汉字：'+term)
  return {group,icon,type,terms}
})
const frames={person:['{term}来了。','我向{term}问好。'],noun:['这是{term}。','我们认识{term}。'],object:['我收好了{term}。','这是{term}。'],food:['我喜欢{term}。','这是{term}。'],animal:['我看见了{term}。','画里有{term}。'],plant:['我观察{term}。','画里有{term}。'],place:['地图上有{term}。','画里有{term}。'],explore:['我们了解{term}。','书里介绍{term}。'],activity:['我喜欢{term}。','我们喜欢{term}。'],verb:['我学会了{term}。','我们一起{term}。'],quality:['我们懂得{term}。','故事里有{term}。']}
const phraseExamples=new Map((await read('assets/word-core-examples.txt')).split(/\r?\n/).filter(s=>s&&!s.startsWith('#')).map(row=>{const [term,...examples]=row.split('|');return [term,examples]}))
const annotate=text=>{const chars=[...text].filter(c=>/\p{Script=Han}/u.test(c));const readings=pinyin(text,{type:'array',nonZh:'removed',toneSandhi:true});if(chars.length!==readings.length||readings.some(s=>!/^[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜńňǹê]+$/u.test(s)))throw new Error('注音数量或读音无效：'+text);return readings}
const known=new Set(basic),entries=[]
const commonReadings={'了':'le'}
// 按主题轮流引入词语，避免某一级只包含单一主题。级别为游戏自定义分层。
const queue=blocks.filter(b=>b.type==='phrase').flatMap(block=>block.terms.map(term=>({block,term})))
for(let offset=0;offset<Math.max(...blocks.map(b=>b.terms.length));offset++)for(const block of blocks.filter(b=>b.type!=='phrase'))if(block.terms[offset])queue.push({block,term:block.terms[offset]})
for(const {block,term} of queue){
  if(entries.length>=1000)break
  const readings=annotate(term),templates=block.type==='phrase'?phraseExamples.get(term):frames[block.type];if(!templates)throw new Error('未知句型或缺少表达例句：'+term)
  const examples=templates.map(frame=>{const text=frame.replace('{term}',term),sounds=annotate(text);if(sounds.length>12)throw new Error('例句超过12字：'+text);return {text,pinyin:sounds.join(' ')}})
  for(const [position,word] of [...term].entries()){
    if(known.has(word)||entries.length>=1000)continue
    known.add(word)
    const targetReadings=examples.map(example=>{const hanzi=[...example.text].filter(c=>/\p{Script=Han}/u.test(c));return example.pinyin.split(' ')[hanzi.indexOf(word)]})
    if(targetReadings.some(sound=>sound!==readings[position]))throw new Error(`目标字与例句读音不一致：${word} / ${term}`)
    entries.push({word,pinyin:commonReadings[word]||pinyin(word,{toneSandhi:false}),contextPinyin:readings[position],icon:block.icon,group:block.group,tier:entries.length<300?'intermediate':'advanced',term,termPinyin:readings.join(' '),readText:term,examples})
  }
}
if(entries.length!==1000)throw new Error('扩展字库不足1000字')
await writeFile(new URL('src/word-expansion.ts',root),`// 由 build-word-curriculum.mjs 生成；词池与注音说明见 字库说明.md。\nexport const expandedWords = ${JSON.stringify(entries)} as const\n`)
await mkdir(new URL('assets/curriculum/',root),{recursive:true})
await writeFile(new URL('assets/curriculum/expanded-words.json',root),JSON.stringify(entries,null,2)+'\n')
console.log('已生成中级300字、高级700字及各字的两条注音单句；三个级别无重复字')
