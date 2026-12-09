import { buildBanner } from '../src/banner'
import { svgResponse } from '../src/svgResponse'
import { parseTheme } from '../src/theme'

// GET /api/banner?theme=dark|light
export default {
  fetch(request: Request): Response {
    const theme = parseTheme(new URL(request.url).searchParams.get('theme'))
    return svgResponse(buildBanner(theme))
  },
}
