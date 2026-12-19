import {readFileSync} from 'node:fs'
import {openApp,assert,allWords,answerWordRound,tick,wordAnswer,answerLastWord} from './test-app.mjs'
const expanded=JSON.parse(readFileSync(new URL('../assets/curriculum/expanded-words.json',import.meta.url),'utf8'))
assert(expanded.length===1000&&new Set(expanded.map(x=>x.word)).size===1000,'扩展字库数量或唯一性错误')
assert(expanded.filter(x=>x.tier==='intermediate').length===300&&expanded.filter(x=>x.tier==='advanced').length===700,'分级数量错误')
assert(expanded.find(x=>x.word==='了').pinyin==='le','了的常用助词读音不符')
for(const item of expanded)for(const example of item.examples){const chars=[...example.text].filter(c=>/\p{Script=Han}/u.test(c)),sounds=example.pinyin.split(' ');assert(chars.includes(item.word)&&chars.length<=12&&chars.length===sounds.length,'例句缺目标字或注音错误 '+item.word);assert(sounds[chars.indexOf(item.word)]===item.contextPinyin,'语境读音不符 '+item.word)}
for(const url of ['http://localhost/','file:///C:/test/index.html']){
 const env=openApp({words:['我','花'],food:0,energy:0,intimacy:25,fed:2,playCount:3},url),{dom,doc,click,get}=env
 const query=value=>{const input=doc.querySelector('#word-search');input.value=value;input.dispatchEvent(new dom.window.Event('input',{bubbles:true}))}
 click('[data-page="words"]');assert(doc.querySelector('.word-hanzi').textContent==='我','原100字顺序丢失');assert(!doc.querySelector('[data-word-answer]'),'学习页仍混有单题计分')
 assert(doc.querySelectorAll('.garden-tabs [role="tab"]').length===3,'缺少学习/测试/字表三tab')
 click('[data-word-tab="library"]');assert(doc.querySelectorAll('[data-library-word]').length===1100,'全部字表不是1100字')
 for(const [tier,size] of [['beginner',100],['intermediate',300],['advanced',700]])assert(doc.querySelectorAll(`[data-word-level="${tier}"] [data-library-word]`).length===size,'分级字表数量不符')
 assert(new Set([...doc.querySelectorAll('[data-library-word]')].map(b=>b.dataset.libraryWord)).size===1100,'跨级字库重复')
 assert(doc.querySelectorAll('.word-tile.mastered').length===2&&doc.querySelector('[data-library-word="花"] .word-check').textContent==='✓','旧进度没有绿底勾号')
 click('[data-word-filter="mastered"]');assert(doc.querySelectorAll('[data-library-word]').length===2,'已掌握筛选失败');click('[data-word-filter="pending"]');assert(doc.querySelectorAll('[data-library-word]').length===1098,'待学习筛选失败');click('[data-word-filter="all"]')
 query('花');assert(doc.querySelectorAll('[data-library-word]').length===1,'汉字搜索失败');query('HUA');assert(doc.querySelector('[data-library-word="花"]'),'拼音搜索失败');query('lv');assert(doc.querySelector('[data-library-word="绿"]'),'v代ü失败');query('<img src=x>');assert(doc.querySelector('.library-empty')&&!doc.querySelector('.library-results img'),'搜索转义失败');query('')
 const input=doc.querySelector('#word-search');input.dispatchEvent(new dom.window.CompositionEvent('compositionstart',{bubbles:true}));input.value='爷';input.dispatchEvent(new dom.window.InputEvent('input',{bubbles:true,isComposing:true}));assert(doc.querySelector('#word-search')===input,'中文组字时重建输入框');input.dispatchEvent(new dom.window.CompositionEvent('compositionend',{bubbles:true,data:'爷'}));assert(doc.querySelector('[data-library-word="爷"]'),'中文提交搜索失败');query('')
 click('[data-library-tier="intermediate"]');assert(doc.querySelectorAll('[data-library-word]').length===300,'中级字表数量不符');const mid=expanded[0];click(`[data-library-word="${mid.word}"]`)
 assert(doc.querySelector('.word-hanzi').textContent===mid.word&&doc.querySelectorAll('.story-line').length===1&&doc.querySelector('.story-line').dataset.lineText.includes(mid.word),'点击字未进入对应单句学习')
 assert(get().words.length===2&&get().energy===0,'只学习就给掌握或行动力')
 click('[data-word-tab="test"]');click('#start-word-exam');await answerWordRound(env,[false,false,false]);assert(get().wordExamRun.score===0&&get().energy===0&&get().words.length===2,'错题也标掌握或获行动力')
 click('#start-word-exam');const run=get().wordExamRun,goal=allWords[run.indices[0]],answer=wordAnswer(goal,0);click(`[data-word-test-answer="${answer}"]`);const once=get().correct;click(`[data-word-test-answer="${answer}"]`);assert(get().correct===once&&get().energy===0,'重复答题计分或未交卷提前发能量');click('#next-word-test')
 for(let i=1;i<3;i++){if(i===2){await answerLastWord(env,false);click('#next-word-test');continue}const r=get().wordExamRun,item=allWords[r.indices[r.index]],wrong=[...doc.querySelectorAll('[data-word-test-answer]')].find(b=>b.dataset.wordTestAnswer!==wordAnswer(item,r.index));wrong.click();click('#next-word-test')}
 assert(get().wordExamRun.score===33&&get().energy===2&&get().words.length===2&&get().weakWords.includes(mid.word),'未全对时误标掌握或未记入待巩固')
 click('#start-word-exam');await answerWordRound(env,[true,true,true])
 assert(get().wordExamRun.score===100&&get().energy===8&&get().words.length===3&&!get().weakWords.includes(mid.word),'3题全对评分、行动力或掌握结算不符')
 click('[data-word-tab="library"]');assert(doc.querySelector(`[data-library-word="${mid.word}"].mastered`),'测验答对后未即时变绿');assert(doc.querySelector('[data-library-tier="intermediate"]').textContent.includes('1 字已掌握'),'分级进度未更新')
 click('[data-library-tier="all"]');query('行');click('[data-library-word="行"]');assert(doc.querySelector('.target-reading rt').textContent==='háng'&&doc.querySelector('.target-phrase').textContent.includes('银行'),'多音字语境未明确');click('.target-reading [data-story-read="target"]');await tick();assert(env.narration.at(-1)==='银行','多音字没按词语朗读')
 click('[data-word-tab="library"]');query('');click('[data-library-tier="advanced"]');const high=expanded.filter(x=>x.tier==='advanced');assert(doc.querySelectorAll('[data-library-word]').length===700,'高级不是700字');click(`[data-library-word="${high.at(-1).word}"]`);click('#next-word');assert(doc.querySelector('.word-hanzi').textContent===high[0].word,'当前级别内部循环失败')
 const keep=get();assert(keep.fed===2&&keep.intimacy===25&&keep.points===0,'字表/测验改变养成或游戏积分');env.close()
 const again=openApp(keep,url);again.click('[data-page="words"]');again.click('[data-word-tab="test"]');assert(again.get().energy===8,'重新打开重复结算行动力');again.click('[data-word-tab="library"]');assert(again.doc.querySelectorAll('.word-tile.mastered').length===keep.words.length,'掌握进度没持久化');again.doc.querySelector('[data-word-tab="library"]').dispatchEvent(new again.dom.window.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));assert(again.doc.activeElement.dataset.wordTab==='test','三tab键盘切换不符');again.close()
 console.log(url+'：1100字分级、绿底勾号、筛选搜索、中文输入、单句学习、3题评分/行动力和进度幂等通过')
}
