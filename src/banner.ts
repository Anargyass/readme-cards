import { PALET, type Palet } from './theme'
import type { ThemeName } from './types'
import { escapeXml } from './xml'

// Banner "papan sirkuit IoT": foto profil bulat di kanan, listrik (pulsa) mengalir
// dari simpul-simpul lewat jalur menuju foto. Semua gerak = animasi CSS di dalam SVG.
const LEBAR = 860
const TINGGI = 300
const FOTO_X = 690
const FOTO_Y = 150
const FOTO_R = 80

export const NAMA = 'Anargya'
export const TAGLINE = 'Information Technology · ITS'
export const MINAT = 'Web Development · Cybersecurity · IoT'

export interface Jalur {
  d: string                  // dari simpul menuju tepi foto (arah d = arah listrik)
  simpul: [number, number]   // titik awal = pusat simpul
  durasi: number             // detik per siklus (dibuat beda-beda supaya tidak serempak)
  tunda: number              // detik; negatif = sudah berjalan saat gambar muncul
}

// Teks ada di x 44..470, jadi jalur panjang lewat di pita atas (y=44) dan bawah (y=270).
// Ujung jalur berada di jari-jari ±95 dari pusat foto, tersembunyi di bawah cincin.
export const JALUR: Jalur[] = [
  { d: 'M150 44H468L512 88H548L578 118H596', simpul: [150, 44], durasi: 5.2, tunda: -0.4 },
  { d: 'M494 118H520L540 138H592', simpul: [494, 118], durasi: 4.4, tunda: -2.1 },
  { d: 'M494 178H520L540 158H592', simpul: [494, 178], durasi: 4.8, tunda: -3.3 },
  { d: 'M150 270H488V254L530 212H566L596 182', simpul: [150, 270], durasi: 6.0, tunda: -1.2 },
  { d: 'M826 44V52L774 104', simpul: [826, 44], durasi: 4.6, tunda: -2.6 },
  { d: 'M834 138H786', simpul: [834, 138], durasi: 4.2, tunda: -0.9 },
  { d: 'M816 270V240L772 196', simpul: [816, 270], durasi: 5.6, tunda: -3.8 },
  { d: 'M560 44H646L668 66', simpul: [560, 44], durasi: 4.0, tunda: -1.7 },
  { d: 'M590 262H648L668 242', simpul: [590, 262], durasi: 4.9, tunda: -2.9 },
]

// Bintang kecil berkelip: [x, y, jari-jari, durasi detik]
const KELIP: [number, number, number, number][] = [
  [590, 76, 9, 3.4], [792, 88, 6, 4.2], [806, 196, 9, 3.8], [574, 232, 6, 4.6], [476, 82, 5, 5],
]

// Cincin putus-putus: 12 ruas pink dan 12 ruas emas bergantian pada satu lingkaran.
const R_CINCIN = 92
const PERIODE = (2 * Math.PI * R_CINCIN) / 12

function css(p: Palet): string {
  return `
.jalur{fill:none;stroke:${p.jalur};stroke-width:3;stroke-linecap:round;stroke-linejoin:round;opacity:.65}
.pulsa,.pulsa-lebar{fill:none;stroke:${p.pulsa};stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:14 236;animation:alir 5s linear infinite}
.pulsa{stroke-width:3}
.pulsa-lebar{stroke-width:9;opacity:.28}
.putar{transform-origin:${FOTO_X}px ${FOTO_Y}px;animation:putar 36s linear infinite}
.denyut{opacity:.2;animation:denyut 4s ease-in-out infinite}
.kelip{transform-box:fill-box;transform-origin:center;animation:kelip 4s ease-in-out infinite}
.t1,.t2,.t3{animation:masuk .9s ease-out both}
.t1{animation-delay:.1s}.t2{animation-delay:.3s}.t3{animation-delay:.5s}
@keyframes alir{from{stroke-dashoffset:250}to{stroke-dashoffset:0}}
@keyframes putar{to{transform:rotate(360deg)}}
@keyframes denyut{0%,100%{opacity:.1}50%{opacity:.34}}
@keyframes kelip{0%,100%{opacity:.35;transform:scale(.7)}50%{opacity:1;transform:scale(1)}}
@keyframes masuk{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion: reduce){
.pulsa,.pulsa-lebar{animation:none;opacity:0}
.putar,.denyut,.kelip,.t1,.t2,.t3{animation:none}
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
  return `<g class="simpul"><circle cx="${x}" cy="${y}" r="7" fill="${p.latar}" stroke="${p.jalur}" stroke-width="2.5"/>`
    + `<circle cx="${x}" cy="${y}" r="3" fill="${p.inti}"/></g>`
}

// Bintang 4 sudut dengan sisi melengkung.
function kelipSvg([x, y, r, durasi]: [number, number, number, number], i: number, p: Palet): string {
  const d = `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`
  return `<path class="kelip" d="${d}" fill="${p.emas}" style="animation-duration:${durasi}s;animation-delay:${-i * 0.9}s"/>`
}

function fotoSvg(p: Palet, foto: string | null, inisial: string): string {
  const lingkaran = `cx="${FOTO_X}" cy="${FOTO_Y}"`
  const ruas = (warna: string, panjang: number, geser: number) =>
    `<circle ${lingkaran} r="${R_CINCIN}" fill="none" stroke="${warna}" stroke-width="4" stroke-linecap="round" `
    + `stroke-dasharray="${panjang} ${(PERIODE - panjang).toFixed(2)}" stroke-dashoffset="${geser}"/>`
  const isi = foto
    ? `<image x="${FOTO_X - FOTO_R}" y="${FOTO_Y - FOTO_R}" width="${FOTO_R * 2}" height="${FOTO_R * 2}" clip-path="url(#foto)" preserveAspectRatio="xMidYMid slice" href="${escapeXml(foto)}"/>`
    : `<text class="inisial" x="${FOTO_X}" y="${FOTO_Y + 30}" text-anchor="middle" font-family="${SANS}" font-size="84" font-weight="800" fill="${p.teks}">${escapeXml(inisial)}</text>`
  return `<circle class="denyut" ${lingkaran} r="${FOTO_R + 7}" fill="none" stroke="${p.inti}" stroke-width="14"/>`
    + `<circle ${lingkaran} r="${FOTO_R}" fill="${p.latar2}"/>`
    + isi
    + `<circle ${lingkaran} r="${FOTO_R + 2}" fill="none" stroke="${p.emas}" stroke-width="3"/>`
    + `<g class="putar">${ruas(p.inti, 22, 0)}${ruas(p.emas, 8, -29)}</g>`
}

const SANS = "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif"

export function buildBanner(theme: ThemeName, foto: string | null = null, inisial = 'A'): string {
  const p = PALET[theme]
  const judul = `${NAMA}, ${TAGLINE}`
  const deskripsi = `Banner bergaya papan sirkuit dengan foto profil. Minat: ${MINAT}.`
  const via = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${p.latar}" stroke="${p.jalur}" stroke-width="2"/>`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LEBAR} ${TINGGI}" width="${LEBAR}" height="${TINGGI}" role="img" aria-labelledby="bt bd">`
    + `<title id="bt">${escapeXml(judul)}</title><desc id="bd">${escapeXml(deskripsi)}</desc>`
    + `<style>${css(p)}</style>`
    + `<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${p.grid}"/></pattern>`
    + `<clipPath id="foto"><circle cx="${FOTO_X}" cy="${FOTO_Y}" r="${FOTO_R}"/></clipPath></defs>`
    + `<rect width="${LEBAR}" height="${TINGGI}" rx="18" fill="${p.latar}"/>`
    + `<rect width="${LEBAR}" height="${TINGGI}" rx="18" fill="url(#grid)"/>`
    + JALUR.map(jalurSvg).join('')
    + via(300, 44) + via(320, 270)
    + JALUR.map((j) => simpulSvg(j, p)).join('')
    + fotoSvg(p, foto, inisial)
    + KELIP.map((k, i) => kelipSvg(k, i, p)).join('')
    + `<text class="t1" x="44" y="142" font-family="${SANS}" font-size="88" font-weight="800" letter-spacing="-2" fill="${p.teks}">${escapeXml(NAMA)}</text>`
    + `<text class="t2" x="48" y="188" font-family="${SANS}" font-size="29" font-weight="600" fill="${p.teks}">${escapeXml(TAGLINE)}</text>`
    + `<text class="t3" x="48" y="226" font-family="${SANS}" font-size="23" fill="${p.teksRedup}">${escapeXml(MINAT)}</text>`
    + `<rect x="1" y="1" width="${LEBAR - 2}" height="${TINGGI - 2}" rx="17" fill="none" stroke="${p.tepi}" stroke-width="2"/>`
    + `</svg>`
}
