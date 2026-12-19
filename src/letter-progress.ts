export const REQUIRED_LESSON_AUDIO=['sound','chant','focus','example-0','example-1'] as const
export type LetterProgress=Record<string,string[]>
export function letterKnown(progress:LetterProgress,symbol:string){return REQUIRED_LESSON_AUDIO.every(key=>progress[symbol]?.includes(key))}
export function completeLetterAudio(progress:LetterProgress,symbol:string,key:string){
  if(!(REQUIRED_LESSON_AUDIO as readonly string[]).includes(key))return
  const previous=progress[symbol]||[];if(!previous.includes(key))progress[symbol]=[...previous,key]
}
