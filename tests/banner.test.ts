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

  it('tiap jalur tembaga punya pulsa cahaya (stroke-dashoffset) dan simpul di ujungnya', () => {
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

  it('tidak memuat sumber luar, skrip, atau font web', () => {
    const svg = buildBanner('dark')
    expect(svg).not.toMatch(/<script|<foreignObject|<image|@import|url\(\s*['"]?https?:|href=|@font-face/i)
  })
})
