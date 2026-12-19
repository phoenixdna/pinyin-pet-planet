// 口诀收尾只跟读本题拼音，不能从名词例字的完整音节推导。
const rows=`b|bō|波,玻
p|pō|坡,泼
m|mō|摸,摩,模
f|fō|佛
d|dē|得,德
t|tē|特
n|nē|呢,讷
l|lē|勒,乐
g|gē|哥,歌
k|kē|科,棵
h|hē|喝,呵
j|jī|鸡,机
q|qī|七,期
x|xī|西,溪
zh|zhī|知,枝,只
ch|chī|吃
sh|shī|诗,师
r|rī|日
z|zī|资,姿
c|cī|疵
s|sī|丝,思
y|yī|衣,一
w|wū|乌,屋
a|ā|啊,阿
o|ō|哦,喔
e|ē|鹅,额
i|ī|衣,一,yi
u|ū|乌,屋,wu
ü|ǖ|迂,淤,yu
ai|āi|挨,哀
ei|ēi|诶
ui|uī|威,微,wei
ao|āo|凹
ou|ōu|欧,鸥
iu|iū|优,悠,you
ie|iē|椰,耶,ye
üe|üē|约,yue
er|ēr|儿,耳
an|ān|安
en|ēn|恩
in|īn|音,因,yin
un|ūn|温,瘟,wen
ün|ǖn|晕,yun
ang|āng|昂
eng|ēng|
ing|īng|鹰,英,ying
ong|ōng|`

export const phonicsCues=Object.fromEntries(rows.split('\n').map(row=>{
  const [symbol,echo,aliases]=row.split('|')
  return [symbol,{echo,aliases:aliases?aliases.split(','):[]}]
}))
