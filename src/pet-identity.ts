export const species = [
  ['小鼠','🐭','观察'],['小牛','🐮','耐心'],['小虎','🐯','勇气'],['兔子','🐰','想象'],['小龙','🐲','勇气'],['小蛇','🐍','专注'],
  ['小马','🐴','勇气'],['小羊','🐑','耐心'],['小猴','🐵','想象'],['小鸡','🐔','专注'],['小狗','🐶','观察'],['小猪','🐷','耐心'],
  ['青鸟','🐦','观察'],['精卫','🐦','勇气'],['毕方','🦜','专注'],['天狗','🐕','耐心'],['旋龟','🐢','耐心'],['九尾狐','🦊','想象']
] as const
export function seedHash(value:string){let h=2166136261;for(const c of value){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function petIdentity(seed:string){
  const draw=(tag:string,max:number)=>seedHash(seed+tag)%max,n=draw('rarity',10000),rarity=n<6000?1:n<8500?2:n<9500?3:n<9900?4:5,hidden=draw('pet-category',10000)<200
  return {index:hidden?12+draw('hidden-species',6):draw('zodiac-species',12),rarity,hidden,shiny:draw('shiny',100)===0,palette:draw('palette',6)}
}
