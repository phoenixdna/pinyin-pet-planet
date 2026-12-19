import {openApp,assert,basicWords,tick} from './test-app.mjs'
import {loadModule} from './test-modules.mjs'
import {readFileSync,statSync} from 'node:fs'
const {ruinStories,libraryPoems}=await loadModule('src/reading-content.ts')
const {GAME_QUESTIONS}=await loadModule('src/game-questions.ts')
const {characterAudioTexts}=await loadModule('src/character-audio-texts.ts')
const manifest=JSON.parse(readFileSync('assets/speech-manifest.json','utf8'))
assert(ruinStories.length===20&&libraryPoems.length===12,'阅读篇数不符')
for(const piece of [...ruinStories,...libraryPoems]){
 assert(piece.options.some(o=>o.text===piece.correct),'理解题没有正确选项')
 assert(manifest.plans[piece.lines.map(l=>l.text).join('')],'全文缺少配音')
 for(const line of [piece.title,piece.author,...piece.lines,piece.question,...piece.options].filter(Boolean)){
  assert(line.tokens.filter(t=>t.pinyin).length===[...line.text].filter(c=>/\p{Script=Han}/u.test(c)).length,'漏掉汉字注音')
  for(const t of line.tokens.filter(t=>t.pinyin))assert(manifest.plans[characterAudioTexts[t.word+'|'+t.pinyin]],'逐字点读缺少音频 '+t.word+'|'+t.pinyin)
 }
}
for(const ids of Object.values(manifest.plans))for(const id of ids)assert(statSync('assets/speech/'+id+'.mp3').size>500,'空音频')
for(const url of ['http://localhost/','file:///C:/test/index.html']){
 const e=openApp({words:basicWords.map(w=>w.word),intimacy:100,toneDone:true,storyDone:false},url)
 e.click('[data-page="games"]')
 for(const kind of ['寻宝','拼图']){
  e.click(`[data-game="${kind}"]`);e.click('#start-game-round');const before=e.get().points
  for(let i=0;i<10;i++){
   const run=e.get().gameRuns[kind],q=GAME_QUESTIONS[kind][run.order[i]],beforeAttempt=e.get().attempts
   const blank=e.doc.querySelectorAll('.round-fill-reading .missing-character')
   assert(blank.length===(kind==='寻宝'?1:2),'空格数量不对')
   assert([...blank].every(b=>b.querySelector('rt').textContent),'空格没有拼音')
   assert(!e.doc.querySelector('.round-fill-reading').textContent.includes(q.correct),'作答前泄露缺字答案')
   for(const selector of ['.game-instructions [data-character-audio]','.round-fill-reading [data-character-audio]','.readable-game-option [data-character-audio]']){
    const button=e.doc.querySelector(selector),key=button.dataset.characterAudio,expected=characterAudioTexts[key],cached=e.narration.includes(expected),nodes=e.nodes.length
    button.click();await tick();assert(e.nodes.length===nodes+1&&(cached||e.narration.at(-1)===expected),'点字音频与上下文注音不对应 '+key)
    assert(e.get().gameRuns[kind].answers[i]===null&&e.get().attempts===beforeAttempt,'试听误提交答案')
   }
   e.click(`[data-round-answer="${q.correct}"]`)
   assert(!e.doc.querySelector('.round-fill-reading .missing-character'),'答对后没有补回词语')
   assert(e.get().points===before,'单题提前发积分');e.click('#next-game-question')
  }
  assert(e.get().gameRuns[kind].score===100&&e.get().points===before+5,'10题满分结算错误')
 }
 const points=e.get().points,energy=e.get().energy
 e.click('[data-page="home"]');e.click('[data-page="story"]')
 for(const [kind,pieces,field] of [['story',ruinStories,'storiesRead'],['article',libraryPoems,'poemsRead']]){
  if(kind==='article'){e.click('[data-page="home"]');e.click('[data-page="article"]')}
  assert(e.doc.querySelectorAll('.reading-book').length===pieces.length,'目录缺篇')
  for(const [i,piece] of pieces.entries()){
   e.click(`.reading-book[data-reading-select="${i}"]`)
   assert(e.doc.querySelector('.reading-piece').dataset.pieceId===piece.id,'切换读物错误')
   const readBefore=e.get()[field].length
   for(const button of e.doc.querySelectorAll('.reading-piece [data-character-audio],.reading-comprehension [data-character-audio]')){
    assert(button.querySelector('rt')?.textContent,'漏字拼音')
    const key=button.dataset.characterAudio,expected=characterAudioTexts[key],cached=e.narration.includes(expected),nodes=e.nodes.length;button.click();await tick()
    assert(e.nodes.length===nodes+1&&(cached||e.narration.at(-1)===expected),'读物逐字发音不匹配 '+key)
   }
   {const text=piece.lines[0].text,cached=e.narration.includes(text),nodes=e.nodes.length;e.click('.read-line-button');await tick();assert(e.nodes.length===nodes+1&&(cached||e.narration.at(-1)===text),'分句配音错位')}
   {const text=piece.lines.map(l=>l.text).join(''),cached=e.narration.includes(text),nodes=e.nodes.length;e.click('.reading-full-audio');await tick();assert(e.nodes.length===nodes+1&&(cached||e.narration.at(-1)===text),'全文配音错位')}
   assert(e.get()[field].length===readBefore,'点读直接标记读懂')
   const wrong=piece.options.find(o=>o.text!==piece.correct).text;e.click(`[data-reading-answer="${wrong}"]`)
   assert(e.get()[field].length===readBefore&&e.tones.at(-1)===220,'错题误标绿或没有错误声')
   e.click(`[data-reading-answer="${piece.correct}"]`)
   assert(e.get()[field].length===i+1&&e.doc.querySelector(`.reading-book[data-reading-select="${i}"]`).classList.contains('completed'),'理解正确未独立保存标绿')
   e.click(`[data-reading-answer="${piece.correct}"]`);assert(e.get()[field].length===i+1,'重复保存读懂记录')
  }
 }
 assert(e.get().points===points&&e.get().energy===energy,'阅读误发积分或行动力')
 const saved=e.get();e.close();const reopen=openApp(saved,url)
 assert(reopen.get().storiesRead.length===20&&reopen.get().poemsRead.length===12,'阅读进度刷新丢失');reopen.close()
 const old=openApp({storyDone:true,articleDone:true,words:basicWords.map(w=>w.word)},url)
 assert(old.get().storiesRead.length===1&&old.get().poemsRead.length===0,'旧阅读记录迁移错误');old.close()
 console.log(url+'：20故事/12诗词逐字音频、分句全文、独立进度，20道补空、试听不作答、10题积分及迁移通过')
}
