import {openApp,assert,basicWords,allWords,tick,wordAnswer} from './test-app.mjs'
import {loadModule} from './test-modules.mjs'
const {GAME_QUESTIONS}=await loadModule('src/game-questions.ts')
function noNarration(e){assert(!e.doc.querySelector('.instruction-audio,.instruction-tools'),'仍出现通用提示朗读按钮')}
function verdict(e,correct){
 const panel=e.doc.querySelector('.game-verdict,.exam-feedback')
 assert(panel.classList.contains(correct?'correct':'wrong'),'反馈颜色状态错误')
 assert(panel.querySelector('.verdict-symbol,.feedback-icon')?.textContent===(correct?'✓':'✗'),'缺少明确勾叉')
 assert(e.tones.at(-1)===(correct?880:220),'对错反馈声音错误')
 assert(e.speech.length===0,'答题反馈仍播报提示文字')
}
for(const url of ['http://localhost/','file:///C:/test/index.html']){
 for(const kind of ['声调','连线','寻宝','拼图']){
  let e=openApp({toneDone:true,words:basicWords.map(x=>x.word),intimacy:100},url)
  e.click('[data-page="games"]');e.click(`[data-game="${kind}"]`);e.click('#start-game-round');noNarration(e)
  const run=e.get().gameRuns[kind],q=GAME_QUESTIONS[kind][run.order[0]]
  if(kind==='连线')e.click(`[data-round-left="${q.pairs[1].word}"]`)
  e.click('#hint')
  assert(e.tones.length===0&&e.get().points===0&&e.get().gameRuns[kind].answers[0]===null,'呼唤辅助就播放判对音、计分或代答')
  assert(!e.doc.querySelector('.round-assist p'),'辅助仍显示文字线索')
  if(kind==='连线'){
   const pair=q.pairs[1],bond=e.get().intimacy
   assert(e.doc.querySelectorAll('.assist-target').length===2&&e.doc.querySelector(`[data-round-left="${pair.word}"]`).classList.contains('assist-target')&&e.doc.querySelector(`[data-round-right="${pair.pinyin}"]`).classList.contains('assist-target'),'连线未框选当前字的正确配对')
   const saved=e.get();e.close();e=openApp(saved,url);e.click('[data-page="games"]')
   assert(e.get().intimacy===bond&&e.doc.querySelectorAll('.assist-target').length===2,'重开丢失配对框选或重复收费')
   e.click(`[data-round-left="${pair.word}"]`);e.click(`[data-round-right="${pair.pinyin}"]`);verdict(e,true)
   assert(e.doc.querySelectorAll('.assist-target').length===0&&e.get().gameRuns[kind].matched.length===1&&e.get().gameRuns[kind].answers[0]===null,'辅助自动框下一组或提前完成题目')
   for(const p of q.pairs.filter(p=>p.word!==pair.word)){e.click(`[data-round-left="${p.word}"]`);e.click(`[data-round-right="${p.pinyin}"]`)}
   assert(e.tones.length===6&&e.get().gameRuns[kind].answers[0]===true,'每组反馈重复发声或全部连对未完成')
  }else{
   const targets=e.doc.querySelectorAll('[data-round-answer].assist-target')
   assert(targets.length===1&&targets[0].dataset.roundAnswer===q.correct&&targets[0].querySelector('.assist-paw'),'未明确框选唯一正确答案')
   e.click(`[data-round-answer="${q.options.find(x=>x.value!==q.correct).value}"]`);verdict(e,false)
   assert(e.doc.querySelector('.choice-wrong .answer-choice-mark')?.textContent==='✗','错误选项无叉号')
   e.click(`[data-round-answer="${q.correct}"]`);verdict(e,true)
   assert(e.doc.querySelector('.choice-correct .answer-choice-mark')?.textContent==='✓','正确选项无勾号')
  }
  e.close()
 }
 {
  const e=openApp({toneDone:true,words:basicWords.map(x=>x.word),storyDone:true},url)
  for(const [page,selector,wrong,right] of [['story','data-reading-answer','一条鱼','一朵花'],['article','data-reading-answer','红色','白色']]){
   e.click('[data-page="home"]');e.click(`[data-page="${page}"]`);noNarration(e)
   e.click(`[${selector}="${wrong}"]`);verdict(e,false)
   e.click(`[${selector}="${right}"]`);verdict(e,true)
  }
  e.click('[data-page="games"]');e.click('#start-game-round');const r=e.get().gameRuns.声调,q=GAME_QUESTIONS.声调[r.order[0]]
  e.click('.round-word-audio');await tick();assert(e.narration.at(-1)===q.word,'撤销提示后没有保留声调题字音示范，或仍读整段指令')
  e.close()
 }
 {
  const e=openApp({},url)
  for(const page of ['home','letters','words','training','pet','games','parent']){e.click('[data-page="home"]');const b=e.doc.querySelector(`[data-page="${page}"]`);if(b){b.click();noNarration(e)}}
  e.click('[data-page="pet"]');for(const tab of ['attributes','titles','dress','interaction']){e.doc.querySelector(`[data-pet-tab="${tab}"]`)?.click();noNarration(e)}
  e.click('[data-page="home"]');e.click('[data-page="training"]');e.click('#start-exam');const r=e.get().examRun;e.click(`[data-exam-answer="${r.symbols[0]}"]`);verdict(e,true)
  assert(e.doc.querySelector('.choice-correct .answer-choice-mark'),'基础训练缺少正确答案图示');noNarration(e)
  e.click('[data-page="words"]');e.click('[data-word-tab="test"]');e.click('#start-word-exam')
  const wr=e.get().wordExamRun,item=allWords[wr.indices[0]],correct=wordAnswer(item,0)
  const wrong=[...e.doc.querySelectorAll('[data-word-test-answer]')].find(b=>b.dataset.wordTestAnswer!==correct);wrong.click();verdict(e,false)
  assert(e.doc.querySelector('.choice-wrong .answer-choice-mark')&&e.doc.querySelector('.choice-correct .answer-choice-mark'),'识字测验未标出错误及正确项');noNarration(e)
  e.close()
 }
 console.log(url+'：全站取消提示朗读、四游戏正确框选、配对手动完成及存档、基础/识字勾叉和对错音通过')
}
