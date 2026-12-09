import { describe, expect, it } from 'vitest'
import { escapeXml, potong } from '../src/xml'

describe('escapeXml', () => {
  it('mengubah 5 karakter khusus XML', () => {
    expect(escapeXml(`Tom & "Jerry" <b>'x'</b>`)).toBe('Tom &amp; &quot;Jerry&quot; &lt;b&gt;&apos;x&apos;&lt;/b&gt;')
  })

  it('tidak melipatgandakan escape pada teks biasa', () => {
    expect(escapeXml('IoT Innovation Proposal · Universitas Brawijaya')).toBe('IoT Innovation Proposal · Universitas Brawijaya')
  })

  it('membuang karakter kontrol yang dilarang XML 1.0', () => {
    expect(escapeXml('a\u0000b\u0008c\u000Bd\u001Fe')).toBe('abcde')
    expect(escapeXml('baris\nbaru\ttab')).toBe('baris\nbaru\ttab')
  })

  it('mengubah nilai non-string jadi string aman', () => {
    expect(escapeXml(12 as unknown as string)).toBe('12')
    expect(escapeXml(undefined as unknown as string)).toBe('')
  })
})

describe('potong', () => {
  it('tidak mengubah teks yang cukup pendek', () => {
    expect(potong('Juara 1', 10)).toBe('Juara 1')
  })
  it('memotong teks panjang dengan elipsis', () => {
    expect(potong('abcdefghij', 6)).toBe('abcde…')
  })
})
