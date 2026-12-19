import { petSprites } from './pet-sprites'

/** Storybook hand-drawn WebP layered pets (0-11) + matching storybook SVG fallback (12-17). */
let instance = 0

type Coat = readonly [light: string, shade: string, ink: string, detail: string, cheek: string]
const coats: Coat[] = [
  ['#e4e7ff', '#b9c1ee', '#6e5043', '#f7cfe2', '#f7b2cd'], // 0 鼠
  ['#fff5e7', '#e7cab3', '#6e5043', '#a87d73', '#f5b0b8'], // 1 牛
  ['#ffd99a', '#f2a56e', '#6e5043', '#8e5749', '#f5a59f'], // 2 虎
  ['#fff5f8', '#f3cde2', '#6e5043', '#f4a9c4', '#f7adc7'], // 3 兔
  ['#bdf7db', '#74cdb6', '#4a6258', '#d5f3ef', '#f4b4ca'], // 4 龙
  ['#eaf8c0', '#aad68c', '#53684c', '#d8f2ba', '#f5b5c4'], // 5 蛇
  ['#fde0bc', '#d4a285', '#6e5043', '#8e6d8c', '#f4adb8'], // 6 马
  ['#fff7ee', '#ebd5d2', '#6e5043', '#f5dcd4', '#f6b3c6'], // 7 羊
  ['#f7d3b4', '#d29c82', '#6e5043', '#fce6cf', '#f4a8b0'], // 8 猴
  ['#fff4b4', '#f8d27d', '#6e5043', '#f29aa4', '#f6abaa'], // 9 鸡
  ['#f7dcc0', '#dba98f', '#6e5043', '#a97b84', '#f5aebc'], // 10 狗
  ['#ffe6ee', '#f6b6c9', '#6e5043', '#e898b5', '#f59fbc'], // 11 猪
  ['#d2f7f4', '#83c8de', '#556072', '#a6e9e6', '#f4b5cd'], // 12 青鸟
  ['#f2f0ff', '#b9c6eb', '#595a74', '#e288a4', '#f5b0c7'], // 13 精卫
  ['#ffdaa8', '#f09ba2', '#6e5043', '#dc7ea2', '#f7adbb'], // 14 毕方
  ['#fff4de', '#e2c2ba', '#6e5043', '#af92c7', '#f4b1c5'], // 15 天狗
  ['#c9f4df', '#89cbb9', '#4c6763', '#6fa896', '#f4b5c8'], // 16 旋龟
  ['#ffebd9', '#f2b7a6', '#6e5043', '#fce0ca', '#f6adc2'], // 17 九尾狐
]

const accents = [
  ['#cbbaf9', '#6e5ca7'],
  ['#ffd5ad', '#9b634e'],
  ['#a7e5cd', '#43796d'],
  ['#fae39e', '#8e713e'],
  ['#b7dafc', '#4d77a1'],
  ['#f7bdd6', '#985374'],
]

// Calibrated [neckY, headTopY, neckScale] on the normalized 360x420 sprite canvas
export const PET_ANCHORS: Record<number, readonly [neckY: number, headTopY: number, neckScale: number]> = {
  0: [255, 86, 0.96],
  1: [286, 86, 1.0],
  2: [265, 82, 1.06],
  3: [275, 118, 0.94],
  4: [275, 108, 1.02],
  5: [238, 108, 1.0],
  6: [265, 86, 0.98],
  7: [265, 80, 1.08],
  8: [245, 88, 1.0],
  9: [238, 95, 0.98],
  10: [275, 80, 1.02],
  11: [255, 76, 1.06],
}

const sparkPath = 'M0 -6 Q1.2 -1.2 6 0 Q1.2 1.2 0 6 Q-1.2 1.2 -6 0 Q-1.2 -1.2 0 -6Z'

function mixCoat(base: string, accent: string, weight: number): string {
  const channels = [1, 3, 5].map(index => {
    const first = Number.parseInt(base.slice(index, index + 2), 16)
    const second = Number.parseInt(accent.slice(index, index + 2), 16)
    return Math.round(first + (second - first) * weight).toString(16).padStart(2, '0')
  })
  return '#' + channels.join('')
}

function webpPetPuppet(index: number, palette: number, stage: string, outfit: string, spriteSrc: string) {
  const guardian = stage === '守护'
  const grown = guardian || stage === '成长'
  const [neckY, headTopY, neckScale] = PET_ANCHORS[index] ?? [265, 86, 1]
  const dyNeckPct = ((neckY - 270) / 420 * 100).toFixed(2)
  const dyHeadPct = ((headTopY - 82) / 420 * 100).toFixed(2)
  const [accent] = accents[palette % accents.length] ?? accents[0]
  const hasNeckOutfit = outfit === 'scarf' || outfit === 'bow' || outfit === 'cape'
  const layer = (cls: string, key: string, dyPct: string, scale = 1) =>
    `<img class="pet-layer ${cls}" src="${petSprites[key]}" alt="" aria-hidden="true" style="--layer-dy:${dyPct}%;--layer-scale:${scale}"/>`

  const wings = guardian ? layer('puppet-wings', 'stage-wings', dyNeckPct, Math.max(1, neckScale)) : ''
  const cape = outfit === 'cape' ? layer('outfit-cape', 'outfit-cape', dyNeckPct, Math.max(1, neckScale)) : ''
  const collar = (grown && !hasNeckOutfit)
    ? layer('pet-scarf', 'outfit-scarf', dyNeckPct, neckScale)
    : outfit === 'scarf'
      ? layer('outfit-scarf', 'outfit-scarf', dyNeckPct, neckScale)
      : ''
  const frontOutfit = outfit === 'bow'
    ? layer('outfit-bow', 'outfit-bow', dyNeckPct, neckScale)
    : outfit === 'satchel'
      ? layer('outfit-satchel', 'outfit-satchel', dyNeckPct, neckScale)
      : outfit === 'cape'
        ? layer('outfit-cape-clasp', 'outfit-cape-clasp', dyNeckPct, neckScale)
        : ''
  const crown = guardian ? layer('stage-crown', 'stage-crown', dyHeadPct, 1) : ''
  const aura = guardian ? `<div class="guardian-aura" style="--aura-accent:${accent}" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></div>` : ''

  return `<div class="pet-layered stage-${stage}" data-pet-index="${index}" data-pet-palette="${palette}" aria-hidden="true">
    <div class="puppet-whole">
      ${aura}${wings}${cape}
      <div class="puppet-head">
        <img class="pet-layer pet-base-sprite" src="${spriteSrc}" alt="" aria-hidden="true"/>
        ${crown}
        <div class="pet-expr-happy" aria-hidden="true"><span>♡</span><span>✦</span><span>♡</span></div>
        <div class="pet-expr-eat" aria-hidden="true"><span>✧</span><span>⋆</span></div>
      </div>
      <div class="puppet-paw left-paw" aria-hidden="true"></div>
      <div class="puppet-paw right-paw" aria-hidden="true"></div>
      ${collar}${frontOutfit}
    </div>
  </div>`
}

export function eggArt(): string {
  const src = petSprites['pet-egg']
  if (src) return `<img class="egg-art-img" src="${src}" alt="" aria-hidden="true"/>`
  return '✦'
}

export function petPuppet(index: number, palette: number, stage: string, outfit = 'none') {
  const spriteSrc = petSprites[`pet-${index}`]
  if (spriteSrc && petSprites['outfit-bow']) {
    return webpPetPuppet(index, palette, stage, outfit, spriteSrc)
  }

  // Fallback storybook-styled SVG for hidden mythic species (12-17) or offline preview before sprite gen
  const id = `pet-art-${++instance}`
  const [light, shade, ink, detail, cheekTint] = coats[index] ?? coats[0]
  const [accent, accentInk] = accents[palette % accents.length] ?? accents[0]
  const guardian = stage === '守护'
  const grown = guardian || stage === '成长'
  const bird = [9, 12, 13, 14].includes(index)
  const serpent = index === 5
  const tortoise = index === 16
  const sheep = index === 7
  const dragon = index === 4
  const fox = index === 17

  const coat = `url(#${id}-coat)`
  const bellyGrad = `url(#${id}-ivory)`
  const silk = `url(#${id}-silk)`
  const line = `stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`
  const softLine = `stroke="${ink}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"`
  const path = (d: string, fill = coat, stroke = true) => `<path d="${d}" fill="${fill}" ${stroke ? line : ''}/>`
  const oval = (cx: number, cy: number, rx: number, ry: number, fill: string, stroke = false) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${stroke ? line : ''}/>`
  const glint = (x: number, y: number, color: string, size = 1) =>
    `<path d="${sparkPath}" fill="${color}" transform="translate(${x} ${y}) scale(${size})"/>`
  const mirror = (part: string) => part + `<g transform="translate(200 0) scale(-1 1)">${part}</g>`
  const ear = (outer: string, inner: string, innerColor = '#f4bfd2') =>
    mirror(path(outer) + path(inner, innerColor, false))

  let head = 'M45 86Q49 48 100 48Q151 48 155 86Q165 112 148 131Q132 146 100 146Q68 146 52 131Q35 112 45 86Z'
  let ears = ''
  let crest = ''
  let tail = ''
  let pattern = ''
  let muzzle = ''
  let eyeY = 99
  const eyeX = 76
  let mouthY = 120

  switch (index) {
    case 15:
      ears = ear('M59 69Q34 55 26 75Q17 97 29 116Q38 126 47 113L59 86Z', 'M44 74Q30 74 29 96Q31 108 37 102Z', detail)
      tail = path('M137 183Q171 194 182 173Q189 160 177 154Q168 174 141 167Z', coat)
      pattern = path('M118 59Q148 65 154 95Q146 111 125 106Q111 93 118 59Z', detail, false)
      muzzle = oval(100, 118, 25, 14, bellyGrad) + oval(100, 113, 5.5, 3.8, ink)
      crest = path('M77 56Q92 31 103 48Q114 40 123 59Q110 54 95 60Z', silk)
      mouthY = 123
      break
    case 16:
      head = 'M58 88Q64 56 100 56Q136 56 142 88Q152 110 137 125Q122 138 100 138Q78 138 63 125Q48 110 58 88Z'
      tail = oval(100, 168, 62, 34, detail, true) +
        path('M44 169Q52 137 100 136Q148 137 156 169Q138 191 100 193Q62 191 44 169Z', coat) +
        `<path d="M58 156L76 177L100 186L124 177L142 156M76 177L86 150L114 150L124 177" fill="none" ${softLine}/>`
      pattern = path('M60 113Q78 107 100 117Q122 107 140 113Q132 134 100 136Q68 134 60 113Z', bellyGrad, false)
      eyeY = 96
      mouthY = 117
      break
    case 17:
      ears = ear('M47 85Q30 48 37 23Q61 29 79 62L78 78Z', 'M49 73Q40 50 42 35Q56 42 66 66Z', detail)
      head = 'M46 82Q58 51 100 52Q142 51 154 82L164 102L152 115Q141 139 100 143Q59 139 48 115L36 102Z'
      tail = Array.from({ length: 9 }, (_, i) => {
        const tilt = -64 + i * 16
        return `<g transform="rotate(${tilt} 106 184)">${path('M104 186Q87 166 95 135Q102 115 117 110Q131 133 122 155Q119 177 109 187Z')}${path('M95 136Q104 115 117 110Q127 125 125 140Q111 136 109 146Q103 135 95 136Z', bellyGrad, false)}</g>`
      }).join('')
      pattern = path('M46 105Q65 100 81 109L100 117L119 109Q135 100 154 105L143 125Q127 142 100 142Q73 142 57 125Z', bellyGrad, false)
      muzzle = oval(100, 114, 4.5, 3.2, ink)
      break
    default:
      head = 'M50 82Q59 52 100 52Q141 52 150 82Q160 107 146 125Q131 141 100 141Q69 141 54 125Q40 107 50 82Z'
      crest = ({
        12: path('M89 56Q67 39 76 28Q89 34 99 45Q95 28 104 18Q117 28 113 47Q127 34 135 42Q131 52 117 57Z', silk),
        13: path('M80 61Q86 36 105 39L129 41Q119 53 108 56L117 59Z', detail),
        14: path('M87 58Q78 44 95 34L100 19Q105 29 108 31L123 19Q126 44 110 57Z', detail),
      })[index] ?? ''
      tail = path('M137 183Q169 158 177 124Q191 136 180 154Q189 149 193 153Q185 172 162 184Z', silk)
      pattern = path('M54 110Q70 95 100 104Q130 95 146 110Q136 137 100 139Q64 137 54 110Z', bellyGrad, false)
      muzzle = path('M90 111Q100 106 110 111Q106 121 100 123Q94 121 90 111Z', '#f9be82') +
        `<path d="M93 114Q100 117 107 114" fill="none" ${softLine}/>`
  }

  const eyeOpen = mirror(`
    <g transform="translate(${eyeX} ${eyeY})">
      <ellipse cx="0" cy="0" rx="${grown ? 7.6 : 8.6}" ry="${grown ? 9.6 : 10.6}" fill="url(#${id}-eye)"/>
      <ellipse cx="0" cy="3.8" rx="4.6" ry="3.2" fill="${detail}" opacity=".28"/>
      <circle cx="-2.4" cy="-3.4" r="3.4" fill="#fffdf6"/>
      <circle cx="2.8" cy="3.3" r="1.5" fill="#fffdf6" opacity=".88"/>
    </g>
    <path d="M${eyeX - 6} ${eyeY - 13}Q${eyeX} ${eyeY - 16} ${eyeX + 6} ${eyeY - 12}" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>
  `)
  const eyeHappy = mirror(`
    <path d="M${eyeX - 8} ${eyeY + 2}Q${eyeX} ${eyeY - 9} ${eyeX + 8} ${eyeY + 2}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
  `)
  const cheek = oval(59, 111, 9.5, 4.8, `url(#${id}-blush)`) + oval(141, 111, 9.5, 4.8, `url(#${id}-blush)`)
  const mouth = bird
    ? ''
    : `<g class="puppet-mouth"><path class="mouth-normal" d="M93 ${mouthY}Q96.5 ${mouthY + 5} 100 ${mouthY}Q103.5 ${mouthY + 5} 107 ${mouthY}" fill="none" ${softLine}/><ellipse class="mouth-eat" cx="100" cy="${mouthY + 2}" rx="5.5" ry="6.2" fill="#e67f98" opacity="0" ${softLine}/></g>`
  if (!muzzle) muzzle = oval(100, 113, 4.5, 3.2, ink)

  const body = bird
    ? 'M67 134Q45 149 51 177Q60 204 100 205Q140 204 149 177Q155 149 133 134Z'
    : sheep
      ? 'M66 138Q52 134 49 152Q40 166 52 179Q54 195 70 194Q79 209 96 203Q112 211 125 198Q142 200 148 184Q161 175 149 159Q150 138 134 138Z'
      : 'M65 137Q51 154 55 177Q60 201 100 202Q140 201 145 177Q149 154 135 137Z'

  const feet = serpent
    ? ''
    : bird
      ? `<g class="puppet-feet">${(index === 14 ? [100] : [79, 121]).map(x => `<g transform="translate(${x} 0)">${path('M-4 194L-6 204Q-14 205-12 210L-3 209L0 213L4 209L12 210Q14 205 6 203L4 194Z', '#f4be84')}</g>`).join('')}</g>`
      : `<g class="puppet-feet">${mirror(path('M78 184Q93 190 89 204Q83 215 65 212Q52 210 55 203Q58 191 78 184Z') + oval(71, 206, 8.5, 3.6, bellyGrad))}</g>`

  const paw = bird
    ? path('M64 143Q46 144 37 156Q35 168 48 175Q58 177 68 159Z') + `<path d="M44 159Q50 161 55 157" fill="none" ${softLine}/>`
    : path('M66 143Q54 143 49 157Q43 175 56 179Q68 181 74 161Q78 149 66 143Z') + oval(58, 166, 5.5, 7.5, bellyGrad)

  const limbs = serpent ? '' : `<g class="puppet-limbs"><g class="puppet-paw left-paw">${paw}</g><g transform="translate(200 0) scale(-1 1)"><g class="puppet-paw right-paw">${paw}</g></g></g>`
  const wings = guardian || dragon ? `<g class="puppet-wings">${mirror(path('M69 152Q46 130 19 134Q26 144 25 157L44 163L37 173Q54 180 69 167Z', silk) + `<path d="M33 147Q48 149 58 158" fill="none" ${softLine}/>`)}</g>` : ''
  const hasNeckOutfit = outfit === 'scarf' || outfit === 'bow' || outfit === 'cape'
  const cape = outfit === 'cape' ? `<g class="outfit-cape">${path('M64 137Q46 150 35 205Q68 209 100 214Q132 209 165 205Q154 150 136 137Z', '#a1a6de')}<path d="M41 198Q66 198 81 205M119 205Q144 198 159 198" fill="none" ${softLine}/>${glint(52, 180, '#fff2bf')}${glint(148, 180, '#fff2bf')}</g>` : ''
  const collar = (grown && !hasNeckOutfit) || outfit === 'scarf'
    ? `<g class="${outfit === 'scarf' ? 'outfit-scarf' : 'pet-scarf'}">${path('M69 138Q100 150 131 138L128 152Q100 163 72 152Z', silk)}${path('M117 151L136 178L121 175L110 155Z', silk)}${glint(90, 148, '#fff7d4', 0.65)}</g>`
    : ''
  const accessory = outfit === 'bow'
    ? `<g class="outfit-bow">${path('M96 148Q77 134 71 143Q65 153 73 159L96 153ZM104 148Q123 134 129 143Q135 153 127 159L104 153Z', '#f4a9c6')}${oval(100, 150, 5.5, 5.5, '#ffd7e5', true)}</g>`
    : outfit === 'satchel'
      ? `<g class="outfit-satchel"><path d="M72 143L136 182" fill="none" ${line}/>${path('M118 167H144Q148 168 149 174V189Q148 195 142 195H122Q116 194 116 188V173Z', '#efc48f')}<path d="M117 176Q132 186 149 176" fill="none" ${softLine}/>${glint(133, 181, '#fff5c8', 0.68)}</g>`
      : outfit === 'cape'
        ? `<g>${oval(100, 146, 6.5, 5.5, '#f6d792', true)}</g>`
        : ''
  const guardianFrame = guardian ? `<g class="guardian-aura"><ellipse cx="100" cy="40" rx="34" ry="8.5" fill="none" stroke="#e4bc74" stroke-width="2.5" opacity=".88"/>${glint(36, 48, '#e3b86e', 0.85)}${glint(163, 56, '#e3b86e', 1.1)}${glint(168, 92, accent, 0.72)}</g>` : ''
  const crown = guardian ? `<g>${path('M87 50L83 38L93 43L100 32L107 43L117 38L113 50Q100 54 87 50Z', '#ffe4a8')}${glint(100, 44, accentInk, 0.58)}</g>` : ''
  const bellyMark = serpent || tortoise ? '' : path(body) + (fox ? path('M82 142Q100 156 118 142Q125 168 100 185Q75 168 82 142Z', bellyGrad, false) : oval(100, 173, 27, 22, bellyGrad))

  return `<svg class="puppet-svg" viewBox="0 0 200 230" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-coat" x1="0" y1="0" x2=".15" y2="1"><stop stop-color="${mixCoat(light, accent, 0.08)}"/><stop offset="1" stop-color="${mixCoat(shade, accent, 0.18)}"/></linearGradient>
      <linearGradient id="${id}-ivory" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#fffef6"/><stop offset="1" stop-color="#f7e4da"/></linearGradient>
      <linearGradient id="${id}-silk" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#fff6ea"/><stop offset="1" stop-color="${accent}"/></linearGradient>
      <radialGradient id="${id}-eye" cx="45%" cy="35%" r="75%"><stop stop-color="#483656"/><stop offset="1" stop-color="#291d33"/></radialGradient>
      <radialGradient id="${id}-blush"><stop stop-color="${cheekTint}" stop-opacity=".75"/><stop offset="1" stop-color="${cheekTint}" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="puppet-whole">${guardianFrame}<g class="puppet-tail">${tail}</g>${cape}${wings}${feet}${bellyMark}${limbs}<g class="puppet-head">${ears}${path(head)}${pattern}${crest}<g class="puppet-eyes"><g class="eyes-open">${eyeOpen}</g><g class="eyes-happy" opacity="0">${eyeHappy}</g></g>${cheek}${muzzle}${mouth}${crown}</g>${collar}${accessory}</g>
  </svg>`
}

export const cloudArt = '<svg viewBox="0 0 110 75" aria-hidden="true"><path d="M20 62C-5 60 0 29 24 32C20 5 60-3 68 24C92 11 111 32 100 47C120 66 81 72 63 66C45 76 27 73 20 62" fill="#fffafd" stroke="#d4d8ed" stroke-width="2"/><path d="M23 43Q28 30 39 34M44 22Q55 17 61 29" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>'
