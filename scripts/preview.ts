// Menulis SVG ke preview/ dan preview.html, supaya hasil bisa dicek tanpa login Vercel.
// Jalankan: npm run preview, lalu buka preview/preview.html di browser.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import prestasi from '../data/prestasi.json'
import { ambilAvatar, USERNAME_BAWAAN } from '../src/avatar'
import { buildBanner } from '../src/banner'
import { buildPrestasi } from '../src/prestasi'
import type { Prestasi, ThemeName } from '../src/types'

const keluar = join(process.cwd(), 'preview')
mkdirSync(keluar, { recursive: true })

const temas: ThemeName[] = ['dark', 'light']
async function tulis() {
const foto = await ambilAvatar(USERNAME_BAWAAN, 10_000)
console.log(foto ? 'Avatar terambil' : 'Avatar gagal, memakai inisial')
for (const t of temas) {
  writeFileSync(join(keluar, `banner-${t}.svg`), buildBanner(t, foto))
  writeFileSync(join(keluar, `prestasi-${t}.svg`), buildPrestasi(prestasi as Prestasi[], t))
}

// Latar sama dengan GitHub: #0d1117 (gelap) dan #ffffff (terang).
// Lebar 880 = laptop, 390 = layar HP. Gambar dimuat lewat <img> seperti di README asli.
const panel = (t: ThemeName, lebar: number) => `
<section class="${t}" style="width:${lebar}px">
  <h3>${t} · ${lebar}px</h3>
  <img src="banner-${t}.svg" alt="banner ${t}" style="width:100%">
  <img src="prestasi-${t}.svg" alt="prestasi ${t}" style="width:100%;margin-top:16px">
</section>`

const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><title>Preview readme-cards</title>
<style>
body{margin:0;padding:24px;font-family:'Segoe UI',Arial,sans-serif;background:#888;display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
section{padding:16px;box-sizing:content-box;border-radius:8px}
section.dark{background:#0d1117;color:#e6edf3}
section.light{background:#ffffff;color:#1f2328}
h3{margin:0 0 12px;font:600 14px Consolas,monospace}
img{display:block}
</style></head><body>
${temas.map((t) => panel(t, 880)).join('')}
${temas.map((t) => panel(t, 390)).join('')}
</body></html>`

writeFileSync(join(keluar, 'preview.html'), html)
console.log(`Ditulis ke ${keluar}: banner/prestasi (dark, light) + preview.html`)
}

void tulis()
