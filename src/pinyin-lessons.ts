import { nounCues } from './noun-cues'
import {letterKnown,type LetterProgress} from './letter-progress'
import { phonicsCues } from './phonics-cues'
import { annotatedLine, type StoryLine } from './word-stories'

export type LetterKind='initials'|'finals'
type Lesson={symbol:string;icon:string;mnemonic:StoryLine[];examples:StoryLine[];sample:string;variations:StoryLine[];shapeHints:StoryLine[]}

// 口诀用于认形和联想；拼音符号本身只播放内置普通话录音，不交给 TTS 读英文字母。
const rows=`b|📻|右下半圆|yòu xià bàn yuán|爸爸|bà ba|白兔|bái tù|bō
p|⛰️|右上半圆|yòu shàng bàn yuán|爬山|pá shān|苹果|píng guǒ|pō
m|🚪|两个门洞|liǎng gè mén dòng|妈妈|mā ma|木马|mù mǎ|mō
f|🦯|一根拐杖|yì gēn guǎi zhàng|风车|fēng chē|飞机|fēi jī|fó
d|🥁|左下半圆|zuǒ xià bàn yuán|大地|dà dì|弟弟|dì di|dé
t|☂️|伞柄朝下|sǎn bǐng cháo xià|太阳|tài yáng|兔子|tù zi|tè
n|🚪|一个门洞|yí gè mén dòng|奶奶|nǎi nai|泥土|ní tǔ|nè
l|🪵|一根小棍|yì gēn xiǎo gùn|蓝天|lán tiān|梨子|lí zi|lè
g|🕊️|9字加弯|zì jiā wān|鸽子|gē zi|哥哥|gē ge|gē
k|🐸|水草蝌蚪|shuǐ cǎo kē dǒu|蝌蚪|kē dǒu|可口|kě kǒu|kē
h|🪑|一把椅子|yì bǎ yǐ zi|荷花|hé huā|河水|hé shuǐ|hē
j|🐔|竖弯加点|shù wān jiā diǎn|积木|jī mù|小鸡|xiǎo jī|jī
q|🎈|左上半圆|zuǒ shàng bàn yuán|气球|qì qiú|七个|qī gè|qī
x|🍉|一个大叉|yí gè dà chā|西瓜|xī guā|星星|xīng xing|xī
zh|🧶|z加椅子|jiā yǐ zi|蜘蛛|zhī zhū|竹子|zhú zi|zhī
ch|🍽️|c加椅子|jiā yǐ zi|吃饭|chī fàn|长城|cháng chéng|chī
sh|🦁|s加椅子|jiā yǐ zi|狮子|shī zi|树叶|shù yè|shī
r|☀️|一轮红日|yì lún hóng rì|日出|rì chū|热水|rè shuǐ|rì
z|✏️|像个2字|xiàng ge zì|早上|zǎo shang|紫色|zǐ sè|zī
c|🦔|半个圆圈|bàn gè yuán quān|草地|cǎo dì|彩虹|cǎi hóng|cī
s|🐛|半个8字|bàn gè zì|丝瓜|sī guā|四个|sì gè|sī
y|👕|像个树杈|xiàng ge shù chà|衣服|yī fu|椅子|yǐ zi|yī
w|🏠|屋顶相连|wū dǐng xiāng lián|乌云|wū yún|娃娃|wá wa|wū
a|😮|张大嘴巴|zhāng dà zuǐ ba|阿姨|ā yí|啊呀|ā yā|ā
o|🐓|拢圆嘴巴|lǒng yuán zuǐ ba|喔喔叫|wō wō jiào|我家|wǒ jiā|wō
e|🪿|嘴巴扁扁|zuǐ ba biǎn biǎn|白鹅|bái é|鹅毛|é máo|é
i|👕|牙齿对齐|yá chǐ duì qí|衣服|yī fu|积木|jī mù|yī
u|🐦‍⬛|嘴巴突出|zuǐ ba tū chū|乌鸦|wū yā|小兔|xiǎo tù|wū
ü|🐟|吹起笛子|chuī qǐ dí zi|小鱼|xiǎo yú|雨衣|yǔ yī|yú
ai|❤️|挨在一起|āi zài yì qǐ|爱心|ài xīn|白菜|bái cài|āi
ei|✈️|使劲用力|shǐ jìn yòng lì|飞机|fēi jī|杯子|bēi zi|ēi
ui|💧|围上围巾|wéi shàng wéi jīn|喝水|hē shuǐ|排队|pái duì|wēi
ao|🧥|穿上棉袄|chuān shàng mián ǎo|棉袄|mián ǎo|小猫|xiǎo māo|āo
ou|🪷|莲藕白白|lián ǒu bái bái|莲藕|lián ǒu|小狗|xiǎo gǒu|ōu
iu|✉️|邮票小小|yóu piào xiǎo xiǎo|皮球|pí qiú|小牛|xiǎo niú|yōu
ie|🍃|一片树叶|yí piàn shù yè|叶子|yè zi|蝴蝶|hú dié|yē
üe|🌙|弯弯月儿|wān wān yuè ér|月亮|yuè liang|雪花|xuě huā|yuē
er|👂|两只耳朵|liǎng zhī ěr duo|耳朵|ěr duo|儿歌|ér gē|ér
an|🏡|天安门|tiān ān mén|安全|ān quán|蓝天|lán tiān|ān
en|🚪|摁门铃|èn mén líng|开门|kāi mén|认真|rèn zhēn|ēn
in|🌳|树荫下|shù yīn xià|树林|shù lín|金鱼|jīn yú|yīn
un|☁️|蚊子飞|wén zi fēi|春天|chūn tiān|小轮子|xiǎo lún zi|wēn
ün|☁️|白云飘|bái yún piāo|白云|bái yún|羊群|yáng qún|yūn
ang|🐑|昂首挺胸|áng shǒu tǐng xiōng|山羊|shān yáng|糖果|táng guǒ|áng
eng|💡|台灯亮|tái dēng liàng|台灯|tái dēng|风筝|fēng zheng|dēng
ing|⭐|一只老鹰|yì zhī lǎo yīng|星星|xīng xing|蜻蜓|qīng tíng|yīng
ong|🔔|挂壁钟|guà bì zhōng|时钟|shí zhōng|红花|hóng huā|dōng`

const variants=`b|像个6字/xiàng ge zì;听广播/tīng guǎng bō
p|泼水/pō shuǐ
m|摸人/mō rén
f|一尊大佛/yì zūn dà fó
d|马蹄声响/mǎ tí shēng xiǎng
t|小鱼跳舞/xiǎo yú tiào wǔ
n|哪吒闹海/né zhā nào hǎi
l|赶猪/gǎn zhū
g|鸽子/gē zi
k|一挺机枪/yì tǐng jī qiāng
h|喝水/hē shuǐ
j|一只小鸡/yì zhī xiǎo jī
q|气球/qì qiú
x|切西瓜/qiē xī guā
zh|织毛衣/zhī máo yī
ch|吃苹果/chī píng guǒ
sh|小狮子/xiǎo shī zi
r|小苗发芽/xiǎo miáo fā yá
z|写字/xiě zì
c|小刺猬/xiǎo cì wei
s|蚕儿吐丝/cán ér tǔ sī
y|一件衣服/yí jiàn yī fu
w|一只乌鸦/yì zhī wū yā
a|医生检查/yī shēng jiǎn chá
o|公鸡打鸣/gōng jī dǎ míng
e|白鹅倒影/bái é dào yǐng
i|一件衣服/yí jiàn yī fu
u|一只乌龟/yì zhī wū guī
ü|小鱼吐泡/xiǎo yú tǔ pào
ai|比高矮/bǐ gāo ǎi
ei|砍柴/kǎn chái
ui|打电话/dǎ diàn huà
ao|奥运五环/ào yùn wǔ huán
ou|海鸥飞翔/hǎi ōu fēi xiáng
iu|水中游泳/shuǐ zhōng yóu yǒng
ie|椰子树/yē zi shù
üe|约会/yuē huì`
const variantMap=Object.fromEntries(variants.split('\n').map(row=>{const [symbol,list]=row.split('|');return [symbol,list.split(';').map(entry=>{const [text,pinyin]=entry.split('/');return annotatedLine(text,pinyin)})]}))

export const pinyinLessons:Record<string,Lesson>=Object.fromEntries(rows.split('\n').map(row=>{
  const [symbol,,memory,reading,a,ap,b,bp]=row.split('|')
  const mnemonic=[nounCues[symbol].line]
  const shapeHints=[annotatedLine(memory,reading),...(variantMap[symbol]||[])]
  return [symbol,{symbol,icon:nounCues[symbol].icon,sample:phonicsCues[symbol].echo,mnemonic,shapeHints,variations:variantMap[symbol]||[],examples:[annotatedLine(a,ap),annotatedLine(b,bp)]}]
}))

function ruby(line:StoryLine){return line.tokens.map(t=>t.pinyin?`<ruby>${t.word}<rt>${t.pinyin}</rt></ruby>`:t.word).join('')}

export function renderLetterGrid(list:readonly string[],kind:LetterKind,seen:readonly string[],chosen:string,progress:LetterProgress={}){
  const groups:readonly (readonly [string,readonly string[]])[]=kind==='initials'?[['',list]]:[
    ['单韵母（6个）',['a','o','e','i','u','ü']],['复韵母（8个）',['ai','ei','ui','ao','ou','iu','ie','üe']],
    ['特殊韵母（1个）',['er']],['前鼻韵母（5个）',['an','en','in','un','ün']],['后鼻韵母（4个）',['ang','eng','ing','ong']]
  ]
  return groups.map(([title,letters])=>`${title?`<h3 class="vowel-group">${title}</h3>`:''}<div class="letter-grid">${letters.map(symbol=>`<button data-letter="${symbol}" data-kind="${kind}" class="letter ${letterKnown(progress,symbol)?'seen':seen.includes(symbol)?'studied':''} ${symbol===chosen?'chosen':''}" aria-pressed="${symbol===chosen}">${symbol}<small>${letterKnown(progress,symbol)?'已认识 ✓':seen.includes(symbol)?'已学习':'学一学'}</small></button>`).join('')}</div>`).join('')
}

function chantLine(line:StoryLine,symbol:string){
  const cue=phonicsCues[symbol]
  const html=line.tokens.map((t,index)=>t.pinyin?`<ruby class="${index===line.tokens.length-1?'noun-keyword':''}">${t.word}<rt>${t.pinyin}</rt></ruby>`:t.word).join('')
  return `<div class="story-line chant-line" data-line-text="${line.text}" data-chant-symbol="${symbol}"><div class="lesson-ruby mnemonic-words">${html}</div><span class="symbol-chant" data-phonics-repeat="${symbol}" data-chant-echo="${cue.echo}">${cue.echo} ${cue.echo} ${cue.echo}</span><button data-story-read="line" data-lesson-audio="chant" class="sentence-audio">◖ 听完整口诀</button></div>`
}

export function renderPinyinLesson(symbol:string,kind:LetterKind){
  const lesson=pinyinLessons[symbol],cue=nounCues[symbol],sound=phonicsCues[symbol]
  return `<section class="pinyin-lesson" data-lesson="${symbol}" aria-label="${symbol}的学习卡"><div class="lesson-hero"><span>${lesson.icon}</span><div><small>${kind==='initials'?'声母':'韵母'}学习卡</small><h2>${symbol}</h2></div><button class="lesson-sound" data-lesson-audio="sound" data-phonics-audio="${symbol}">◖ ${kind==='initials'?'听声母呼读音':'听韵母发音'}<br><small>${symbol}</small></button></div><h3>看图记一记</h3><div class="lesson-mnemonic">${lesson.mnemonic.map(line=>chantLine(line,symbol)).join('')}</div><div class="noun-focus">例字 <ruby>${cue.focus}<rt>${cue.focusPinyin}</rt></ruby><span>找${kind==='initials'?'声母':'韵母'} <b>${symbol}</b></span><button data-lesson-audio="focus" data-example-audio="${symbol}">◖ 听例字 ${cue.echo}</button></div><h3>再读两个例词</h3><div class="lesson-examples">${lesson.examples.map((line,index)=>`<div class="story-line" data-line-text="${line.text}"><div class="lesson-ruby">${ruby(line)}</div><button data-story-read="line" data-lesson-audio="example-${index}" class="sentence-audio">◖ 听例词</button></div>`).join('')}</div><p class="lesson-tip">从“${cue.focus}”里找${kind==='initials'?'开头的声母':'后面的韵母'} ${symbol}。口诀后面读 ${sound.echo} 三遍；${kind==='initials'?'都是第一声呼读音，拼读时要轻短。':'只读韵母，不带例字的声母。'}例字本身仍读 ${cue.focusPinyin}。</p><p class="reading-status" role="status" aria-live="polite"></p><div class="lesson-steps"><button data-letter-step="-1">← 上一个</button><button data-letter-step="1">下一个 →</button></div></section>`
}
