export type VoiceCapture={phase:'permission'|'recording'|'checking'|'done'|'error';blob?:Blob;url?:string;transcript:string;confidence?:number;duration:number;error:string}
type Recognition={lang:string;continuous:boolean;interimResults:boolean;onresult:((e:{results:ArrayLike<{isFinal?:boolean;[key:number]:{transcript:string;confidence?:number}}>;resultIndex?:number})=>void)|null;onerror:((e:{error:string})=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void;abort:()=>void}
type VoiceWindow=Window & {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition}

// 同时保留实际麦克风录音与浏览器识别结果；没有录音或识别结果时绝不报告核对通过。
export function capturePronunciation(update:(value:VoiceCapture)=>void,done:(value:VoiceCapture)=>void,level:(value:number)=>void){
  let active=true,finished=false,recorder:MediaRecorder|undefined,stream:MediaStream|undefined,recognizer:Recognition|undefined
  let context:AudioContext|undefined,interval:ReturnType<typeof setInterval>|undefined,limit:ReturnType<typeof setTimeout>|undefined,grace:ReturnType<typeof setTimeout>|undefined
  let started=0,peak:number|undefined,recordStopped=false,resultReceived=false
  const chunks:BlobPart[]=[],state:VoiceCapture={phase:'permission',transcript:'',duration:0,error:''}
  function timers(){clearInterval(interval);clearTimeout(limit);clearTimeout(grace)}
  function release(){stream?.getTracks().forEach(track=>track.stop());try{if(context)void context.close?.()?.catch(()=>{})}catch{}}
  function detach(){if(recognizer){recognizer.onresult=null;recognizer.onerror=null;recognizer.onend=null;try{recognizer.abort()}catch{}}}
  function finish(){
    if(!active||finished||!recordStopped||(!resultReceived&&!state.error))return
    finished=true;timers();detach();release()
    if(!state.blob?.size)state.error='没有录到有效音频，请检查麦克风后重试。'
    else if(!state.error&&peak!==undefined&&peak<.008)state.error='声音太小或没有说话，这次不判对错，请靠近麦克风重试。'
    else if(!state.transcript&&!state.error)state.error='录音已保存，但没有得到识别结果，尚未完成核对。'
    state.phase=state.error?'error':'done';update({...state});done({...state})
  }
  function stop(){
    if(!active||finished)return
    if(!recorder){cancel();return}
    state.phase='checking';update({...state});clearTimeout(limit)
    if(recorder.state!=='inactive')recorder.stop()
    try{recognizer?.stop()}catch{}
    if(!grace)grace=setTimeout(()=>{if(!state.transcript)state.error=state.error||'录音已保存，但识别服务未返回结果，尚未完成核对。';resultReceived=true;finish()},5000)
  }
  function cancel(){active=false;timers();detach();if(recorder){recorder.ondataavailable=null;recorder.onstop=null;recorder.onerror=null;if(recorder.state!=='inactive')try{recorder.stop()}catch{}}release()}
  update({...state})
  void (async()=>{
    try{
      if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('当前页面无法使用麦克风录音。请用支持录音的浏览器，通过 localhost 或 HTTPS 打开。')
      stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false})
      if(!active){release();return}
      recorder=new MediaRecorder(stream)
      recorder.ondataavailable=event=>{if(active&&event.data.size)chunks.push(event.data)}
      recorder.onstop=()=>{
        if(!active)return;recordStopped=true;state.duration=Math.max(0,(Date.now()-started)/1000)
        state.blob=new Blob(chunks,{type:recorder!.mimeType||'audio/webm'})
        if(state.blob.size)state.url=URL.createObjectURL(state.blob)
        state.phase='checking';update({...state});release();finish()
      }
      recorder.onerror=()=>{state.error='录音设备发生错误，请重新连接麦克风后重试。';resultReceived=true;stop()}
      recorder.start(200);started=Date.now();state.phase='recording';update({...state})
      try{
        if(window.AudioContext){context=new AudioContext();const source=context.createMediaStreamSource(stream),analyser=context.createAnalyser();analyser.fftSize=256;source.connect(analyser);const data=new Uint8Array(analyser.fftSize);peak=0;interval=setInterval(()=>{if(!active||recordStopped)return;analyser.getByteTimeDomainData(data);const rms=Math.sqrt(data.reduce((sum,value)=>sum+((value-128)/128)**2,0)/data.length);peak=Math.max(peak||0,rms);level(Math.min(1,rms*8))},100);if(context.state==='suspended')void context.resume().catch(()=>{})}
      }catch{peak=undefined}
      const Constructor=(window as VoiceWindow).SpeechRecognition||(window as VoiceWindow).webkitSpeechRecognition
      if(Constructor){
        try{
          recognizer=new Constructor();recognizer.lang='zh-CN';recognizer.continuous=true;recognizer.interimResults=false
          const parts=new Map<number,string>()
          recognizer.onresult=event=>{if(!active||finished)return;for(let index=event.resultIndex||0;index<event.results.length;index++){const result=event.results[index];if(!result||result.isFinal===false)continue;parts.set(index,result[0].transcript.trim());if(typeof result[0].confidence==='number')state.confidence=state.confidence===undefined?result[0].confidence:Math.min(state.confidence,result[0].confidence)}state.transcript=Array.from(parts.values()).join('');update({...state})}
          recognizer.onerror=event=>{if(!active||finished)return;state.error=event.error==='network'?'录音已保存，但语音识别连接失败，尚未完成核对。':event.error==='not-allowed'||event.error==='service-not-allowed'?'录音可回放，但识别服务未获允许，尚未完成核对。':'没有听清楚，录音可回放，这次不判对错。';resultReceived=true;stop();finish()}
          recognizer.onend=()=>{if(!active||finished||resultReceived)return;if(!state.transcript)state.error='录音已保存，但识别服务没有听清内容，尚未完成核对。';resultReceived=true;stop();finish()}
          recognizer.start()
        }catch{state.error='识别服务无法启动。请先完成录音，可回放，但暂不能自动核对。'}
      }else state.error='当前浏览器没有语音识别服务。请先完成录音，可回放，但暂不能自动核对。'
      limit=setTimeout(stop,15000)
    }catch(error){if(!active)return;cancel();const message=error instanceof Error?error.message:'';state.error=(error as {name?:string}).name==='NotAllowedError'?'麦克风未获允许，请点击地址栏的麦克风权限后重试。':message||'麦克风打开失败，请检查设备连接。';state.phase='error';update({...state});done({...state})}
  })()
  return {stop,cancel}
}
