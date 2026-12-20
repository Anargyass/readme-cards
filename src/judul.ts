import { PALET } from './theme'
import type { ThemeName } from './types'
import { escapeXml } from './xml'

// Judul bagian README ("Achievements", "Toolbox", ...) sebagai SVG, pengganti "## + emoji".
// Hanya teks dari daftar ini yang dilayani, supaya endpoint tidak bisa dipakai menulis teks sembarang.
export const JUDUL: Record<string, string> = {
  achievements: 'Achievements',
  toolbox: 'Toolbox',
  projects: 'Featured projects',
  languages: 'Top languages',
  connect: 'Connect',
}

const LEBAR = 860
const TINGGI = 56
const SANS = "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif"

// Latar transparan: README memasang versi terang/gelap lewat <picture>, jadi warna teks
// mengikuti tema halaman GitHub. Aksen: garis emas pendek lalu garis tipis pink sampai ujung.
export function buildJudul(id: string, theme: ThemeName): string | null {
  const teks = JUDUL[id]
  if (!teks) return null
  const p = PALET[theme]
  const garisY = 46
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${LEBAR}" height="${TINGGI}" viewBox="0 0 ${LEBAR} ${TINGGI}" role="img" aria-label="${escapeXml(teks)}">`
    + `<style>`
    + `.emas{stroke-dasharray:64;stroke-dashoffset:64;animation:tarik .8s cubic-bezier(.2,.8,.2,1) .1s forwards}`
    + `.tipis{opacity:0;animation:muncul .8s ease-out .5s forwards}`
    + `@keyframes tarik{to{stroke-dashoffset:0}}`
    + `@keyframes muncul{to{opacity:1}}`
    + `@media (prefers-reduced-motion:reduce){.emas,.tipis{animation:none;stroke-dashoffset:0;opacity:1}}`
    + `</style>`
    + `<text x="0" y="32" font-family="${SANS}" font-size="24" font-weight="700" letter-spacing="0.2" fill="${p.teks}">${escapeXml(teks)}</text>`
    + `<line class="tipis" x1="72" y1="${garisY}" x2="${LEBAR}" y2="${garisY}" stroke="${p.tepi}" stroke-width="1" stroke-opacity="0.85"/>`
    + `<line class="emas" x1="0" y1="${garisY}" x2="64" y2="${garisY}" stroke="${p.emas}" stroke-width="3" stroke-linecap="round"/>`
    + `</svg>`
}
