export type ReadingToken = { word:string; pinyin:string }
export type StoryLine = { text:string; tokens:ReadingToken[] }

export function annotatedLine(text:string, readings:string):StoryLine {
  const syllables=readings.split(' '), characters=Array.from(text)
  if(characters.filter(c=>/\p{Script=Han}/u.test(c)).length!==syllables.length)throw new Error(`故事注音数量不符：${text}`)
  let index=0
  return {text,tokens:characters.map(word=>({word,pinyin:/\p{Script=Han}/u.test(word)?syllables[index++]:''}))}
}

// 每字只写一句短情境，并逐字人工指定读音，避免自动转换误判多音字。
const rows=`我|我来帮忙。|wǒ lái bāng máng
你|你好呀！|nǐ hǎo ya
他|他在看书。|tā zài kàn shū
她|她在画画。|tā zài huà huà
人|好心人来了。|hǎo xīn rén lái le
大|大树真高。|dà shù zhēn gāo
小|小花开了。|xiǎo huā kāi le
好|我们是好朋友。|wǒ men shì hǎo péng you
是|这是我的家。|zhè shì wǒ de jiā
有|我有一本书。|wǒ yǒu yì běn shū
爸|爸爸回家了。|bà ba huí jiā le
妈|妈妈笑了。|mā ma xiào le
哥|哥哥在看书。|gē ge zài kàn shū
姐|姐姐在画画。|jiě jie zài huà huà
家|到家啦！|dào jiā la
爱|大家爱护花草。|dà jiā ài hù huā cǎo
看|一起看星星。|yì qǐ kàn xīng xing
听|听，小鸟在唱歌。|tīng xiǎo niǎo zài chàng gē
说|它说你好。|tā shuō nǐ hǎo
笑|大家开心地笑。|dà jiā kāi xīn de xiào
天|天蓝蓝的。|tiān lán lán de
地|大地醒来了。|dà dì xǐng lái le
日|红日升起来。|hóng rì shēng qǐ lái
月|月亮出来了。|yuè liang chū lái le
星|星星眨眼睛。|xīng xing zhǎ yǎn jing
云|白云飘过来。|bái yún piāo guò lái
雨|下小雨啦！|xià xiǎo yǔ la
风|风轻轻地吹。|fēng qīng qīng de chuī
山|山上有小树。|shān shàng yǒu xiǎo shù
水|水里有小鱼。|shuǐ lǐ yǒu xiǎo yú
花|花开了。|huā kāi le
草|小草发芽了。|xiǎo cǎo fā yá le
树|树上有小鸟。|shù shàng yǒu xiǎo niǎo
叶|绿叶摇呀摇。|lǜ yè yáo ya yáo
河|小河唱着歌。|xiǎo hé chàng zhe gē
海|大海蓝蓝的。|dà hǎi lán lán de
石|石头圆圆的。|shí tou yuán yuán de
火|火光暖暖的。|huǒ guāng nuǎn nuǎn de
土|种子住在土里。|zhǒng zi zhù zài tǔ lǐ
木|木头搭成小桥。|mù tou dā chéng xiǎo qiáo
猫|小猫睡着了。|xiǎo māo shuì zháo le
狗|小狗摇尾巴。|xiǎo gǒu yáo wěi ba
鸟|小鸟唱起歌。|xiǎo niǎo chàng qǐ gē
鱼|小鱼游呀游。|xiǎo yú yóu ya yóu
马|小马跑来了。|xiǎo mǎ pǎo lái le
牛|小牛吃青草。|xiǎo niú chī qīng cǎo
羊|小羊咩咩叫。|xiǎo yáng miē miē jiào
兔|小兔蹦蹦跳。|xiǎo tù bèng bèng tiào
虫|小虫爬上树。|xiǎo chóng pá shàng shù
鸭|小鸭游过河。|xiǎo yā yóu guò hé
一|一只小鸟飞来了。|yì zhī xiǎo niǎo fēi lái le
二|二号飞船来了。|èr hào fēi chuán lái le
三|三朵小花开了。|sān duǒ xiǎo huā kāi le
四|四只小鸟唱歌。|sì zhī xiǎo niǎo chàng gē
五|五颗石子排排坐。|wǔ kē shí zǐ pái pái zuò
六|六个脚印真有趣。|liù gè jiǎo yìn zhēn yǒu qù
七|七色彩虹出来了。|qī sè cǎi hóng chū lái le
八|八颗种子发芽了。|bā kē zhǒng zi fā yá le
九|九朵白云飘过去。|jiǔ duǒ bái yún piāo guò qù
十|十个伙伴一起玩。|shí gè huǒ bàn yì qǐ wán
上|向上看，有星星。|xiàng shàng kàn yǒu xīng xing
下|向下看，有小草。|xiàng xià kàn yǒu xiǎo cǎo
左|向左走，到小河。|xiàng zuǒ zǒu dào xiǎo hé
右|向右走，到花园。|xiàng yòu zǒu dào huā yuán
前|前面有小桥。|qián miàn yǒu xiǎo qiáo
后|后面有朋友。|hòu miàn yǒu péng you
里|盒子里有小球。|hé zi lǐ yǒu xiǎo qiú
外|门外有小花。|mén wài yǒu xiǎo huā
来|朋友们快来呀！|péng you men kuài lái ya
去|一起去探险吧！|yì qǐ qù tàn xiǎn ba
吃|一起吃饭吧！|yì qǐ chī fàn ba
喝|喝口水吧！|hē kǒu shuǐ ba
走|慢慢走过小桥。|màn màn zǒu guò xiǎo qiáo
跑|一起跑到树下。|yì qǐ pǎo dào shù xià
坐|坐下来歇一歇。|zuò xià lái xiē yi xiē
睡|小猫睡着了。|xiǎo māo shuì zháo le
玩|一起玩小球。|yì qǐ wán xiǎo qiú
学|一起学画画。|yì qǐ xué huà huà
读|一起读故事。|yì qǐ dú gù shi
写|写下你的名字。|xiě xià nǐ de míng zi
书|书里有小故事。|shū lǐ yǒu xiǎo gù shi
笔|拿起笔画小花。|ná qǐ bǐ huà xiǎo huā
纸|白纸变成小船。|bái zhǐ biàn chéng xiǎo chuán
门|推开门，花开了。|tuī kāi mén huā kāi le
车|小车出发啦！|xiǎo chē chū fā la
船|小船向前开。|xiǎo chuán xiàng qián kāi
球|小球滚过来了。|xiǎo qiú gǔn guò lái le
衣|穿上新衣出发。|chuān shàng xīn yī chū fā
鞋|穿好鞋去探险。|chuān hǎo xié qù tàn xiǎn
灯|小灯亮起来了。|xiǎo dēng liàng qǐ lái le
红|红花开了。|hóng huā kāi le
黄|黄花摇呀摇。|huáng huā yáo ya yáo
蓝|蓝天真好看。|lán tiān zhēn hǎo kàn
绿|绿草长高了。|lǜ cǎo zhǎng gāo le
白|白云飘过来了。|bái yún piāo guò lái le
黑|黑夜里有星星。|hēi yè lǐ yǒu xīng xing
早|早上好呀！|zǎo shang hǎo ya
晚|晚上看星星。|wǎn shang kàn xīng xing
今|今天去探险。|jīn tiān qù tàn xiǎn
明|明天再来玩。|míng tiān zài lái wán`

// 含目标字的单句模板；朋友名只在句子内部替换，不再额外加铺垫句。
const variantRows=`我|我和{friend}一起玩。|wǒ hé {friend} yì qǐ wán
你|{friend}喜欢你。|{friend} xǐ huan nǐ
他|他和{friend}玩。|tā hé {friend} wán
她|她给{friend}画花。|tā gěi {friend} huà huā
人|好心人帮助{friend}。|hǎo xīn rén bāng zhù {friend}
大|{friend}坐在大树下。|{friend} zuò zài dà shù xià
小|{friend}找到一朵小花。|{friend} zhǎo dào yì duǒ xiǎo huā
好|{friend}是我的好朋友。|{friend} shì wǒ de hǎo péng you
是|这是{friend}的家。|zhè shì {friend} de jiā
有|{friend}有一本书。|{friend} yǒu yì běn shū
爸|爸爸给{friend}讲故事。|bà ba gěi {friend} jiǎng gù shi
妈|妈妈和{friend}看花。|mā ma hé {friend} kàn huā
哥|哥哥教{friend}画画。|gē ge jiāo {friend} huà huà
姐|姐姐带{friend}看书。|jiě jie dài {friend} kàn shū
家|{friend}的家很温暖。|{friend} de jiā hěn wēn nuǎn
爱|{friend}爱看故事书。|{friend} ài kàn gù shi shū
看|{friend}看见一朵花。|{friend} kàn jiàn yì duǒ huā
听|{friend}听小鸟唱歌。|{friend} tīng xiǎo niǎo chàng gē
说|{friend}说谢谢。|{friend} shuō xiè xie
笑|{friend}开心地笑了。|{friend} kāi xīn de xiào le
天|{friend}抬头看蓝天。|{friend} tái tóu kàn lán tiān
地|{friend}在地上画画。|{friend} zài dì shang huà huà
日|{friend}看红日升起。|{friend} kàn hóng rì shēng qǐ
月|{friend}看见弯弯的月亮。|{friend} kàn jiàn wān wān de yuè liang
星|{friend}数天上的星星。|{friend} shǔ tiān shang de xīng xing
云|{friend}看白云飘过。|{friend} kàn bái yún piāo guò
雨|{friend}听雨滴唱歌。|{friend} tīng yǔ dī chàng gē
风|风吹动{friend}的围巾。|fēng chuī dòng {friend} de wéi jīn
山|{friend}看见远处的山。|{friend} kàn jiàn yuǎn chù de shān
水|{friend}给小花浇水。|{friend} gěi xiǎo huā jiāo shuǐ
花|{friend}闻到花香。|{friend} wén dào huā xiāng
草|{friend}坐在草地上。|{friend} zuò zài cǎo dì shang
树|{friend}在树下看书。|{friend} zài shù xià kàn shū
叶|{friend}捡到一片红叶。|{friend} jiǎn dào yí piàn hóng yè
河|{friend}走过小河上的桥。|{friend} zǒu guò xiǎo hé shang de qiáo
海|{friend}在海边捡贝壳。|{friend} zài hǎi biān jiǎn bèi ké
石|{friend}找到一颗小石头。|{friend} zhǎo dào yì kē xiǎo shí tou
火|{friend}远远看着火光。|{friend} yuǎn yuǎn kàn zhe huǒ guāng
土|{friend}把种子放进土里。|{friend} bǎ zhǒng zi fàng jìn tǔ lǐ
木|{friend}用木头搭小桥。|{friend} yòng mù tou dā xiǎo qiáo
猫|{friend}和小猫一起看花。|{friend} hé xiǎo māo yì qǐ kàn huā
狗|{friend}和小狗一起玩球。|{friend} hé xiǎo gǒu yì qǐ wán qiú
鸟|小鸟给{friend}唱歌。|xiǎo niǎo gěi {friend} chàng gē
鱼|{friend}看小鱼游泳。|{friend} kàn xiǎo yú yóu yǒng
马|小马和{friend}打招呼。|xiǎo mǎ hé {friend} dǎ zhāo hu
牛|小牛给{friend}带来青草。|xiǎo niú gěi {friend} dài lái qīng cǎo
羊|小羊和{friend}一起唱歌。|xiǎo yáng hé {friend} yì qǐ chàng gē
兔|{friend}和小兔分享故事。|{friend} hé xiǎo tù fēn xiǎng gù shi
虫|{friend}看小虫爬树。|{friend} kàn xiǎo chóng pá shù
鸭|{friend}看小鸭在水里游。|{friend} kàn xiǎo yā zài shuǐ lǐ yóu
一|{friend}找到一颗星星。|{friend} zhǎo dào yì kē xīng xing
二|{friend}数到第二朵花。|{friend} shǔ dào dì èr duǒ huā
三|{friend}种了三棵小树。|{friend} zhòng le sān kē xiǎo shù
四|{friend}画了四朵白云。|{friend} huà le sì duǒ bái yún
五|{friend}找到五片树叶。|{friend} zhǎo dào wǔ piàn shù yè
六|{friend}数了六朵小花。|{friend} shǔ le liù duǒ xiǎo huā
七|{friend}画了七颗星星。|{friend} huà le qī kē xīng xing
八|{friend}种了八颗种子。|{friend} zhòng le bā kē zhǒng zi
九|{friend}数了九颗石子。|{friend} shǔ le jiǔ kē shí zǐ
十|{friend}画了十片绿叶。|{friend} huà le shí piàn lǜ yè
上|{friend}向上看星星。|{friend} xiàng shàng kàn xīng xing
下|{friend}在树下读书。|{friend} zài shù xià dú shū
左|{friend}向左找到小桥。|{friend} xiàng zuǒ zhǎo dào xiǎo qiáo
右|{friend}把球放在右边。|{friend} bǎ qiú fàng zài yòu bian
前|{friend}向前走一步。|{friend} xiàng qián zǒu yí bù
后|{friend}躲在树后。|{friend} duǒ zài shù hòu
里|{friend}坐在飞船里。|{friend} zuò zài fēi chuán lǐ
外|{friend}看窗外的星星。|{friend} kàn chuāng wài de xīng xing
来|{friend}带着花来看你。|{friend} dài zhe huā lái kàn nǐ
去|{friend}去花园看花。|{friend} qù huā yuán kàn huā
吃|{friend}吃了一口饭。|{friend} chī le yì kǒu fàn
喝|{friend}喝了一杯水。|{friend} hē le yì bēi shuǐ
走|{friend}轻轻走过小桥。|{friend} qīng qīng zǒu guò xiǎo qiáo
跑|{friend}跑向好朋友。|{friend} pǎo xiàng hǎo péng you
坐|{friend}坐在小椅子上。|{friend} zuò zài xiǎo yǐ zi shang
睡|{friend}睡在软软的小床上。|{friend} shuì zài ruǎn ruǎn de xiǎo chuáng shang
玩|{friend}和朋友玩小球。|{friend} hé péng you wán xiǎo qiú
学|{friend}学着画星星。|{friend} xué zhe huà xīng xing
读|{friend}读了一本书。|{friend} dú le yì běn shū
写|{friend}写下一个大字。|{friend} xiě xià yí gè dà zì
书|{friend}打开一本书。|{friend} dǎ kāi yì běn shū
笔|{friend}用笔画星星。|{friend} yòng bǐ huà xīng xing
纸|{friend}用纸折小船。|{friend} yòng zhǐ zhé xiǎo chuán
门|{friend}推开飞船的门。|{friend} tuī kāi fēi chuán de mén
车|{friend}坐上小车出发。|{friend} zuò shàng xiǎo chē chū fā
船|{friend}看小船向前开。|{friend} kàn xiǎo chuán xiàng qián kāi
球|{friend}抱着圆圆的小球。|{friend} bào zhe yuán yuán de xiǎo qiú
衣|{friend}穿上暖暖的新衣。|{friend} chuān shàng nuǎn nuǎn de xīn yī
鞋|{friend}穿上小鞋出门。|{friend} chuān shàng xiǎo xié chū mén
灯|{friend}打开一盏小灯。|{friend} dǎ kāi yì zhǎn xiǎo dēng
红|{friend}找到一朵红花。|{friend} zhǎo dào yì duǒ hóng huā
黄|{friend}画了一朵黄花。|{friend} huà le yì duǒ huáng huā
蓝|{friend}望着蓝蓝的天空。|{friend} wàng zhe lán lán de tiān kōng
绿|{friend}画了三片绿叶。|{friend} huà le sān piàn lǜ yè
白|{friend}看白云变成小船。|{friend} kàn bái yún biàn chéng xiǎo chuán
黑|{friend}看见一只黑猫。|{friend} kàn jiàn yì zhī hēi māo
早|{friend}早早起床看花。|{friend} zǎo zǎo qǐ chuáng kàn huā
晚|{friend}晚上和你看星星。|{friend} wǎn shang hé nǐ kàn xīng xing
今|{friend}今天交了新朋友。|{friend} jīn tiān jiāo le xīn péng you
明|{friend}明天还想来玩。|{friend} míng tiān hái xiǎng lái wán`

const actors=[['小兔','xiǎo tù'],['小猫','xiǎo māo'],['小狗','xiǎo gǒu'],['小羊','xiǎo yáng']] as const
const templates=new Map(variantRows.split('\n').map(row=>{const [word,text,pinyin]=row.split('|');return [word,{text,pinyin}]}))
const sentences=new Map(rows.split('\n').map(row=>{
  const [word,text,pinyin]=row.split('|'),template=templates.get(word)
  if(!template)throw new Error(`汉字缺少单句模板：${word}`)
  const choices=[annotatedLine(text,pinyin),...actors.filter(([name])=>!name.endsWith(word)).map(([name,reading])=>annotatedLine(template.text.replaceAll('{friend}',name),template.pinyin.replaceAll('{friend}',reading)))]
  for(const line of choices)if(!line.text.includes(word)||line.tokens.filter(t=>t.pinyin).length>12)throw new Error(`目标字单句不合要求：${word}`)
  return [word,choices]
}))

export function createWordStory(item:{word:string;group:string},serial:number):StoryLine[] {
  const choices=sentences.get(item.word)||expandedSentences.get(item.word)
  if(!choices)throw new Error(`汉字缺少例句：${item.word}`)
  return [choices[Math.abs(Math.trunc(serial))%choices.length]]
}
import { expandedWords } from './word-expansion'

const expandedSentences=new Map<string,StoryLine[]>(expandedWords.map(item=>[item.word,item.examples.map(example=>annotatedLine(example.text,example.pinyin))]))
