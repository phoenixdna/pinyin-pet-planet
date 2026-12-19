import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

const root = new URL('../', import.meta.url)

// Convert WebPs to base64 PNGs via Python PIL so Resvg can render crisp preview cards
const pngJson = execFileSync(
  'py',
  [
    '-3.11',
    '-c',
    `
import base64, glob, io, json, os
from PIL import Image
out = {}
for p in sorted(glob.glob('assets/pets/*.webp')):
    k = os.path.splitext(os.path.basename(p))[0]
    buf = io.BytesIO()
    Image.open(p).convert('RGBA').save(buf, format='PNG')
    out[k] = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')
print(json.dumps(out))
`,
  ],
  { cwd: root, maxBuffer: 32 * 1024 * 1024, encoding: 'utf8' },
)
const sprites = JSON.parse(pngJson)
const { PET_ANCHORS } = await import('./test-modules.mjs').then(m => m.loadModule('src/pet-art.ts'))

function renderLayeredSvg(index, stage, outfit = 'none') {
  const guardian = stage === '守护'
  const grown = guardian || stage === '成长'
  const [neckY, headTopY, neckScale] = PET_ANCHORS[index] ?? [265, 86, 1]
  const dyNeck = (neckY - 270) * (230 / 420)
  const dyHead = (headTopY - 82) * (230 / 420)
  const hasNeckOutfit = outfit === 'scarf' || outfit === 'bow' || outfit === 'cape'
  const img = (key, dy = 0, scale = 1) => {
    const cx = 100
    const cy = 230 * 0.64
    return `<g transform="translate(0 ${dy.toFixed(1)}) translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})"><image href="${sprites[key]}" width="200" height="230" preserveAspectRatio="xMidYMid meet"/></g>`
  }
  const wings = guardian ? img('stage-wings', dyNeck, Math.max(1, neckScale)) : ''
  const cape = outfit === 'cape' ? img('outfit-cape', dyNeck, Math.max(1, neckScale)) : ''
  const base = `<image href="${sprites[`pet-${index}`]}" width="200" height="230" preserveAspectRatio="xMidYMid meet"/>`
  const collar = grown && !hasNeckOutfit ? img('outfit-scarf', dyNeck, neckScale) : outfit === 'scarf' ? img('outfit-scarf', dyNeck, neckScale) : ''
  const front = outfit === 'bow' ? img('outfit-bow', dyNeck, neckScale) : outfit === 'satchel' ? img('outfit-satchel', dyNeck, neckScale) : outfit === 'cape' ? img('outfit-cape-clasp', dyNeck, neckScale) : ''
  const crown = guardian ? img('stage-crown', dyHead, 1) : ''
  return `<svg width="200" height="230" viewBox="0 0 200 230">${wings}${cape}${base}${crown}${collar}${front}</svg>`
}

const stages = ['幼年', '成长', '守护']
const cards = stages
  .map((stage, i) => {
    const art = renderLayeredSvg(3, stage)
    return `<g transform="translate(${32 + i * 356} 145)"><rect width="340" height="340" rx="30" fill="#fff"/><circle cx="170" cy="151" r="109" fill="${['#f4eef9', '#eef5f1', '#faf3e3'][i]}"/><ellipse cx="170" cy="251" rx="84" ry="14" fill="#b7b7c7" opacity=".15"/><g transform="translate(170 245) scale(${[0.88, 0.96, 1.04][i]}) translate(-100 -215)">${art}</g><text x="170" y="295" text-anchor="middle" fill="#846e9a" font-size="22" font-weight="bold">${stage}</text><text x="170" y="321" text-anchor="middle" fill="#a693b5" font-size="13">${['手绘绘本风 · 幼年立绘', '身形长大 · 探险围巾', '星光冠饰 · 守护光环与翼饰'][i]}</text></g>`
  })
  .join('')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="550" viewBox="0 0 1120 550"><rect width="1120" height="550" rx="26" fill="#f6f1fa"/><g font-family="Microsoft YaHei, sans-serif"><text x="40" y="52" font-size="12" fill="#b39ac4" letter-spacing="4">PINYIN PET PLANET</text><text x="40" y="96" font-size="30" font-weight="bold" fill="#826995">一起长大，成为彼此的星光伙伴</text><text x="40" y="124" font-size="14" fill="#ab97b9">同一只兔子伙伴的三阶段造型 · 绘本风手绘立绘 + 分层 WebP 换装</text>${cards}<text x="560" y="523" text-anchor="middle" font-size="12" fill="#b39ec2">造型由实际 WebP 角色源码渲染导出；此图为静态造型预览，非网页截图。</text></g></svg>`
await writeFileSync(new URL('萌宠成长预览.png', root), new Resvg(svg, { font: { defaultFontFamily: 'Microsoft YaHei', loadSystemFonts: true } }).render().asPng())

const names = ['小鼠', '小牛', '小虎', '兔子', '小龙', '小蛇', '小马', '小羊', '小猴', '小鸡', '小狗', '小猪']
const atlas = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="990"><rect width="1080" height="990" fill="#f6f1fa"/><g font-family="Microsoft YaHei, sans-serif"><text x="34" y="48" font-size="25" fill="#826995" font-weight="bold">十二生肖 · 绘本风手绘立绘造型检查</text>${names
  .map((name, i) => `<g transform="translate(${20 + (i % 4) * 265} ${78 + Math.floor(i / 4) * 298})"><rect width="245" height="280" rx="22" fill="#fff"/><g transform="translate(22 6)">${renderLayeredSvg(i, '幼年')}</g><text x="122" y="257" font-size="18" fill="#967ca9" text-anchor="middle">${name}</text></g>`)
  .join('')}</g></svg>`
await writeFileSync(new URL('生肖造型预览.png', root), new Resvg(atlas, { font: { defaultFontFamily: 'Microsoft YaHei', loadSystemFonts: true } }).render().asPng())

const wardrobe = [
  ['none', '原来的我'],
  ['scarf', '星云围巾'],
  ['bow', '花朵领结'],
  ['satchel', '探险挎包'],
  ['cape', '星光披风'],
]
const dress = `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="410"><rect width="1120" height="410" rx="24" fill="#f6f1fa"/><g font-family="Microsoft YaHei, sans-serif"><text x="28" y="43" font-size="25" font-weight="bold" fill="#826995">伙伴的小衣箱 · 分层 WebP 换装效果</text><text x="28" y="70" font-size="12" fill="#ae97bd">真实分层透明 WebP 叠加；游戏中家园、互动和辅助头像会同步换装。</text>${wardrobe
  .map(([id, name], i) => `<g transform="translate(${20 + i * 220} 95)"><rect width="200" height="270" rx="22" fill="#fff"/><g transform="translate(10 7) scale(0.9)">${renderLayeredSvg(3, '幼年', id)}</g><text x="100" y="246" text-anchor="middle" font-size="16" fill="#967ca9">${name}</text></g>`)
  .join('')}<text x="560" y="392" text-anchor="middle" font-size="11" fill="#b8a5c3">静态造型检查图，非网页截图。</text></g></svg>`
await writeFileSync(new URL('萌宠装扮预览.png', root), new Resvg(dress, { font: { defaultFontFamily: 'Microsoft YaHei', loadSystemFonts: true } }).render().asPng())
console.log('已导出最新绘本风 WebP 三阶段造型预览')
