import { describe, expect, it } from 'vitest'
import judul from '../api/judul'
import { buildJudul, JUDUL } from '../src/judul'
import { PALET } from '../src/theme'
import { assertWellFormed, kontras } from './helpers'

const panggil = (url: string) => Promise.resolve(judul.fetch(new Request(url)))

describe('buildJudul', () => {
  it.each(Object.keys(JUDUL))('%s: SVG rapi di kedua tema, memuat teks judul', (id) => {
    for (const t of ['dark', 'light'] as const) {
      const svg = buildJudul(id, t)!
      assertWellFormed(svg)
      expect(svg).toContain(`>${JUDUL[id]}</text>`)
      expect(svg).not.toMatch(/href=|url\(/)
    }
  })

  it('id tidak dikenal menghasilkan null', () => {
    expect(buildJudul('<script>', 'dark')).toBeNull()
    expect(buildJudul('', 'light')).toBeNull()
  })

  it('teks judul terbaca di latar halaman GitHub (≥ 4,5:1)', () => {
    expect(kontras(PALET.dark.teks, '#0D1117')).toBeGreaterThanOrEqual(4.5)
    expect(kontras(PALET.light.teks, '#FFFFFF')).toBeGreaterThanOrEqual(4.5)
  })
})

describe('API /api/judul', () => {
  it('mengirim SVG untuk id yang dikenal', async () => {
    const res = await panggil('https://x.test/api/judul?id=toolbox&theme=light')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/svg+xml; charset=utf-8')
    expect(await res.text()).toMatch(/^<svg /)
  })

  it('id tidak dikenal: 404', async () => {
    expect((await panggil('https://x.test/api/judul?id=apa-saja')).status).toBe(404)
    expect((await panggil('https://x.test/api/judul')).status).toBe(404)
  })
})
