import { ambilAvatar, USERNAME_BAWAAN, usernameSah } from '../src/avatar'
import { buildBanner } from '../src/banner'
import { svgResponse } from '../src/svgResponse'
import { parseTheme } from '../src/theme'

// GET /api/banner?theme=dark|light&user=<username GitHub, bawaan Anargyass>
export default {
  async fetch(request: Request): Promise<Response> {
    const q = new URL(request.url).searchParams
    const user = q.get('user') ?? USERNAME_BAWAAN
    if (!usernameSah(user)) return new Response('Username GitHub tidak valid', { status: 400 })
    const foto = await ambilAvatar(user)
    const svg = buildBanner(parseTheme(q.get('theme')), foto, user[0].toUpperCase())
    // Kalau foto gagal, cache hanya 5 menit supaya inisial cadangan tidak menempel lama.
    return svgResponse(svg, foto ? 3600 : 300)
  },
}
