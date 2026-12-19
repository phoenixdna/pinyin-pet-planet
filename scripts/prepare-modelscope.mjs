import {readFileSync,writeFileSync,mkdirSync,copyFileSync,rmSync} from 'node:fs'
const {version}=JSON.parse(readFileSync('package.json','utf8')),folder=`发布包/魔搭拼音萌宠星球-v${version}`
rmSync(folder+'/assets',{recursive:true,force:true})
mkdirSync(folder+'/assets',{recursive:true});const html=readFileSync('dist/index.html','utf8');writeFileSync(folder+'/index.html',html)
for(const match of html.matchAll(/(?:src|href)="\.\/(assets\/[^\"]+)"/g))copyFileSync('dist/'+match[1],folder+'/'+match[1])
mkdirSync(folder+'/speech',{recursive:true})
const manifest=JSON.parse(readFileSync('assets/speech-manifest.json','utf8'))
for(const path of Object.values(manifest.sources)){const name=path.split('/').at(-1);copyFileSync('dist/speech/'+name,folder+'/speech/'+name)}
for(const name of ['测试110字.html','发音对照.html','音频署名.md','第三方许可.md','资源与测验规则.md','字库说明.md','阅读内容与注音.md'])copyFileSync(name,folder+'/'+name)
writeFileSync(folder+'/README.md',`# 拼音萌宠星球 v${version}\n\n魔搭选择Static。请将本目录里的index.html、assets、speech及说明文件一起上传；index.html直接放在仓库根目录。不能只上传HTML，也不要只上传ZIP。\n\n新版词句配音随speech目录提供，不依赖手机中文语音。拼音教学发音仍使用原专用音轨。\n`)
console.log(folder)
