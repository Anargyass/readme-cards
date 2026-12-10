import { ambilAvatar } from '../src/avatar'
import { buildBanner } from '../src/banner'
import { svgResponse } from '../src/svgResponse'
import { parseTheme } from '../src/theme'

// GET /api/banner?theme=dark|light  (foto selalu milik Anargyass; parameter lain diabaikan)
export default {
  async fetch(request: Request): Promise<Response> {
    const foto = await ambilAvatar()
    const svg = buildBanner(parseTheme(new URL(request.url).searchParams.get('theme')), foto)
    // Kalau foto gagal, cache hanya 5 menit supaya inisial cadangan tidak menempel lama.
    return svgResponse(svg, foto ? 3600 : 300)
  },
}
