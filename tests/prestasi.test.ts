import { describe, expect, it } from 'vitest'
import data from '../data/prestasi.json'
import { buildPrestasi } from '../src/prestasi'
import { PALET } from '../src/theme'
import type { Prestasi } from '../src/types'
import { assertWellFormed, hexDipakai } from './helpers'

const contoh: Prestasi[] = [
  { peringkat: 1, judul: 'Juara 1', lomba: 'Lomba A', tempat: 'Kampus A' },
  { peringkat: 2, judul: 'Juara 2', lomba: 'Lomba B', kategori: 'Kategori B', tempat: 'Kampus B' },
  { peringkat: 3, judul: 'Juara 3', lomba: 'Lomba C', tempat: 'Kampus C' },
]

const jumlahToast = (svg: string) => (svg.match(/<g class="toast"/g) ?? []).length

describe('data/prestasi.json', () => {
  it('berisi tepat 2 prestasi sesuai yang diberikan', () => {
    expect(data).toHaveLength(2)
    expect(data[0]).toMatchObject({ peringkat: 1, judul: 'Juara 1', lomba: 'Hology 9.0', kategori: 'IoT Innovation Proposal', tempat: 'Universitas Brawijaya' })
    expect(data[1]).toMatchObject({ peringkat: 2, judul: 'Juara 2', lomba: 'DINACOM Hackathon', tempat: 'UDINUS, Semarang' })
  })
})

describe('buildPrestasi', () => {
  it('jumlah toast = jumlah item JSON (2 dari data asli)', () => {
    expect(jumlahToast(buildPrestasi(data as Prestasi[], 'dark'))).toBe(2)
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
    const svg = buildPrestasi(data as Prestasi[], t)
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

  it('menampilkan teks prestasi apa adanya dan tidak menambah data lain', () => {
    const svg = buildPrestasi(data as Prestasi[], 'dark')
    expect(svg).toContain('Juara 1 · Hology 9.0')
    expect(svg).toContain('IoT Innovation Proposal · Universitas Brawijaya')
    expect(svg).toContain('Juara 2 · DINACOM Hackathon')
    expect(svg).toContain('UDINUS, Semarang')
    expect(svg.replace(/xmlns="[^"]*"/, "")).not.toMatch(/\b20\d\d\b/) // tidak ada tahun karangan
  })

  it('meng-escape teks dari JSON (tidak bisa menyisipkan tag)', () => {
    const jahat: Prestasi[] = [{ peringkat: 1, judul: 'Juara <1>', lomba: '"A" & <script>alert(1)</script>', tempat: "T'x" }]
    const svg = buildPrestasi(jahat, 'dark')
    assertWellFormed(svg)
    expect(svg).not.toContain('<script')
    expect(svg).toContain('&lt;script&gt;')
    expect(svg).toContain('&amp;')
  })

  it('teks yang sangat panjang dipotong supaya tidak keluar kartu', () => {
    const panjang: Prestasi[] = [{ peringkat: 1, judul: 'Juara 1', lomba: 'x'.repeat(200), tempat: 'y'.repeat(200) }]
    const svg = buildPrestasi(panjang, 'dark')
    expect(svg).not.toContain('x'.repeat(100))
    expect(svg).toContain('…')
  })

  it('tidak memuat sumber luar, skrip, atau font web', () => {
    const svg = buildPrestasi(data as Prestasi[], 'dark')
    expect(svg).not.toMatch(/<script|<foreignObject|<image|@import|url\(\s*['"]?https?:|href=|@font-face/i)
  })

  it('menghormati prefers-reduced-motion dan memakai animasi CSS', () => {
    const svg = buildPrestasi(data as Prestasi[], 'dark')
    expect(svg).toContain('@keyframes')
    expect(svg).toContain('prefers-reduced-motion: reduce')
  })

  it('peringkat 1 berikon emas, peringkat 2 berikon perak, lainnya perunggu', () => {
    const emas = buildPrestasi([contoh[0]], 'dark')
    const perak = buildPrestasi([contoh[1]], 'dark')
    const perunggu = buildPrestasi([contoh[2]], 'dark')
    expect(emas).toContain(PALET.dark.emas)
    expect(perak).toContain(PALET.dark.perak)
    expect(perunggu).toContain(PALET.dark.perunggu)
  })

  it('kartu tidak pernah hilang: masuk sekali saja, tidak ada fase keluar', () => {
    const svg = buildPrestasi(data as Prestasi[], 'dark')
    expect(svg).toMatch(/\.toast\{animation:masuk [^}]*\}/)
    expect(svg.match(/\.toast\{[^}]*\}/)?.[0]).not.toContain('infinite')
    // satu-satunya opacity:0 di keyframes adalah titik awal masuk
    const bingkai = svg.slice(svg.indexOf('@keyframes'), svg.indexOf('@media'))
    expect(bingkai.match(/opacity:0(?![.\d])/g)).toHaveLength(1)
    expect(bingkai).toContain('@keyframes masuk{from{opacity:0')
  })

  it('kartu kedua masuk paling lambat 0,5 detik, jadi tidak ada celah kosong lama', () => {
    const svg = buildPrestasi(data as Prestasi[], 'dark')
    const tunda = [...svg.matchAll(/class="toast" style="animation-delay:([\d.]+)s/g)].map((m) => Number(m[1]))
    expect(tunda).toHaveLength(2)
    expect(tunda[1]).toBeGreaterThan(tunda[0])
    expect(tunda[1]).toBeLessThanOrEqual(0.5)
  })

  it('kilau halus berulang terus', () => {
    expect(buildPrestasi(data as Prestasi[], 'dark')).toMatch(/.kilau{[^}]*infinite/)
  })

  it('memberi judul dan deskripsi untuk pembaca layar', () => {
    const svg = buildPrestasi(data as Prestasi[], 'dark')
    expect(svg).toContain('role="img"')
    expect(svg).toMatch(/<title id="[^"]+">[^<]+<\/title>/)
  })
})
