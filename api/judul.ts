import { buildJudul } from '../src/judul'
import { svgResponse } from '../src/svgResponse'
import { parseTheme } from '../src/theme'

// GET /api/judul?id=achievements|toolbox|projects|languages|connect&theme=dark|light
// id di luar daftar: 404, supaya teks judul tidak bisa diisi orang lain.
export default {
  fetch(request: Request): Response {
    const url = new URL(request.url)
    const svg = buildJudul(url.searchParams.get('id') ?? '', parseTheme(url.searchParams.get('theme')))
    if (!svg) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    return svgResponse(svg)
  },
}
