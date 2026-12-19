import {WORD_LEVELS,wordCurriculum,levelWords,readingFor,type WordTier,type Character} from './word-curriculum'
export type GardenState={tab:'learn'|'test'|'library';tier:'all'|WordTier;filter:'all'|'pending'|'mastered'|'weak';query:string}
export const gardenState:GardenState={tab:'learn',tier:'all',filter:'all',query:''}
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function plain(s:string){return s.toLowerCase().normalize('NFD').replace(/u\u0308/g,'v').replace(/[\u0300-\u036f\s]/g,'')}
function count(items:readonly Character[],known:Set<string>){return items.filter(item=>known.has(item.word)).length}
export function renderWordGarden(mastered:readonly string[],index:number,state:GardenState,message:string,testPanel='',weak:readonly string[]=[]){
  const known=new Set(mastered),weakSet=new Set(weak),total=wordCurriculum.length,learned=count(wordCurriculum,known),item=wordCurriculum[index],level=WORD_LEVELS.find(l=>l.id===item.tier)!,current=levelWords(item.tier),position=current.findIndex(c=>c.word===item.word)
  const tabs=`<div class="garden-tabs" role="tablist" aria-label="识字花园页签">${[['learn','学习','读一句，认一个字'],['test','测试','当前字 · 3题测验'],['library','全部汉字',`${learned} / ${total} 已掌握`]].map(([id,title,hint])=>`<button role="tab" data-word-tab="${id}" id="word-tab-${id}" aria-selected="${state.tab===id}" aria-controls="word-panel-${id}" tabindex="${state.tab===id?0:-1}">${title}<small>${hint}</small></button>`).join('')}</div>`
  const progress=`<div class="garden-overview"><div><span>我的识字进度</span><strong data-word-total>${learned}<small> / ${total} 字</small></strong></div><span class="garden-percent">${Math.round(learned/total*100)}%</span><div class="garden-progress-track" role="progressbar" aria-label="总识字进度" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${learned}"><i style="width:${learned/total*100}%"></i></div><small>3题全对，就能把这个字点亮成绿色。</small></div>`
  if(state.tab==='library')return tabs+progress+renderLibrary(known,weakSet,state)
  if(state.tab==='test')return `${tabs}${progress}<section role="tabpanel" id="word-panel-test" aria-labelledby="word-tab-test">${testPanel}</section>`
  const levels=`<div class="practice-levels" role="group" aria-label="练习级别">${WORD_LEVELS.map(l=>`<button data-practice-tier="${l.id}" aria-pressed="${l.id===item.tier}">${l.name} ${l.size}<small>${count(levelWords(l.id),known)} / ${l.size} 已掌握</small></button>`).join('')}</div>`
  const groups=[...new Set(current.map(c=>c.group))]

  return `${tabs}${progress}<section role="tabpanel" id="word-panel-learn" aria-labelledby="word-tab-learn">${levels}<div class="garden-current"><span>${level.name} · 第 ${position+1} / ${level.size} 字</span><b class="${known.has(item.word)?'learned':''}" data-current-word-status>${known.has(item.word)?'✓ 已掌握，再读读巩固':weakSet.has(item.word)?'↻ 待巩固':'○ 待学习'}</b></div><div class="word-tabs">${groups.map(group=>`<button data-group="${group}" class="${item.group===group?'chosen':''}">${group}</button>`).join('')}</div><div class="word-card"><span class="word-picture">${item.icon}</span><span class="word-hanzi">${item.word}</span><button class="sound" data-speak="${item.readText||item.word}">◖ ${item.term?'听例词读音':'听这个字'}</button><p class="instruction-copy">读过这句话了吗？测一测「${item.word}」的声母、韵母和完整拼音，全对即可点亮并恢复行动力。</p><button class="cta" data-word-tab="test">测一测「${item.word}」 →</button><small>${escape(message)}</small></div><div class="quiz-nav"><button id="prev-word">← 上一个</button><button id="next-word">下一个 →</button></div><button class="cta lower" data-page="story">去读小故事 →</button></section>`
}
function librarySectionsHtml(known:Set<string>,weakSet:Set<string>,state:GardenState){
  const query=plain(state.query.trim())
  const visible=wordCurriculum.filter(item=>{
    if(state.tier!=='all'&&item.tier!==state.tier)return false
    if(state.filter==='mastered'&&!known.has(item.word))return false
    if(state.filter==='pending'&&known.has(item.word))return false
    if(state.filter==='weak'&&!weakSet.has(item.word))return false
    return !query||item.word.includes(state.query.trim())||plain(item.pinyin).includes(query)||plain(readingFor(item)).includes(query)
  })
  const sections=WORD_LEVELS.filter(l=>state.tier==='all'||state.tier===l.id).map(level=>{
    const items=visible.filter(item=>item.tier===level.id);if(!items.length)return ''
    return `<section class="word-level-section" data-word-level="${level.id}"><div class="word-level-heading"><h2>${level.name}<small>${level.size} 字</small></h2><span>${count(levelWords(level.id),known)} / ${level.size} 已掌握</span></div><div class="word-library-grid">${items.map(item=>{const mastered=known.has(item.word),weak=weakSet.has(item.word)&&!mastered;return `<button class="word-tile ${mastered?'mastered':weak?'weak':''}" data-library-word="${item.word}" data-mastered="${mastered}" title="${item.term?`${item.term}：${item.termPinyin}`:item.pinyin}" aria-label="${item.word}，${item.pinyin}，${mastered?'已掌握，点击复习':weak?'待巩固，点击练习':'待学习，点击练习'}"><span class="word-check" aria-hidden="true">${mastered?'✓':weak?'↻':'·'}</span><ruby>${item.word}<rt>${item.pinyin}</rt></ruby></button>`}).join('')}</div></section>`
  }).join('')
  return {visibleCount:visible.length,html:sections||'<div class="library-empty"><span>✧</span><p>这里暂时没有符合条件的字，换个筛选试试吧。</p><button data-clear-word-filter>清除搜索和状态筛选</button></div>'}
}
function renderLibrary(known:Set<string>,weakSet:Set<string>,state:GardenState){
  const levelButtons=[{id:'all',name:'全部',size:wordCurriculum.length},...WORD_LEVELS]
  const levels=`<div class="library-levels" role="group" aria-label="字库级别">${levelButtons.map(l=>{const items=l.id==='all'?wordCurriculum:levelWords(l.id as WordTier);return `<button data-library-tier="${l.id}" aria-pressed="${state.tier===l.id}">${l.name}<b>${l.size}</b><small>${count(items,known)} 字已掌握</small></button>`}).join('')}</div>`
  const filterItems:[GardenState['filter'],string][]=[['all','全部'],['pending','待学习'],['mastered','已掌握 ✓']]
  if(weakSet.size)filterItems.push(['weak',`待巩固 ${weakSet.size}`])
  const filters=`<div class="library-tools"><label class="word-search-label"><span>⌕</span><input type="search" id="word-search" placeholder="找汉字或拼音，如：花、hua" aria-label="搜索字库中的汉字或拼音" value="${escape(state.query)}" autocomplete="off"></label><div class="library-filters" role="group" aria-label="掌握状态">${filterItems.map(([id,label])=>`<button data-word-filter="${id}" aria-pressed="${state.filter===id}">${label}</button>`).join('')}</div></div>`
  const {visibleCount,html}=librarySectionsHtml(known,weakSet,state)
  return `<section role="tabpanel" id="word-panel-library" aria-labelledby="word-tab-library">${levels}${filters}<p class="library-legend"><span><i></i>已掌握</span><span><i></i>待学习</span><small data-library-visible>当前显示 ${visibleCount} 字</small></p><div class="library-results" aria-live="polite">${html}</div><p class="library-footnote">点任意一个字开始练习；3题全对会自动打勾，进度会保存在这个浏览器。</p></section>`
}
export function wireWordGarden(root:HTMLElement,state:GardenState,render:()=>void,choose:(word:string)=>void,mastered:readonly string[]=[],weak:readonly string[]=[]){
  const known=new Set(mastered),weakSet=new Set(weak)
  function tab(value:GardenState['tab']){state.tab=value;render();root.querySelector<HTMLButtonElement>(`[data-word-tab="${value}"]`)?.focus()}
  function bindResults(){
    root.querySelectorAll<HTMLButtonElement>('[data-library-word]').forEach(b=>b.onclick=()=>{state.tab='learn';choose(b.dataset.libraryWord!)})
    root.querySelector('[data-clear-word-filter]')?.addEventListener('click',()=>{state.query='';state.filter='all';render()})
  }
  root.querySelectorAll<HTMLButtonElement>('[data-word-tab]').forEach(b=>{b.onclick=()=>tab(b.dataset.wordTab as GardenState['tab']);b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const list=['learn','test','library'] as const;tab(e.key==='Home'?'learn':e.key==='End'?'library':list[(list.indexOf(state.tab)+(e.key==='ArrowRight'?1:2))%3])}})
  root.querySelectorAll<HTMLButtonElement>('[data-library-tier]').forEach(b=>b.onclick=()=>{state.tier=b.dataset.libraryTier as GardenState['tier'];render()})
  root.querySelectorAll<HTMLButtonElement>('[data-word-filter]').forEach(b=>b.onclick=()=>{state.filter=b.dataset.wordFilter as GardenState['filter'];render()})
  root.querySelectorAll<HTMLButtonElement>('[data-practice-tier]').forEach(b=>b.onclick=()=>choose(levelWords(b.dataset.practiceTier as WordTier)[0].word))
  bindResults()
  const search=root.querySelector<HTMLInputElement>('#word-search');let composing=false
  function searchNow(){
    if(!search||state.query===search.value)return
    state.query=search.value
    const results=root.querySelector<HTMLElement>('.library-results'),counter=root.querySelector<HTMLElement>('[data-library-visible]')
    if(results&&counter){
      const {visibleCount,html}=librarySectionsHtml(known,weakSet,state)
      results.innerHTML=html;counter.textContent=`当前显示 ${visibleCount} 字`;bindResults()
    }else render()
  }
  search?.addEventListener('compositionstart',()=>{composing=true})
  search?.addEventListener('compositionend',()=>{composing=false;searchNow()})
  search?.addEventListener('input',event=>{if(!composing&&!(event as InputEvent).isComposing)searchNow()})
}
