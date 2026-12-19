import { earnEnergy, energyCap, examEnergy, type EconomySave } from './game-economy'
import { nounCues } from './noun-cues'
import { phonicsCues } from './phonics-cues'
import { questionFor, questionPool, compareChant } from './training-questions'
import { capturePronunciation, type VoiceCapture } from './pronunciation-recorder'
import { wireWordReading, stopWordReading } from './story-reading'
import { isAudioMuted } from './recorded-reading'

export type ExamMode='listen'|'speak'
export type ExamRun={id:string;mode:ExamMode;index:number;passed:number[];answered:number[];finished:boolean;rewardProcessed:boolean;rewardText:string;score:number;version:5;symbols:string[];choice?:string}
export type TrainingSave=EconomySave & {done:string[];attempts:number;correct:number;examRun:ExamRun|null}
export const EXAM_SIZE=10
export function settleExam(save:TrainingSave,run:ExamRun){
  if(run.rewardProcessed||Array.from({length:EXAM_SIZE},(_,i)=>i).some(i=>!run.answered.includes(i)))return
  run.score=Math.round(run.passed.length/EXAM_SIZE*100);run.finished=true;run.rewardProcessed=true
  const earned=earnEnergy(save,examEnergy(run.passed.length,EXAM_SIZE))
  run.rewardText=`本轮 ${run.score} 分，答对 ${run.passed.length} / ${EXAM_SIZE} 题；行动力 +${earned.added}。${earned.capped?`本轮应得 ${earned.requested} 点，超出上限的部分不再增加。`:''}`
}

let mode:ExamMode='listen',feedback:'correct'|'wrong'|'waiting'|'neutral'='neutral',notice='',heard='',listening=false
let recording:VoiceCapture|undefined,controller:ReturnType<typeof capturePronunciation>|undefined,attemptEpoch=0,comparison=''
type SpeechWindow=Window & {webkitAudioContext?:typeof AudioContext}
let soundContext:AudioContext|undefined
export function primeFeedback(){try{const Constructor=window.AudioContext||(window as SpeechWindow).webkitAudioContext;if(!Constructor)return false;soundContext??=new Constructor();if(soundContext.state==='suspended')void soundContext.resume().catch(()=>{});return true}catch{return false}}
export function feedbackSound(correct:boolean){if(isAudioMuted()||!primeFeedback())return;try{const context=soundContext!;[correct?659:330,correct?880:220].forEach((hz,index)=>{const oscillator=context.createOscillator(),gain=context.createGain(),start=context.currentTime+index*.16;oscillator.type='sine';oscillator.frequency.value=hz;gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.07,start+.015);gain.gain.exponentialRampToValueAtTime(.001,start+.14);oscillator.connect(gain);gain.connect(context.destination);oscillator.start(start);oscillator.stop(start+.15)})}catch{}}
export function leaveTraining(){attemptEpoch++;controller?.cancel();controller=undefined;stopWordReading();listening=false;if(recording?.url)URL.revokeObjectURL(recording.url);recording=undefined;heard='';comparison=''}
function escapeText(text:string){return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
export function renderTraining(save:TrainingSave){
  const run=save.examRun?.mode===mode&&save.examRun.version===5?save.examRun:null,q=questionFor(run?.symbols[run.index]||'b')
  const status=feedback==='correct'?['✓','答对啦！']:feedback==='wrong'?['✗','再加油！']:feedback==='waiting'?['🎙️',recording?.phase==='permission'?'等待麦克风权限…':recording?.phase==='checking'?'录音完成，正在核对…':'正在录音，请读完整口诀…']:['🎧','准备好就开始吧']
  const cue=nounCues[q.symbol],sound=phonicsCues[q.symbol]
  const options=q.options.map(option=>{const resolved=run?.answered.includes(run.index),right=resolved&&option===q.symbol,wrong=resolved&&option===run?.choice&&option!==q.symbol;return `<button data-exam-answer="${option}" class="${right?'choice-correct':wrong?'choice-wrong':''}" ${resolved?'disabled':''}>${option}${right||wrong?`<span class="answer-choice-mark" aria-hidden="true">${right?'✓':'✗'}</span>`:''}</button>`}).join('')
  const words=q.line.tokens.map(t=>t.pinyin?`<ruby>${t.word}<rt>${t.pinyin}</rt></ruby>`:t.word).join('')
  const stimulus=`<div class="exam-stimulus"><button class="exam-sample" data-phonics-audio="${q.symbol}">◖ 听本题拼音发音</button><div class="story-line" data-line-text="${q.line.text}" data-tts-text="${q.line.text}" data-chant-symbol="${q.symbol}"><div class="exam-noun-picture" aria-hidden="true">${cue.icon}</div><div class="exam-chant">${words}<span class="exam-chant-ending">${mode==='speak'?`${sound.echo} ${sound.echo} ${sound.echo}`:'？ ？ ？'}</span></div><button id="exam-sample" data-story-read="line" class="exam-sample" ${listening?'disabled':''}>◖ 听完整口诀</button></div><p class="reading-status" role="status" aria-live="polite">${mode==='listen'?'听口诀，找到问号里的拼音。':'跟着示范，把口诀和后面三遍拼音一起读出来。'}</p></div>`
  return `<header class="page-title"><span>TRAINING · LISTEN & SPEAK</span><h1>基础训练</h1></header><p class="lead">一轮 10 题，按本轮成绩获得行动力。每题第一次作答计分，最后统一结算。</p><div class="exam-modes" role="group" aria-label="训练方式"><button data-exam-mode="listen" aria-pressed="${mode==='listen'}">🎧 听口诀选拼音</button><button data-exam-mode="speak" aria-pressed="${mode==='speak'}">🎙️ 看口诀录音跟读</button></div><div class="exam-daily">⚡ 行动力 ${save.energy} / ${energyCap(save)} · ${save.hatched?'去萌宠页互动时使用':'孵化后可用于萌宠互动'}</div>${!run?`<section class="exam-card"><h2>${mode==='listen'?'听口诀，选出对应拼音':'读完整口诀，录音后核对'}</h2><p>题目来自已确认的 47 条口诀。${mode==='speak'?'会请求麦克风权限，保留本次录音供回放；自动识别可能需要联网。':'每题都可以反复听完整口诀。'}</p><button class="cta" id="start-exam">开始完整测验（10题）</button></section>`:run.finished?`<section class="exam-card exam-finished"><div class="feedback-icon">🏆</div><h2>${run.score} 分 · 答对 ${run.passed.length} / 10</h2><p id="exam-reward">${run.rewardText}</p><button id="restart-exam" class="cta">再做一轮</button></section>`:`<section class="exam-card"><div class="exam-progress">第 ${run.index+1} / ${EXAM_SIZE} 题 · 已作答 ${run.answered.length} 题</div><h2>${mode==='listen'?'口诀里的问号是哪一个拼音？':'看着拼音，读完整口诀'}</h2>${stimulus}${mode==='listen'?`<div class="answer-grid">${options}</div>`:`<button id="exam-record" class="cta" ${listening||run.answered.includes(run.index)?'disabled':''}>🎙️ ${listening?'录音处理中…':recording?'重新录音':'开始录音跟读'}</button>${listening?'<div class="mic-live"><label>麦克风音量 <meter id="mic-level" min="0" max="1" value="0"></meter></label><button id="stop-record">结束录音并核对</button><button id="cancel-record">取消</button></div>':''}${recording?.url?`<div class="recording-proof"><strong>✓ 已录到本次声音</strong><small>${recording.duration.toFixed(1)} 秒 · ${Math.ceil((recording.blob?.size||0)/1024)} KB</small><audio id="recorded-audio" controls src="${recording.url}"></audio></div>`:''}<details class="parent-voice-notes"><summary>给家长的录音说明</summary><p class="recognition-note">录音仅保留在当前页面，切题即清除。这里核对短句和三遍拼音的识别文字；声母用第一声呼读音，韵母单独读。浏览器可能无法识别单独韵母，识别失败不通过；不提供声调或声学评分。</p></details>`}<div class="exam-feedback ${feedback}" role="status" aria-live="polite"><span class="feedback-icon">${status[0]}</span><strong>${status[1]}</strong><p>${escapeText(notice)}</p>${heard?`<small id="recognized-text">识别内容：${escapeText(heard)}</small>`:''}${comparison?`<p id="comparison-result">${escapeText(comparison)}</p>`:''}</div><button id="next-exam-question" class="cta" ${run.answered.includes(run.index)?'':'disabled'}>${run.index===EXAM_SIZE-1?'完成整轮测验':'下一题 →'}</button></section>`}`
}
export function wireTraining(root:HTMLElement,save:TrainingSave,persist:()=>void,render:()=>void){
  function reset(){leaveTraining();feedback='neutral';notice='';heard='';comparison=''}
  function answer(ok:boolean){
    const run=save.examRun;if(!run||run.version!==5||run.finished||run.mode!==mode||run.answered.includes(run.index))return
    save.attempts++;run.answered.push(run.index);feedback=ok?'correct':'wrong';notice=ok?(run.index===9?'答对啦，点击完成整轮测验，看看得了多少分。':'答对啦，点击下一题继续。'):(run.index===9?'本题先记下来，听一遍示范，再点击完成整轮测验。':'本题先记下来，听一遍示范，再去下一题。');feedbackSound(ok)
    const id=`chant:${mode}:${run.symbols[run.index]}`;if(!save.done.includes(id))save.done.push(id)
    if(ok){save.correct++;run.passed.push(run.index)}persist();render()
  }
  root.querySelectorAll<HTMLButtonElement>('[data-exam-mode]').forEach(button=>button.onclick=()=>{reset();mode=button.dataset.examMode as ExamMode;render()})
  function start(){const old=save.examRun?.symbols?.[0],offset=old?(questionPool.indexOf(old)+EXAM_SIZE)%questionPool.length:0;reset();save.examRun={id:crypto.randomUUID?.()||`${Date.now()}-${Math.random()}`,version:5,symbols:Array.from({length:EXAM_SIZE},(_,i)=>questionPool[(offset+i)%questionPool.length]),mode,index:0,passed:[],answered:[],score:0,finished:false,rewardProcessed:false,rewardText:''};persist();render()}
  root.querySelector('#start-exam')?.addEventListener('click',start);root.querySelector('#restart-exam')?.addEventListener('click',start)
  const stimulus=root.querySelector<HTMLElement>('.exam-stimulus');if(stimulus)wireWordReading(stimulus)
  root.querySelectorAll<HTMLButtonElement>('[data-exam-answer]').forEach(button=>button.onclick=()=>{const run=save.examRun;if(!run||run.answered.includes(run.index))return;run.choice=button.dataset.examAnswer!;answer(button.dataset.examAnswer===run.symbols[run.index])})
  root.querySelector('#next-exam-question')?.addEventListener('click',()=>{const run=save.examRun;if(!run||run.finished||!run.answered.includes(run.index))return;reset();if(run.index===EXAM_SIZE-1)settleExam(save,run);else run.index++;persist();render()})
  root.querySelector('#stop-record')?.addEventListener('click',()=>controller?.stop())
  root.querySelector('#cancel-record')?.addEventListener('click',()=>{reset();notice='已取消，本题未判对错。';render()})
  root.querySelector('#exam-record')?.addEventListener('click',()=>{
    reset();primeFeedback();const run=save.examRun!,index=run.index,token=attemptEpoch
    const valid=()=>token===attemptEpoch&&save.examRun===run&&run.index===index
    controller=capturePronunciation(value=>{if(!valid())return;recording=value;heard=value.transcript;listening=['permission','recording','checking'].includes(value.phase);feedback=listening?'waiting':'neutral';notice=value.error;render()},value=>{
      if(!valid())return;recording=value;listening=false;heard=value.transcript
      if(value.error||!value.blob?.size||!value.transcript){feedback='neutral';notice=value.error||'本次没有得到录音或识别结果，尚未完成核对。';render();return}
      if(value.confidence!==undefined&&value.confidence>0&&value.confidence<.5){feedback='neutral';notice='录音已保存，但识别把握不足，这次不判对错，请重读。';render();return}
      const result=compareChant(run.symbols[index],value.transcript);comparison=`名词短句 ${result.body?'✓':'✗'} · 三遍拼音 ${result.sound?'✓':'✗'}`;answer(result.correct)
    },value=>{if(!valid())return;const meter=root.querySelector<HTMLMeterElement>('#mic-level');if(meter)meter.value=value})
  })
}
