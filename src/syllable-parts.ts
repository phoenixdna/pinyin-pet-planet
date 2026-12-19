// Use the lesson-table spelling convention for y/w. Restore dots omitted
// after j/q/x and in yu/yue/yuan/yun; retain standard iu/ui/un abbreviations.
export function syllableParts(reading:string){
  const plain=reading.normalize('NFD').replace(/u\u0308/g,'ü').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const initial=plain.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/)?.[0]||''
  let final=plain.slice(initial.length)
  if((['j','q','x'].includes(initial)||initial==='y')&&final.startsWith('u'))final='ü'+final.slice(1)
  return {initial:initial||'无声母',final,pinyin:reading}
}
