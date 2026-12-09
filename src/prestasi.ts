import { PALET, type Palet } from './theme'
import type { Prestasi, ThemeName } from './types'
import { escapeXml, potong } from './xml'

// Kartu "Achievement unlocked": setiap prestasi tampil seperti notifikasi trofi game,
// muncul bergantian (tiap kartu mulai 1,4 detik setelah kartu sebelumnya), lalu siklus diulang.
const LEBAR = 560
const TINGGI_BARIS = 96
const JARAK = 14
const PAD = 8
const SIKLUS = 10   // detik
const SELA = 1.4    // detik antar kartu

const SANS = "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif"
const MONO = "Consolas, 'Courier New', monospace"

function warnaMedali(peringkat: number, p: Palet): string {
  if (peringkat === 1) return p.emas
  if (peringkat === 2) return p.perak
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
  return `<g>`
    + `<path d="M8.5 9H14M34 9H39.5V13C39.5 18 36.5 20.5 33 21M14 9H8.5V13C8.5 18 11.5 20.5 15 21" fill="none" stroke="${warna}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M14 6H34V16C34 24 29.5 29 24 29C18.5 29 14 24 14 16Z" fill="${warna}"/>`
    + `<rect x="21.5" y="29" width="5" height="7" fill="${warna}"/>`
    + `<path d="M14 43H34L32 36H16Z" fill="${warna}"/>`
    + `<polygon class="bintang" points="${bintang(24, 16, 6, 2.6)}" fill="${p.latar2}"/>`
    + `</g>`
}

function css(p: Palet, n: number): string {
  return `
.toast{animation:siklus ${SIKLUS}s cubic-bezier(.2,.8,.2,1) infinite both}
.kilau{fill:${p.pulsa};opacity:.16;animation:kilau ${SIKLUS}s linear infinite both}
.bintang{transform-box:fill-box;transform-origin:center;animation:pop ${SIKLUS}s ease-out infinite both}
@keyframes siklus{0%{opacity:0;transform:translateX(-28px)}5%{opacity:1;transform:translateX(0)}90%{opacity:1;transform:translateX(0)}96%,100%{opacity:0;transform:translateX(12px)}}
@keyframes kilau{0%,6%{transform:translateX(0) skewX(-20deg)}22%,100%{transform:translateX(${LEBAR + 140}px) skewX(-20deg)}}
@keyframes pop{0%,4%{transform:scale(0)}9%{transform:scale(1.6)}13%,100%{transform:scale(1)}}
@media (prefers-reduced-motion: reduce){
.toast,.bintang{animation:none}
.kilau{animation:none;opacity:0}
}`.trim() + (n === 0 ? '' : '')
}

function toast(item: Prestasi, i: number, p: Palet): string {
  const warna = warnaMedali(item.peringkat, p)
  const judul = potong(`${item.judul} · ${item.lomba}`, 40)
  const sub = potong([item.kategori, item.tempat].filter(Boolean).join(' · '), 52)
  const y = PAD + i * (TINGGI_BARIS + JARAK)
  const tunda = `animation-delay:${(i * SELA).toFixed(1)}s`
  const tundaKilau = `animation-delay:${(i * SELA + 0.6).toFixed(1)}s`

  return `<g transform="translate(${PAD},${y})"><g class="toast" style="${tunda}">`
    + `<clipPath id="k${i}"><rect width="${LEBAR - PAD * 2}" height="${TINGGI_BARIS}" rx="16"/></clipPath>`
    + `<rect width="${LEBAR - PAD * 2}" height="${TINGGI_BARIS}" rx="16" fill="${p.latar}" stroke="${p.tepi}" stroke-width="1.5"/>`
    + `<rect x="0" y="22" width="5" height="52" rx="2.5" fill="${warna}"/>`
    + `<circle cx="56" cy="48" r="32" fill="${p.latar2}" stroke="${warna}" stroke-width="2"/>`
    + `<g transform="translate(32,24)" style="${tunda}">${piala(warna, p)}</g>`
    + `<text x="106" y="30" font-family="${MONO}" font-size="13" fill="${p.teksRedup}">Achievement unlocked</text>`
    + `<text x="106" y="58" font-family="${SANS}" font-size="22" font-weight="700" fill="${p.teks}">${escapeXml(judul)}</text>`
    + `<text x="106" y="80" font-family="${SANS}" font-size="16" fill="${p.teksRedup}">${escapeXml(sub)}</text>`
    + `<g clip-path="url(#k${i})"><rect class="kilau" x="-120" y="-10" width="60" height="${TINGGI_BARIS + 20}" style="${tundaKilau}"/></g>`
    + `</g></g>`
}

export function buildPrestasi(items: Prestasi[], theme: ThemeName): string {
  const p = PALET[theme]
  const n = items.length
  const tinggi = PAD * 2 + n * TINGGI_BARIS + Math.max(0, n - 1) * JARAK
  const ringkas = items.map((it) => potong(`${it.judul} ${it.lomba}`, 60)).join("; ")

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LEBAR} ${tinggi}" width="${LEBAR}" height="${tinggi}" role="img" aria-labelledby="pt pd">`
    + `<title id="pt">Prestasi</title><desc id="pd">${escapeXml(ringkas)}</desc>`
    + `<style>${css(p, n)}</style>`
    + items.map((it, i) => toast(it, i, p)).join('')
    + `</svg>`
}
