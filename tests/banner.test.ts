import { describe, expect, it } from 'vitest'
import { buildBanner, JALUR } from '../src/banner'
import { PALET } from '../src/theme'
import { assertWellFormed, hexDipakai } from './helpers'

describe('buildBanner', () => {
  it.each(['dark', 'light'] as const)('%s: SVG sah, ber-viewBox, hanya warna palet', (t) => {
    const svg = buildBanner(t)
    assertWellFormed(svg)
    expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 \d+ \d+"/)
    const palet = new Set(Object.values(PALET[t]))
    for (const hex of hexDipakai(svg)) expect(palet.has(hex), `${hex} bukan warna palet ${t}`).toBe(true)
  })

  it('memuat nama, tagline, dan minat persis sesuai tugas', () => {
    const svg = buildBanner('dark')
    expect(svg).toContain('>Anargya<')
    expect(svg).toContain('Information Technology · ITS')
    expect(svg).toContain('Web Development · Cybersecurity · IoT')
  })

  it('lebar dalam rentang 800-900', () => {
    const lebar = Number(buildBanner('dark').match(/viewBox="0 0 (\d+) /)?.[1])
    expect(lebar).toBeGreaterThanOrEqual(800)
    expect(lebar).toBeLessThanOrEqual(900)
  })

  it('tiap jalur punya pulsa yang mengalir dari simpul menuju foto', () => {
    for (const j of JALUR) expect(j.d.startsWith(`M${j.simpul[0]} ${j.simpul[1]}`)).toBe(true)
    const svg = buildBanner('dark')
    expect(JALUR.length).toBeGreaterThanOrEqual(6)
    expect((svg.match(/class="pulsa"/g) ?? []).length).toBe(JALUR.length)
    expect((svg.match(/class="simpul"/g) ?? []).length).toBe(JALUR.length)
    expect(svg).toContain('stroke-dashoffset')
  })

  it('dark dan light berbeda', () => {
    expect(buildBanner('dark')).toContain(PALET.dark.latar)
    expect(buildBanner('light')).toContain(PALET.light.latar)
    expect(buildBanner('light')).not.toContain(PALET.dark.latar)
  })

  it('menghormati prefers-reduced-motion', () => {
    const svg = buildBanner('dark')
    expect(svg).toContain('@keyframes')
    expect(svg).toContain('prefers-reduced-motion: reduce')
  })

  it('tidak memuat sumber luar, skrip, atau font web (gambar hanya data URI)', () => {
    const svg = buildBanner('dark', 'data:image/png;base64,AAAA')
    expect(svg).not.toMatch(/<script|<foreignObject|@import|url\(\s*['"]?https?:|href="(?!data:)|@font-face/i)
  })

  it('foto bulat, cincin putus-putus berputar, denyut, dan bintang berkelip; tanpa chip', () => {
    const svg = buildBanner('dark', 'data:image/png;base64,AAAA')
    expect(svg).toMatch(/<image [^>]*clip-path="url\(#foto\)"/)
    expect(svg).toContain('class="putar"')
    expect(svg).toContain('stroke-dasharray')
    expect(svg).toContain('class="denyut"')
    expect((svg.match(/class="kelip"/g) ?? []).length).toBeGreaterThanOrEqual(4)
    expect(svg).not.toContain('>U1<')
  })

  it('tidak ada kedip cepat: semua animasi berulang minimal 2 detik', () => {
    const svg = buildBanner('dark')
    const durasi = [
      ...[...svg.matchAll(/animation:[a-z]+ ([\d.]+)s[^;}]*infinite/g)],
      ...[...svg.matchAll(/animation-duration:([\d.]+)s/g)],
    ].map((m) => Number(m[1]))
    expect(durasi.length).toBeGreaterThan(0)
    for (const d of durasi) expect(d).toBeGreaterThanOrEqual(2)
  })
})

describe('banner berbahasa Inggris', () => {
  it('deskripsi untuk pembaca layar juga Inggris', () => {
    const svg = buildBanner('dark')
    expect(svg).toContain('Circuit board banner with profile photo. Interests:')
    expect(svg).not.toMatch(/Minat|papan sirkuit/)
  })
})
