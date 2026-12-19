import {openApp,assert,tick,allWords,wordAnswer,answerWordRound} from './test-app.mjs'
for(const url of ['http://localhost/','file:///C:/test/index.html']){
 let micCalls=0
 const e=openApp({energy:0},url,{beforeParse(w){w.navigator.mediaDevices.getUserMedia=async()=>{micCalls++;throw Error('should not record')}}})
 e.click('[data-page="words"]');e.click('[data-word-tab="test"]');e.click('#start-word-exam');await tick()
 assert(e.narration.at(-1)==='这个字的声母是？','未自动朗读题干')
 const before=e.get().attempts;e.click('[data-word-option-audio]');await tick();assert(e.get().attempts===before,'试听提交了答案')
 const item=allWords[e.get().wordExamRun.indices[0]]
 for(let type=0;type<2;type++){e.click(`[data-word-test-answer="${wordAnswer(item,type)}"]`);e.click('#next-word-test')}
 await tick();assert(e.narration.at(-1)==='这个字的完整拼音是？','第三题题干未恢复')
 assert(e.doc.querySelectorAll('[data-word-test-answer]').length===3&&!e.doc.querySelector('#word-record,audio'),'第三题仍有录音或缺拼音选项')
 e.click(`[data-word-test-answer="${wordAnswer(item,2)}"]`);e.click('#next-word-test');assert(e.get().wordExamRun.score===100&&e.get().energy===6&&micCalls===0,'拼音选择评分错误或仍调用麦克风');e.close()
 const progress=openApp({words:['花'],food:3,fed:2,intimacy:77,energy:9},url+'?testWords=110')
 assert(progress.get().words.length===110&&new Set(progress.get().words).size===110&&progress.get().words.includes('花'),'测试入口没有设置110个唯一汉字')
 assert(progress.get().fed===2&&progress.get().intimacy===77&&progress.get().energy===9,'修改识字进度影响其他数值')
 progress.click('[data-page="parent"]');progress.click('#set-test-words');progress.click('#restore-test-words');assert(JSON.stringify(progress.get().words)===JSON.stringify(['花']),'重复设置破坏了原进度备份')
 progress.click('#set-test-words');assert(progress.get().words.length===110,'家长页无法再次设置110字');progress.close()
 console.log(url+'：声韵题朗读/试听、第三题拼音选择/无录音、110字入口与备份恢复通过')
}
