import {readFileSync,existsSync,statSync} from 'node:fs'
import {openApp,assert,tick,allWords,wordAnswer,answerLastWord} from './test-app.mjs'
import {loadModule} from './test-modules.mjs'
const {syllableParts}=await loadModule('src/syllable-parts.ts')
for(const [reading,initial,final] of [['huā','h','ua'],['shuǐ','sh','ui'],['qiū','q','iu'],['jūn','j','ün'],['yún','y','ün'],['yǔ','y','ü'],['yuè','y','üe'],['nǚ','n','ü'],['ér','无声母','er'],['háng','h','ang']]){
 const parts=syllableParts(reading);assert(parts.initial===initial&&parts.final===final,'声韵拆分错误 '+reading)
}
const manifest=JSON.parse(readFileSync(new URL('../assets/speech-manifest.json',import.meta.url),'utf8'))
for(const paths of Object.values(manifest.plans))for(const id of paths){const file=manifest.sources[id].replace('__SPEECH__/','../assets/speech/'),url=new URL(file,import.meta.url);assert(existsSync(url)&&statSync(url).size>500,'配音文件缺失或为空')}
for(const url of ['http://localhost/','file:///C:/test/index.html']){
 const e=openApp({initials:['b'],letterListening:{},hatched:false},url,{autoEnd:false,suspended:true,beforeParse(w){delete w.speechSynthesis;delete w.SpeechSynthesisUtterance}})
 e.click('[data-page="letters"]');e.click('[data-letter="b"]');await tick()
 assert(e.doc.querySelector('[data-letter="b"]').textContent.includes('已学习')&&!e.doc.querySelector('[data-letter="b"]').classList.contains('seen'),'只点开或历史点击被标记认识')
 assert(!e.doc.querySelector('.mnemonic-variants')&&!e.doc.querySelector('.pinyin-lesson').textContent.includes('轻声提示'),'口型或轻声提示未移除')
 assert(e.contexts[0].state==='running','未在用户点击时解锁手机音频上下文')
 e.nodes.at(-1).onended();assert(e.get().letterListening.b.includes('sound'),'本音结束没有记录')
 assert(e.doc.querySelector('[data-lesson-audio="sound"].lesson-audio-complete'),'发音听完没有绿色状态')
 e.click('.lesson-mnemonic [data-story-read]');await tick();const cancelled=e.nodes.at(-1);e.click('[data-example-audio]');await tick();cancelled.onended();assert(!e.get().letterListening.b.includes('chant'),'中断口诀也记完成')
 e.nodes.at(-1).onended()
 for(const selector of ['.lesson-mnemonic [data-story-read]','.lesson-examples .story-line:nth-child(1) [data-story-read]']){e.click(selector);await tick();e.nodes.at(-1).onended()}
 assert(!e.doc.querySelector('[data-letter="b"]').classList.contains('seen'),'没听完两个例词就认识')
 assert(!e.doc.querySelector('.lesson-listen-missing,.lesson-listen-progress,.lesson-audio-mark,.listen-whole-lesson'),'仍有额外完成提示或一键按钮')
 e.click('.lesson-examples .story-line:nth-child(2) [data-story-read]');await tick();const end=e.nodes.at(-1);end.onended();end.onended()
 assert(e.doc.querySelector('[data-letter="b"]').classList.contains('seen')&&e.get().letterListening.b.length===5,'完整五项没有标记或重复计数')
 assert(e.doc.querySelectorAll('[data-lesson-audio].lesson-audio-complete').length===5,'五项完成没有全部标绿')
 assert(!/已听完|待听完|还差|完整听读|一键|全部听完/.test(e.doc.querySelector('.pinyin-lesson').textContent),'学习卡仍显示冗余完成文字')
 assert(e.speech.length===0&&e.narration.length>0,'没有中文语音的手机仍未走录音播放')
 const saved=e.get();e.close();const again=openApp(saved,url);again.click('[data-page="letters"]');assert(again.doc.querySelector('[data-letter="b"]').classList.contains('seen')&&again.doc.querySelectorAll('[data-lesson-audio].lesson-audio-complete').length===5,'已认识或逐项绿色进度未保存');again.close()
 const failed=openApp({initials:['b'],letterListening:{}},url,{audioFailure:true})
 failed.click('[data-page="letters"]');failed.click('.lesson-mnemonic [data-story-read]');await tick();assert(!failed.get().letterListening.b?.includes('chant'),'下载失败也记完成');failed.close()
 const exam=openApp({},url);exam.click('[data-page="words"]');exam.click('[data-word-tab="test"]');exam.click('#start-word-exam')
 const item=allWords[exam.get().wordExamRun.indices[0]]
 for(const [type,title] of ['找声母','找韵母','找完整拼音'].entries()){
  assert(exam.doc.querySelector('.exam-card h2').textContent===title,'测验题型或顺序错误');if(type===2)await answerLastWord(exam);else exam.click(`[data-word-test-answer="${wordAnswer(item,type)}"]`);exam.click('#next-word-test')
 }
 assert(exam.get().wordExamRun.score===100,'声韵拼音三题判分不符');exam.close()
 console.log(url+'：无系统中文TTS/手机解锁、停止/失败不计、五项完整听读、旧点击降为已学习、声韵及ü/无声母题通过')
}
