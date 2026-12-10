import { describe, expect, it } from 'vitest'
import data from '../data/prestasi.json'
import { buildPrestasi } from '../src/prestasi'
import { PALET } from '../src/theme'
import type { Prestasi } from '../src/types'
import { assertWellFormed, hexDipakai } from './helpers'

const contoh: Prestasi[] = [
  { ikon: 'piala', peringkat: 1, judul: '1st Place', acara: 'Event A', rincian: ['Detail A'] },
  { ikon: 'piala', peringkat: 2, judul: '2nd Place', acara: 'Event B', rincian: ['Detail B', 'More B'] },
  { ikon: 'perisai', judul: 'Certificate', acara: 'Event C', rincian: [] },
]
const asli = data as Prestasi[]
const tinggi = (svg: string) => Number(svg.match(/viewBox="0 0 560 (\d+)"/)?.[1])

const jumlahToast = (svg: string) => (svg.match(/<g class="toast"/g) ?? []).length

describe('data/prestasi.json (fakta dari CV)', () => {
  it('3 prestasi: HOLOGY (piala emas), Dinacom (piala perak), bug bounty (perisai)', () => {
    expect(data).toHaveLength(3)
    expect(data[0]).toMatchObject({ ikon: 'piala', peringkat: 1, judul: '1st Place · HOLOGY 9.0', acara: 'IoT Innovation Proposal · Universitas Brawijaya · 2026' })
    expect(data[0].rincian).toEqual(['Bioacoustic forest monitoring with TinyML + LoRa.', '1st of 10 finalists.'])
    expect(data[1]).toMatchObject({ ikon: 'piala', peringkat: 2, judul: '2nd Place · Dinacom 11.0', acara: 'Universitas Dian Nuswantoro · 2026' })
    expect(data[1].rincian).toEqual(['Adaptive learning app for children with dyslexia.', '12-hour hackathon · 2nd of 10 finalists.'])
    expect(data[2]).toMatchObject({ ikon: 'perisai', judul: 'Certificate of Appreciation', acara: 'ITS Bug Bounty Program · 2026' })
    expect(data[2].rincian.join(' ')).toBe('Responsibly reported a file upload vulnerability in an official university web app.')
  })
})

describe('buildPrestasi', () => {
  it('jumlah toast = jumlah item JSON (3 dari data asli)', () => {
    expect(jumlahToast(buildPrestasi(asli, 'dark'))).toBe(3)
  })

  it.each([1, 2, 3])('jumlah toast mengikuti data: %i item', (n) => {
    expect(jumlahToast(buildPrestasi(contoh.slice(0, n), 'dark'))).toBe(n)
  })

  it('data kosong tetap menghasilkan SVG sah tanpa toast', () => {
    const svg = buildPrestasi([], 'light')
    assertWellFormed(svg)
    expect(jumlahToast(svg)).toBe(0)
  })

  it.each(['dark', 'light'] as const)('%s: SVG sah, ber-viewBox, dan hanya memakai warna dari palet', (t) => {
    const svg = buildPrestasi(asli, t)
    assertWellFormed(svg)
    expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 \d+ \d+"/)
    const palet = new Set(Object.values(PALET[t]))
    for (const hex of hexDipakai(svg)) expect(palet.has(hex), `${hex} bukan warna palet ${t}`).toBe(true)
  })

  it('dark dan light menghasilkan warna latar berbeda', () => {
    expect(buildPrestasi(contoh, 'dark')).toContain(PALET.dark.latar)
    expect(buildPrestasi(contoh, 'light')).toContain(PALET.light.latar)
    expect(buildPrestasi(contoh, 'light')).not.toContain(PALET.dark.latar)
  })

  it('menampilkan semua teks utuh (tidak terpotong), berbahasa Inggris', () => {
    const svg = buildPrestasi(asli, 'dark')
    for (const it of asli) for (const teks of [it.judul, it.acara, ...it.rincian]) expect(svg).toContain(`>${teks}</text>`)
    expect(svg).toContain('<title id="pt">Achievements</title>')
    expect(svg).not.toContain('…')
    expect(svg).not.toMatch(/Juara|Prestasi/)
  })

  it('tinggi SVG mengikuti jumlah item dan jumlah baris', () => {
    const [satu, dua, tiga] = [1, 2, 3].map((n) => tinggi(buildPrestasi(contoh.slice(0, n), 'dark')))
    expect(satu).toBeGreaterThan(0)
    expect(dua).toBeGreaterThan(satu)
    expect(tiga).toBeGreaterThan(dua)
    expect(tinggi(buildPrestasi([contoh[1]], 'dark'))).toBeGreaterThan(satu)
  })

  it('ikon perisai bukan piala', () => {
    const svg = buildPrestasi([contoh[2]], 'dark')
    expect(svg).toContain('class="perisai"')
    expect(svg).not.toContain('class="piala"')
    expect(buildPrestasi([contoh[0]], 'dark')).toContain('class="piala"')
  })

  it('meng-escape teks dari JSON (tidak bisa menyisipkan tag)', () => {
    const jahat: Prestasi[] = [{ ikon: 'piala', peringkat: 1, judul: 'Juara <1>', acara: '"A" & <script>alert(1)</script>', rincian: ["T'x"] }]
    const svg = buildPrestasi(jahat, 'dark')
    assertWellFormed(svg)
    expect(svg).not.toContain('<script')
    expect(svg).toContain('&lt;script&gt;')
    expect(svg).toContain('&amp;')
  })

  it('teks yang sangat panjang dipotong supaya tidak keluar kartu', () => {
    const panjang: Prestasi[] = [{ ikon: 'piala', peringkat: 1, judul: 'z'.repeat(200), acara: 'x'.repeat(200), rincian: ['y'.repeat(200)] }]
    const svg = buildPrestasi(panjang, 'dark')
    expect(svg).not.toContain('x'.repeat(100))
    expect(svg).toContain('…')
  })

  it('tidak memuat sumber luar, skrip, atau font web', () => {
    const svg = buildPrestasi(asli, 'dark')
    expect(svg).not.toMatch(/<script|<foreignObject|<image|@import|url\(\s*['"]?https?:|href=|@font-face/i)
  })

  it('menghormati prefers-reduced-motion dan memakai animasi CSS', () => {
    const svg = buildPrestasi(asli, 'dark')
    expect(svg).toContain('@keyframes')
    expect(svg).toContain('prefers-reduced-motion: reduce')
  })

  it('peringkat 1 berikon emas, peringkat 2 perak', () => {
    expect(buildPrestasi([contoh[0]], 'dark')).toContain(PALET.dark.emas)
    expect(buildPrestasi([contoh[1]], 'dark')).toContain(PALET.dark.perak)
  })

  it('kartu tidak pernah hilang: masuk sekali saja, tidak ada fase keluar', () => {
    const svg = buildPrestasi(asli, 'dark')
    expect(svg).toMatch(/\.toast\{animation:masuk [^}]*\}/)
    expect(svg.match(/\.toast\{[^}]*\}/)?.[0]).not.toContain('infinite')
    // satu-satunya opacity:0 di keyframes adalah titik awal masuk
    const bingkai = svg.slice(svg.indexOf('@keyframes'), svg.indexOf('@media'))
    expect(bingkai.match(/opacity:0(?![.\d])/g)).toHaveLength(1)
    expect(bingkai).toContain('@keyframes masuk{from{opacity:0')
  })

  it('kartu masuk paling lambat 0,5 detik, jadi tidak ada celah kosong lama', () => {
    const svg = buildPrestasi(asli, 'dark')
    const tunda = [...svg.matchAll(/class="toast" style="animation-delay:([\d.]+)s/g)].map((m) => Number(m[1]))
    expect(tunda).toHaveLength(3)
    expect(tunda[1]).toBeGreaterThan(tunda[0])
    expect(Math.max(...tunda)).toBeLessThanOrEqual(0.6)
  })

  it('kilau halus berulang terus', () => {
    expect(buildPrestasi(asli, 'dark')).toMatch(/.kilau{[^}]*infinite/)
  })

  it('memberi judul dan deskripsi untuk pembaca layar', () => {
    const svg = buildPrestasi(asli, 'dark')
    expect(svg).toContain('role="img"')
    expect(svg).toMatch(/<title id="[^"]+">[^<]+<\/title>/)
  })
})
