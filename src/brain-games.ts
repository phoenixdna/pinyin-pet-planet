import {GAME_QUESTIONS,GAME_TITLES,type GameKind,type GameQuestion} from './game-questions'
import {pointsForGame,assistThreshold,spendAssist,ECONOMY_RULES,decayBond,type EconomySave} from './game-economy'
import {petIdentity,seedHash} from './pet-identity'
import {petPuppet} from './pet-art'
import {feedbackSound} from './training'
import {renderAnnotated} from './annotated-reading'
export type GameRun={version:1|2;id:string;kind:GameKind;order:number[];index:number;answers:(boolean|null)[];finished:boolean;rewardProcessed:boolean;score:number;awarded:number;matched:string[];selected:string;flawed:boolean;mistakes:number;retryLeft:number;assistUsed:boolean;feedback:string;feedbackKind?:'neutral'|'correct'|'wrong';choice?:string;assistWord?:string;lastPair?:{left:string;right:string;correct:boolean}}
export type GameSave=EconomySave&{words:string[];toneDone:boolean;gameWins:number;currentGame:GameKind;gameRuns:Partial<Record<GameKind,GameRun>>;gameSerial:number}
function seededShuffle<T>(items:readonly T[],seedText:string):T[]{
  const copy=[...items]
  let seed=seedHash(seedText)
  for(let i=copy.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=seed%(i+1)
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
function matchRightColumn(pairs:{word:string;pinyin:string}[],run:GameRun){
  const shuffled=seededShuffle(pairs,`${run.id}:${run.index}`)
  if(shuffled.every((p,i)=>p.word===pairs[i].word))return [pairs[1],pairs[2],pairs[0]]
  return shuffled
}
export function gameUnlocked(save:GameSave,kind:GameKind){return save.hatched&&(kind==='声调'||kind==='连线'&&save.toneDone||kind==='寻宝'&&save.words.length>=50||kind==='拼图'&&save.words.length>=100)}
export function settleGame(save:GameSave,run:GameRun){
  if(run.rewardProcessed||run.answers.length!==10||run.answers.some(answer=>answer===null))return
  const correct=run.answers.filter(Boolean).length;run.finished=true;run.rewardProcessed=true;run.score=correct*10;run.awarded=pointsForGame(correct)
  save.points+=run.awarded;save.totalPoints+=run.awarded;save.gameWins++
  if(run.kind==='声调'&&correct>=6)save.toneDone=true
}
function tonePicture(index:number){return `<svg viewBox="0 0 100 50" aria-hidden="true"><path d="${['M10 20H90','M10 40L90 10','M10 15L45 40L90 10','M10 10L90 42'][index]}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
function questionBoard(kind:GameKind,q:GameQuestion,run:GameRun){
  const answered=run.answers[run.index]!==null
  if(kind==='连线'){
    const pairs=q.pairs!,right=matchRightColumn(pairs,run),help=run.assistUsed?(pairs.find(p=>p.word===run.assistWord)||pairs.find(p=>!run.matched.includes(p.word))):undefined
    const paths=run.matched.map(word=>{const left=pairs.findIndex(p=>p.word===word),r=right.findIndex(p=>p.word===word);return `<path d="M108 ${35+left*74} C158 ${35+left*74},162 ${35+r*74},212 ${35+r*74}"/>`}).join('')
    const buttons=(items:typeof pairs,side:'left'|'right')=>items.map(p=>{
      const matched=run.matched.includes(p.word),target=!matched&&help?.word===p.word,error=!target&&run.lastPair?.correct===false&&(side==='left'?run.lastPair.left===p.word:run.lastPair.right===p.pinyin)
      return `<button data-round-${side}="${side==='left'?p.word:p.pinyin}" ${matched||answered?'disabled':''} class="${side==='left'&&run.selected===p.word?'selected':''} ${matched?'matched':''} ${target?'assist-target':''} ${error?'choice-wrong':''}" aria-label="${side==='left'?p.word:p.pinyin}${target?'，伙伴框选的正确配对':''}">${side==='left'?p.word:p.pinyin}${matched?'<span class="answer-choice-mark" aria-hidden="true">✓</span>':target?'<span class="assist-paw" aria-hidden="true">🐾</span>':error?'<span class="answer-choice-mark" aria-hidden="true">✗</span>':''}</button>`
    }).join('')
    return `<div class="round-match"><svg class="round-match-lines" viewBox="0 0 320 222" preserveAspectRatio="none" aria-hidden="true">${paths}</svg><div class="round-match-side">${buttons(pairs,'left')}</div><div class="round-match-side">${buttons(right,'right')}</div></div><p class="game-instructions">已经连好 ${run.matched.length} / 3 组。全部连对才能进入下一题。</p>`
  }
  const display=kind==='声调'?`<div class="round-word">${q.word}</div><button class="round-word-audio" data-speak="${q.word}">◖ 听这个字</button>`:`<div class="round-fill-reading">${renderAnnotated(q.reading!,run.answers[run.index]===true?-1:q.blankStart,q.blankLength)}</div>`
  return `${display}<div class="round-options ${kind==='声调'?'tone-options':''}">${q.options.map((option,i)=>{
    const target=run.assistUsed&&option.value===q.correct,chosen=run.choice===option.value,good=chosen&&option.value===q.correct,bad=chosen&&!good
    const answer=`<button data-round-answer="${option.value}" ${answered?'disabled':''} class="${target?'assist-target':''} ${good?'choice-correct':bad?'choice-wrong':''}" aria-label="选择${option.label}${target?'，伙伴框选的正确答案':''}">${kind==='声调'?tonePicture(i):''}<strong>${option.reading?'选这个':option.label}</strong>${target&&!chosen?'<span class="assist-paw" aria-hidden="true">🐾</span>':''}${chosen?`<span class="answer-choice-mark" aria-hidden="true">${good?'✓':'✗'}</span>`:''}</button>`
    return option.reading?`<div class="readable-game-option">${renderAnnotated(option.reading)}${answer}</div>`:answer
  }).join('')}</div>`
}
function gameFeedback(run:GameRun){
  const kind=run.feedbackKind||(run.answers[run.index]!==null?(run.answers[run.index]?'correct':'wrong'):'neutral')
  return `<div class="game-feedback game-verdict ${kind}" data-answer-feedback="${kind}" role="status" aria-live="polite"><span class="verdict-symbol" aria-hidden="true">${kind==='correct'?'✓':kind==='wrong'?'✗':run.assistUsed?'🐾':'👆'}</span><strong>${kind==='correct'?'答对啦！':kind==='wrong'?'再加油！':run.assistUsed?'点框选':'选一选'}</strong></div>`
}

export function renderBrainGames(save:GameSave,stage='幼年'){
  const kind=save.currentGame,run=save.gameRuns[kind],unlocked=gameUnlocked(save,kind)
  const cards=`<div class="game-grid">${(['声调','连线','寻宝','拼图'] as const).map(type=>`<div class="game-card"><button data-game="${type}" class="game-tile ${type===kind?'selected-game':''}" ${gameUnlocked(save,type)?'':'disabled'}><span>${{声调:'🛝',连线:'🔗',寻宝:'🔎',拼图:'🧩'}[type]}</span><strong>${GAME_TITLES[type]}</strong><small>${gameUnlocked(save,type)?'每轮10题':type==='连线'?'声调达到60分开放':type==='寻宝'?'认识50字后开放':type==='拼图'?'认识100字后开放':'孵化伙伴后开放'}</small></button>${gameUnlocked(save,type)?'':`<p class="game-instructions game-unlock-note">${!save.hatched?'先完成基础训练并孵化伙伴。':type==='连线'?'声调游戏达到60分，就能解锁连线。':type==='寻宝'?'先在识字花园认识50个字。':'先在识字花园认识100个字。'}</p>`}</div>`).join('')}</div>`
  const scoreboard=`<div class="game-scoreboard"><div><span>累计总积分</span><strong data-total-points>${save.totalPoints}</strong></div><div><span>可用积分</span><strong data-available-points>${save.points}</strong></div><div><span>伙伴亲密度</span><strong>${save.intimacy}<small> / 100</small></strong></div></div><p class="points-explanation">每轮10题。60分及格；答对6至10题，分别获得1至5积分。不及格本轮积分为0，完成整轮后统一结算。</p>`
  if(!unlocked)return `${scoreboard}${cards}<p class="game-instructions">先完成前面的学习任务，再来开启这个游戏。</p>`
  if(!run)return `${scoreboard}${cards}<section class="game-round"><h2>${GAME_TITLES[kind]} · 10题挑战</h2><p class="game-instructions">慢慢想，不计时。需要帮助时，可以用亲密度呼唤伙伴；它会框出正确选项；连线会框出一组配对，仍由你亲手选择。</p><button id="start-game-round" class="cta">开始10题游戏</button></section>`
  if(run.finished)return `${scoreboard}${cards}<section class="game-round game-result"><span class="result-star">${run.score>=60?'🏆':'🌱'}</span><h2>${run.score} 分 · 答对 ${run.answers.filter(Boolean).length} / 10</h2><p>本轮积分 +${run.awarded}。${run.score<60?'还没有达到60分，再练练就会更熟悉。':'这一轮全部完成啦！'}</p><p>累计总积分 ${save.totalPoints}，可用积分 ${save.points}。可以到萌宠装扮页换装。</p><button id="start-game-round" class="cta">再玩10题</button><button data-page="pet">去看看萌宠 →</button></section>`
  const q=GAME_QUESTIONS[kind][run.order[run.index]],answered=run.answers[run.index]!==null,cost=ECONOMY_RULES.assistCosts[q.difficulty-1],threshold=assistThreshold(save),canAssist=run.answers[run.index]!==true&&(run.mistakes||0)<=1&&!run.assistUsed&&save.intimacy>=threshold
  const pet=petIdentity(save.seed),assist=run.assistUsed?`<div class="pet-assist round-assist answer-assist"><div class="pet-assist-avatar">${petPuppet(pet.index,pet.palette,stage,save.outfit)}</div><div><span class="assist-pointing" aria-hidden="true">🐾 →</span><strong>已框选</strong></div></div>`:''
  return `${scoreboard}${cards}<section class="game-round"><div class="round-progress">第 ${run.index+1} / 10 题 <span>${['轻松','进阶','挑战'][q.difficulty-1]}</span></div><h2>${GAME_TITLES[kind]}</h2><div class="game-instructions">${q.promptReading?renderAnnotated(q.promptReading):q.prompt}</div>${questionBoard(kind,q,run)}${gameFeedback(run)}<div class="round-assist-status"><p class="game-instructions">本宠召唤门槛${threshold}点；本题辅助消耗${cost}点亲密度。首次答错后，也可以呼唤伙伴再想一次。</p><button id="hint" ${canAssist?'':'disabled'}>${run.assistUsed?'♡ 本题已经呼唤过伙伴':run.answers[run.index]===true||(run.mistakes||0)>1?'下一题可以再呼唤':save.intimacy<threshold?`♡ 再亲近${threshold-save.intimacy}点才能呼唤`:`♡ ${answered||run.flawed?'呼唤伙伴，再想一次':'呼唤伙伴'} · 亲密度 -${cost}`}</button></div>${assist}<button id="next-game-question" class="cta" ${answered?'':'disabled'}>${run.index===9?'完成游戏，结算积分':'下一题 →'}</button></section>`
}
export function wireBrainGames(root:HTMLElement,save:GameSave,persist:()=>void,render:()=>void){
  const current=()=>save.gameRuns[save.currentGame]
  const loaded=current();if(loaded?.assistUsed&&loaded.kind==='连线'&&!loaded.assistWord){const q=GAME_QUESTIONS.连线[loaded.order[loaded.index]];loaded.assistWord=q.pairs!.find(p=>!loaded.matched.includes(p.word))?.word||q.pairs![0].word;persist()}
  root.querySelectorAll<HTMLButtonElement>('[data-game]').forEach(button=>button.onclick=()=>{const kind=button.dataset.game as GameKind;if(!gameUnlocked(save,kind))return;save.currentGame=kind;persist();render()})
  root.querySelector('#start-game-round')?.addEventListener('click',()=>{
    const kind=save.currentGame;if(!gameUnlocked(save,kind))return
    const serial=save.gameSerial++,id=crypto.randomUUID?.()||`${Date.now()}-${serial}`
    const order=seededShuffle([0,1,2,3,4,5,6,7,8,9],`${kind}:${serial}:${save.seed}`)
    save.gameRuns[kind]={version:kind==='寻宝'||kind==='拼图'?2:1,id,kind,order,index:0,answers:Array(10).fill(null),finished:false,rewardProcessed:false,score:0,awarded:0,matched:[],selected:'',flawed:false,mistakes:0,retryLeft:0,assistUsed:false,feedback:''};persist();render()
  })
  function finishQuestion(run:GameRun,correct:boolean){run.answers[run.index]=correct;run.feedbackKind=correct?'correct':'wrong';run.feedback=run.index===9?'十题都做完啦，点击完成游戏，看看本轮积分。':correct?'✓ 答对啦，去看看下一题吧！':'✗ 这一题先记下来，下一题继续努力。';feedbackSound(correct)}
  root.querySelectorAll<HTMLButtonElement>('[data-round-answer]').forEach(button=>button.onclick=()=>{
    const run=current();if(!run||run.finished||run.answers[run.index]!==null)return
    const q=GAME_QUESTIONS[run.kind][run.order[run.index]]
    run.choice=button.dataset.roundAnswer!
    if(button.dataset.roundAnswer===q.correct)finishQuestion(run,true)
    else {run.feedbackKind='wrong';run.mistakes=(run.mistakes||0)+1;if(run.retryLeft>0){run.retryLeft--;run.feedback='伙伴给你一次再试机会，点金色框里的答案。';feedbackSound(false)}else finishQuestion(run,false)}
    persist();render()
  })
  root.querySelectorAll<HTMLButtonElement>('[data-round-left]').forEach(button=>button.onclick=()=>{const run=current();if(!run||run.finished||run.answers[run.index]!==null||run.matched.includes(button.dataset.roundLeft!))return;run.selected=button.dataset.roundLeft!;run.feedbackKind='neutral';run.lastPair=undefined;run.feedback='再点右边对应的拼音，把它们连起来。';persist();render()})
  root.querySelectorAll<HTMLButtonElement>('[data-round-right]').forEach(button=>button.onclick=()=>{
    const run=current();if(!run||run.finished||run.answers[run.index]!==null)return
    const q=GAME_QUESTIONS.连线[run.order[run.index]],pair=q.pairs!.find(p=>p.word===run.selected)
    if(!pair){run.feedbackKind='neutral';run.feedback='先点左边的一个汉字，再点拼音。';persist();render();return}
    run.lastPair={left:pair.word,right:button.dataset.roundRight!,correct:pair.pinyin===button.dataset.roundRight}
    if(pair.pinyin===button.dataset.roundRight){run.matched.push(pair.word);run.feedbackKind='correct';run.feedback='✓ 这组连对啦，再找一组。';if(run.matched.length<3)feedbackSound(true)}
    else {run.feedbackKind='wrong';run.mistakes=(run.mistakes||0)+1;if(run.retryLeft>0){run.retryLeft--;run.feedback='这组还没对应上，伙伴的一次重试机会帮你保留了本题分数。'}else{run.flawed=true;run.feedback='这组还不对，本题先记0分。继续把三组都连好，也可以看看伙伴能不能帮忙。'}feedbackSound(false)}
    run.selected='';if(run.matched.length===3)finishQuestion(run,!run.flawed);persist();render()
  })
  root.querySelector('#hint')?.addEventListener('click',()=>{
    const run=current();if(!run||run.finished||run.answers[run.index]===true||run.assistUsed||(run.mistakes||0)>1)return
    const q=GAME_QUESTIONS[run.kind][run.order[run.index]];decayBond(save);const result=spendAssist(save,q.difficulty)
    if(!result.ok){persist();render();return}
    const retrying=run.answers[run.index]===false||run.flawed
    if(run.answers[run.index]===false){run.answers[run.index]=null;if(run.kind==='连线')run.matched=[]}
    run.flawed=false;run.assistUsed=true;run.retryLeft=retrying?0:1;run.choice='';run.lastPair=undefined;run.feedbackKind='neutral';run.assistWord=run.kind==='连线'?(q.pairs!.find(p=>p.word===run.selected&&!run.matched.includes(p.word))||q.pairs!.find(p=>!run.matched.includes(p.word)))?.word:'';run.feedback='伙伴已框选正确答案。';persist();render()
  })
  root.querySelector('#next-game-question')?.addEventListener('click',()=>{
    const run=current();if(!run||run.finished||run.answers[run.index]===null)return
    if(run.index===9)settleGame(save,run);else {run.index++;run.selected='';run.matched=[];run.flawed=false;run.mistakes=0;run.assistUsed=false;run.retryLeft=0;run.feedback='';run.feedbackKind='neutral';run.choice='';run.assistWord='';run.lastPair=undefined}persist();render()
  })
}
