export type GameKind='声调'|'连线'|'寻宝'|'拼图'
import {annotatedLine,type StoryLine} from './word-stories'
export type GameQuestion={prompt:string;correct:string;options:{value:string;label:string;icon?:string;reading?:StoryLine}[];difficulty:number;clue:string;word?:string;parts?:string;pairs?:{word:string;pinyin:string}[];reading?:StoryLine;promptReading?:StoryLine;blankStart?:number;blankLength?:number}
const difficulty=(index:number)=>index<3?1:index<7?2:3
const tones=`妈|mā|mā má mǎ mà
马|mǎ|mā má mǎ mà
八|bā|bā bá bǎ bà
鹅|é|ē é ě è
米|mǐ|mī mí mǐ mì
兔|tù|tū tú tǔ tù
树|shù|shū shú shǔ shù
花|huā|huā huá huǎ huà
鱼|yú|yū yú yǔ yù
雨|yǔ|yū yú yǔ yù`.split('\n').map((row,i)=>{const [word,correct,options]=row.split('|');return {prompt:`听一听“${word}”的读音，选一条对应的声调滑梯。`,word,correct,options:options.split(' ').map(value=>({value,label:value})),difficulty:difficulty(i),clue:'把读音慢慢拉长：一声平平的，二声往上走，三声先下再上，四声往下落。'}})
const matchRows=['花 huā,马 mǎ,鱼 yú','猫 māo,狗 gǒu,鸟 niǎo','山 shān,水 shuǐ,火 huǒ','木 mù,土 tǔ,石 shí','日 rì,月 yuè,星 xīng','云 yún,雨 yǔ,风 fēng','红 hóng,白 bái,蓝 lán','车 chē,船 chuán,门 mén','书 shū,笔 bǐ,纸 zhǐ','牛 niú,羊 yáng,兔 tù']
const matching=matchRows.map((row,i)=>({prompt:'先点左边的汉字，再点右边的拼音。三组全部连对，才能完成这一题。',correct:'matched',options:[],difficulty:difficulty(i),pairs:row.split(',').map(pair=>{const [word,pinyin]=pair.split(' ');return {word,pinyin}}),clue:'先挑一个认识的字，轻轻读出来，再听声母、韵母和声调。一次只连接一组，别着急。'}))
const read=(value:string)=>{const [text,pinyin]=value.split('|');return annotatedLine(text,pinyin)}
const treasureRows=[
 ['小鱼|xiǎo yú',1,'鸟|niǎo/鱼|yú/马|mǎ'],['白云|bái yún',1,'云|yún/雨|yǔ/风|fēng'],['书包|shū bāo',0,'花|huā/水|shuǐ/书|shū'],['苹果|píng guǒ',1,'草|cǎo/果|guǒ/木|mù'],['太阳|tài yáng',1,'阳|yáng/月|yuè/日|rì'],['小兔|xiǎo tù',1,'牛|niú/羊|yáng/兔|tù'],['红花|hóng huā',0,'红|hóng/黄|huáng/白|bái'],['火车|huǒ chē',1,'船|chuán/车|chē/门|mén'],['雨伞|yǔ sǎn',1,'衣|yī/鞋|xié/伞|sǎn'],['月亮|yuè liang',0,'月|yuè/星|xīng/天|tiān']
] as const
const treasure=treasureRows.map(([phrase,blankStart,choices],i)=>{
 const reading=read(phrase),prompt='看拼音，找出词语中缺少的字。',options=choices.split('/').map(value=>({value:read(value).text,label:read(value).text,reading:read(value)}))
 return {prompt,promptReading:read('看拼音，找出词语中缺少的字。|kàn pīn yīn zhǎo chū cí yǔ zhōng quē shǎo de zì'),reading,blankStart,blankLength:1,correct:reading.tokens[blankStart].word,options,difficulty:difficulty(i),clue:'读读空格上面的拼音，再找对应的字。'}
})
const puzzleRows=[
 ['小猫爱吃鱼。|xiǎo māo ài chī yú','小猫','小猫|xiǎo māo/小牛|xiǎo niú/小羊|xiǎo yáng'],
 ['小鸟在树上唱歌。|xiǎo niǎo zài shù shang chàng gē','唱歌','睡觉|shuì jiào/唱歌|chàng gē/游泳|yóu yǒng'],
 ['下雨了，我撑起雨伞。|xià yǔ le wǒ chēng qǐ yǔ sǎn','雨伞','书包|shū bāo/帽子|mào zi/雨伞|yǔ sǎn'],
 ['夜空中有明亮的星星。|yè kōng zhōng yǒu míng liàng de xīng xing','星星','星星|xīng xing/小鱼|xiǎo yú/青草|qīng cǎo'],
 ['小鱼在水里游泳。|xiǎo yú zài shuǐ lǐ yóu yǒng','游泳','跑步|pǎo bù/游泳|yóu yǒng/飞翔|fēi xiáng'],
 ['我们用眼睛看书。|wǒ men yòng yǎn jing kàn shū','眼睛','耳朵|ěr duo/双手|shuāng shǒu/眼睛|yǎn jing'],
 ['春天到了，花儿开了。|chūn tiān dào le huā ér kāi le','春天','春天|chūn tiān/冬天|dōng tiān/黑夜|hēi yè'],
 ['口渴了，我要喝水。|kǒu kě le wǒ yào hē shuǐ','喝水','画画|huà huà/喝水|hē shuǐ/跳舞|tiào wǔ'],
 ['妈妈把苹果放进篮子。|mā ma bǎ píng guǒ fàng jìn lán zi','篮子','天空|tiān kōng/河水|hé shuǐ/篮子|lán zi'],
 ['太阳从东方升起。|tài yáng cóng dōng fāng shēng qǐ','东方','东方|dōng fāng/西方|xī fāng/北方|běi fāng']
]
const puzzles=puzzleRows.map(([sentence,correct,choices],i)=>{
 const reading=read(sentence)
 return {prompt:'读句子，选出缺少的词语。',promptReading:read('读句子，选出缺少的词语。|dú jù zi xuǎn chū quē shǎo de cí yǔ'),reading,blankStart:reading.text.indexOf(correct),blankLength:correct.length,correct,options:choices.split('/').map(value=>({value:read(value).text,label:read(value).text,reading:read(value)})),difficulty:difficulty(i),clue:'结合句子的意思和空格上方的拼音，选一个合适的词语。'}
})
export const GAME_QUESTIONS:Record<GameKind,GameQuestion[]>={声调:tones,连线:matching,寻宝:treasure,拼图:puzzles}
export const GAME_TITLES:Record<GameKind,string>={声调:'声调滑梯',连线:'汉字与拼音连线',寻宝:'词语寻宝',拼图:'汉字拼图'}
