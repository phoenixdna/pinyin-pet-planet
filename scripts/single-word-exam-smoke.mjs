import {openApp,assert,allWords,answerWordRound,tick,wordAnswer,answerLastWord} from './test-app.mjs'
function select(e,word){e.click('[data-word-tab="library"]');e.click(`[data-library-word="${word}"]`);e.click('[data-word-tab="test"]')}
for(const url of ['http://localhost/','file:///C:/test/index.html']){
 for(const word of ['花',allWords.find(x=>x.tier==='intermediate').word,allWords.find(x=>x.tier==='advanced').word,'行']){
  const e=openApp({words:[],energy:0},url);e.click('[data-page="words"]');select(e,word)
  assert(e.doc.querySelector('.exam-card h2').textContent.includes(`「${word}」`),'入口未说明测试目标字')
  e.click('#start-word-exam');const run=e.get().wordExamRun
  assert(run.version===5&&run.indices.length===3&&run.indices.every(index=>allWords[index].word===word),'三题没有固定为所选汉字')
  const item=allWords[run.indices[0]]
  e.click(`[data-word-test-answer="${wordAnswer(item,0)}"]`);e.click('#next-word-test')
  e.click('.word-test-listen');await tick();assert(e.narration.at(-1)===(item.readText||(word==='地'?'大地的地':word)),'听词题没有播放同一目标字的语境示范')
  e.click(`[data-word-test-answer="${wordAnswer(item,1)}"]`);e.click('#next-word-test')
  assert(e.doc.querySelector('.exam-card h2').textContent==='找完整拼音','第三题不是完整拼音题')
  await answerLastWord(e);e.click('#next-word-test')
  assert(e.get().wordExamRun.score===100&&e.get().energy===6&&JSON.stringify(e.get().words)===JSON.stringify([word]),'单字三题评分、行动力或唯一掌握记录错误')
  assert(e.doc.querySelector('.word-exam-result h2').textContent.includes(`「${word}」`)&&!e.doc.querySelector('.word-exam-result').textContent.includes('三个字'),'结果仍按范围描述')
  e.click('[data-word-tab="learn"]');e.click('[data-word-tab="test"]');assert(e.get().energy===6&&e.doc.querySelector('.word-exam-result'),'同字结果丢失或重复发奖励')
  const other=word==='花'?'水':'花';select(e,other);assert(e.doc.querySelector('#start-word-exam')&&!e.doc.querySelector('.word-exam-result'),'换字仍复用上一个字的结果')
  e.click('#start-word-exam');assert(e.get().wordExamRun.indices.every(index=>allWords[index].word===other),'换字后未开始对应字测试');await answerWordRound(e,[false,false,false]);assert(e.get().energy===6&&e.get().words.length===1,'其他字答错也增加掌握或行动力')
  e.close()
 }
 {
  const old={version:1,id:'old-range',indices:[0,1,2],index:1,answers:[true,null,null],finished:false,rewardProcessed:false,score:0,energyAdded:0,energyRequested:0,choice:''}
  const e=openApp({wordExamRun:old,words:['我'],energy:4},url);e.click('[data-page="words"]');e.click('[data-word-tab="test"]')
  assert(e.doc.querySelector('#start-word-exam')&&!e.doc.querySelector('[data-word-test-answer]'),'旧版混字题仍继续出现')
  assert(e.get().energy===4&&e.get().words.length===1,'旧档处理额外结算或清除了已掌握进度')
  e.click('#start-word-exam');e.click('[data-word-tab="learn"]');e.click('#next-word');e.click('[data-word-tab="test"]');assert(e.doc.querySelector('#start-word-exam'),'换字仍显示旧字未完成题')
  e.click('[data-word-tab="learn"]');e.click('#prev-word');e.click('[data-word-tab="test"]');assert(e.doc.querySelector('[data-word-test-answer]'),'回到原字不能继续未完成测验')
  const saved=e.get();e.close();const again=openApp(saved,url);again.click('[data-page="words"]');again.click('[data-word-tab="test"]');assert(again.get().wordExamRun.id===saved.wordExamRun.id&&again.doc.querySelector('[data-word-test-answer]'),'重新打开丢失同字进度');again.close()
 }
 console.log(url+'：初中高级及多音字单字三题、切字隔离、同字恢复、单字掌握、成绩奖励与旧混字存档通过')
}
