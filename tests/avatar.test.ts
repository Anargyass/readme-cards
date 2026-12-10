import { afterEach, describe, expect, it, vi } from 'vitest'
import banner from '../api/banner'
import { ambilAvatar, usernameSah } from '../src/avatar'
import { assertWellFormed } from './helpers'

const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
const gambar = (tipe = 'image/png', isi: Uint8Array = PNG) => new Response(isi as BodyInit, { headers: { 'content-type': tipe } })
const palsu = (hasil: () => Promise<Response>) => {
  const f = vi.fn((_url: string, _opsi?: RequestInit) => hasil())
  vi.stubGlobal('fetch', f)
  return f
}
const panggil = (query = '') => banner.fetch(new Request(`https://x.test/api/banner${query}`))

afterEach(() => vi.unstubAllGlobals())

describe('usernameSah', () => {
  it.each(['Anargyass', 'a', 'abc-def', 'x'.repeat(39)])('menerima %s', (u) => expect(usernameSah(u)).toBe(true))
  it.each(['', '-a', 'a-', 'a--b', 'x'.repeat(40), '../etc', 'a/b', 'a.png', 'a?b=1', 'evil.com', 'a b', 'a\n'])(
    'menolak %j', (u) => expect(usernameSah(u)).toBe(false))
})

describe('ambilAvatar', () => {
  it('sukses: data URI base64 dari github.com, ukuran 200, dengan batas waktu', async () => {
    const f = palsu(async () => gambar())
    expect(await ambilAvatar('Anargyass')).toBe(`data:image/png;base64,${Buffer.from(PNG).toString('base64')}`)
    expect(f.mock.calls[0][0]).toBe('https://github.com/Anargyass.png?size=200')
    expect(f.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal)
  })

  it.each([
    ['jaringan gagal', async () => { throw new TypeError('gagal') }],
    ['timeout', async () => { throw new DOMException('habis waktu', 'TimeoutError') }],
    ['404', async () => new Response('x', { status: 404 })],
    ['bukan gambar', async () => gambar('text/html')],
    ['SVG ditolak', async () => gambar('image/svg+xml')],
    ['kosong', async () => gambar('image/png', new Uint8Array())],
    ['terlalu besar', async () => gambar('image/png', new Uint8Array(300_000))],
  ] as [string, () => Promise<Response>][])('%s → null', async (_n, hasil) => {
    palsu(hasil)
    expect(await ambilAvatar('Anargyass')).toBeNull()
  })

  it('benar-benar berhenti saat server tidak menjawab', async () => {
    vi.stubGlobal('fetch', (_u: string, o: RequestInit) => new Promise((_ok, gagal) => o.signal?.addEventListener('abort', () => gagal(o.signal?.reason))))
    expect(await ambilAvatar('Anargyass', 20)).toBeNull()
  })

  it('username tidak sah tidak pernah memanggil jaringan', async () => {
    const f = palsu(async () => gambar())
    expect(await ambilAvatar('a/../b')).toBeNull()
    expect(f).not.toHaveBeenCalled()
  })
})

describe('GET /api/banner (avatar)', () => {
  it('default Anargyass: foto ditanam, cache 1 jam', async () => {
    const f = palsu(async () => gambar())
    const res = await panggil()
    const svg = await res.text()
    assertWellFormed(svg)
    expect(f.mock.calls[0][0]).toContain('/Anargyass.png')
    expect(svg).toContain('href="data:image/png;base64,')
    expect(res.headers.get('cache-control')).toContain('max-age=3600')
  })

  it('?user= yang sah dipakai', async () => {
    const f = palsu(async () => gambar())
    await panggil('?user=octocat')
    expect(f.mock.calls[0][0]).toContain('/octocat.png')
  })

  it('gagal ambil: tetap 200, inisial A, cache pendek supaya cepat pulih', async () => {
    palsu(async () => { throw new DOMException('habis waktu', 'TimeoutError') })
    const res = await panggil()
    const svg = await res.text()
    expect(res.status).toBe(200)
    assertWellFormed(svg)
    expect(svg).not.toContain('<image')
    expect(svg).toMatch(/class="inisial"[^>]*>A<\/text>/)
    expect(res.headers.get('cache-control')).toContain('max-age=300,')
  })

  it.each(['?user=../x', '?user=evil.com%2Fa', '?user=', '?user=' + 'x'.repeat(40)])('%s ditolak 400 tanpa fetch', async (q) => {
    const f = palsu(async () => gambar())
    const res = await panggil(q)
    expect(res.status).toBe(400)
    expect(f).not.toHaveBeenCalled()
  })
})
