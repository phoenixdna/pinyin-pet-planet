import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {loadModule} from './test-modules.mjs'
import {pinyin} from 'pinyin-pro'
const {pinyinLessons}=await loadModule('src/pinyin-lessons.ts'),{wordCurriculum}=await loadModule('src/word-curriculum.ts'),{createWordStory}=await loadModule('src/word-stories.ts')
const {ruinStories,libraryPoems}=await loadModule('src/reading-content.ts'),{GAME_QUESTIONS}=await loadModule('src/game-questions.ts')
const lines=new Map(),add=(text,readings)=>{if(text)lines.set(text,readings||pinyin(text,{type:'array',nonZh:'removed',toneSandhi:true}))}
for(const lesson of Object.values(pinyinLessons))for(const line of [...lesson.mnemonic,...lesson.examples])add(line.text,line.tokens.filter(t=>t.pinyin).map(t=>t.pinyin))
for(const item of wordCurriculum){add(item.readText||(item.word==='地'?'大地的地':item.word));if(item.term)add(item.term,item.termPinyin?.split(' '));for(let i=0;i<5;i++){const line=createWordStory(item,i)[0];add(line.text,line.tokens.filter(t=>t.pinyin).map(t=>t.pinyin))}}
for(const text of ['这个字的声母是？','这个字的韵母是？','这个字的完整拼音是？','这个字没有声母。','妈','马','八','鹅','米','兔','树','花','鱼','雨','小猫看见一朵花。它说：花真好看！','清晨，小兔来到花园。它看见红花和绿草。小鸟在树上唱歌。小兔说，今天真美好！'])add(text)
const annotated=[]
for(const piece of [...ruinStories,...libraryPoems]){
 annotated.push(piece.title,...(piece.author?[piece.author]:[]),...piece.lines,piece.question,...piece.options)
 add(piece.lines.map(l=>l.text).join(''))
}
for(const q of [...GAME_QUESTIONS.寻宝,...GAME_QUESTIONS.拼图])annotated.push(q.reading,q.promptReading,...q.options.map(o=>o.reading))
// Contextual marked syllables use real syllable recordings, not a device's
// ambiguous isolated-character reading. Neutral syllables retain word context.
const neutralWords={个:'一个',的:'的',了:'好了',着:'看着',上:'地上',头:'石头',亮:'月亮',星:'星星',子:'种子',们:'我们',么:'什么',妈:'妈妈',筝:'风筝',卜:'萝卜',吧:'尾巴',巴:'尾巴',友:'朋友',朵:'耳朵',睛:'眼睛',下:'地下',欢:'喜欢',服:'衣服',候:'时候',道:'知道',父:'师父',生:'先生',息:'休息',事:'故事',应:'答应',姐:'姐姐',哥:'哥哥',诉:'告诉',食:'粮食'}
const marks={'ā':['a',1],'á':['a',2],'ǎ':['a',3],'à':['a',4],'ē':['e',1],'é':['e',2],'ě':['e',3],'è':['e',4],'ī':['i',1],'í':['i',2],'ǐ':['i',3],'ì':['i',4],'ō':['o',1],'ó':['o',2],'ǒ':['o',3],'ò':['o',4],'ū':['u',1],'ú':['u',2],'ǔ':['u',3],'ù':['u',4],'ǖ':['v',1],'ǘ':['v',2],'ǚ':['v',3],'ǜ':['v',4]}
const charMap={},requests={}
for(const line of annotated){
 add(line.text,line.tokens.filter(t=>t.pinyin).map(t=>t.pinyin))
 for(const token of line.tokens.filter(t=>t.pinyin)){
  let tone=0;const base=[...token.pinyin].map(c=>{if(marks[c]){tone=marks[c][1];return marks[c][0]}return c==='ü'?'v':c}).join('')
  const key=token.word+'|'+token.pinyin
  if(tone){const syllable=base+tone;charMap[key]='@syllable:'+syllable;requests[syllable]=true}
  else {if(!neutralWords[token.word])throw Error('Missing neutral context: '+key);charMap[key]=neutralWords[token.word];add(charMap[key])}
 }
}
await writeFile('assets/character-syllables.json',JSON.stringify(Object.keys(requests)))
await writeFile('src/character-audio-texts.ts','// Contextual syllable keys; neutral syllables play their containing word.\nexport const characterAudioTexts:Record<string,string> = '+JSON.stringify(charMap)+'\n')
// Character buttons in the two short reading pages also use bundled recordings.
for(const text of [...lines.keys()])for(const word of text)if(/\p{Script=Han}/u.test(word)&&!lines.has(word))add(word)
await writeFile('assets/speech-texts.json',JSON.stringify([...lines.keys()]))
console.log('待配音文本',lines.size)
