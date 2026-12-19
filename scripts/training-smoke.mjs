import {openApp,assert,tick} from './test-app.mjs'
const spoken={b:'波',p:'坡',m:'摸',f:'佛',d:'得',t:'特',n:'呢',l:'勒',g:'歌',k:'科',h:'喝',j:'鸡',q:'七',x:'西',zh:'知',ch:'吃',sh:'诗',r:'日',z:'资',c:'疵',s:'丝',y:'衣',w:'乌',a:'阿',o:'哦',e:'鹅',i:'衣',u:'乌',ü:'迂',ai:'挨',ei:'诶',ui:'微',ao:'凹',ou:'欧',iu:'优',ie:'椰',üe:'约',er:'耳',an:'安',en:'恩',in:'音',un:'温',ün:'晕',ang:'昂',eng:'eng',ing:'鹰',ong:'ong'}
for(const url of ['http://localhost/','file:///C:/test/index.html']){
 let recognizer,recorder,deny=false,empty=false,micCalls=0,stopped=0
 const e=openApp({energy:0,food:0},url,{beforeParse(w){
  w.SpeechRecognition=class{constructor(){recognizer=this}start(){}stop(){}abort(){}}
  Object.defineProperty(w.navigator,'mediaDevices',{value:{async getUserMedia(){micCalls++;if(deny)throw Object.assign(new Error('denied'),{name:'NotAllowedError'});return{getTracks:()=>[{stop(){stopped++}}]}}}})
  w.MediaRecorder=class{state='inactive';mimeType='audio/webm';constructor(){recorder=this}start(){this.state='recording'}stop(){this.state='inactive';Promise.resolve().then(()=>{if(!empty)this.ondataavailable?.({data:new w.Blob(['real-microphone-fixture'])});this.onstop?.()})}}
  w.URL.createObjectURL=()=>`blob:record-${micCalls}`;w.URL.revokeObjectURL=()=>{}
 }})
 const {doc,click,get}=e,current=()=>get().examRun.symbols[get().examRun.index],body=()=>doc.querySelector('.exam-stimulus .story-line').dataset.lineText,recitation=()=>body()+spoken[current()].repeat(3)
 const result=(text,confidence=.96)=>{recognizer.onresult({results:[{0:{transcript:text,confidence},isFinal:true}]});recognizer.onend?.()}
 async function record(){click('#exam-record');await tick();assert(recorder.state==='recording'&&doc.querySelector('#mic-level'),'麦克风/录音/音量指示没启动');e.clock.now+=1000}
 click('[data-page="training"]');assert(!doc.querySelector('.instruction-audio,.instruction-tools'),'仍有提示朗读入口')
 click('[data-exam-mode="speak"]');click('#start-exam');click('[data-phonics-audio]');await tick();const sample=e.audio.at(-1);await record();assert(e.pauses.includes(sample),'开始录音未停止示范音，可能把电脑声音录进去')
 const audioCount=e.audio.length;doc.querySelector('[data-phonics-audio]').click();assert(e.audio.length===audioCount&&[...doc.querySelectorAll('[data-phonics-audio],[data-story-read]')].every(b=>b.disabled),'录音中教学示范没锁定');assert(!doc.querySelector('.instruction-audio'),'录音页仍有指令朗读')
 result('波');await tick();assert(doc.querySelector('#recorded-audio')&&get().examRun.answered.length===1&&get().examRun.passed.length===0,'实际录音证明缺失或只读单字也通过');assert(doc.querySelector('.exam-feedback.wrong .feedback-icon')?.textContent==='✗'&&e.tones.at(-1)===220,'错误反馈缺少大叉或下降音效');assert(doc.querySelector('#exam-record').disabled,'有效首次错误允许反复刷本题成绩');click('#next-exam-question')
 empty=true;await record();result(recitation());await tick();assert(get().examRun.answered.length===1&&doc.querySelector('.exam-feedback').textContent.includes('没有录到'),'没有音频也判分');empty=false
 deny=true;click('#exam-record');await tick();assert(doc.querySelector('.exam-feedback').textContent.includes('麦克风未获允许')&&get().examRun.answered.length===1,'权限拒绝仍计分或无提示');deny=false
 await record();recognizer.onerror({error:'network'});await tick();assert(doc.querySelector('#recorded-audio')&&get().examRun.answered.length===1,'网络失败没留回放或误计错')
 await record();result(recitation(),.2);await tick();assert(get().examRun.answered.length===1&&!doc.querySelector('.exam-feedback.wrong'),'低置信度被计错或通过')
 await record();click('#stop-record');await tick();assert(doc.querySelector('#recorded-audio')&&get().examRun.answered.length===1,'只有录音没有识别就通过');result(recitation());await tick();click('#next-exam-question')
 for(let i=2;i<10;i++){
  await record();const text=recitation()
  if(i===2){const first=body(),suffix=text.slice(first.length);recognizer.onresult({resultIndex:0,results:[{0:{transcript:first,confidence:.96},isFinal:true}]});await tick();assert(get().examRun.answered.length===i,'只读正文提前通过');recognizer.onresult({resultIndex:1,results:[{0:{transcript:first,confidence:.96},isFinal:true},{0:{transcript:suffix,confidence:.96},isFinal:true}]});recognizer.onend?.()}else result(text)
  await tick();assert(doc.querySelector('#comparison-result')?.textContent.includes('三遍拼音 ✓'),'完整口诀与三遍拼音没核对');assert(get().energy===0,'录音测验没交卷就发行动力');click('#next-exam-question')
 }
 assert(get().examRun.score===90&&get().energy===9&&get().food===0,'录音测验成绩/行动力不符或仍发粮')
 click('[data-exam-mode="listen"]');click('#start-exam');click('[data-exam-mode="speak"]');click('#start-exam');await record();const stale=recognizer.onresult,before=get().correct;click('[data-page="home"]');stale({results:[{0:{transcript:'一个萝卜波波波',confidence:1},isFinal:true}]});assert(get().correct===before&&stopped>0,'离页后旧回调仍计分或未释放麦克风')
 e.dom.window.SpeechRecognition=undefined;click('[data-page="training"]');await record();click('#stop-record');await tick();assert(doc.querySelector('#recorded-audio')&&doc.querySelector('.exam-feedback').textContent.includes('没有语音识别服务')&&get().examRun.answered.length===0,'不支持识别时误判通过或丢录音')
 assert(micCalls>0,'没有调用实际麦克风接口');e.close();console.log(url+'：停用提示朗读、录音时教学音禁播、麦克风采集/回放、空录音/低置信/权限/网络拒绝计分、首次成绩和行动力通过')
}
