import {openApp,assert,tick,allWords,answerWordRound} from './test-app.mjs'
import {loadModule} from './test-modules.mjs'
const {pinyinLessons}=await loadModule('src/pinyin-lessons.ts')
for(const url of ['http://localhost/index.html','file:///C:/test/index.html']){
 const e=openApp({hatched:false,initials:[],finals:[],letterListening:{},words:[],energy:0},url)
 e.click('[data-page="letters"]')
 for(const kind of ['initials','finals']){
  e.click(`[data-letter-tab="${kind}"]`);assert(e.doc.querySelectorAll(`[data-kind="${kind}"]`).length===(kind==='initials'?23:24),'拼音表缺卡片')
  for(const button of [...e.doc.querySelectorAll('[data-letter]')]){
   const symbol=button.dataset.letter;e.click(`[data-letter="${symbol}"]`);await tick()
   assert(e.doc.querySelector('.lesson-mnemonic .story-line').dataset.lineText===pinyinLessons[symbol].mnemonic[0].text,'主口诀改变')
   for(const selector of ['.lesson-mnemonic [data-story-read]','[data-example-audio]','.lesson-examples .story-line:nth-child(1) [data-story-read]','.lesson-examples .story-line:nth-child(2) [data-story-read]']){e.click(selector);await tick()}
   assert(e.doc.querySelector(`[data-letter="${symbol}"]`).classList.contains('seen'),'完整听读后未认识 '+symbol)
  }
 }
 assert(e.speech.length===0&&Object.values(pinyinLessons).flatMap(l=>[...l.mnemonic,...l.examples]).every(line=>e.narration.includes(line.text)),'词组口诀录音覆盖不全或仍使用系统TTS')
 e.click('[data-page="home"]');e.click('[data-page="training"]');e.click('#start-exam')
 for(let i=0;i<10;i++){const r=e.get().examRun;e.click(`[data-exam-answer="${r.symbols[r.index]}"]`);e.click('#next-exam-question')}
 e.click('#hatch');assert(e.get().hatched,'训练后未孵化')
 e.click('[data-page="words"]')
 for(let i=0;i<100;i++){
  const target=e.doc.querySelector('.word-hanzi').textContent,line=e.doc.querySelector('.story-line').dataset.lineText
  assert(line.includes(target)&&[...line].filter(c=>/\p{Script=Han}/u.test(c)).length<=12,'单句缺目标或过长')
  e.click('[data-story-read="all"]');await tick();assert(e.narration.at(-1)===line,'短句录音未对应当前文本')
  e.click('#regenerate-story');assert(e.doc.querySelector('.story-line').dataset.lineText!==line,'换句无变化')
  e.click('[data-word-tab="test"]');e.click('#start-word-exam');await answerWordRound(e);e.click('[data-word-tab="learn"]');if(i<99)e.click('#next-word')
 }
 assert(e.get().words.length===100,'100个单字测验未逐字掌握')
 e.click('[data-page="home"]');e.click('[data-page="story"]');e.click('[data-reading-answer="一朵花"]');assert(e.get().storyDone,'故事理解失败')
 e.click('[data-page="home"]');e.click('[data-page="article"]');e.click('[data-reading-answer="白色"]');assert(e.get().articleDone,'短文理解失败')
 assert(allWords.length===1100,'字库数量不符');e.close();console.log(url+'：47卡完整听读、无系统TTS、10题孵化、100字单句与新三题、故事短文通过')
}
