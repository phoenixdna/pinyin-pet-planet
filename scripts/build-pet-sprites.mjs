import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Resvg } from '@resvg/resvg-js'

const root = resolve(import.meta.dirname, '..')
const petsDir = resolve(root, 'assets/pets')
mkdirSync(petsDir, { recursive: true })

const ink = '#6e5043'

// 720x840 (2x of 360x420) base anchor around neck y=540 (270 at 1x), center x=360 (180 at 1x)
const accessorySvgs = {
  'outfit-scarf': `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="840" viewBox="0 0 720 840">
    <defs>
      <linearGradient id="sc1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e3d8fb"/><stop offset="55%" stop-color="#c6b4f3"/><stop offset="100%" stop-color="#a894df"/></linearGradient>
      <linearGradient id="sc2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2ecff"/><stop offset="100%" stop-color="#bfaee8"/></linearGradient>
    </defs>
    <!-- hanging tail -->
    <path d="M405 566 L462 668 Q440 676 416 664 L378 576 Z" fill="url(#sc1)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M426 654 L440 676 M442 658 L455 674" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
    <!-- wrapped neck band -->
    <path d="M254 522 Q360 568 466 522 Q474 544 456 568 Q360 606 264 568 Q246 544 254 522 Z" fill="url(#sc2)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M276 546 Q360 582 444 546" fill="none" stroke="#fff7eb" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>
    <!-- star pin -->
    <path d="M326 552 L331 563 L343 565 L334 573 L336 585 L326 579 L316 585 L318 573 L309 565 L321 563 Z" fill="#ffe49e" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
  </svg>`,

  'outfit-bow': `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="840" viewBox="0 0 720 840">
    <defs>
      <linearGradient id="bw1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd9e6"/><stop offset="60%" stop-color="#f5a9c4"/><stop offset="100%" stop-color="#e388a9"/></linearGradient>
      <radialGradient id="bwc" cx="40%" cy="35%" r="70%"><stop offset="0%" stop-color="#fff4da"/><stop offset="100%" stop-color="#f7c57c"/></radialGradient>
    </defs>
    <!-- ribbon tails -->
    <path d="M342 562 L308 614 Q326 616 342 602 L354 566 Z" fill="#ec96b6" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M378 562 L412 614 Q394 616 378 602 L366 566 Z" fill="#ec96b6" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>
    <!-- left & right loops -->
    <path d="M346 544 Q276 494 260 534 Q248 576 284 590 Q318 588 346 560 Z" fill="url(#bw1)" stroke="${ink}" stroke-width="5.2" stroke-linejoin="round"/>
    <path d="M374 544 Q444 494 460 534 Q472 576 436 590 Q402 588 374 560 Z" fill="url(#bw1)" stroke="${ink}" stroke-width="5.2" stroke-linejoin="round"/>
    <path d="M292 544 Q316 548 334 552 M428 544 Q404 548 386 552" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" opacity=".6"/>
    <!-- center knot -->
    <ellipse cx="360" cy="552" rx="20" ry="18" fill="url(#bwc)" stroke="${ink}" stroke-width="4.8"/>
    <circle cx="354" cy="546" r="5" fill="#fffdf6" opacity=".85"/>
  </svg>`,

  'outfit-satchel': `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="840" viewBox="0 0 720 840">
    <defs>
      <linearGradient id="st1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f9dcad"/><stop offset="100%" stop-color="#dda968"/></linearGradient>
    </defs>
    <!-- strap -->
    <path d="M262 536 Q356 606 446 664" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
    <path d="M262 536 Q356 606 446 664" fill="none" stroke="#e4b57b" stroke-width="8" stroke-linecap="round"/>
    <!-- pouch body -->
    <rect x="394" y="618" width="96" height="86" rx="24" fill="url(#st1)" stroke="${ink}" stroke-width="5.2"/>
    <!-- flap -->
    <path d="M394 638 Q442 674 490 638 L490 626 Q490 618 474 618 L410 618 Q394 618 394 626 Z" fill="#f2ca8f" stroke="${ink}" stroke-width="4.5"/>
    <!-- star clasp -->
    <path d="M442 650 L446 660 L457 661 L449 668 L451 679 L442 673 L433 679 L435 668 L427 661 L438 660 Z" fill="#fff3be" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/>
  </svg>`,

  'outfit-cape': `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="840" viewBox="0 0 720 840">
    <defs>
      <linearGradient id="cp1" x1="0" y1="0" x2=".2" y2="1"><stop offset="0%" stop-color="#b9beec"/><stop offset="65%" stop-color="#929ad8"/><stop offset="100%" stop-color="#767ec4"/></linearGradient>
    </defs>
    <path d="M248 534 Q186 610 156 754 Q256 774 360 778 Q464 774 564 754 Q534 610 472 534 Q360 564 248 534 Z" fill="url(#cp1)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M170 738 Q254 756 320 758 M400 758 Q466 756 550 738" fill="none" stroke="#fff3c8" stroke-width="4" stroke-linecap="round" opacity=".85"/>
    <path d="M214 680 L218 690 L228 692 L220 699 L222 709 L214 704 L206 709 L208 699 L200 692 L210 690 Z" fill="#ffeaa8"/>
    <path d="M506 680 L510 690 L520 692 L512 699 L514 709 L506 704 L498 709 L500 699 L492 692 L502 690 Z" fill="#ffeaa8"/>
  </svg>`,

  'outfit-cape-clasp': `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="840" viewBox="0 0 720 840">
    <path d="M262 532 Q360 562 458 532" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
    <path d="M262 532 Q360 562 458 532" fill="none" stroke="#f2cf84" stroke-width="3" stroke-linecap="round"/>
    <circle cx="360" cy="548" r="19" fill="#ffe194" stroke="${ink}" stroke-width="4.5"/>
    <path d="M360 536 L363 544 L372 545 L365 551 L367 560 L360 555 L353 560 L355 551 L348 545 L357 544 Z" fill="#fffbe8"/>
  </svg>`,

  'stage-wings': `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="840" viewBox="0 0 720 840">
    <defs>
      <linearGradient id="wg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8ef"/><stop offset="55%" stop-color="#dfd2fb"/><stop offset="100%" stop-color="#b9c8f4"/></linearGradient>
    </defs>
    <!-- left wing -->
    <path d="M250 534 Q164 468 78 486 Q100 526 98 566 L154 584 L126 620 Q186 644 250 598 Z" fill="url(#wg1)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M126 534 Q178 542 222 568 M158 584 Q196 588 228 588" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    <!-- right wing -->
    <g transform="translate(720 0) scale(-1 1)">
      <path d="M250 534 Q164 468 78 486 Q100 526 98 566 L154 584 L126 620 Q186 644 250 598 Z" fill="url(#wg1)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M126 534 Q178 542 222 568 M158 584 Q196 588 228 588" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    </g>
  </svg>`,

  'stage-crown': `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="840" viewBox="0 0 720 840">
    <defs>
      <linearGradient id="cr1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff1bb"/><stop offset="100%" stop-color="#f3c56d"/></linearGradient>
    </defs>
    <!-- floating halo -->
    <ellipse cx="360" cy="112" rx="112" ry="26" fill="none" stroke="#ebbf6a" stroke-width="7.5" opacity=".9"/>
    <ellipse cx="360" cy="112" rx="112" ry="26" fill="none" stroke="#fff9df" stroke-width="2.5" opacity=".75"/>
    <!-- tiara crown -->
    <path d="M300 164 L286 108 L328 134 L360 92 L392 134 L434 108 L420 164 Q360 178 300 164 Z" fill="url(#cr1)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M360 124 L365 135 L376 137 L368 144 L370 155 L360 149 L350 155 L352 144 L344 137 L355 135 Z" fill="#b79ef2" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
  </svg>`,

  'pet-egg': `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="420" viewBox="0 0 360 420">
    <defs>
      <radialGradient id="eg1" cx="38%" cy="30%" r="72%"><stop offset="0%" stop-color="#fffdf8"/><stop offset="55%" stop-color="#efe3fc"/><stop offset="100%" stop-color="#d4bdf2"/></radialGradient>
    </defs>
    <path d="M180 62 C112 62 68 168 68 250 C68 324 116 372 180 372 C244 372 292 324 292 250 C292 168 248 62 180 62 Z" fill="url(#eg1)" stroke="${ink}" stroke-width="4.5"/>
    <path d="M98 248 Q138 220 180 246 Q222 272 262 242" fill="none" stroke="#ffe5a3" stroke-width="7" stroke-linecap="round" opacity=".8"/>
    <path d="M108 188 Q144 166 184 186 Q224 206 254 184" fill="none" stroke="#f7c2da" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    <path d="M180 126 L185 138 L198 140 L188 148 L190 160 L180 154 L170 160 L172 148 L162 140 L175 138 Z" fill="#ffe394" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="132" cy="296" r="8" fill="#ffe7a8" opacity=".85"/>
    <circle cx="228" cy="292" r="6" fill="#ffd1e3" opacity=".85"/>
  </svg>`
}

for (const [name, svg] of Object.entries(accessorySvgs)) {
  const png = new Resvg(svg).render().asPng()
  writeFileSync(resolve(petsDir, `${name}.png`), png)
}

// Texture & downsample to crisp 360x420 transparent WebP via Python PIL
execFileSync('py', ['-3.11', resolve(root, 'scripts/texture-accessories.py')], { stdio: 'inherit' })

// Generate src/pet-sprites.ts embedding all available WebPs (pet-0..17 + accessories)
const files = readdirSync(petsDir).filter(f => f.endsWith('.webp')).sort()
const entries = files.map(f => {
  const key = f.replace(/\.webp$/, '')
  const b64 = readFileSync(resolve(petsDir, f)).toString('base64')
  return `  ${JSON.stringify(key)}: 'data:image/webp;base64,${b64}'`
})

writeFileSync(
  resolve(root, 'src/pet-sprites.ts'),
  `// Auto-generated by scripts/build-pet-sprites.mjs from assets/pets/*.webp\nexport const petSprites: Record<string, string> = {\n${entries.join(',\n')}\n}\n`,
  'utf8',
)
console.log(`已生成 src/pet-sprites.ts，包含 ${files.length} 个 WebP 图层`)
