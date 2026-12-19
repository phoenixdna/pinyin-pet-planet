import {recordedSpeechPlans,recordedSyllables} from './speech-bank'
type Playback={stop:()=>void}
let context:AudioContext|undefined
let audioMuted=false
export function setAudioMuted(muted:boolean){audioMuted=muted}
export function isAudioMuted(){return audioMuted}
const decoded=new Map<string,Promise<AudioBuffer>>()
function audioContext(){
  const Constructor=window.AudioContext||(window as Window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext
  if(!Constructor)throw new Error('此浏览器没有可用音频播放器，请用系统浏览器打开')
  if(!context||context.state==='closed'){context=new Constructor();decoded.clear()}
  return context
}
export function speechSources(text:string){return recordedSpeechPlans[text]?.map(id=>recordedSyllables[id])}
function decodeSource(ctx:AudioContext,src:string){
  if(!src)throw new Error('missing recording')
  if(!decoded.has(src)){
    const bytes=src.startsWith('data:')?Promise.resolve(Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)).buffer):fetch(src.replace('__SPEECH__/','./speech/')).then(response=>{if(!response.ok)throw new Error('audio missing');return response.arrayBuffer()})
    decoded.set(src,bytes.then(data=>ctx.decodeAudioData(data)).catch(error=>{decoded.delete(src);throw error}))
  }
  return decoded.get(src)!
}
export function prefetchRecorded(sources:string[]){
  try{
    if(/jsdom/i.test(navigator.userAgent||''))return
    const ctx=audioContext()
    sources.slice(0,8).forEach(src=>{if(src&&!decoded.has(src))void decodeSource(ctx,src).catch(()=>{})})
  }catch{}
}
export function playRecorded(sources:string[],done:()=>void,fail:()=>void,started:()=>void=()=>{},loading:()=>void=()=>{}):Playback{
  if(audioMuted){queueMicrotask(()=>{started();done()});return {stop(){}}}
  let stopped=false,playing=false,node:AudioBufferSourceNode|undefined,timer:ReturnType<typeof setTimeout>|undefined,cleanup=()=>{}
  const stop=()=>{stopped=true;clearTimeout(timer);cleanup();try{node?.stop()}catch{}}
  const failed=()=>{if(stopped)return;stop();fail()}
  try{
    const ctx=audioContext()
    if(sources.some(src=>!decoded.has(src)))loading()
    // Both suspended (Android) and interrupted (iOS after backgrounding) need
    // a new resume call made synchronously inside this user gesture.
    const ready=ctx.state==='running'?Promise.resolve(true):Promise.race([
      ctx.resume().then(()=>true,()=>false),
      new Promise<boolean>(resolve=>{timer=setTimeout(()=>resolve(false),8000)})
    ])
    const stateChanged=()=>{if(playing&&ctx.state!=='running')failed()}
    ctx.addEventListener?.('statechange',stateChanged)
    cleanup=()=>ctx.removeEventListener?.('statechange',stateChanged)
    const buffers=sources.map(src=>decodeSource(ctx,src))
    void Promise.all([Promise.all(buffers),ready]).then(([parts,resumed])=>{
      clearTimeout(timer)
      if(stopped)return
      if(!resumed||ctx.state!=='running'){failed();return}
      const rate=ctx.sampleRate,gap=Math.round(rate*.045),length=parts.reduce((sum,b)=>sum+b.length+gap,0)
      const joined=ctx.createBuffer(1,length,rate),data=joined.getChannelData(0);let offset=0
      for(const part of parts){data.set(part.getChannelData(0),offset);offset+=part.length+gap}
      node=ctx.createBufferSource();node.buffer=joined;node.connect(ctx.destination)
      node.onended=()=>{if(!stopped){stopped=true;playing=false;cleanup();done()}};playing=true;node.start();started()
      // Bound decoded PCM memory on phones; active buffers retain their own data.
      while(decoded.size>24)decoded.delete(decoded.keys().next().value!)
    }).catch(failed)
  }catch{queueMicrotask(failed)}
  return {stop}
}
