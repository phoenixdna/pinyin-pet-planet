import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const html=readFileSync(resolve(root,'index.html'),'utf8')
function hash(value){let h=2166136261;for(const c of value){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const seed=n=>n.toString(16).padStart(32,'0')
const hidden=s=>hash(s+'pet-category')%10000<200
const shiny=s=>hash(s+'shiny')%100===0
let normalSeed='',hiddenSeed='',shinySeed=''
for(let i=0;i<100000&&!normalSeed||i<100000&&(!hiddenSeed||!shinySeed);i++){
  const s=seed(i)
  if(!normalSeed&&!hidden(s))normalSeed=s
  if(!hiddenSeed&&hidden(s))hiddenSeed=s
  if(!shinySeed&&hidden(s)&&shiny(s))shinySeed=s
}
if(!normalSeed||!hiddenSeed||!shinySeed)throw new Error('无法找到普通、隐藏及闪光测试种子')
for(const [label,s,expectedHidden,expectedShiny] of [['生肖',normalSeed,false,shiny(normalSeed)],['隐藏',hiddenSeed,true,shiny(hiddenSeed)],['闪光隐藏',shinySeed,true,true]]){
  const value={seed:s,done:[],initials:[],finals:[],words:[],stars:0,attempts:0,correct:0,hatched:true,nickname:'',gameWins:0,storyDone:false,articleDone:false}
  const dom=new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',beforeParse(window){window.localStorage.setItem('pinyin-pet-planet-v3',JSON.stringify(value))}})
  const doc=dom.window.document
  doc.querySelector('[data-page="pet"]').click()
  const visual=doc.querySelector('.profile-portrait')
  if(!visual?.classList.contains(expectedHidden?'hidden-pet':'zodiac-pet'))throw new Error(`${label}: 分类显示不正确`)
  if(doc.querySelector('.species-grid')||doc.querySelector('#app')?.textContent.includes('五档稀有度'))throw new Error(`${label}: 宠物图鉴或概率不应展示`)
  const stars=(doc.querySelector('.profile-name>span')?.textContent||'').match(/★+/)?.[0]||''
  if(stars.length<1||stars.length>5||!/^★+$/.test(stars))throw new Error(`${label}: 星级不正确`)
  if(doc.querySelectorAll('.bling').length!==(expectedShiny?3:0))throw new Error(`${label}: 闪光动效标记不正确`)
  dom.window.close()
}
console.log('十二生肖、隐藏宠物、1–5 星边框和闪光标记通过')
