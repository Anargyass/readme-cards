import prestasi from '../data/prestasi.json'
import { buildPrestasi } from '../src/prestasi'
import { svgResponse } from '../src/svgResponse'
import { parseTheme } from '../src/theme'
import type { Prestasi } from '../src/types'

// GET /api/prestasi?theme=dark|light
// Data diambil dari data/prestasi.json (impor statis, jadi ikut ter-bundle saat deploy).
export default {
  fetch(request: Request): Response {
    const theme = parseTheme(new URL(request.url).searchParams.get('theme'))
    return svgResponse(buildPrestasi(prestasi as Prestasi[], theme))
  },
}
