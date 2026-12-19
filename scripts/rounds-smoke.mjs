import {openApp,assert,basicWords,answerWordRound} from './test-app.mjs'
import {loadModule} from './test-modules.mjs'
const {GAME_QUESTIONS}=await loadModule('src/game-questions.ts')
const {energyCap,assistThreshold}=await loadModule('src/game-economy.ts')
function playGame(env,kind,pattern=Array(10).fill(true)){
 const {click,get,doc}=env;click(`[data-game="${kind}"]`);click('#start-game-round');const before=get().points
 for(let i=0;i<10;i++){
  const run=get().gameRuns[kind],q=GAME_QUESTIONS[kind][run.order[run.index]]
  if(kind==='连线'){
   if(!pattern[i]){click(`[data-round-left="${q.pairs[0].word}"]`);click(`[data-round-right="${q.pairs[1].pinyin}"]`)}
   q.pairs.forEach((pair,j)=>{click(`[data-round-left="${pair.word}"]`);click(`[data-round-right="${pair.pinyin}"]`);if(j===1)assert(doc.querySelector('#next-game-question').disabled,'两组连好就完成连线题')})
  }else {const answer=pattern[i]?q.correct:q.options.find(x=>x.value!==q.correct).value;click(`[data-round-answer="${answer}"]`)}
  assert(get().points===before,'答单题就发积分');click('#next-game-question')
 }
 return get().gameRuns[kind]
}
for(const url of ['http://localhost/','file:///C:/test/index.html']){
 {
  const e=openApp({},url);e.click('[data-page="letters"]');e.click('[data-letter="b"]');assert(e.audio.length&& !e.pauses.includes(e.audio.at(-1)),'拼音示范刚播放就被页面重绘取消');e.close()
 }
 {
  const e=openApp({energy:0},url);e.click('[data-page="words"]');e.click('[data-word-tab="test"]');e.click('#start-word-exam');await answerWordRound(e);assert(e.get().wordExamRun.score===100&&e.get().energy===6&&e.get().points===0,'识字3题满分未获6行动力或误获积分');e.click('[data-word-tab="learn"]');e.click('[data-word-tab="test"]');assert(e.get().energy===6,'识字结果页重复恢复行动力');e.close()
 }
 {
  const e=openApp({hatched:false,energy:0,food:100,economyVersion:0,done:Array.from({length:10},(_,i)=>'legacy-'+i),examRun:{version:4,finished:true,rewardProcessed:true}},url);assert(e.get().energy+e.get().energyReserve===200,'迁移丢失旧口粮积累');e.click('[data-page="training"]');assert(e.doc.querySelector('#hatch'),'旧已完成测验的孵化资格丢失');e.click('#hatch');assert(e.get().hatched&&e.get().food===0,'旧档迁移后不能孵化');e.close()
 }
 {
  const e=openApp({hatched:false,energy:0,food:0},url);e.click('[data-page="training"]');e.click('#start-exam')
  for(let i=0;i<10;i++){const r=e.get().examRun,symbol=r.symbols[r.index],buttons=[...e.doc.querySelectorAll('[data-exam-answer]')],b=i<3?buttons.find(b=>b.dataset.examAnswer!==symbol):buttons.find(b=>b.dataset.examAnswer===symbol);b.click();const attempts=e.get().attempts;b.click();assert(e.get().attempts===attempts,'基础题重复计分');assert(e.get().energy===0,'基础测验交卷前发行动力');e.click('#next-exam-question')}
  assert(e.get().examRun.score===70&&e.get().energy===7&&e.get().food===0,'基础成绩或奖励不符');assert(e.doc.querySelector('#hatch'),'完整基础训练后无法孵化');e.click('#hatch');assert(e.get().hatched&&e.get().intimacy>=10,'孵化状态失败');const keep=e.get();e.close();const again=openApp(keep,url);again.click('[data-page="training"]');assert(again.get().energy===7,'基础结果重复发奖励');again.close()
 }
 {
  const seed='00000000000000000000000000000001',cap=energyCap({seed}),e=openApp({seed,energy:cap-1},url);e.click('[data-page="training"]');e.click('#start-exam')
  for(let i=0;i<10;i++){const r=e.get().examRun;e.click(`[data-exam-answer="${r.symbols[r.index]}"]`);e.click('#next-exam-question')}
  assert(e.get().energy===cap&&e.get().examRun.score===100&&e.doc.querySelector('#exam-reward').textContent.includes('超出上限'),'满分行动力溢出未封顶／未提示');e.close()
 }
 {
  const e=openApp({words:basicWords.map(w=>w.word),intimacy:100,points:0,totalPoints:0},url);e.click('[data-page="games"]');assert(e.doc.querySelector('[data-game="连线"]').disabled,'未通过声调就解锁连线')
  for(const [i,kind] of ['声调','连线','寻宝','拼图'].entries()){
   const run=playGame(e,kind);assert(run.score===100&&run.awarded===5&&e.get().points===(i+1)*5&&e.get().totalPoints===(i+1)*5,kind+'满分结算不符');const before=e.get().points;e.click('[data-page="pet"]');e.click('[data-page="games"]');assert(e.get().points===before,'重开结果页重复结算')
  }
  e.click('[data-page="pet"]');assert(e.doc.querySelectorAll('.pet-profile-tabs [role="tab"]').length===4,'萌宠缺少四tab');assert(e.doc.querySelectorAll('.pet-tab-panel [role="progressbar"]').length===9,'属性未显示亲密、行动力、五维和两项成长bar')
  e.click('[data-pet-tab="titles"]');e.click('[data-pet-title="guardian"]');assert(e.get().equippedTitle==='stage','未解锁称号被装备');e.click('[data-pet-title="reader"]');assert(e.get().equippedTitle==='reader','称号不能佩戴')
  e.click('[data-pet-tab="dress"]');e.click('[data-outfit="bow"]');assert(e.get().points===15&&e.get().totalPoints===20&&e.doc.querySelector('.profile-portrait .outfit-bow'),'积分兑换或真实造型未更新');e.click('[data-outfit="bow"]');assert(e.get().points===15,'已拥有装扮重复收费');e.click('[data-outfit="cape"]');assert(e.get().points===3&&e.doc.querySelector('.profile-portrait .outfit-cape'),'披风未显示或兑换失败');e.click('[data-outfit="bow"]');assert(e.get().points===3,'更换已拥有装扮扣积分')
  e.click('[data-pet-tab="interaction"]');assert(e.doc.querySelector('.pet-habitat .outfit-bow'),'互动角色没跟随换装');e.close()
 }
 {
  const e=openApp({intimacy:100,points:2,totalPoints:2},url);e.click('[data-page="games"]');let run=playGame(e,'声调',Array(10).fill(false));assert(run.score===0&&run.awarded===0&&e.get().points===2,'不及格仍得积分或扣原积分');run=playGame(e,'声调',[true,true,true,true,true,true,false,false,false,false]);assert(run.score===60&&run.awarded===1&&e.get().points===3,'60分没有得1积分');e.close()
 }
 {
  const e=openApp({toneDone:true,points:0,totalPoints:0},url);e.click('[data-page="games"]');const run=playGame(e,'连线',[false,true,true,true,true,true,true,true,true,true]);assert(run.score===90&&run.awarded===4&&e.get().points===4,'连线错一题后被误计满分');e.close()
 }
 {
  const e=openApp({toneDone:true,intimacy:100,points:0,totalPoints:0},url);e.click('[data-page="games"]');e.click('[data-game="连线"]');e.click('#start-game-round');e.click('#hint');const run=e.get().gameRuns.连线,q=GAME_QUESTIONS.连线[run.order[0]];e.click(`[data-round-left="${q.pairs[0].word}"]`);e.click(`[data-round-right="${q.pairs[1].pinyin}"]`);assert(!e.get().gameRuns.连线.flawed&&e.get().gameRuns.连线.retryLeft===0,'辅助未保护一次连线错误');for(const pair of q.pairs){e.click(`[data-round-left="${pair.word}"]`);e.click(`[data-round-right="${pair.pinyin}"]`)}assert(e.get().gameRuns.连线.answers[0]===true,'使用一次重试后全部连对仍未记本题正确');e.close()
 }
 {
  const e=openApp({intimacy:100},url);e.click('[data-page="games"]');e.click('#start-game-round');const q=GAME_QUESTIONS.声调[e.get().gameRuns.声调.order[0]];e.click(`[data-round-answer="${q.options.find(x=>x.value!==q.correct).value}"]`);assert(e.get().gameRuns.声调.answers[0]===false&&!e.doc.querySelector('#hint').disabled,'首次答错后无法求助');e.click('#hint');assert(e.get().gameRuns.声调.answers[0]===null&&e.get().intimacy===97,'首次错误求助没有重开思考或扣费错误');e.click(`[data-round-answer="${q.correct}"]`);assert(e.get().gameRuns.声调.answers[0]===true,'首次错误求助后不能自己答对');e.close()
 }
 {
  const e=openApp({toneDone:true,intimacy:100},url);e.click('[data-page="games"]');e.click('[data-game="连线"]');e.click('#start-game-round');const q=GAME_QUESTIONS.连线[e.get().gameRuns.连线.order[0]];e.click(`[data-round-left="${q.pairs[0].word}"]`);e.click(`[data-round-right="${q.pairs[1].pinyin}"]`);for(const pair of q.pairs){e.click(`[data-round-left="${pair.word}"]`);e.click(`[data-round-right="${pair.pinyin}"]`)}assert(e.get().gameRuns.连线.answers[0]===false,'连错题不该算对');e.click('#hint');assert(e.get().gameRuns.连线.answers[0]===null&&e.get().gameRuns.连线.matched.length===0,'错后辅助直接自动完成连线');for(const pair of q.pairs){e.click(`[data-round-left="${pair.word}"]`);e.click(`[data-round-right="${pair.pinyin}"]`)}assert(e.get().gameRuns.连线.answers[0]===true,'重新完整连线不能获得本题成绩');e.close()
 }
 for(const [index,cost] of [[0,3],[3,5],[7,7]]){
  const run={version:1,id:'assist-test',kind:'声调',order:Array.from({length:10},(_,i)=>i),index,answers:Array.from({length:10},(_,i)=>i<index?true:null),finished:false,rewardProcessed:false,score:0,awarded:0,matched:[],selected:'',flawed:false,retryLeft:0,assistUsed:false,feedback:''}
  const e=openApp({intimacy:100,energy:0,currentGame:'声调',gameRuns:{声调:run}},url);e.click('[data-page="games"]');e.click('#hint');assert(e.get().intimacy===100-cost&&e.get().energy===0,'辅助没按3/5/7扣亲密度或意外消耗行动力');assert(e.get().gameRuns.声调.answers[index]===null&&e.get().points===0,'辅助自动作答或发积分');e.click('#hint');assert(e.get().intimacy===100-cost,'本题重复辅助扣费')
  const q=GAME_QUESTIONS.声调[index];e.click(`[data-round-answer="${q.options.find(x=>x.value!==q.correct).value}"]`);assert(e.get().gameRuns.声调.answers[index]===null&&e.get().gameRuns.声调.retryLeft===0,'辅助重试机会失效');e.click(`[data-round-answer="${q.correct}"]`);assert(e.get().gameRuns.声调.answers[index]===true,'使用辅助重试后答对没记分')
  assert(e.doc.querySelectorAll('[data-round-answer].assist-target').length===1&&e.doc.querySelector('[data-round-answer].assist-target').dataset.roundAnswer===q.correct,'辅助没有唯一框出正确答案');assert(!e.doc.querySelector('.round-assist p')&&!e.doc.querySelector('.instruction-audio'),'仍靠文字线索或指令朗读辅助');assert(e.doc.querySelector('[data-answer-feedback="correct"] .verdict-symbol')?.textContent==='✓'&&e.tones.at(-1)===880,'正确反馈缺少大勾或上升音效');e.close()
 }
 {
  const now=1800000000000,seed='00000000000000000000000000000001',threshold=assistThreshold({seed}),e=openApp({seed,intimacy:threshold,bondUpdatedAt:now},url,{now});e.click('[data-page="games"]');e.click('#start-game-round');assert(!e.doc.querySelector('#hint').disabled,'正好达到门槛不能辅助');e.clock.now+=4*60*60*1000;e.click('#hint');assert(e.get().intimacy===threshold-1&&!e.get().gameRuns.声调.assistUsed,'跨4小时后未重新核对门槛或错误扣辅助费用');e.close()
 }
 {
  const e=openApp({intimacy:50},url);e.click('[data-page="games"]');e.click('#start-game-round');assert(e.doc.querySelector('#hint').disabled,'低于51仍可召唤');e.click('#hint');assert(e.get().intimacy===50,'未达到门槛也扣亲密度');const before=e.get().gameRuns.声调;e.click('[data-page="words"]');e.click('[data-word-tab="test"]');assert(!e.doc.querySelector('#hint'),'测验出现萌宠辅助');e.click('[data-page="games"]');assert(e.get().gameRuns.声调.id===before.id,'游戏中途进度没保留');e.close()
 }
 console.log(url+'：基础按成绩行动力、10题游戏四种结算、0/1/5积分、四宠物tab、称号装扮、辅助门槛/3/5/7/框选、勾叉音效与取消提示朗读通过')
}
