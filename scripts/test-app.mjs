import {loadModule} from './test-modules.mjs'
import {readFileSync} from 'node:fs'
import {JSDOM,VirtualConsole} from 'jsdom'
const root=new URL('../',import.meta.url)
const {syllableParts}=await loadModule('src/syllable-parts.ts')
const manifest=JSON.parse(readFileSync(new URL('assets/speech-manifest.json',root),'utf8'))
const speechNames=new Map(Object.entries(manifest.plans).map(([text,ids])=>[ids[0],text]))
const dist=readFileSync(new URL('dist/index.html',root),'utf8'),script=dist.match(/<script[^>]+src="([^"]+)"/)[1]
const testHtml=dist.replace(/<script[^>]+src="[^"]+"><\/script>/,'').replace('</body>',()=>'<script>'+readFileSync(new URL('dist/'+script.replace(/^\.\//,''),root),'utf8').replaceAll('</script','<\\/script')+'</script></body>')
export const wordAnswer=(item,type)=>{const p=syllableParts(item.contextPinyin||item.pinyin);return [p.initial,p.final,p.pinyin][type]}
export const key='pinyin-pet-planet-v3'
export function assert(ok,message){if(!ok)throw new Error(message)}
export const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
export const basicWords=[...readFileSync(new URL('src/word-curriculum.ts',root),'utf8').matchAll(/\['(.)','([^']+)','[^']+','[^']+'\]/g)].map(m=>({word:m[1],pinyin:m[2]}))
export const allWords=[...basicWords,...JSON.parse(readFileSync(new URL('assets/curriculum/expanded-words.json',root),'utf8'))]
export function openApp(value={},url='http://localhost/',options={}){
  const errors=[],speech=[],narration=[],audio=[],pauses=[],tones=[],nodes=[],contexts=[],log=new VirtualConsole();log.on('jsdomError',e=>errors.push(e));const clock={now:options.now??Date.now()}
  const dom=new JSDOM(testHtml,{url,runScripts:'dangerously',virtualConsole:log,beforeParse(w){
    if(url.startsWith('file:')){const store=new Map();Object.defineProperty(w,'localStorage',{value:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}})}
    const RealDate=w.Date;w.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[clock.now]))}static now(){return clock.now}}
    w.localStorage.setItem(key,JSON.stringify({seed:'00000000000000000000000000000001',hatched:true,initials:['b','p','m','f','d','t'],letterListening:Object.fromEntries(['b','p','m','f','d','t'].map(s=>[s,['sound','chant','focus','example-0','example-1']])),energy:20,economyVersion:1,bondUpdatedAt:clock.now,...value}))
    w.Audio=class{constructor(src){this.src=src}play(){audio.push(this.src);return Promise.resolve().then(()=>this.onended?.())}pause(){pauses.push(this.src)}}
    const nativeAtob=w.atob.bind(w);w.atob=value=>{audio.push('data:audio/mpeg;base64,'+value);return nativeAtob(value)}
    w.fetch=async url=>{audio.push(url);narration.push(speechNames.get(String(url).match(/[a-f0-9]{24}/)?.[0]));return {ok:!options.audioFailure,arrayBuffer:async()=>new ArrayBuffer(4)}}
    w.AudioContext=class{state=options.suspended?'suspended':'running';sampleRate=24000;currentTime=0;destination={};constructor(){contexts.push(this)}decodeAudioData(){return Promise.resolve({length:10,getChannelData:()=>new Float32Array(10)})}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}createBufferSource(){const node={buffer:null,connect(){},start(){nodes.push(node);if(options.autoEnd!==false)Promise.resolve().then(()=>node.onended?.())},stop(){pauses.push(audio.at(-1));node.onended?.()}};return node}createOscillator(){return{frequency:{set value(v){tones.push(v)}},connect(){},start(){},stop(){}}}createGain(){return{gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}close(){return Promise.resolve()}resume(){this.state='running';return Promise.resolve()}}
    const events=new w.EventTarget();w.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
    w.speechSynthesis={getVoices:()=>[{lang:'zh-CN'}],cancel(){},speak(u){speech.push(u);u.onstart?.();if(options.autoEnd!==false)u.onend?.()},addEventListener:(...args)=>events.addEventListener(...args),removeEventListener:(...args)=>events.removeEventListener(...args)}
    w.SpeechRecognition=class{constructor(){w.__wordRecognizer=this}start(){}stop(){}abort(){}}
    Object.defineProperty(w.navigator,'mediaDevices',{configurable:true,value:{async getUserMedia(){return{getTracks:()=>[{stop(){}}]}}}})
    w.MediaRecorder=class{state='inactive';mimeType='audio/webm';constructor(){w.__wordRecorder=this}start(){this.state='recording'}stop(){this.state='inactive';Promise.resolve().then(()=>{this.ondataavailable?.({data:new w.Blob(['actual-audio-fixture'])});this.onstop?.()})}}
    w.URL.createObjectURL=()=> 'blob:word-fixture';w.URL.revokeObjectURL=()=>{}
    options.beforeParse?.(w)
  }})
  const doc=dom.window.document,click=selector=>{const el=doc.querySelector(selector);assert(el,'缺少 '+selector);el.click();return el},get=()=>JSON.parse(dom.window.localStorage.getItem(key))
  return {dom,doc,click,get,errors,speech,narration,audio,pauses,tones,nodes,contexts,clock,close(){assert(!errors.length,errors[0]?.message||'脚本异常');dom.window.close()}}
}
export async function answerWordRound(env,pattern=[true,true,true]){
  for(let i=0;i<3;i++){
    const run=env.get().wordExamRun,item=allWords[run.indices[run.index]],correct=wordAnswer(item,run.index)
    const options=[...env.doc.querySelectorAll('[data-word-test-answer]')],choice=pattern[i]?options.find(b=>b.dataset.wordTestAnswer===correct):options.find(b=>b.dataset.wordTestAnswer!==correct)
    assert(choice,'识字测验缺少选项');choice.click();env.click('#next-word-test')
  }
}

export async function answerLastWord(env,correct=true){
  const run=env.get().wordExamRun,item=allWords[run.indices[2]],answer=wordAnswer(item,2)
  const choices=[...env.doc.querySelectorAll('[data-word-test-answer]')]
  const selected=choices.find(button=>(button.dataset.wordTestAnswer===answer)===correct);assert(selected,'第三题没有拼音选项');selected.click()
}
