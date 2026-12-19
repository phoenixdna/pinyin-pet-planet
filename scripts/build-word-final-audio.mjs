import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
// Zero-initial recordings preserve the full compound final, without adding
// a consonant. üan uses the standard zero-initial spelling yuan.
const map={ia:'ya1',iao:'yao1',ua:'wa1',uo:'wo1',ian:'yan1',iang:'yang1',iong:'yong1',uan:'wan1',uang:'wang1',uai:'wai1','üan':'yuan1'}
mkdirSync('assets/word-finals',{recursive:true});const audio={}
for(const [final,id] of Object.entries(map)){
 const file=`assets/word-finals/${id}.mp3`
 const bytes=readFileSync(file);if(bytes.length<500)throw Error('Empty '+file)
 audio[final]='data:audio/mpeg;base64,'+bytes.toString('base64')
}
writeFileSync('src/word-final-audio.ts','// Pre-generated zh-CN-XiaoxiaoNeural zero-initial syllables; see audio credits.\nexport const wordFinalAudio:Record<string,string> = '+JSON.stringify(audio)+'\n')
