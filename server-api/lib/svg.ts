// Yer tutucu görsel üreticisi: ürün ve sahne görsellerini SVG olarak çizer.
// Hedef sitenin fotoğrafları kullanılmaz; her görsel ürün verisindeki renk ve biçimden üretilir.
import type { Product, ProductPalette, ProductShape } from '../../types'

const CARD_BG = '#f7f6f3'
const OUTLINE = '#2a2a2a'

const esc = (value: string): string => value.replace(/[<>&"]/g, (ch) => `&#${ch.charCodeAt(0)};`)

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Rengi açar (+) veya koyulaştırır (-): shade('#336699', -0.2) */
function shade(hex: string, amount: number): string {
  const n = Number.parseInt(hex.slice(1), 16)
  const mix = (c: number): number => Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)
  const r = mix((n >> 16) & 255)
  const g = mix((n >> 8) & 255)
  const b = mix(n & 255)
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

function patternDefs(id: string, palette: ProductPalette): string {
  if (palette.pattern === 'checker') {
    return `<pattern id="${id}" width="44" height="44" patternUnits="userSpaceOnUse">
      <rect width="44" height="44" fill="${palette.secondary}"/>
      <rect width="22" height="22" fill="${palette.primary}"/><rect x="22" y="22" width="22" height="22" fill="${palette.primary}"/>
    </pattern>`
  }
  if (palette.pattern === 'stripe') {
    return `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse">
      <rect width="40" height="40" fill="${palette.primary}"/><rect y="26" width="40" height="10" fill="${palette.secondary}"/>
    </pattern>`
  }
  return ''
}

const fillFor = (id: string, palette: ProductPalette): string => (palette.pattern === 'plain' ? palette.primary : `url(#${id})`)

// ------------------------------------------------------------------ ürün çizimleri
// Her çizim 800×1000 tuvalin ortasına yerleştirilir.

function sole(palette: ProductPalette, x = 40, width = 640, y = 330): string {
  const foxing = palette.primary === '#f4f4f0' ? '#1d1d1d' : shade(palette.primary, -0.1)
  return `<rect x="${x}" y="${y}" width="${width}" height="64" rx="24" fill="${palette.sole}" stroke="${OUTLINE}" stroke-width="5"/>
    <path d="M${x + 14} ${y + 22} H${x + width - 14}" stroke="${foxing}" stroke-width="7" stroke-linecap="round"/>
    <path d="M${x + 20} ${y + 52} H${x + width - 20}" stroke="${shade(palette.sole, -0.25)}" stroke-width="5" stroke-dasharray="14 10"/>`
}

function eyelets(points: Array<[number, number]>, color: string): string {
  return points
    .map(([cx, cy], i) => {
      const lace = i < points.length - 1 ? `<path d="M${cx} ${cy} L${points[i + 1][0] - 6} ${points[i + 1][1] + 16}" stroke="${color}" stroke-width="9" stroke-linecap="round"/>` : ''
      return `${lace}<circle cx="${cx}" cy="${cy}" r="7" fill="#f4f1ea" stroke="${OUTLINE}" stroke-width="3"/>`
    })
    .join('')
}

function shoe(kind: 'low' | 'high' | 'slip', fill: string, palette: ProductPalette): string {
  const accent = palette.secondary
  const upper =
    kind === 'high'
      ? 'M60 334 C40 330 38 290 80 272 C150 246 220 232 290 214 L330 120 C340 60 380 38 430 36 L600 30 C640 30 664 52 664 100 L672 334 Z'
      : 'M60 334 C40 330 38 290 80 272 C150 246 220 232 290 214 C330 206 360 196 400 196 C460 198 520 190 580 176 C628 166 664 188 668 232 L672 334 Z'
  const toe = '<path d="M60 334 C40 330 38 290 80 272 C110 260 150 250 186 242 C200 280 198 312 186 334 Z" fill="' + shade(palette.primary, -0.12) + '" stroke="' + OUTLINE + '" stroke-width="5"/>'
  const laceColor = palette.primary === '#f4f4f0' ? '#1d1d1d' : '#f4f1ea'
  const laces =
    kind === 'slip'
      ? `<path d="M260 224 L300 292 L340 214" fill="none" stroke="${shade(palette.primary, -0.35)}" stroke-width="8" stroke-linejoin="round"/>`
      : kind === 'high'
        ? eyelets([[300, 226], [318, 186], [334, 146], [350, 106], [368, 70]], laceColor)
        : eyelets([[256, 236], [290, 226], [324, 216], [358, 206]], laceColor)
  const collar =
    kind === 'high'
      ? `<path d="M430 36 L600 30 C640 30 664 52 664 100" fill="none" stroke="${accent}" stroke-width="16" stroke-linecap="round"/>
         <rect x="520" y="120" width="60" height="96" rx="8" fill="${accent}" stroke="${OUTLINE}" stroke-width="4"/><path d="M532 140 H568 M532 160 H568" stroke="${palette.primary}" stroke-width="5"/>`
      : `<path d="M400 196 C460 198 520 190 580 176 C628 166 664 188 668 232" fill="none" stroke="${accent}" stroke-width="14" stroke-linecap="round"/>`
  const panel = `<path d="M200 292 C320 280 460 268 660 262" fill="none" stroke="${shade(palette.primary, -0.3)}" stroke-width="4" stroke-dasharray="10 8"/>`
  const heelTab = `<rect x="636" y="${kind === 'high' ? 230 : 250}" width="34" height="74" rx="6" fill="${accent}" stroke="${OUTLINE}" stroke-width="4"/>
    <rect x="644" y="${kind === 'high' ? 252 : 272}" width="18" height="28" fill="${palette.primary}"/>`
  return `<path d="${upper}" fill="${fill}" stroke="${OUTLINE}" stroke-width="6" stroke-linejoin="round"/>${toe}${panel}${collar}${laces}${heelTab}${sole(palette)}`
}

function mule(fill: string, palette: ProductPalette): string {
  return `${sole(palette)}
    <path d="M60 334 C40 330 38 290 80 272 C150 246 230 226 320 214 C380 208 420 222 440 262 L452 334 Z" fill="${fill}" stroke="${OUTLINE}" stroke-width="6"/>
    <path d="M452 334 L452 310 C520 306 600 306 672 314 L672 334 Z" fill="${shade(palette.sole, -0.08)}" stroke="${OUTLINE}" stroke-width="4"/>
    <path d="M90 300 C200 280 320 262 430 270" fill="none" stroke="${palette.secondary}" stroke-width="8"/>`
}

function sandal(fill: string, palette: ProductPalette): string {
  return `<rect x="40" y="330" width="640" height="46" rx="22" fill="${palette.sole}" stroke="${OUTLINE}" stroke-width="5"/>
    <rect x="52" y="312" width="616" height="26" rx="13" fill="${shade(palette.primary, 0.35)}" stroke="${OUTLINE}" stroke-width="4"/>
    ${[150, 300, 470]
      .map((x) => `<path d="M${x - 50} 316 C${x - 40} 230 ${x + 40} 230 ${x + 50} 316" fill="none" stroke="${OUTLINE}" stroke-width="40" stroke-linecap="round"/>
        <path d="M${x - 50} 316 C${x - 40} 230 ${x + 40} 230 ${x + 50} 316" fill="none" stroke="${fill}" stroke-width="30" stroke-linecap="round"/>`)
      .join('')}`
}

function tee(fill: string, palette: ProductPalette, back: boolean): string {
  const body = 'M240 120 L330 86 C360 120 440 120 470 86 L560 120 L660 230 L590 300 L560 270 L560 640 L240 640 L240 270 L210 300 L140 230 Z'
  const graphic = back
    ? ''
    : `<rect x="345" y="230" width="110" height="110" rx="10" fill="${palette.secondary}"/>
       <path d="M370 320 L400 254 L430 320 Z" fill="${palette.primary}"/><circle cx="400" cy="290" r="10" fill="${palette.secondary}"/>`
  return `<path d="${body}" fill="${fill}" stroke="${OUTLINE}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M330 86 C360 130 440 130 470 86" fill="none" stroke="${shade(palette.primary, -0.25)}" stroke-width="10"/>${graphic}`
}

function hoodie(fill: string, palette: ProductPalette, back: boolean): string {
  const body = 'M250 150 L330 120 L470 120 L550 150 L650 300 L660 600 L590 600 L580 330 L560 330 L560 660 L240 660 L240 330 L220 330 L210 600 L140 600 L150 300 Z'
  const hood = `<path d="M320 130 C300 40 500 40 480 130 C450 160 350 160 320 130 Z" fill="${shade(palette.primary, -0.1)}" stroke="${OUTLINE}" stroke-width="6"/>`
  const front = back
    ? ''
    : `<path d="M300 500 H500 L530 600 H270 Z" fill="${shade(palette.primary, -0.12)}" stroke="${OUTLINE}" stroke-width="5"/>
       <path d="M370 150 V230 M430 150 V230" stroke="${palette.secondary}" stroke-width="7" stroke-linecap="round"/>`
  return `<path d="${body}" fill="${fill}" stroke="${OUTLINE}" stroke-width="6" stroke-linejoin="round"/>${hood}${front}
    <rect x="240" y="630" width="320" height="34" fill="${shade(palette.primary, -0.2)}" stroke="${OUTLINE}" stroke-width="5"/>`
}

function pants(fill: string, palette: ProductPalette, short: boolean): string {
  const bottom = short ? 440 : 760
  return `<path d="M250 100 H550 L580 ${bottom} H430 L400 300 L370 ${bottom} H220 Z" fill="${fill}" stroke="${OUTLINE}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="250" y="100" width="300" height="44" fill="${shade(palette.primary, -0.18)}" stroke="${OUTLINE}" stroke-width="5"/>
    <path d="M270 150 C300 200 330 200 350 150 M450 150 C470 200 500 200 530 150" fill="none" stroke="${OUTLINE}" stroke-width="4"/>
    <path d="M400 144 V290" stroke="${OUTLINE}" stroke-width="4"/>
    <path d="M232 ${bottom - 30} H368 M432 ${bottom - 30} H568" stroke="${palette.secondary}" stroke-width="6"/>`
}

function jacket(fill: string, palette: ProductPalette): string {
  return `<path d="M250 140 L340 110 L460 110 L550 140 L650 290 L660 640 L590 640 L580 330 L560 330 L560 680 L240 680 L240 330 L220 330 L210 640 L140 640 L150 290 Z" fill="${fill}" stroke="${OUTLINE}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M340 110 L400 190 L460 110" fill="${shade(palette.primary, -0.2)}" stroke="${OUTLINE}" stroke-width="5"/>
    <path d="M400 190 V680" stroke="${palette.secondary}" stroke-width="8"/>
    ${[300, 420, 540].map((y) => `<path d="M244 ${y} H556" stroke="${shade(palette.primary, -0.25)}" stroke-width="4"/>`).join('')}
    <rect x="270" y="470" width="90" height="16" fill="${shade(palette.primary, -0.3)}"/><rect x="440" y="470" width="90" height="16" fill="${shade(palette.primary, -0.3)}"/>`
}

function backpack(fill: string, palette: ProductPalette): string {
  return `<path d="M330 150 C330 90 470 90 470 150" fill="none" stroke="${OUTLINE}" stroke-width="22"/>
    <rect x="220" y="140" width="360" height="560" rx="70" fill="${fill}" stroke="${OUTLINE}" stroke-width="6"/>
    <rect x="270" y="420" width="260" height="220" rx="36" fill="${shade(palette.primary, -0.15)}" stroke="${OUTLINE}" stroke-width="5"/>
    <path d="M290 470 H510" stroke="${palette.secondary}" stroke-width="7" stroke-dasharray="16 10"/>
    <rect x="360" y="250" width="80" height="34" rx="6" fill="${palette.secondary}"/>`
}

function bag(fill: string, palette: ProductPalette, tote: boolean): string {
  if (tote) {
    return `<path d="M310 300 C310 150 490 150 490 300" fill="none" stroke="${OUTLINE}" stroke-width="20"/>
      <path d="M200 300 H600 L570 720 H230 Z" fill="${fill}" stroke="${OUTLINE}" stroke-width="6" stroke-linejoin="round"/>
      <rect x="340" y="440" width="120" height="120" rx="8" fill="${palette.secondary}"/>`
  }
  return `<path d="M140 380 C300 300 500 300 660 380" fill="none" stroke="${OUTLINE}" stroke-width="18"/>
    <rect x="220" y="360" width="360" height="220" rx="100" fill="${fill}" stroke="${OUTLINE}" stroke-width="6"/>
    <path d="M250 430 H550" stroke="${OUTLINE}" stroke-width="5"/><rect x="380" y="470" width="40" height="40" rx="6" fill="${palette.secondary}"/>`
}

function cap(fill: string, palette: ProductPalette): string {
  return `<path d="M200 470 C200 250 600 250 600 470 Z" fill="${fill}" stroke="${OUTLINE}" stroke-width="6"/>
    <path d="M560 450 C640 450 700 480 720 520 L560 520 Z" fill="${shade(palette.primary, -0.2)}" stroke="${OUTLINE}" stroke-width="6"/>
    <rect x="200" y="460" width="400" height="40" fill="${shade(palette.primary, -0.1)}" stroke="${OUTLINE}" stroke-width="5"/>
    <circle cx="400" cy="306" r="14" fill="${palette.secondary}" stroke="${OUTLINE}" stroke-width="4"/>
    <rect x="340" y="360" width="120" height="50" rx="8" fill="${palette.secondary}"/>`
}

function beanie(fill: string, palette: ProductPalette, pompom: boolean): string {
  return `${pompom ? `<circle cx="400" cy="230" r="60" fill="${palette.secondary}" stroke="${OUTLINE}" stroke-width="5"/>` : ''}
    <path d="M220 560 C220 260 580 260 580 560 Z" fill="${fill}" stroke="${OUTLINE}" stroke-width="6"/>
    ${[[290, 380], [340, 330], [400, 316], [460, 330], [510, 380]].map(([x, top]) => `<path d="M${x} ${top} V540" stroke="${shade(palette.primary, -0.2)}" stroke-width="4"/>`).join('')}
    <rect x="200" y="520" width="400" height="130" rx="20" fill="${shade(palette.primary, -0.12)}" stroke="${OUTLINE}" stroke-width="6"/>
    <rect x="350" y="560" width="100" height="44" rx="6" fill="${palette.secondary}"/>`
}

function socks(fill: string, palette: ProductPalette): string {
  const sock = (x: number): string => `<path d="M${x} 180 H${x + 150} V560 C${x + 150} 640 ${x + 110} 680 ${x + 40} 680 H${x - 60} C${x - 110} 680 ${x - 110} 600 ${x - 60} 590 L${x} 560 Z" fill="${fill}" stroke="${OUTLINE}" stroke-width="6"/>
    <rect x="${x}" y="180" width="150" height="70" fill="${palette.secondary}" stroke="${OUTLINE}" stroke-width="5"/>
    <path d="M${x} 280 H${x + 150} M${x} 300 H${x + 150}" stroke="${palette.secondary}" stroke-width="8"/>`
  return `${sock(260)}${sock(470)}`
}

function belt(fill: string, palette: ProductPalette): string {
  return `<ellipse cx="400" cy="500" rx="300" ry="150" fill="none" stroke="${OUTLINE}" stroke-width="66"/>
    <ellipse cx="400" cy="500" rx="300" ry="150" fill="none" stroke="${fill}" stroke-width="54"/>
    <rect x="610" y="440" width="90" height="120" rx="12" fill="none" stroke="#9a9a9a" stroke-width="16"/>
    <path d="M150 470 C200 420 260 400 320 392" stroke="${palette.secondary}" stroke-width="6" stroke-dasharray="12 10" fill="none"/>`
}

function drawShape(shape: ProductShape, fill: string, palette: ProductPalette, name: string, back = false): string {
  switch (shape) {
    case 'low':
    case 'high':
    case 'slip':
      return shoe(shape, fill, palette)
    case 'mule':
      return mule(fill, palette)
    case 'sandal':
      return sandal(fill, palette)
    case 'tee':
      return tee(fill, palette, back)
    case 'hoodie':
      return hoodie(fill, palette, back)
    case 'pants':
      return pants(fill, palette, false)
    case 'shorts':
      return pants(fill, palette, true)
    case 'jacket':
      return jacket(fill, palette)
    case 'backpack':
      return backpack(fill, palette)
    case 'bag':
      return bag(fill, palette, name.includes('Tote'))
    case 'cap':
      return cap(fill, palette)
    case 'beanie':
      return beanie(fill, palette, name.includes('Ponpon'))
    case 'socks':
      return socks(fill, palette)
    case 'belt':
      return belt(fill, palette)
  }
}

const isFootwear = (shape: ProductShape): boolean => ['low', 'high', 'slip', 'mule', 'sandal'].includes(shape)

/** Ürün görseli: view 1 = yan görünüm, 2 = karşı taraf / sırt, 3 = yakın plan, 4 = çift / detay */
export function productSvg(product: Product, view: number): string {
  const id = `p-${product.id}`
  const fill = fillFor(id, product.palette)
  const footwear = isFootwear(product.shape)
  const art = (back = false): string => drawShape(product.shape, fill, product.palette, product.name, back)
  let content: string
  if (footwear) {
    const shoeAt = (transform: string): string => `<g transform="${transform}">${art()}</g>`
    if (view === 2) content = shoeAt('translate(760 330) scale(-1 1)')
    else if (view === 3) content = shoeAt('translate(-260 -60) scale(1.9)')
    else if (view === 4) content = shoeAt('translate(120 180) scale(0.8)') + shoeAt('translate(30 470) scale(0.8)')
    else content = shoeAt('translate(40 330)')
  } else {
    if (view === 2) content = `<g transform="translate(40 80) scale(0.9)">${art(true)}</g>`
    else if (view === 3) content = `<g transform="translate(-300 -260) scale(1.8)">${art()}</g>`
    else if (view === 4) content = `<g transform="translate(80 100) scale(0.8) rotate(-6 400 500)">${art()}</g>`
    else content = `<g transform="translate(40 60) scale(0.9)">${art()}</g>`
  }
  const shadow = footwear && view !== 3 ? '<ellipse cx="400" cy="760" rx="300" ry="22" fill="#000" opacity="0.06"/>' : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000" role="img" aria-label="${esc(product.name)} — ${esc(product.color.name)}">
  <defs>${patternDefs(id, product.palette)}</defs>
  <rect width="800" height="1000" fill="${CARD_BG}"/>${shadow}${content}
</svg>`
}

// ------------------------------------------------------------------ sahne çizimleri (banner, kategori, sporcu)

const PALETTES = [
  ['#1f2a44', '#3a6ea5', '#e3c44a'],
  ['#3f5b3a', '#8fb08a', '#f4f1ea'],
  ['#6b4a32', '#d9752b', '#f2d6b3'],
  ['#262424', '#707070', '#d51920'],
  ['#6b4c8a', '#e6a3b4', '#f7f6f3'],
  ['#b3262d', '#e98b6d', '#f4e3c3'],
  ['#2b4e59', '#6fb3b8', '#f1ede4']
]

const MOTIF_PALETTE: Record<string, number> = {
  kis: 0, kar: 0, yeni: 4, outlet: 3, kaykay: 5, bmx: 2, sorf: 6, hediye: 5, kids: 1, kareli: 3, vegan: 1, cok: 2
}

function size(key: string): [number, number] {
  if (key.startsWith('hero-')) return [1920, 900]
  if (key.startsWith('cat-')) return [640, 960]
  if (key.startsWith('athlete-')) return [560, 716]
  if (key.startsWith('gift-')) return [960, 970]
  return [1600, 700]
}

function motifOf(key: string): string {
  return Object.keys(MOTIF_PALETTE).find((motif) => key.includes(motif)) ?? ''
}

function motifLayer(motif: string, w: number, h: number, colors: string[], seed: number): string {
  const [dark, mid, light] = colors
  switch (motif) {
    case 'kis':
    case 'kar': {
      const flakes = Array.from({ length: 40 }, (_, i) => {
        const x = (seed * (i + 3) * 37) % w
        const y = (seed * (i + 7) * 53) % (h * 0.6)
        return `<circle cx="${x}" cy="${y}" r="${3 + (i % 4)}" fill="#fff" opacity="0.8"/>`
      }).join('')
      return `<path d="M0 ${h} L${w * 0.25} ${h * 0.38} L${w * 0.42} ${h * 0.62} L${w * 0.62} ${h * 0.3} L${w} ${h * 0.8} L${w} ${h} Z" fill="${mid}"/>
        <path d="M${w * 0.62} ${h * 0.3} L${w * 0.68} ${h * 0.42} L${w * 0.56} ${h * 0.42} Z M${w * 0.25} ${h * 0.38} L${w * 0.3} ${h * 0.48} L${w * 0.2} ${h * 0.48} Z" fill="#fff"/>${flakes}`
    }
    case 'sorf':
      return [0.55, 0.68, 0.82]
        .map((level, i) => `<path d="M0 ${h * level} C${w * 0.2} ${h * (level - 0.08)} ${w * 0.35} ${h * (level + 0.08)} ${w * 0.55} ${h * level} S${w * 0.85} ${h * (level - 0.06)} ${w} ${h * level} V${h} H0 Z" fill="${i === 1 ? mid : shade(mid, -0.2 * i)}" opacity="0.9"/>`)
        .join('')
    case 'kaykay':
      return `<path d="M0 ${h * 0.55} C${w * 0.25} ${h * 0.55} ${w * 0.3} ${h} ${w * 0.5} ${h} C${w * 0.7} ${h} ${w * 0.75} ${h * 0.55} ${w} ${h * 0.55} V${h} H0 Z" fill="${shade(light, -0.15)}"/>
        <path d="M0 ${h * 0.55} H${w * 0.12}" stroke="${dark}" stroke-width="12"/><path d="M${w * 0.88} ${h * 0.55} H${w}" stroke="${dark}" stroke-width="12"/>`
    case 'bmx':
      return `<path d="M0 ${h * 0.75} C${w * 0.15} ${h * 0.5} ${w * 0.3} ${h * 0.5} ${w * 0.4} ${h * 0.75} C${w * 0.55} ${h * 0.45} ${w * 0.75} ${h * 0.45} ${w} ${h * 0.75} V${h} H0 Z" fill="${mid}"/>`
    case 'outlet':
      return Array.from({ length: 8 }, (_, i) => `<path d="M${i * w * 0.18 - w * 0.2} ${h} L${i * w * 0.18} 0 H${i * w * 0.18 + w * 0.06} L${i * w * 0.18 - w * 0.14} ${h} Z" fill="${colors[2]}" opacity="0.22"/>`).join('')
    case 'kareli': {
      const cell = Math.round(h / 8)
      let squares = ''
      for (let y = 0; y < h; y += cell) for (let x = (y / cell) % 2 === 0 ? 0 : cell; x < w; x += cell * 2) squares += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}"/>`
      return `<g fill="${light}" opacity="0.18">${squares}</g>`
    }
    case 'hediye':
      return [0.2, 0.45, 0.72]
        .map((fx, i) => {
          const s = h * (0.22 + 0.06 * i)
          const x = w * fx
          const y = h - s - h * 0.08
          return `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${i % 2 ? mid : light}"/><rect x="${x + s * 0.44}" y="${y}" width="${s * 0.12}" height="${s}" fill="${dark}"/><rect x="${x}" y="${y + s * 0.4}" width="${s}" height="${s * 0.12}" fill="${dark}"/>`
        })
        .join('')
    default:
      return Array.from({ length: 14 }, (_, i) => {
        const r = 20 + ((seed >>> i) % 60)
        return `<circle cx="${(seed * (i + 1) * 97) % w}" cy="${(seed * (i + 5) * 41) % h}" r="${r}" fill="${i % 2 ? mid : light}" opacity="0.35"/>`
      }).join('')
  }
}

function figure(w: number, h: number, colors: string[], seed: number): string {
  const skin = ['#f1c9a5', '#d9a47a', '#a8714a', '#7a4b2c'][seed % 4]
  const cx = w / 2
  return `<circle cx="${cx}" cy="${h * 0.3}" r="${w * 0.12}" fill="${skin}"/>
    <path d="M${cx - w * 0.13} ${h * 0.24} C${cx - w * 0.1} ${h * 0.14} ${cx + w * 0.12} ${h * 0.14} ${cx + w * 0.13} ${h * 0.26} C${cx + w * 0.05} ${h * 0.2} ${cx - w * 0.06} ${h * 0.2} ${cx - w * 0.13} ${h * 0.24} Z" fill="${colors[0]}"/>
    <path d="M${cx - w * 0.3} ${h} C${cx - w * 0.3} ${h * 0.55} ${cx + w * 0.3} ${h * 0.55} ${cx + w * 0.3} ${h} Z" fill="${colors[seed % 2 ? 1 : 0]}"/>`
}

/** Sahne görseli: anahtara göre (hero-kis, cat-kadin, sport-sorf, athlete-kaykay-1 …) sabit, tekrarlanabilir çizim */
export function sceneSvg(key: string): string {
  const [w, h] = size(key)
  const seed = hash(key)
  const motif = motifOf(key)
  const colors = PALETTES[motif in MOTIF_PALETTE ? MOTIF_PALETTE[motif] : seed % PALETTES.length]
  const [dark, mid, light] = colors
  const sun = `<circle cx="${w * (0.65 + (seed % 20) / 100)}" cy="${h * 0.28}" r="${Math.min(w, h) * 0.12}" fill="${light}" opacity="0.85"/>`
  const person = key.startsWith('athlete-') ? figure(w, h, colors, seed) : ''
  let product = ''
  if (key.startsWith('cat-') || key.startsWith('gift-') || key.startsWith('promo-') || key.startsWith('brand-')) {
    const shapes: ProductShape[] = ['low', 'high', 'slip', 'hoodie', 'backpack', 'cap']
    const shape: ProductShape = key.includes('giyim')
      ? 'hoodie'
      : key.includes('aksesuar')
        ? 'backpack'
        : key.includes('ayakkabi')
          ? 'high'
          : shapes[seed % shapes.length]
    const palette: ProductPalette = { primary: mid, secondary: light, sole: '#f1ede4', pattern: key.includes('kareli') ? 'checker' : 'plain' }
    const scale = Math.min(w / 800, h / 1000) * 0.95
    const x = w / 2 - 400 * scale
    const y = isFootwear(shape) ? h * 0.42 : h / 2 - 500 * scale
    product = `<g transform="translate(${x} ${y}) scale(${scale})">${drawShape(shape, palette.pattern === 'plain' ? mid : 'url(#scene-pattern)', palette, key)}</g>`
    product = `<defs>${patternDefs('scene-pattern', palette)}</defs>${product}`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Yer tutucu görsel">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(dark, 0.15)}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>${sun}${motifLayer(motif, w, h, colors, seed)}${product}${person}
</svg>`
}
