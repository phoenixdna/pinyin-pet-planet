import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const html = readFileSync(resolve(root, 'dist/index.html'), 'utf8')
const scriptPath = html.match(/<script[^>]+src="([^"]+)"/u)?.[1]
const stylePath = html.match(/<link[^>]+href="([^"]+)"/u)?.[1]
if (!scriptPath || !stylePath) throw new Error('找不到构建资源，无法生成单文件试玩版')
const js = readFileSync(resolve(root, 'dist', scriptPath.replace(/^\.\//u, '')), 'utf8').replace(/__SPEECH__\/([a-f0-9]{24})\.mp3/g,(_,name)=>'data:audio/mpeg;base64,'+readFileSync(resolve(root,'assets/speech',name+'.mp3')).toString('base64'))
const css = readFileSync(resolve(root, 'dist', stylePath.replace(/^\.\//u, '')), 'utf8')
const standalone = html
  .replace(/<script>if\(location\.protocol==='file:'\)location\.replace\('\.\/试玩版\.html'\)<\/script>/u, '')
  .replace(/<script[^>]+src="[^"]+"><\/script>/u, '')
  .replace(/<link[^>]+href="[^"]+">/u, '')
  .replace('</head>', () => `<style>${css}</style></head>`)
  .replace('</body>', () => `<script>${js.replaceAll('</script', '<\\/script')}</script></body>`)
writeFileSync(resolve(root, '试玩版.html'), standalone, 'utf8')
writeFileSync(resolve(root, 'dist/试玩版.html'), standalone, 'utf8')
writeFileSync(resolve(root, 'index.html'), standalone, 'utf8')
writeFileSync(resolve(root, 'dist/发音对照.html'),readFileSync(resolve(root,'发音对照.html'),'utf8'),'utf8')
writeFileSync(resolve(root, 'dist/音频署名.md'),readFileSync(resolve(root,'音频署名.md'),'utf8'),'utf8')
for(const name of ['字库说明.md','第三方许可.md','资源与测验规则.md','阅读内容与注音.md'])writeFileSync(resolve(root,'dist',name),readFileSync(resolve(root,name),'utf8'),'utf8')
console.log('已生成 index.html，可直接双击打开')

const testEntry='<!doctype html><meta charset="UTF-8"><title>110字测试存档</title><script>location.replace("./index.html?testWords=110")</script>';writeFileSync(resolve(root,'测试110字.html'),testEntry);writeFileSync(resolve(root,'dist/测试110字.html'),testEntry)
