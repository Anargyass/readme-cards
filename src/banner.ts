import { PALET, type Palet } from './theme'
import type { ThemeName } from './types'
import { escapeXml } from './xml'

// Banner "papan sirkuit IoT": chip di kanan, jalur tembaga ke simpul-simpul,
// cahaya (pulsa) mengalir dari chip ke simpul. Semua gerak = animasi CSS di dalam SVG.
const LEBAR = 860
const TINGGI = 300

export const NAMA = 'Anargya'
export const TAGLINE = 'Information Technology · ITS'
export const MINAT = 'Web Development · Cybersecurity · IoT'

export interface Jalur {
  d: string                  // jalur dari pin chip menuju simpul
  simpul: [number, number]   // titik ujung = pusat simpul
  durasi: number             // detik per siklus (dibuat beda-beda supaya tidak serempak)
  tunda: number              // detik; negatif = sudah berjalan saat gambar muncul
}

// Pin chip kiri x=622, kanan x=738, atas/bawah di x=680. Teks ada di x 44..460, jadi jalur
// panjang lewat di pita atas (y=44) dan bawah (y=270) agar tidak menabrak teks.
export const JALUR: Jalur[] = [
  { d: 'M622 118H578L548 88H512L468 44H150', simpul: [150, 44], durasi: 5.2, tunda: -0.4 },
  { d: 'M622 138H540L520 118H494', simpul: [494, 118], durasi: 4.4, tunda: -2.1 },
  { d: 'M622 158H540L520 178H494', simpul: [494, 178], durasi: 4.8, tunda: -3.3 },
  { d: 'M622 178H600L566 212H530L488 254V270H150', simpul: [150, 270], durasi: 6.0, tunda: -1.2 },
  { d: 'M738 118H770L800 88V44', simpul: [800, 44], durasi: 4.6, tunda: -2.6 },
  { d: 'M738 138H822', simpul: [822, 138], durasi: 4.2, tunda: -0.9 },
  { d: 'M738 158H776L796 178V226L816 246V270', simpul: [816, 270], durasi: 5.6, tunda: -3.8 },
  { d: 'M680 91V74L700 54H744', simpul: [744, 54], durasi: 4.0, tunda: -1.7 },
  { d: 'M680 209V236L660 256H600', simpul: [600, 256], durasi: 4.9, tunda: -2.9 },
]

const PINS_KIRI_KANAN = [118, 138, 158, 178]

function css(p: Palet): string {
  return `
.jalur{fill:none;stroke:${p.tembaga};stroke-width:3;stroke-linecap:round;stroke-linejoin:round;opacity:.6}
.pulsa,.pulsa-lebar{fill:none;stroke:${p.pulsa};stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:14 236;animation:alir 5s linear infinite}
.pulsa{stroke-width:3}
.pulsa-lebar{stroke-width:9;opacity:.18}
.cincin{fill:none;stroke:${p.pulsa};stroke-width:2;opacity:0;transform-box:fill-box;transform-origin:center;animation:kedip 5s ease-out infinite}
.led{animation:led 2.4s ease-in-out infinite}
.t1,.t2,.t3{animation:masuk .9s ease-out both}
.t1{animation-delay:.1s}.t2{animation-delay:.3s}.t3{animation-delay:.5s}
@keyframes alir{from{stroke-dashoffset:250}to{stroke-dashoffset:0}}
@keyframes kedip{0%,36%{opacity:0;transform:scale(.7)}42%{opacity:1;transform:scale(1)}58%,100%{opacity:0;transform:scale(1.9)}}
@keyframes led{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes masuk{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion: reduce){
.pulsa,.pulsa-lebar{animation:none;opacity:0}
.cincin{animation:none;opacity:.55;transform:none}
.led,.t1,.t2,.t3{animation:none}
}`.trim()
}

function jalurSvg(j: Jalur): string {
  const gaya = `animation-duration:${j.durasi}s;animation-delay:${j.tunda}s`
  return [
    `<path class="jalur" d="${j.d}"/>`,
    `<path class="pulsa-lebar" pathLength="100" d="${j.d}" style="${gaya}"/>`,
    `<path class="pulsa" pathLength="100" d="${j.d}" style="${gaya}"/>`,
  ].join('')
}

function simpulSvg(j: Jalur, p: Palet): string {
  const [x, y] = j.simpul
  const gaya = `animation-duration:${j.durasi}s;animation-delay:${j.tunda}s`
  return `<g class="simpul"><circle cx="${x}" cy="${y}" r="7" fill="${p.latar}" stroke="${p.tembaga}" stroke-width="2.5"/>`
    + `<circle cx="${x}" cy="${y}" r="3" fill="${p.hijau}"/>`
    + `<circle class="cincin" cx="${x}" cy="${y}" r="11" style="${gaya}"/></g>`
}

function chipSvg(p: Palet): string {
  const pinKiriKanan = PINS_KIRI_KANAN.map((y) =>
    `<rect x="622" y="${y - 2.5}" width="9" height="5" fill="${p.tembaga}"/><rect x="729" y="${y - 2.5}" width="9" height="5" fill="${p.tembaga}"/>`).join('')
  return `<g>${pinKiriKanan}`
    + `<rect x="677.5" y="91" width="5" height="9" fill="${p.tembaga}"/><rect x="677.5" y="200" width="5" height="9" fill="${p.tembaga}"/>`
    + `<rect x="630" y="100" width="100" height="100" rx="8" fill="${p.cip}" stroke="${p.cipTepi}" stroke-width="2"/>`
    + `<rect x="652" y="122" width="56" height="56" rx="3" fill="none" stroke="${p.hijau}" stroke-width="1.5"/>`
    + `<path d="M664 140H696M664 150H688M664 160H696" stroke="${p.hijau}" stroke-width="1.5" opacity=".6"/>`
    + `<circle cx="642" cy="112" r="3" fill="${p.tembaga}"/>`
    + `<circle class="led" cx="716" cy="112" r="3.5" fill="${p.hijau}"/></g>`
}

export function buildBanner(theme: ThemeName): string {
  const p = PALET[theme]
  const judul = `${NAMA}, ${TAGLINE}`
  const deskripsi = `Banner bergaya papan sirkuit. Minat: ${MINAT}.`
  const via = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${p.latar}" stroke="${p.tembaga}" stroke-width="2"/>`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LEBAR} ${TINGGI}" width="${LEBAR}" height="${TINGGI}" role="img" aria-labelledby="bt bd">`
    + `<title id="bt">${escapeXml(judul)}</title><desc id="bd">${escapeXml(deskripsi)}</desc>`
    + `<style>${css(p)}</style>`
    + `<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${p.grid}"/></pattern></defs>`
    + `<rect width="${LEBAR}" height="${TINGGI}" rx="18" fill="${p.latar}"/>`
    + `<rect width="${LEBAR}" height="${TINGGI}" rx="18" fill="url(#grid)"/>`
    + JALUR.map(jalurSvg).join('')
    + via(300, 44) + via(320, 270)
    + JALUR.map((j) => simpulSvg(j, p)).join('')
    + chipSvg(p)
    + `<text x="632" y="90" font-family="Consolas, 'Courier New', monospace" font-size="12" fill="${p.teksRedup}" opacity=".7" aria-hidden="true">U1</text>`
    + `<text class="t1" x="44" y="142" font-family="'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="88" font-weight="800" letter-spacing="-2" fill="${p.teks}">${escapeXml(NAMA)}</text>`
    + `<text class="t2" x="48" y="188" font-family="'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="29" font-weight="600" fill="${p.teks}">${escapeXml(TAGLINE)}</text>`
    + `<text class="t3" x="48" y="226" font-family="'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="23" fill="${p.teksRedup}">${escapeXml(MINAT)}</text>`
    + `<rect x="1" y="1" width="${LEBAR - 2}" height="${TINGGI - 2}" rx="17" fill="none" stroke="${p.tepi}" stroke-width="2"/>`
    + `</svg>`
}
