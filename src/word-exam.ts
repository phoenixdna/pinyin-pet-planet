import {wordFinalAudio} from './word-final-audio'
import {stopWordReading,readMandarinInstruction,playSampleRecording} from './story-reading'
import {classroomPhonicsAudio} from './phonics-audio'
import {syllableParts} from './syllable-parts'
import {wordCurriculum,levelWords,readingFor,WORD_LEVELS,type Character} from './word-curriculum'
import {earnEnergy,examEnergy,energyCap,type EconomySave} from './game-economy'
import {feedbackSound} from './training'
export type WordExamRun={version:1|2|3|4|5;id:string;indices:number[];index:number;answers:(boolean|null)[];finished:boolean;rewardProcessed:boolean;score:number;energyAdded:number;energyRequested:number;choice:string}
export type WordExamSave=EconomySave & {words:string[];weakWords?:string[];attempts:number;correct:number;wordExamRun:WordExamRun|null;wordExamSerial:number}
export const WORD_PROMPTS=['这个字的声母是？','这个字的韵母是？','这个字的完整拼音是？']
// Legacy mixed-word rounds remain in storage until a new round starts; never
// reinterpret their partial answers or issue an extra reward on the new rules.
function currentWordRun(save:WordExamSave,currentIndex:number){
  const run=save.wordExamRun
  return run?.version===5&&run.indices.length===3&&run.indices.every(index=>index===currentIndex)?run:null
}
export function wordExamAnswer(item:Character,type:number){const p=syllableParts(readingFor(item));return [p.initial,p.final,p.pinyin][type]}
export function wordExamChoices(item:Character,type:number){
  const correct=wordExamAnswer(item,type),pool=Array.from(new Set(levelWords(item.tier).map(c=>wordExamAnswer(c,type)))).filter(x=>x!==correct)
  const code=(item.word.codePointAt(0)||0)+type*13
  const offset=code%pool.length
  const options=[correct,pool[offset],pool[(offset+1)%pool.length]]
  // Deterministic 3-item Fisher-Yates so the correct answer can appear at index 0, 1, or 2.
  let seed=code*2654435761>>>0
  for(let i=options.length-1;i>0;i--){
    seed=(seed*1664525+1013904223)>>>0
    const j=seed%(i+1)
    ;[options[i],options[j]]=[options[j],options[i]]
  }
  return options
}
export function settleWordExam(save:WordExamSave,run:WordExamRun){
  if(run.rewardProcessed||run.answers.length!==3||run.answers.some(x=>x===null))return
  const correct=run.answers.filter(Boolean).length;run.score=Math.round(correct/3*100);run.finished=true;run.rewardProcessed=true
  const earned=earnEnergy(save,examEnergy(correct,3));run.energyAdded=earned.added;run.energyRequested=earned.requested
  const word=wordCurriculum[run.indices[0]]?.word
  if(word){
    save.weakWords??=[]
    if(correct===3){
      if(!save.words.includes(word))save.words.push(word)
      save.weakWords=save.weakWords.filter(w=>w!==word)
    }else if(!save.words.includes(word)&&!save.weakWords.includes(word)){
      save.weakWords.push(word)
    }
  }
}
export function renderWordExam(save:WordExamSave,currentIndex:number){
  const run=currentWordRun(save,currentIndex),target=wordCurriculum[currentIndex],level=WORD_LEVELS.find(l=>l.id===target.tier)!
  const intro=`<p class="test-instructions">每轮3题，只练当前选中的一个字：声母是什么、韵母是什么、完整拼音是什么。每题第一次作答计分，答对后这个字会变绿；做完3题再按成绩恢复行动力。</p><div class="exam-daily">⚡ 行动力 ${save.energy} / ${energyCap(save)}</div>`
  if(!run)return `<section class="word-exam">${intro}<div class="exam-card"><h2>${level.name} ·「${target.word}」的三题小测验</h2><p class="test-instructions">三道题都练「${target.word}」。答对一题恢复2点行动力，最多恢复6点。</p><button id="start-word-exam" class="cta">开始3题测验</button></div></section>`
  if(run.finished)return `<section class="word-exam">${intro}<div class="exam-card word-exam-result"><span class="result-star">${run.score===100?'🌟':'🌱'}</span><h2>「${target.word}」· ${run.score} 分 · 答对 ${run.answers.filter(Boolean).length} / 3</h2><p>行动力 +${run.energyAdded}。${run.energyAdded<run.energyRequested?`本轮应得${run.energyRequested}点，超出上限的部分不再增加。`:''}</p><p>${run.score===100?`「${target.word}」的三道题全部答对，已点亮为已掌握！`:`已加入「待巩固」，3题全对就能点亮「${target.word}」，再来试一次吧。`}</p><button id="start-word-exam" class="cta">再测3题</button><button data-word-tab="learn">回到学习</button></div></section>`
  const item=wordCurriculum[run.indices[run.index]],type=run.index,answered=run.answers[type]!==null,ok=run.answers[type]===true,options=wordExamChoices(item,type),correct=wordExamAnswer(item,type)
  const term=item.term||item.word,readText=item.readText||(item.word==='地'?'大地的地':item.word)
  const prompt=WORD_PROMPTS[type]
  const sample=`<span class="word-test-glyph">${item.word}</span>${item.term?`<p class="test-instructions">在“${term}”里读这个字。</p>`:''}<button class="word-test-listen" data-speak="${readText}">◖ 听这个字的读音</button>`
  const feedback=answered?`<div class="exam-feedback ${ok?'correct':'wrong'}" data-answer-feedback="${ok?'correct':'wrong'}" role="status"><span class="feedback-icon" aria-hidden="true">${ok?'✓':'✗'}</span><strong>${ok?'答对啦！':'再记一记'}</strong><button data-speak="${readText}">◖ 听例字或例词</button></div>`:''
  const answerButtons=options.map(option=>{const right=answered&&option===correct,wrong=answered&&option===run.choice&&option!==correct;return `<div class="word-answer-option ${type===2?'pinyin-choice':''}"><button data-word-test-answer="${option}" class="${right?'choice-correct':wrong?'choice-wrong':''}" ${answered?'disabled':''}>${option}${right||wrong?`<span class="answer-choice-mark" aria-hidden="true">${right?'✓':'✗'}</span>`:''}</button>${type<2?`<button class="word-option-sound" data-word-option-audio="${option}" aria-label="听选项${option}的发音">◖</button>`:''}</div>`}).join('')


  return `<section class="word-exam">${intro}<div class="exam-card"><div class="exam-progress">${WORD_LEVELS.find(l=>l.id===item.tier)!.name} · 第 ${type+1} / 3 题</div><h2>${['找声母','找韵母','找完整拼音'][type]}</h2><p class="test-instructions">${prompt} <button class="word-question-read" data-speak="${prompt}">◖ 听题目</button></p><div class="word-test-display">${sample}</div><div class="answer-grid">${answerButtons}</div>${feedback}<button id="next-word-test" class="cta" ${answered?'':'disabled'}>${type===2?'查看评分和行动力':'下一题 →'}</button></div></section>`
}
export function wireWordExam(root:HTMLElement,save:WordExamSave,currentIndex:number,persist:()=>void,render:()=>void){
  function readPrompt(){const run=currentWordRun(save,currentIndex);if(run&&!run.finished)readMandarinInstruction(WORD_PROMPTS[run.index],()=>{})}
  function grade(correct:boolean){
    const run=currentWordRun(save,currentIndex);if(!run||run.finished||run.answers[run.index]!==null)return
    run.answers[run.index]=correct;save.attempts++
    if(correct)save.correct++
    feedbackSound(correct);persist();render()
  }
  root.querySelector('#start-word-exam')?.addEventListener('click',()=>{
    stopWordReading();const serial=save.wordExamSerial++,indices=[currentIndex,currentIndex,currentIndex]
    save.wordExamRun={version:5,id:crypto.randomUUID?.()||`${Date.now()}-${serial}`,indices,index:0,answers:[null,null,null],finished:false,rewardProcessed:false,score:0,energyAdded:0,energyRequested:0,choice:''};persist();render();readPrompt()
  })
  root.querySelectorAll<HTMLButtonElement>('[data-word-test-answer]').forEach(button=>button.onclick=()=>{
    const run=currentWordRun(save,currentIndex);if(!run||run.finished||run.answers[run.index]!==null)return
    run.choice=button.dataset.wordTestAnswer!;grade(run.choice===wordExamAnswer(wordCurriculum[currentIndex],run.index))
  })
  root.querySelectorAll<HTMLButtonElement>('[data-word-option-audio]').forEach(button=>button.onclick=()=>{
    const symbol=button.dataset.wordOptionAudio!,src=classroomPhonicsAudio[symbol]||wordFinalAudio[symbol]
    if(src)playSampleRecording(src,()=>{})
    else if(symbol==='无声母')readMandarinInstruction('这个字没有声母。',()=>{})
  })
  root.querySelector('#next-word-test')?.addEventListener('click',()=>{const run=currentWordRun(save,currentIndex);if(!run||run.finished||run.answers[run.index]===null)return;stopWordReading();if(run.index===2)settleWordExam(save,run);else{run.index++;run.choice=''}persist();render();readPrompt()})
}
