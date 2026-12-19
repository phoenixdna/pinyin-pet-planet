import {readingFor,wordCurriculum,type Character} from './word-curriculum'
const clean=(value:string)=>value.toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'')
// This compares recognition text, not acoustic pronunciation or tone quality.
// Require a whole syllable/word or the exact lesson example, never a substring.
export function wordVoiceMatches(item:Character,transcript:string){
  const text=clean(transcript),reading=readingFor(item)
  if(!text)return false
  if([item.word,item.term,item.readText].filter(Boolean).some(x=>clean(x!)===text))return true
  if(clean(reading)===text)return true
  return wordCurriculum.some(other=>clean(other.word)===text&&readingFor(other)===reading)
}
