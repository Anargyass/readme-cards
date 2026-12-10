// GitHub menyajikan gambar README lewat proxy "camo" yang menyimpan salinan.
// Cache-Control bawaan 1 jam: perubahan JSON/tema muncul di README maksimal ±1 jam kemudian.
export function svgResponse(svg: string, detik = 3600): Response {
  return new Response(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': `public, max-age=${detik}, s-maxage=${detik}`,
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
