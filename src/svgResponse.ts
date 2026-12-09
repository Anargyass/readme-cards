// GitHub menyajikan gambar README lewat proxy "camo" yang menyimpan salinan.
// Cache-Control 1 jam: perubahan JSON/tema muncul di README maksimal ±1 jam kemudian.
export function svgResponse(svg: string): Response {
  return new Response(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
