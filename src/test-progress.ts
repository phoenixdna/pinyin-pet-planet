import {wordCurriculum} from './word-curriculum'
export function wordsAtProgress(current:readonly string[],target=110){
  const valid=new Set(wordCurriculum.map(item=>item.word))
  const words=Array.from(new Set(current.filter(word=>valid.has(word)))).slice(0,target)
  for(const item of wordCurriculum){if(words.length>=target)break;if(!words.includes(item.word))words.push(item.word)}
  return words
}
