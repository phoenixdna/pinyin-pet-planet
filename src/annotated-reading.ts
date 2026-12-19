import type {StoryLine,ReadingToken} from './word-stories'
import {readMandarinInstruction} from './story-reading'
import {characterAudioTexts} from './character-audio-texts'
const escape=(text:string)=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export const characterKey=(token:ReadingToken)=>`${token.word}|${token.pinyin}`
export function renderAnnotated(line:StoryLine,blankStart=-1,blankLength=0){
 return `<span class="annotated-text">${line.tokens.map((token,i)=>{
  if(!token.pinyin)return `<span class="annotated-punctuation">${escape(token.word)}</span>`
  const blank=blankStart>=0&&i>=blankStart&&i<blankStart+blankLength
  return `<button type="button" class="annotated-char ${blank?'missing-character':''}" data-character-audio="${escape(characterKey(token))}" aria-label="听${blank?'空格':token.word}的读音 ${token.pinyin}"><ruby>${blank?'□':escape(token.word)}<rt>${token.pinyin}</rt></ruby></button>`
 }).join('')}</span>`
}
export function wireCharacterAudio(root:HTMLElement){
 root.querySelectorAll<HTMLButtonElement>('[data-character-audio]').forEach(button=>button.onclick=event=>{
  event.stopPropagation()
  const source=characterAudioTexts[button.dataset.characterAudio!]
  if(!source)return
  root.querySelectorAll('.character-speaking').forEach(el=>el.classList.remove('character-speaking'))
  button.classList.add('character-speaking')
  readMandarinInstruction(source,status=>{
   if(!status.startsWith('正在'))button.classList.remove('character-speaking')
   if(status.includes('失败')||status.includes('未配音')){let notice=root.querySelector<HTMLElement>('.character-audio-status');if(!notice){notice=document.createElement('p');notice.className='character-audio-status';notice.setAttribute('role','status');root.append(notice)}notice.textContent=status}
  })
 })
}
