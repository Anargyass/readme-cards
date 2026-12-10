import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import banner from '../api/banner'
import prestasi from '../api/prestasi'

const panggil = (h: { fetch(r: Request): Response | Promise<Response> }, url: string) => Promise.resolve(h.fetch(new Request(url)))

// Tanpa jaringan sungguhan: banner memakai avatar cadangan.
beforeAll(() => vi.stubGlobal('fetch', async () => new Response('', { status: 404 })))
afterAll(() => vi.unstubAllGlobals())

describe.each([
  ['banner', banner],
  ['prestasi', prestasi],
] as const)('API /api/%s', (_nama, handler) => {
  it('mengirim SVG dengan Content-Type dan Cache-Control untuk proxy camo GitHub', async () => {
    const res = await panggil(handler, 'https://x.test/api/x?theme=light')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/svg+xml; charset=utf-8')
    expect(res.headers.get('cache-control')).toMatch(/max-age=\d+/)
    expect(res.headers.get('x-content-type-options')).toBe('nosniff')
    expect(await res.text()).toMatch(/^<svg /)
  })

  it('theme=light dan theme=dark menghasilkan isi berbeda', async () => {
    const terang = await (await panggil(handler, 'https://x.test/api/x?theme=light')).text()
    const gelap = await (await panggil(handler, 'https://x.test/api/x?theme=dark')).text()
    expect(terang).not.toBe(gelap)
  })

  it('theme tidak dikenal atau tanpa theme → dark (tidak error)', async () => {
    const gelap = await (await panggil(handler, 'https://x.test/api/x?theme=dark')).text()
    expect(await (await panggil(handler, 'https://x.test/api/x?theme=pelangi')).text()).toBe(gelap)
    expect(await (await panggil(handler, 'https://x.test/api/x')).text()).toBe(gelap)
  })
})
