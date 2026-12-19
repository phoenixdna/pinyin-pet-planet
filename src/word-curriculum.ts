import { expandedWords } from './word-expansion'
export type WordTier='beginner'|'intermediate'|'advanced'
export type Character={word:string;pinyin:string;contextPinyin?:string;icon:string;group:string;tier:WordTier;term?:string;termPinyin?:string;readText?:string}
export const WORD_LEVELS=[{id:'beginner',name:'初级',size:100},{id:'intermediate',name:'中级',size:300},{id:'advanced',name:'高级',size:700}] as const
export const beginnerWords = [
  ['我','wǒ','🙋','自己'],['你','nǐ','👋','自己'],['他','tā','👦','自己'],['她','tā','👧','自己'],['人','rén','🧑','自己'],['大','dà','⬆️','自己'],['小','xiǎo','⬇️','自己'],['好','hǎo','😊','自己'],['是','shì','✅','自己'],['有','yǒu','🎁','自己'],
  ['爸','bà','👨','家人'],['妈','mā','👩','家人'],['哥','gē','👦','家人'],['姐','jiě','👧','家人'],['家','jiā','🏠','家人'],['爱','ài','❤️','家人'],['看','kàn','👀','家人'],['听','tīng','👂','家人'],['说','shuō','💬','家人'],['笑','xiào','😄','家人'],
  ['天','tiān','☀️','自然'],['地','dì','🌍','自然'],['日','rì','☀️','自然'],['月','yuè','🌙','自然'],['星','xīng','⭐','自然'],['云','yún','☁️','自然'],['雨','yǔ','🌧️','自然'],['风','fēng','🌬️','自然'],['山','shān','⛰️','自然'],['水','shuǐ','💧','自然'],
  ['花','huā','🌸','自然'],['草','cǎo','🌱','自然'],['树','shù','🌳','自然'],['叶','yè','🍃','自然'],['河','hé','🏞️','自然'],['海','hǎi','🌊','自然'],['石','shí','🪨','自然'],['火','huǒ','🔥','自然'],['土','tǔ','🪴','自然'],['木','mù','🪵','自然'],
  ['猫','māo','🐱','动物'],['狗','gǒu','🐶','动物'],['鸟','niǎo','🐦','动物'],['鱼','yú','🐟','动物'],['马','mǎ','🐴','动物'],['牛','niú','🐮','动物'],['羊','yáng','🐑','动物'],['兔','tù','🐰','动物'],['虫','chóng','🐛','动物'],['鸭','yā','🦆','动物'],
  ['一','yī','1️⃣','数字'],['二','èr','2️⃣','数字'],['三','sān','3️⃣','数字'],['四','sì','4️⃣','数字'],['五','wǔ','5️⃣','数字'],['六','liù','6️⃣','数字'],['七','qī','7️⃣','数字'],['八','bā','8️⃣','数字'],['九','jiǔ','9️⃣','数字'],['十','shí','🔟','数字'],
  ['上','shàng','⬆️','方位'],['下','xià','⬇️','方位'],['左','zuǒ','⬅️','方位'],['右','yòu','➡️','方位'],['前','qián','⏩','方位'],['后','hòu','⏪','方位'],['里','lǐ','📦','方位'],['外','wài','🚪','方位'],['来','lái','👋','方位'],['去','qù','🚶','方位'],
  ['吃','chī','🍚','生活'],['喝','hē','🥛','生活'],['走','zǒu','🚶','生活'],['跑','pǎo','🏃','生活'],['坐','zuò','🪑','生活'],['睡','shuì','😴','生活'],['玩','wán','🧸','生活'],['学','xué','📖','生活'],['读','dú','📚','生活'],['写','xiě','✏️','生活'],
  ['书','shū','📕','物品'],['笔','bǐ','✏️','物品'],['纸','zhǐ','📄','物品'],['门','mén','🚪','物品'],['车','chē','🚗','物品'],['船','chuán','⛵','物品'],['球','qiú','⚽','物品'],['衣','yī','👕','物品'],['鞋','xié','👟','物品'],['灯','dēng','💡','物品'],
  ['红','hóng','🔴','颜色'],['黄','huáng','🟡','颜色'],['蓝','lán','🔵','颜色'],['绿','lǜ','🟢','颜色'],['白','bái','⚪','颜色'],['黑','hēi','⚫','颜色'],['早','zǎo','🌅','时间'],['晚','wǎn','🌙','时间'],['今','jīn','📅','时间'],['明','míng','🌞','时间']
].map(([word,pinyin,icon,group]) => ({word,pinyin,icon,group,tier:'beginner' as const}))
export const wordCurriculum:Character[]=[...beginnerWords,...expandedWords]
export function readingFor(item:Character){return item.contextPinyin||item.pinyin}
export function levelWords(tier:WordTier){return wordCurriculum.filter(item=>item.tier===tier)}
export function nextWordIndex(index:number,direction:number){const tier=wordCurriculum[index].tier,list=levelWords(tier),current=list.findIndex(item=>item.word===wordCurriculum[index].word),next=list[(current+direction+list.length)%list.length];return wordCurriculum.findIndex(item=>item.word===next.word)}
