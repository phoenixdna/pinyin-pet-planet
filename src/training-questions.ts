import { plainPinyin } from './noun-cues'
import { phonicsCues } from './phonics-cues'
import { pinyinLessons } from './pinyin-lessons'

const first=['b','p','m','f','a','o','e','i','u','ü']
export const questionPool=[...first,...Object.keys(pinyinLessons).filter(s=>!first.includes(s))]
export function questionFor(symbol:string){
  const lesson=pinyinLessons[symbol],index=questionPool.indexOf(symbol),isInitial=Object.keys(pinyinLessons).indexOf(symbol)<23
  const peers=Object.keys(pinyinLessons).filter(s=>(Object.keys(pinyinLessons).indexOf(s)<23)===isInitial)
  const position=peers.indexOf(symbol),options=[symbol,peers[(position+1)%peers.length],peers[(position+2)%peers.length]]
  if(index%2)options.reverse()
  return {symbol,line:lesson.mnemonic[0],options}
}
function normalize(text:string){return text.toLowerCase().replace(/[\s\p{P}]/gu,'').replace(/[0-9]/g,n=>'零一二三四五六七八九'[Number(n)]).replaceAll('园','圆')}
function stripFillers(text:string,preserve:readonly string[]){
  let out=text
  for(const filler of ['那个','就是','嗯','呃','呀']){
    if(!preserve.some(t=>t.includes(filler)))out=out.replaceAll(filler,'')
  }
  return out
}
function subseqRatio(needle:string,haystack:string){
  let i=0
  for(const ch of haystack){if(ch===needle[i])i++;if(i===needle.length)break}
  return needle.length?i/needle.length:1
}
function findBodyEnd(heard:string,text:string){
  const exact=heard.indexOf(text)
  if(exact>=0)return exact+text.length
  const first=text[0],last=text[text.length-1]
  const start=first?heard.indexOf(first):-1
  const end=last?heard.indexOf(last,Math.max(0,start)):-1
  if(start>=0&&end>start){
    const slice=heard.slice(start,end+1)
    if(subseqRatio(text,slice)>=0.75)return end+1
  }
  return -1
}
export function compareChant(symbol:string,transcript:string){
  const q=questionFor(symbol),cue=phonicsCues[symbol]
  const tokens=Array.from(new Set([cue.echo,plainPinyin(cue.echo),...cue.aliases].map(normalize).filter(Boolean))).sort((a,b)=>b.length-a.length)
  const heard=stripFillers(normalize(transcript),tokens),text=normalize(q.line.text)
  const bodyEnd=findBodyEnd(heard,text)
  if(bodyEnd<0)return {correct:false,body:false,sound:false}
  let suffix=heard.slice(bodyEnd),hits=0
  while(suffix.length){
    const matched=tokens.find(t=>suffix.startsWith(t))
    if(!matched)return {correct:false,body:true,sound:false}
    hits++
    suffix=suffix.slice(matched.length)
  }
  // 需要完整或清晰读出口诀正文，并连续读出至少 3 遍对应拼音呼读音/独立韵母。
  const sound=hits>=3
  return {correct:sound,body:true,sound}
}
