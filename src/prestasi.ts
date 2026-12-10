import { PALET, type Palet } from './theme'
import type { Prestasi, ThemeName } from './types'
import { escapeXml, potong } from './xml'

// Kartu "Achievement unlocked": setiap prestasi seperti notifikasi trofi game.
// Kartu masuk satu per satu sekali saja, lalu tetap tampil; yang berulang hanya kilau dan bintang.
const LEBAR = 560
const TINGGI_DASAR = 96   // tinggi kartu tanpa baris rincian
const TINGGI_RINCIAN = 22 // tambahan per baris rincian
const JARAK = 14
const PAD = 8
const SIKLUS_KILAU = 6  // detik
const SELA = 0.3        // detik antar kartu saat masuk

const SANS = "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif"
const MONO = "Consolas, 'Courier New', monospace"

function warnaMedali(item: Prestasi, p: Palet): string {
  if (item.ikon === 'perisai') return p.inti
  if (item.peringkat === 1) return p.emas
  if (item.peringkat === 2) return p.perak
  return p.perunggu
}

// Bintang 5 sudut di tengah piala.
function bintang(cx: number, cy: number, luar: number, dalam: number): string {
  const titik = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? luar : dalam
    const sudut = -Math.PI / 2 + (i * Math.PI) / 5
    return `${(cx + r * Math.cos(sudut)).toFixed(1)},${(cy + r * Math.sin(sudut)).toFixed(1)}`
  })
  return titik.join(' ')
}

// Piala buatan sendiri di kotak 48x48.
function piala(warna: string, p: Palet): string {
  return `<g class="piala">`
    + `<path d="M8.5 9H14M34 9H39.5V13C39.5 18 36.5 20.5 33 21M14 9H8.5V13C8.5 18 11.5 20.5 15 21" fill="none" stroke="${warna}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M14 6H34V16C34 24 29.5 29 24 29C18.5 29 14 24 14 16Z" fill="${warna}"/>`
    + `<rect x="21.5" y="29" width="5" height="7" fill="${warna}"/>`
    + `<path d="M14 43H34L32 36H16Z" fill="${warna}"/>`
    + `<polygon class="bintang" points="${bintang(24, 16, 6, 2.6)}" fill="${p.latar2}"/>`
    + `</g>`
}

// Perisai bercentang di kotak 48x48.
function perisai(warna: string, p: Palet): string {
  return `<g class="perisai">`
    + `<path d="M24 5L39 11V22C39 32.5 33 39.5 24 43.5C15 39.5 9 32.5 9 22V11Z" fill="${warna}"/>`
    + `<path d="M16.5 23.5L22 29L32 18" fill="none" stroke="${p.latar2}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
    + `</g>`
}

function css(p: Palet): string {
  return `
.toast{animation:masuk .6s cubic-bezier(.2,.8,.2,1) both}
.kilau{fill:${p.pulsa};opacity:.2;animation:kilau ${SIKLUS_KILAU}s linear infinite both}
.bintang,.kelip{transform-box:fill-box;transform-origin:center;animation:kelip 3.6s ease-in-out infinite}
@keyframes masuk{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes kilau{0%{transform:translateX(0) skewX(-20deg)}30%,100%{transform:translateX(${LEBAR + 140}px) skewX(-20deg)}}
@keyframes kelip{0%,100%{transform:scale(.8)}50%{transform:scale(1.1)}}
@media (prefers-reduced-motion: reduce){
.toast,.bintang,.kelip{animation:none}
.kilau{animation:none;opacity:0}
}`.trim()
}

// Bintang emas kecil di tepi medali.
function hiasan(cx: number, cy: number, r: number, tunda: number, p: Palet): string {
  return `<polygon class="kelip" points="${bintang(cx, cy, r, r * 0.42)}" fill="${p.emas}" style="animation-delay:${tunda}s"/>`
}

const tinggiKartu = (item: Prestasi) => TINGGI_DASAR + item.rincian.length * TINGGI_RINCIAN

function toast(item: Prestasi, i: number, y: number, p: Palet): string {
  const warna = warnaMedali(item, p)
  const tinggi = tinggiKartu(item)
  const tengah = tinggi / 2
  const tunda = `animation-delay:${(i * SELA).toFixed(1)}s`
  const tundaKilau = `animation-delay:${(i * SELA + 0.8).toFixed(1)}s`
  const baris = (teks: string, yTeks: number, ukuran: number, warnaTeks: string, tebal = '') =>
    `<text x="106" y="${yTeks}" font-family="${SANS}" font-size="${ukuran}"${tebal} fill="${warnaTeks}">${escapeXml(teks)}</text>`

  return `<g transform="translate(${PAD},${y})"><g class="toast" style="${tunda}">`
    + `<clipPath id="k${i}"><rect width="${LEBAR - PAD * 2}" height="${tinggi}" rx="16"/></clipPath>`
    + `<rect width="${LEBAR - PAD * 2}" height="${tinggi}" rx="16" fill="${p.latar}" stroke="${p.tepi}" stroke-width="1.5"/>`
    + `<rect x="0" y="${tengah - 26}" width="5" height="52" rx="2.5" fill="${warna}"/>`
    + `<circle cx="56" cy="${tengah}" r="32" fill="${p.latar2}" stroke="${warna}" stroke-width="2"/>`
    + `<g transform="translate(32,${tengah - 24})">${item.ikon === 'perisai' ? perisai(warna, p) : piala(warna, p)}</g>`
    + hiasan(86, tengah - 24, 7, -0.4, p) + hiasan(27, tengah + 26, 5, -2.2, p)
    + `<text x="106" y="28" font-family="${MONO}" font-size="13" fill="${p.teksRedup}">Achievement unlocked</text>`
    + baris(potong(item.judul, 36), 56, 22, p.teks, ' font-weight="700"')
    + baris(potong(item.acara, 58), 80, 16, p.teksRedup)
    + item.rincian.map((r, n) => baris(potong(r, 56), 104 + n * TINGGI_RINCIAN, 16, p.teks)).join('')
    + `<g clip-path="url(#k${i})"><rect class="kilau" x="-120" y="-10" width="60" height="${tinggi + 20}" style="${tundaKilau}"/></g>`
    + `</g></g>`
}

export function buildPrestasi(items: Prestasi[], theme: ThemeName): string {
  const p = PALET[theme]
  let y = PAD
  const kartu = items.map((it, i) => {
    const svg = toast(it, i, y, p)
    y += tinggiKartu(it) + JARAK
    return svg
  })
  const tinggi = items.length === 0 ? PAD * 2 : y - JARAK + PAD
  const ringkas = items.map((it) => potong(`${it.judul}, ${it.acara}`, 100)).join('; ')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LEBAR} ${tinggi}" width="${LEBAR}" height="${tinggi}" role="img" aria-labelledby="pt pd">`
    + `<title id="pt">Achievements</title><desc id="pd">${escapeXml(ringkas)}</desc>`
    + `<style>${css(p)}</style>`
    + kartu.join('')
    + `</svg>`
}
