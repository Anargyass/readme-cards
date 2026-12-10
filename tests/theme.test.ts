import { describe, expect, it } from 'vitest'
import { PALET, parseTheme } from '../src/theme'
import { kontras } from './helpers'

describe('parseTheme', () => {
  it('menerima dark dan light', () => {
    expect(parseTheme('dark')).toBe('dark')
    expect(parseTheme('light')).toBe('light')
  })
  it('nilai lain, kosong, atau berbeda huruf besar jatuh ke dark', () => {
    expect(parseTheme(null)).toBe('dark')
    expect(parseTheme(undefined)).toBe('dark')
    expect(parseTheme('neon')).toBe('dark')
    expect(parseTheme('LIGHT')).toBe('light')
    expect(parseTheme('<script>')).toBe('dark')
  })
})

describe('PALET', () => {
  const nama = ['dark', 'light'] as const

  it.each(nama)('%s: semua nilai berupa hex 6 digit huruf besar', (t) => {
    for (const nilai of Object.values(PALET[t])) expect(nilai).toMatch(/^#[0-9A-F]{6}$/)
  })

  it('dark dan light punya kunci yang sama', () => {
    expect(Object.keys(PALET.dark).sort()).toEqual(Object.keys(PALET.light).sort())
  })

  it.each(nama)('%s: teks utama dan redup ≥ 4,5:1 di atas latar kartu', (t) => {
    expect(kontras(PALET[t].teks, PALET[t].latar)).toBeGreaterThanOrEqual(4.5)
    expect(kontras(PALET[t].teksRedup, PALET[t].latar)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(nama)('%s: kartu terbaca di halaman GitHub gelap (#0D1117) dan terang (#FFFFFF)', (t) => {
    // Kartu punya latar sendiri, jadi tepinya harus terlihat di kedua halaman (≥ 1,3:1 cukup untuk garis dekoratif)
    expect(Math.max(kontras(PALET[t].latar, '#0D1117'), kontras(PALET[t].tepi, '#0D1117'))).toBeGreaterThanOrEqual(1.1)
    expect(kontras(PALET[t].tepi, '#FFFFFF')).toBeGreaterThanOrEqual(1.3)
  })
})

describe('tema pink-putih-emas', () => {
  it('terang berlatar putih, gelap berteks putih', () => {
    expect(PALET.light.latar).toBe('#FFFFFF')
    expect(PALET.dark.teks).toBe('#FFFFFF')
  })

  it.each(['dark', 'light'] as const)('%s: teks juga terbaca di lapisan kedua (latar2)', (t) => {
    expect(kontras(PALET[t].teks, PALET[t].latar2)).toBeGreaterThanOrEqual(4.5)
  })

  it('terang: pink dan emas tidak pernah jadi warna teks', () => {
    const { teks, teksRedup, jalur, pulsa, emas } = PALET.light
    expect([jalur, pulsa, emas]).not.toContain(teks)
    expect([jalur, pulsa, emas]).not.toContain(teksRedup)
  })
})
