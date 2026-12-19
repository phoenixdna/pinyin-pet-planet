import {renderReadingLibrary,wireReadingLibrary} from './reading-library'
import {wireCharacterAudio} from './annotated-reading'
import {wordsAtProgress} from './test-progress'
import {letterKnown,completeLetterAudio,type LetterProgress} from './letter-progress'
import './pet-care.css'
import { petPuppet, eggArt } from './pet-art'
import { species, seedHash } from './pet-identity'
import { migrateEconomy, decayBond, energyCap, refillLegacyEnergy, type EconomySave } from './game-economy'
import { renderPetProfile, wirePetProfile } from './pet-profile'
import { renderBrainGames, wireBrainGames, type GameRun } from './brain-games'
import type { GameKind } from './game-questions'
import { renderWordExam, wireWordExam, type WordExamRun } from './word-exam'
import { wireAudioGuards } from './instruction-audio'
import './training.css'
import { renderTraining, wireTraining, leaveTraining } from './training'
import type { ExamRun } from './training'
import './v2.css'
import './v3.css'
import './tone.css'
import './word-reading.css'
import './word-garden.css'
import { gardenState, renderWordGarden, wireWordGarden } from './word-garden'
import './pinyin-school.css'
import './economy.css'
import './reading-library.css'
import { renderPinyinLesson, renderLetterGrid, type LetterKind } from './pinyin-lessons'
import { createWordStory } from './word-stories'
import { wordCurriculum, nextWordIndex, readingFor } from './word-curriculum'
import { stopWordReading, wireWordReading, playSampleRecording, readMandarinInstruction } from './story-reading'
import { setAudioMuted } from './recorded-reading'
import { exampleSyllableAudio } from './pinyin-audio'
import { classroomPhonicsAudio } from './phonics-audio'

type Page = 'home' | 'letters' | 'training' | 'words' | 'story' | 'article' | 'games' | 'pet' | 'parent'
type Save = EconomySave & {letterListening:LetterProgress; seed: string; done: string[]; initials: string[]; finals: string[]; words: string[]; weakWords?: string[]; muted?: boolean; stars: number; attempts: number; correct: number; hatched: boolean; nickname: string; gameWins: number; toneDone: boolean; storyDone: boolean; articleDone: boolean; storiesRead:string[];poemsRead:string[]; food: number; pendingFood: number; fed: number; playCount: number; storySerial: number; rewarded: string[]; foodDate:string; foodEarned:number; examRun:ExamRun|null; rewardRulesVersion:number; intimacy:number; wordExamRun:WordExamRun|null;wordExamSerial:number;currentGame:GameKind;gameRuns:Partial<Record<GameKind,GameRun>>;gameSerial:number;hatchReady:boolean }
const SETTINGS = { mapLetters: 6, hatchTasks: 10, growWords: 50, guardianWords: 100, targetWords: wordCurriculum.length }
const KEY = 'pinyin-pet-planet-v3'
const initials = 'b p m f d t n l g k h j q x zh ch sh r z c s y w'.split(' ')
const finals = 'a o e i u ü ai ei ui ao ou iu ie üe er an en in un ün ang eng ing ong'.split(' ')
const chars=wordCurriculum

function randomSeed(): string { const bytes = new Uint8Array(16); if (crypto?.getRandomValues) crypto.getRandomValues(bytes); else for (let i=0;i<16;i++) bytes[i] = Math.floor(Math.random()*256); return Array.from(bytes).map(x=>x.toString(16).padStart(2,'0')).join('') }
function fresh(): Save { return {letterListening:{},seed:randomSeed(),done:[],initials:[],finals:[],words:[],weakWords:[],muted:false,stars:0,attempts:0,correct:0,hatched:false,nickname:'',gameWins:0,toneDone:false,storyDone:false,articleDone:false,storiesRead:[],poemsRead:[],food:0,pendingFood:0,fed:0,playCount:0,storySerial:0,rewarded:[],foodDate:"",foodEarned:0,examRun:null,rewardRulesVersion:2,intimacy:0,energy:0,energyReserve:0,points:0,totalPoints:0,bondUpdatedAt:Date.now(),economyVersion:0,outfit:'none',ownedOutfits:['none'],equippedTitle:'stage',wordExamRun:null,wordExamSerial:0,currentGame:'声调',gameRuns:{},gameSerial:0,hatchReady:false} }
function load(): Save { try { const raw = localStorage.getItem(KEY); if (raw) {const parsed=JSON.parse(raw);const value={...fresh(),...parsed};value.weakWords=Array.isArray(parsed.weakWords)?parsed.weakWords.filter((w:unknown)=>typeof w==='string'):[];value.muted=Boolean(parsed.muted);value.storiesRead=Array.isArray(parsed.storiesRead)?parsed.storiesRead.filter((id:unknown)=>typeof id==='string'):(parsed.storyDone?['ruin-1']:[]);value.poemsRead=Array.isArray(parsed.poemsRead)?parsed.poemsRead.filter((id:unknown)=>typeof id==='string'):[];value.letterListening=parsed.letterListening&&typeof parsed.letterListening==='object'?parsed.letterListening:{};value.intimacy=Math.max(0,Math.min(100,typeof parsed.intimacy==='number'?parsed.intimacy:value.hatched?10+value.fed*8+value.playCount*5:0));if(parsed.rewardRulesVersion!==2){value.pendingFood=0;value.rewardRulesVersion=2}if(value.examRun&&value.examRun.version!==5){value.hatchReady=Boolean(value.examRun.finished&&value.done.length>=10);value.examRun=null}value.gameRuns=value.gameRuns&&typeof value.gameRuns==='object'?value.gameRuns:{};for(const kind of ['寻宝','拼图'] as const){const run=value.gameRuns[kind];if(run&&!run.finished&&run.version!==2)delete value.gameRuns[kind]}if(!['声调','连线','寻宝','拼图'].includes(value.currentGame))value.currentGame='声调';migrateEconomy(value);return value} } catch {} const value=fresh();migrateEconomy(value);return value }
let save = load()
setAudioMuted(Boolean(save.muted))
const recognized=(kind:LetterKind)=>save[kind].filter(symbol=>letterKnown(save.letterListening,symbol))
const recognizedCount=()=>recognized('initials').length+recognized('finals').length
const persist = () => { try {localStorage.setItem(KEY,JSON.stringify(save))} catch {} }
function setTestWords(){
  const next=wordsAtProgress(save.words);if(JSON.stringify(next)===JSON.stringify(save.words))return
  try{localStorage.setItem(KEY+'-word-progress-backup',JSON.stringify(save.words))}catch{}
  save.words=next;persist()
}
const testParams=new URLSearchParams(location.search)
if(testParams.get('testWords')==='110'){
  let applied=false;try{applied=localStorage.getItem(KEY+'-test110-applied')===save.seed}catch{}
  if(!applied){setTestWords();try{localStorage.setItem(KEY+'-test110-applied',save.seed)}catch{}}
  try{const url=new URL(location.href);url.searchParams.delete('testWords');history.replaceState(null,'',url.href)}catch{}
}
persist()
const hash=seedHash
const draw = (tag:string,max:number) => hash(save.seed+tag)%max
const rarityLevel = () => {const n=draw('rarity',10000);return n<6000?1:n<8500?2:n<9500?3:n<9900?4:5}
const rarity = () => ['普通','精良','稀有','史诗','传说'][rarityLevel()-1]
const shiny = () => draw('shiny',100)===0
const hiddenPet = () => draw('pet-category',10000)<200
const pet = () => hiddenPet()?species[12+draw('hidden-species',6)]:species[draw('zodiac-species',12)]
const petId = () => `PX-${save.seed.slice(0,8).toUpperCase()}-${save.seed.slice(8,16).toUpperCase()}-${save.seed.slice(16,24).toUpperCase()}-${save.seed.slice(24,32).toUpperCase()}`
const soulName = () => ['星','云','花','芽','月','泡','暖','露'][draw('name-a',8)]+['团','点','米','朵','宝','果','铃','糖'][draw('name-b',8)]
const traits = ['观察','耐心','想象','专注','勇气'] as const
const traitScore = (trait:string) => Math.min(100,35+draw(`trait-${trait}`,51)+(trait===pet()[2]?15:0))
const level = () => save.words.length>=SETTINGS.guardianWords&&save.fed>=12?'守护':save.words.length>=SETTINGS.growWords&&save.fed>=5?'成长':'幼年'
const app = document.querySelector<HTMLDivElement>('#app')!
let page:Page='home', wordIndex=0, message='', eggStyle=0, hatchCelebration=false
let disposeView=()=>{}
function canOpen(target:Page) {const letters=recognizedCount();return target==='training'?letters>=SETTINGS.mapLetters:target==='words'||target==='games'?save.hatched:target==='story'?save.words.length>=SETTINGS.growWords:target==='article'?save.words.length>=SETTINGS.guardianWords&&save.storyDone:true}
function gateReason(target:Page) {return target==='training'?`先在着陆点认识 ${SETTINGS.mapLetters} 张拼音卡片`:target==='words'||target==='games'?'先在神秘矿场完成 10 个基础练习并孵化彩蛋':target==='story'?'先在飞船基地认识 50 个字':'先认识 100 个字并读懂小故事'}
function reconcileRewards() {const decayed=decayBond(save),refilled=refillLegacyEnergy(save);if(decayed||refilled)persist()}
app.addEventListener('click',event=>{if((event.target as Element).closest('[data-page]'))leaveTraining()},true)
app.addEventListener('click',event=>{const button=(event.target as Element).closest('button');if(button&&!button.matches('[data-story-read],[data-story-stop],[data-phonics-audio],[data-speak],[data-example-audio],[data-letter],[data-word-option-audio],[data-character-audio]'))stopWordReading()},true)
app.addEventListener('click',event=>{const button=(event.target as Element).closest<HTMLButtonElement>('[data-page]');if(!button)return;const target=button.dataset.page as Page;if(canOpen(target))return;event.preventDefault();event.stopImmediatePropagation();const toast=document.createElement('div');toast.className='gate-toast';toast.textContent=`🔒 ${gateReason(target)}`;app.querySelector('.gate-toast')?.remove();app.append(toast);setTimeout(()=>toast.remove(),3000)},true)
app.addEventListener('click',event=>{
  const target=event.target as Element
  if(target.closest('[data-page="words"], #next-word, #prev-word, [data-group], #regenerate-story')){save.storySerial++;persist()}
},true)

function speak(text:string,onComplete:()=>void=()=>{}) { stopWordReading(); if(classroomPhonicsAudio[text]){playSampleRecording(classroomPhonicsAudio[text],()=>{message='音频播放失败，请检查设备声音';render()},onComplete);return} if(/^[a-zü]+$/i.test(text)){message='拼音专用录音未能加载，请重新打开页面';render();return} void readMandarinInstruction(text,state=>{let notice=app.querySelector<HTMLElement>('.speech-notice');if(!notice){notice=document.createElement('div');notice.className='speech-notice';notice.setAttribute('role','status');app.append(notice)}notice.textContent=state}) }
function petView(big=false) {
  const [name,,trait]=pet(),petIndex=species.findIndex(s=>s[0]===name),hiddenIndex=petIndex-12
  const visualClass=save.hatched?`${hiddenPet()?`hidden-pet hidden-border-${hiddenIndex}`:'zodiac-pet'} rarity-${rarityLevel()} stage-${level()} ${shiny()?'shiny':''}`:''
  const palette=draw('palette',6)
  return `<div class="pet-visual ${big?'big':''} tone-${palette} ${visualClass}"><div class="pet-rays"></div><div class="pet-orb">${save.hatched?`<span class="pet-miniature">${petPuppet(petIndex,palette,level(),save.outfit)}</span><span class="pet-sigil">${name.slice(0,1)}</span>`:`<span class="egg-shell egg-style-${eggStyle}">${eggArt()}<small>${Math.min(save.done.length,SETTINGS.hatchTasks)}/${SETTINGS.hatchTasks}</small></span>`}</div><i class="spark one">✦</i><i class="spark two">✧</i>${shiny()&&save.hatched?'<i class="bling bling-a">✦</i><i class="bling bling-b">✧</i><i class="bling bling-c">✦</i>':''}</div><div class="pet-caption">${save.hatched?`${level()} · ${save.nickname||soulName()} <small>${name} · ${trait}型</small><span class="rarity-badge">${hiddenPet()?'隐藏 · ':''}${rarity()} <b>${'★'.repeat(rarityLevel())}</b>${shiny()?' <em>✦ 闪光</em>':''}</span>`:'神秘彩蛋 <small>完成 10 个基础练习后揭晓</small>'}</div>`
}
const nav = () => `<nav class="nav">${([['home','⌂','星球'],['letters','ā','拼音'],['words','字','识字'],['games','✦','游戏'],['pet','♡','萌宠']] as const).map(([id,icon,label])=>`<button data-page="${id}" class="${page===id?'active':''}"><b>${icon}</b><span>${label}</span></button>`).join('')}</nav>`
const header = (eyebrow:string,title:string) => `<header class="page-title"><span>${eyebrow}</span><h1>${title}</h1></header>`

function starMap() {
  const current=recognizedCount()===0?'letters':save.done.length<10?'training':save.words.length<50?'words':!save.storyDone?'story':'article'
  const places=[['letters','着陆点','声母与韵母','🪐'],['training','神秘矿场','基础训练 · 孵化','💎'],['words','飞船基地','拼音识字','🚀'],['story','史前遗迹','读懂小故事','🦕'],['article','星云图书馆','读古诗词','📚']] as const
  const lockSub=(target:Page)=>target==='training'?'点亮 6 张拼音卡':target==='words'?'孵化彩蛋后开放':target==='story'?'认识 50 字后开放':'认识 100 字并读懂故事后开放'
  return `<div class="star-map" aria-label="星际学习地图"><div class="map-nebula"></div><svg class="flight-path" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><path d="M 75 415 C 115 355 190 410 270 360 S 350 245 310 235 S 145 270 115 212 S 180 92 230 90"/></svg><span class="map-star ms1">✦</span><span class="map-star ms2">✧</span><span class="map-star ms3">✦</span>${places.map(([id,title,sub,icon])=>{const unlocked=canOpen(id);return `<button data-page="${id}" class="map-place place-${id} ${unlocked&&current===id?'current':''} ${unlocked?'':'locked'}" ${unlocked?'':'disabled'} aria-label="前往${title}：${sub}"><span class="planet">${icon}${unlocked?'':'<i class="map-lock">🔒</i>'}</span><strong>${title}</strong><small>${unlocked?sub:lockSub(id)}</small>${unlocked&&current===id?'<i class="ship-marker">🛸</i>':''}</button>`}).join('')}<span class="map-caption">点击星球，开始探索 ✦</span></div>`
}

function home() {
  const next:Page=!canOpen('training')?'letters':!save.hatched?'training':!canOpen('story')?'words':!save.storyDone?'story':!canOpen('article')?'words':'article'
  return `<div class="home-top"><div class="logo">✦</div><div><small>PINYIN PET PLANET</small><strong>拼音萌宠星球</strong></div><button id="toggle-mute" class="mute-toggle" aria-pressed="${Boolean(save.muted)}" aria-label="${save.muted?'开启声音':'静音'}">${save.muted?'🔇':'🔊'}</button><button data-page="parent" class="parent-link">家长看板 ↗</button></div><section class="home-hero"><div class="hero-stars">✦　✧　·</div><p>从拼音出发，<br>读懂整个世界</p><h1>每学会一点，<br><em>星球就亮一点。</em></h1>${petView()}<button class="cta" data-page="${next}">继续主线 <span>→</span></button></section><div class="section-line"><h2>星际航线</h2><span>${save.words.length} / ${SETTINGS.targetWords} 字</span></div>${starMap()}<div class="note">🌱 每个孩子只有一只伙伴。它会陪你从第一个拼音，走到第一篇故事。</div>`
}

let letterTab:LetterKind='initials', selectedInitial='b', selectedFinal='a'
function letters() {
  const list=letterTab==='initials'?initials:finals, chosen=letterTab==='initials'?selectedInitial:selectedFinal
  return `${header('PINYIN · LEARN TOGETHER','拼音小课堂')}<p class="lead">选一张卡，听示例音、读口诀，再跟着读例词。</p><p class="letter-mission">着陆任务：已认识 ${Math.min(SETTINGS.mapLetters,recognizedCount())} / ${SETTINGS.mapLetters} 张拼音卡片</p><div class="pinyin-tabs" role="tablist" aria-label="拼音分类">${(['initials','finals'] as const).map(kind=>`<button role="tab" id="tab-${kind}" aria-selected="${letterTab===kind}" aria-controls="panel-${kind}" data-letter-tab="${kind}" tabindex="${letterTab===kind?0:-1}">${kind==='initials'?'声母表':'韵母表'}<small>已认识 ${recognized(kind).length} / ${kind==='initials'?initials.length:finals.length}</small></button>`).join('')}</div><section class="pinyin-panel" role="tabpanel" id="panel-${letterTab}" aria-labelledby="tab-${letterTab}"><div class="subhead"><h2>${letterTab==='initials'?'声母表':'韵母表'}</h2><span>${letterTab==='initials'?'点卡片，学一个声母':'点卡片，学一个韵母'}</span></div>${renderLetterGrid(list,letterTab,save[letterTab],chosen,save.letterListening)}${renderPinyinLesson(chosen,letterTab)}</section><details class="audio-notes"><summary>给家长的录音说明</summary><p>声母按钮播放课堂呼读音；韵母按钮播放韵母发音。“听完整口诀”先读名词短句，再播放三遍第一声声母呼读音或独立韵母；“听例字”才播放例字完整音节。y、w 按小学拼音表列出，用于音节拼写。</p><p class="audio-credit">拼音与例字录音说明：<a href="./发音对照.html" target="_blank" rel="noopener noreferrer">发音对照</a> · Chen Wang · <a href="https://github.com/hugolpz/audio-cmn" target="_blank" rel="noopener noreferrer">audio-cmn</a> · CC BY-SA</p></details><button class="cta lower" data-page="training">去做基础训练 →</button>`
}

function training() {
  const readyToHatch=save.done.length>=SETTINGS.hatchTasks&&!save.hatched&&(save.examRun?.finished||save.hatchReady)
  const eggs=['星辉蛋','云朵蛋','暖阳蛋'].map((label,i)=>`<button type="button" data-pick-egg="${i}" class="egg-pick ${eggStyle===i?'picked':''}" aria-pressed="${eggStyle===i}">${label}</button>`).join('')
  return renderTraining(save)+`${readyToHatch?`<div class="hatch-panel">${petView(true)}<div class="egg-choices" role="group" aria-label="挑选一颗喜欢的彩蛋">${eggs}</div><button class="cta" id="hatch">轻触彩蛋，认识你的伙伴 ✨</button></div>`:''}`
}

function wordStorySection() {
  if(gardenState.tab!=='learn')return ''
  const item=chars[wordIndex], lines=createWordStory(item,save.storySerial)
  const markup=lines.map(line=>`<div class="story-line" data-line-text="${line.text}"><div class="story-tokens">${line.tokens.map((token,charIndex)=>token.pinyin?`<button class="story-token ${token.word===item.word?'target-token':''}" data-story-read="line" data-char-index="${charIndex}" aria-label="听${token.word}所在的句子"><ruby>${token.word}<rt>${token.pinyin}</rt></ruby></button>`:`<span class="story-punctuation">${token.word}</span>`).join('')}</div></div>`).join('')
  return `<section class="generated-story"><span>一起读 · ${item.group}短句</span><h3>今天认识「${item.word}」</h3><div class="target-reading"><ruby>${item.word}<rt>${readingFor(item)}</rt></ruby><button data-story-read="target" data-read-text="${item.readText||(item.word==='地'?'大地的地':item.word)}">◖ ${item.term?'听例词读音':'听这个字'}</button></div>${item.term?`<div class="target-phrase">在例词里认一认 <ruby>${item.term}<rt>${item.termPinyin}</rt></ruby>${item.contextPinyin!==item.pinyin?`<small>这个字在“${item.term}”里读 ${readingFor(item)}</small>`:''}</div>`:''}<p class="reading-guide">在这句话里找一找高亮的字，再跟着拼音读一读。</p><div class="story-lines">${markup}</div><div class="story-reading-actions"><button class="read-all" data-story-read="all">◖ 听这句话</button><button data-story-stop>停止朗读</button><button id="regenerate-story">换一句 ↻</button></div><p class="reading-status" role="status" aria-live="polite">点“听这句话”，和伙伴一起读吧。</p></section>`
}

function words() {
  const lead=gardenState.tab==='learn'?'先认识这个字，再读一句带拼音的短句，最后测一测它的读音。':'在句子里认识汉字，也可以到字表看看点亮了哪些字。'
  const garden=renderWordGarden(save.words,wordIndex,gardenState,message,renderWordExam(save,wordIndex),save.weakWords||[])
  const withStory=gardenState.tab==='learn'?garden.replace('<div class="word-card">',`${wordStorySection()}<div class="word-card">`):garden
  return `${header('CHAPTER 03 · WORD GARDEN','拼音识字花园')}<p class="lead">${lead}</p>${withStory}`
}

function story() {return renderReadingLibrary('story',save)}
function article() {return renderReadingLibrary('article',save)}
function games() {return `${header('PLAYGROUND · THINK TOGETHER','益智小游戏')}<p class="lead">每轮10题，想好再选。达到60分才有积分，最高5积分。</p>${save.hatched?renderBrainGames(save,level()):'<p class="game-instructions">先去神秘矿场完成10个基础练习并孵化你的伙伴吧。</p>'}`}
function petInfo(){return {stage:level(),name:save.nickname||soulName(),id:petId(),scores:traits.map(name=>({name,value:traitScore(name)})),egg:save.hatched?'':petView(true)}}
function petPage(){
  const banner=hatchCelebration?`<div class="hatch-celebration" role="status">✨ 彩蛋破壳啦！${pet()[0]}「${save.nickname||soulName()}」来到你的身边！</div>`:''
  hatchCelebration=false
  return `${header('ONE CHILD · ONE FRIEND','我的萌宠伙伴')}${banner}${renderPetProfile(save,petInfo())}`
}

function parent() {return `${header('FOR PARENTS','家长看板')}<p class="lead">学习进度保存在当前浏览器。试玩版没有账号和云同步。</p><div class="metrics"><div><strong>${Math.min(save.done.length,SETTINGS.hatchTasks)}/10</strong><span>基础训练</span></div><div><strong>${save.words.length}/${chars.length}</strong><span>识字进度</span></div><div><strong>${save.attempts?Math.round(save.correct/save.attempts*100):0}%</strong><span>答题正确率</span></div></div><div class="parent-panel"><h2>主线进度</h2><p>声母认知：${recognized('initials').length}/${initials.length} · 韵母认知：${recognized('finals').length}/${finals.length}</p><p>宠物状态：${save.hatched?`${level()} · ${pet()[0]} · ${petId()}`:'尚未孵化'}</p><p>累计积分：${save.totalPoints} · 可用积分：${save.points} · 行动力：${save.energy}/${energyCap(save)}</p><p>小游戏历史完成：${save.gameWins} 次 · 故事理解：${save.storiesRead.length}/20 · 古诗词：${save.poemsRead.length}/12</p></div><div class="parent-panel"><h2>声音设置</h2><button id="toggle-mute">${save.muted?'🔇 已静音（点击开启声音）':'🔊 声音已开启（点击静音）'}</button></div><div class="parent-panel"><h2>内容计划</h2><p>当前原型包含完整声母、韵母交互表，10 个孵化练习、初级100、中级300、高级700个不同汉字、20篇逐字注音故事、12首古诗词，以及每轮10题的4种益智游戏。</p><p>三个级别共1100字，字表可查看答对进度；新增字的注音和例句仍需后续教学审校与配音。</p></div><details class="parent-panel parent-test-drawer"><summary>测试进度与恢复（家长操作）</summary><p>仅用于体验中高级字库与故事解锁；点击前会自动备份当前识字记录。</p><button id="set-test-words">设为110字</button><button id="restore-test-words">恢复调整前进度</button></details><div class="note">“已掌握汉字”指当前字 3 题测验全部答对。正式教学版建议加入跨天复习，再判定稳定掌握。</div>` }

function decorateLetters() {
  if(page!=='letters')return
  app.querySelectorAll<HTMLButtonElement>('[data-letter-tab]').forEach(button=>{
    button.onclick=()=>{letterTab=button.dataset.letterTab as LetterKind;message='';render();app.querySelector<HTMLButtonElement>(`[data-letter-tab="${letterTab}"]`)?.focus()}
    button.onkeydown=event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();letterTab=event.key==='Home'?'initials':event.key==='End'?'finals':letterTab==='initials'?'finals':'initials';render();app.querySelector<HTMLButtonElement>(`[data-letter-tab="${letterTab}"]`)?.focus()}
  })
  const list=letterTab==='initials'?initials:finals, chosen=letterTab==='initials'?selectedInitial:selectedFinal
  app.querySelectorAll<HTMLButtonElement>('[data-letter-step]').forEach(button=>{const next=list.indexOf(chosen)+Number(button.dataset.letterStep);button.disabled=next<0||next>=list.length;button.onclick=()=>app.querySelector<HTMLButtonElement>(`[data-letter="${list[next]}"]`)?.click()})
  app.querySelectorAll<HTMLButtonElement>('[data-example-audio]').forEach(button=>button.onclick=()=>{stopWordReading();playSampleRecording(exampleSyllableAudio[button.dataset.exampleAudio!],()=>{message='例字录音播放失败';render()},()=>finishLetter('focus'))})
  const lesson=app.querySelector<HTMLElement>('.pinyin-lesson')
  function finishLetter(key:string){if(!lesson?.isConnected)return;completeLetterAudio(save.letterListening,chosen,key);persist();updateLetterProgress()}
  function updateLetterProgress(){
    const button=app.querySelector<HTMLButtonElement>(`[data-letter="${chosen}"]`),known=letterKnown(save.letterListening,chosen)
    button?.classList.toggle('seen',known);button?.classList.toggle('studied',!known)
    const label=button?.querySelector('small');if(label)label.textContent=known?'已认识 ✓':'已学习'
    const heard=save.letterListening[chosen]||[]
    for(const audioButton of Array.from(lesson?.querySelectorAll<HTMLButtonElement>('[data-lesson-audio]')||[])){
      const done=heard.includes(audioButton.dataset.lessonAudio!),section=audioButton.closest('.story-line,.noun-focus,.lesson-hero')
      audioButton.classList.toggle('lesson-audio-complete',done);section?.classList.toggle('lesson-section-complete',done)
      audioButton.setAttribute('aria-description',done?'此项已完成听读':'此项尚未完整听读')
      audioButton.dataset.listened=String(done)
    }
    const mission=app.querySelector('.letter-mission');if(mission)mission.textContent=`着陆任务：已认识 ${Math.min(SETTINGS.mapLetters,recognizedCount())} / ${SETTINGS.mapLetters} 张拼音卡片`
    for(const kind of ['initials','finals'] as const){const count=app.querySelector(`[data-letter-tab="${kind}"] small`);if(count)count.textContent=`已认识 ${recognized(kind).length} / ${kind==='initials'?initials.length:finals.length}`}
  }
  if(lesson){if(!save[letterTab].includes(chosen)){save[letterTab].push(chosen);persist()}wireWordReading(lesson);lesson.addEventListener('lesson-audio-complete',event=>{const detail=(event as CustomEvent).detail;for(const key of detail.keys||[detail.key])finishLetter(key)});updateLetterProgress()}
}

function wireExtras() {
  app.querySelector('#toggle-mute')?.addEventListener('click',()=>{save.muted=!save.muted;setAudioMuted(save.muted);if(save.muted)stopWordReading();persist();render()})
  app.querySelector('#set-test-words')?.addEventListener('click',()=>{setTestWords();render()})
  app.querySelector('#restore-test-words')?.addEventListener('click',()=>{try{const backup=JSON.parse(localStorage.getItem(KEY+'-word-progress-backup')||'null');if(Array.isArray(backup)){save.words=backup.filter((word:unknown)=>typeof word==='string');persist();render()}}catch{}})
  app.querySelector<HTMLButtonElement>('#regenerate-story')?.addEventListener('click',()=>{save.storySerial++;persist();render()})
  app.querySelectorAll<HTMLButtonElement>('[data-pick-egg]').forEach(btn=>btn.onclick=()=>{
    eggStyle=Number(btn.dataset.pickEgg)
    if(!save.hatched){save.seed=`${save.seed.slice(0,30)}${eggStyle}a`.slice(0,32);persist()}
    render()
  })
}

function render() {
  disposeView();disposeView=()=>{}
  reconcileRewards()
  app.innerHTML=`<div class="shell"><main>${page==='home'?home():page==='letters'?letters():page==='training'?training():page==='words'?words():page==='story'?story():page==='article'?article():page==='games'?games():page==='pet'?petPage():parent()}</main>${nav()}</div>`
  decorateLetters()
  const storyEl=app.querySelector<HTMLElement>('.generated-story')
  if(storyEl)wireWordReading(storyEl)
  app.querySelectorAll('.pet-visual').forEach(el=>el.classList.add(`nourished-${Math.min(3,Math.floor(save.fed/5))}`))
  bind();wireExtras()
  if(page==='words')wireWordGarden(app,gardenState,render,word=>{wordIndex=chars.findIndex(c=>c.word===word);message='';save.storySerial++;persist();render()},save.words,save.weakWords||[])
  if(page==='training')wireTraining(app,save,persist,render)
  if(page==='words'&&gardenState.tab==='test')wireWordExam(app,save,wordIndex,persist,render)
  if(page==='games')wireBrainGames(app,save,persist,render)
  if(page==='pet')disposeView=wirePetProfile(app,save,petInfo(),persist,render)
  wireAudioGuards(app)
  if(page==='story'||page==='article')wireReadingLibrary(app,page,save,persist,render)
  wireCharacterAudio(app)
}

function bind() {app.querySelectorAll<HTMLButtonElement>('[data-page]').forEach(b=>b.onclick=()=>{page=b.dataset.page as Page;message='';render()});app.querySelectorAll<HTMLButtonElement>('[data-phonics-audio]').forEach(button=>button.onclick=()=>speak(button.dataset.phonicsAudio!,()=>{if(page==='letters'&&button.closest('.pinyin-lesson')?.isConnected){completeLetterAudio(save.letterListening,button.dataset.phonicsAudio!,'sound');persist();button.dispatchEvent(new CustomEvent('lesson-audio-complete',{bubbles:true,detail:{key:'sound'}}))}}));app.querySelectorAll<HTMLButtonElement>('[data-speak]').forEach(b=>b.onclick=()=>speak(b.dataset.speak!));app.querySelectorAll<HTMLButtonElement>('[data-letter]').forEach(b=>b.onclick=()=>{const kind=b.dataset.kind as 'initials'|'finals';const letter=b.dataset.letter!;if(kind==='initials')selectedInitial=letter;else selectedFinal=letter;if(!save[kind].includes(letter))save[kind].push(letter);persist();render();app.querySelector<HTMLButtonElement>('.lesson-sound')?.click()});app.querySelector('#hatch')?.addEventListener('click',()=>{save.hatched=true;save.bondUpdatedAt=Date.now();save.intimacy=Math.max(20,save.intimacy);hatchCelebration=true;persist();page='pet';render()});app.querySelectorAll<HTMLButtonElement>('[data-group]').forEach(b=>b.onclick=()=>{wordIndex=Math.max(0,chars.findIndex(c=>c.group===b.dataset.group&&c.tier===chars[wordIndex].tier));message='';render()});app.querySelector('#prev-word')?.addEventListener('click',()=>{wordIndex=nextWordIndex(wordIndex,-1);message='';render()});app.querySelector('#next-word')?.addEventListener('click',()=>{wordIndex=nextWordIndex(wordIndex,1);message='';render()});app.querySelector('#save-name')?.addEventListener('click',()=>{const input=app.querySelector<HTMLInputElement>('#nickname');save.nickname=input?.value.trim().slice(0,8)||'';persist();render()})}
function refreshTimedBond(){
  const previous=save.intimacy
  if(!decayBond(save))return
  persist()
  if(save.intimacy===previous||['letters','training','words'].includes(page))return
  const bar=app.querySelector<HTMLElement>('[aria-label="亲密度"][role="progressbar"]')
  if(bar){
    bar.setAttribute('aria-valuenow',String(save.intimacy))
    const fill=bar.querySelector<HTMLElement>('i');if(fill)fill.style.width=`${save.intimacy}%`
    const label=bar.previousElementSibling?.querySelector('strong');if(label)label.innerHTML=`${save.intimacy}<small> / 100</small>`
    return
  }
  if(!app.querySelector('[data-pet-action]:not([data-pet-action="idle"])')&&!app.querySelector('#mic-level'))render()
}
setInterval(refreshTimedBond,30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshTimedBond()})
render()
