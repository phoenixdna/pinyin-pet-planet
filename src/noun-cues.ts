import { annotatedLine } from './word-stories'

// 主口诀统一使用具体名词短语；“平平安安”按用户指定保留为祝福语例外。
const rows=`b|🥕|一个萝卜|yí gè luó bo|卜|bo|bō|bo1|卜,波,玻
p|⛰️|一个山坡|yí gè shān pō|坡|pō|pō|po1|坡,泼
m|🫧|一层薄膜|yì céng bó mó|膜|mó|mó|mo2|膜,模
f|🛕|一尊大佛|yì zūn dà fó|佛|fó|fó|fo2|佛
d|🌱|一种美德|yì zhǒng měi dé|德|dé|dé|de2|德,得
t|🧸|一位模特|yí wèi mó tè|特|tè|tè|te4|特
n|🥛|一杯牛奶|yì bēi niú nǎi|奶|nǎi|nǎi|nai3|奶
l|🥤|一瓶可乐|yì píng kě lè|乐|lè|lè|le4|乐
g|🎶|一首儿歌|yì shǒu ér gē|歌|gē|gē|ge1|歌,哥
k|🐚|一个贝壳|yí gè bèi ké|壳|ké|ké|ke2|壳
h|🏞️|一条小河|yì tiáo xiǎo hé|河|hé|hé|he2|河,荷
j|🐥|一只小鸡|yì zhī xiǎo jī|鸡|jī|jī|ji1|鸡,机,积
q|🚩|一面红旗|yí miàn hóng qí|旗|qí|qí|qi2|旗,棋
x|🏞️|一条小溪|yì tiáo xiǎo xī|溪|xī|xī|xi1|溪,西,希
zh|🌿|一根树枝|yì gēn shù zhī|枝|zhī|zhī|zhi1|枝,知
ch|📏|一把小尺|yì bǎ xiǎo chǐ|尺|chǐ|chǐ|chi3|尺,齿
sh|🧑‍🏫|一位老师|yí wèi lǎo shī|师|shī|shī|shi1|师,诗,狮
r|☀️|一轮红日|yì lún hóng rì|日|rì|rì|ri4|日
z|字|一个汉字|yí gè hàn zì|字|zì|zì|zi4|字,自
c|🐟|一根鱼刺|yì gēn yú cì|刺|cì|cì|ci4|刺,次
s|🧵|一根细丝|yì gēn xì sī|丝|sī|sī|si1|丝,思
y|👕|一件上衣|yí jiàn shàng yī|衣|yī|yī|yi1|衣,一
w|🏠|一间小屋|yì jiān xiǎo wū|屋|wū|wū|wu1|屋,乌
a|🐎|一匹小马|yì pǐ xiǎo mǎ|马|mǎ|mǎ|ma3|马,码
o|🌊|一圈水波|yì quān shuǐ bō|波|bō|bō|bo1|波,玻
e|🪿|一只小鹅|yì zhī xiǎo é|鹅|é|é|e2|鹅
i|🧥|一件雨衣|yí jiàn yǔ yī|衣|yī|yī|yi1|衣,一
u|🥁|一面小鼓|yí miàn xiǎo gǔ|鼓|gǔ|gǔ|gu3|鼓,古
ü|🐟|一条小鱼|yì tiáo xiǎo yú|鱼|yú|yú|yu2|鱼,余
ai|🥬|一棵白菜|yì kē bái cài|菜|cài|cài|cai4|菜
ei|🥤|一个水杯|yí gè shuǐ bēi|杯|bēi|bēi|bei1|杯,悲
ui|🐢|一只乌龟|yì zhī wū guī|龟|guī|guī|gui1|龟,归
ao|🧥|一件棉袄|yí jiàn mián ǎo|袄|ǎo|ǎo|ao3|袄
ou|🐕|一只小狗|yì zhī xiǎo gǒu|狗|gǒu|gǒu|gou3|狗
iu|🐄|一头小牛|yì tóu xiǎo niú|牛|niú|niú|niu2|牛
ie|🍃|一片树叶|yí piàn shù yè|叶|yè|yè|ye4|叶,夜
üe|🌙|一轮明月|yì lún míng yuè|月|yuè|yuè|yue4|月,越
er|🍄|一朵木耳|yì duǒ mù ěr|耳|ěr|ěr|er3|耳
an|🏡|平平安安|píng píng ān ān|安|ān|ān|an1|安
en|🚪|一扇木门|yí shàn mù mén|门|mén|mén|men2|门
in|🧺|一条毛巾|yì tiáo máo jīn|巾|jīn|jīn|jin1|巾,金
un|🛞|一个车轮|yí gè chē lún|轮|lún|lún|lun2|轮
ün|☁️|一朵白云|yì duǒ bái yún|云|yún|yún|yun2|云
ang|🍬|一颗软糖|yì kē ruǎn táng|糖|táng|táng|tang2|糖,唐
eng|💡|一盏台灯|yì zhǎn tái dēng|灯|dēng|dēng|deng1|灯,登
ing|🦅|一只老鹰|yì zhī lǎo yīng|鹰|yīng|yīng|ying1|鹰,英
ong|🔔|一口铜钟|yì kǒu tóng zhōng|钟|zhōng|zhōng|zhong1|钟,中`

export const nounCues=Object.fromEntries(rows.split('\n').map(row=>{
  const [symbol,icon,text,pinyin,focus,focusPinyin,echo,syllable,aliases]=row.split('|')
  return [symbol,{symbol,icon,line:annotatedLine(text,pinyin),focus,focusPinyin,echo,syllable,aliases:aliases.split(',')}]
}))
export function plainPinyin(value:string){return value.normalize('NFD').replace(/\u0308/g,'§').replace(/[\u0300-\u036f]/g,'').replace(/u§/g,'ü')}

