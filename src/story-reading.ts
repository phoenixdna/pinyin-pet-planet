import {classroomPhonicsAudio} from './phonics-audio'
import {playRecorded,prefetchRecorded,speechSources} from './recorded-reading'
let releaseReading=()=>{}
export function stopWordReading(){releaseReading();releaseReading=()=>{}}
export function playSampleRecording(src:string,onError:()=>void,onComplete:()=>void=()=>{}){
  stopWordReading();const playback=playRecorded([src],onComplete,onError);releaseReading=playback.stop
}
export function readMandarinInstruction(text:string,status:(value:string)=>void){
  stopWordReading();const sources=speechSources(text)
  if(sources){const playback=playRecorded(sources,()=>status('听完啦。'),()=>status('音频播放失败，请点击重试或在系统浏览器打开。'),()=>status('正在朗读…'),()=>status('正在加载语音…'));releaseReading=playback.stop;return}
  status('这段内容暂未配音，请先听已有例词或句子。')
}
export function wireWordReading(root:HTMLElement){
  const status=root.querySelector<HTMLElement>('.reading-status')!
  const preloadLine=root.querySelector<HTMLElement>('.story-line')
  if(preloadLine){const pre=speechSources(preloadLine.dataset.ttsText||preloadLine.dataset.lineText||'');if(pre)prefetchRecorded(pre)}
  root.addEventListener('click',event=>{
    const button=(event.target as Element).closest<HTMLButtonElement>('[data-story-read],[data-story-stop]')
    if(!button)return
    stopWordReading()
    if(button.hasAttribute('data-story-stop')){status.textContent=root.dataset.lesson?'':'已暂停，点一句就能再听。';return}
    const kind=button.dataset.storyRead,lines=Array.from(root.querySelectorAll<HTMLElement>('.story-line'))
    const chosen=kind==='all'?lines:kind==='line'?[button.closest<HTMLElement>('.story-line')!]:[]
    const chunks=chosen.length?chosen.map(el=>({text:el.dataset.ttsText||el.dataset.lineText!,el})):[{text:button.dataset.readText!,el:button as HTMLElement}]
    const sources:string[]=[]
    for(const chunk of chunks){
      const source=speechSources(chunk.text)
      if(!source){status.textContent='这段内容暂未配音，请先听已有例词或句子。';return}
      if(chunk.el.dataset.prefixSymbol)sources.push(classroomPhonicsAudio[chunk.el.dataset.prefixSymbol])
      sources.push(...source)
      if(chunk.el.dataset.chantSymbol)sources.push(...Array(3).fill(classroomPhonicsAudio[chunk.el.dataset.chantSymbol]))
    }
    let cancelled=false
    const clear=()=>{root.querySelectorAll('.reading-now,.reading-char').forEach(el=>el.classList.remove('reading-now','reading-char'));button.setAttribute('aria-pressed','false')}
    const playback=playRecorded(sources,()=>{
      clear();status.textContent=root.dataset.lesson?'':'听完啦，轮到你读一读。'
      if(!cancelled&&root.isConnected)button.dispatchEvent(new CustomEvent('lesson-audio-complete',{bubbles:true,detail:{key:button.dataset.lessonAudio}}))
    },()=>{clear();status.textContent='音频播放失败，请点击重试或在系统浏览器打开。'},()=>{
      button.setAttribute('aria-pressed','true');for(const chunk of chunks)chunk.el.classList.add('reading-now');status.textContent=root.dataset.lesson?'':'听一听，再跟着读。'
    },()=>{status.textContent='正在加载语音…'})
    releaseReading=()=>{cancelled=true;playback.stop();clear()}
  })
}
