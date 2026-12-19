import {ruinStories,libraryPoems,type ReadingPiece} from './reading-content'
import {renderAnnotated} from './annotated-reading'
import {feedbackSound} from './training'
import {seedHash} from './pet-identity'
export type ReadingSave={storyDone:boolean;articleDone:boolean;storiesRead:string[];poemsRead:string[]}
export const readingSelection={story:0,article:0}
const choices=new Map<string,string>()
const collection=(kind:'story'|'article')=>kind==='story'?ruinStories:libraryPoems
const progress=(save:ReadingSave,kind:'story'|'article')=>kind==='story'?save.storiesRead:save.poemsRead
function staticTitle(piece:ReadingPiece){return piece.title.tokens.map(t=>`<ruby>${t.word}<rt>${t.pinyin}</rt></ruby>`).join('')}
function shuffledOptions(piece:ReadingPiece){
  const list=[...piece.options]
  let seed=seedHash(piece.id)
  for(let i=list.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=seed%(i+1)
    ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
}
export function renderReadingLibrary(kind:'story'|'article',save:ReadingSave){
 const pieces=collection(kind),index=readingSelection[kind],piece=pieces[index],read=progress(save,kind),choice=choices.get(piece.id),right=choice===piece.correct
 const title=kind==='story'?'史前遗迹 · 故事石板':'星云图书馆 · 古诗词',sub=kind==='story'?'20个小故事，和伙伴一起发现遗迹的秘密。':'读一首诗，遇见山水、四季和月亮。'
 const options=shuffledOptions(piece)
 return `<div class="page-heading"><span class="eyebrow">${kind==='story'?'CHAPTER 04 · RUIN TALES':'CHAPTER 05 · POETRY LIBRARY'}</span><h1>${title}</h1></div><p class="lead">${sub} 点汉字或上方拼音听读音，轻声字会连着词语一起读。</p><div class="reading-collection-progress">已读懂 <strong>${read.filter(id=>pieces.some(p=>p.id===id)).length} / ${pieces.length}</strong></div><details class="reading-shelf"><summary>选${kind==='story'?'一个故事':'一首诗词'} · ${pieces.length}篇</summary><div class="reading-book-grid">${pieces.map((p,i)=>`<button data-reading-select="${i}" class="reading-book ${i===index?'selected':''} ${read.includes(p.id)?'completed':''}" aria-pressed="${i===index}"><span>${p.icon}</span><strong>${staticTitle(p)}</strong><small>${read.includes(p.id)?'✓ 已读懂':p.category}</small></button>`).join('')}</div></details><article class="reading-piece ${kind==='article'?'poetry-piece':''}" data-piece-id="${piece.id}"><div class="reading-piece-icon">${piece.icon}</div><h2>${renderAnnotated(piece.title)}</h2>${piece.author?`<div class="reading-author">${renderAnnotated(piece.author)}</div>`:''}<div class="reading-piece-lines">${piece.lines.map(line=>`<div class="reading-piece-line">${renderAnnotated(line)}<button class="read-line-button" data-speak="${line.text}" aria-label="听这一句">◖</button></div>`).join('')}</div><button class="sound reading-full-audio" data-speak="${piece.lines.map(l=>l.text).join('')}">◖ 听${kind==='story'?'完整故事':'整首诗词'}</button></article><section class="reading-comprehension"><h3>${renderAnnotated(piece.question)}</h3><div class="reading-answer-grid">${options.map(option=>`<div class="reading-answer ${choice===option.text?(right?'correct':'wrong'):''}">${renderAnnotated(option)}<button data-reading-answer="${option.text}">${choice===option.text?(right?'✓ 答对啦':'✗ 再想想'):'选这个'}</button></div>`).join('')}</div>${choice?`<div class="game-verdict ${right?'correct':'wrong'}" data-answer-feedback="${right?'correct':'wrong'}" role="status"><span class="verdict-symbol" aria-hidden="true">${right?'✓':'✗'}</span><strong>${right?'读懂啦！':'再读一读，找找答案'}</strong></div>`:''}</section><div class="reading-pagination"><button data-reading-select="${index-1}" ${index===0?'disabled':''}>← 上一篇</button><span>${index+1} / ${pieces.length}</span><button data-reading-select="${index+1}" ${index===pieces.length-1?'disabled':''}>下一篇 →</button></div>`
}
export function wireReadingLibrary(root:HTMLElement,kind:'story'|'article',save:ReadingSave,persist:()=>void,render:()=>void){
 const pieces=collection(kind)
 root.querySelectorAll<HTMLButtonElement>('[data-reading-select]').forEach(button=>button.onclick=()=>{const index=Number(button.dataset.readingSelect);if(!Number.isInteger(index)||index<0||index>=pieces.length)return;readingSelection[kind]=index;render()})
 root.querySelectorAll<HTMLButtonElement>('[data-reading-answer]').forEach(button=>button.onclick=()=>{
  const piece=pieces[readingSelection[kind]],correct=button.dataset.readingAnswer===piece.correct
  choices.set(piece.id,button.dataset.readingAnswer!);feedbackSound(correct)
  if(correct){const read=progress(save,kind);if(!read.includes(piece.id))read.push(piece.id);if(kind==='story')save.storyDone=true;else save.articleDone=true;persist()}
  render()
 })
}
