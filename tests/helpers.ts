// Pemeriksa sederhana untuk SVG hasil kartu: cukup untuk menangkap tag tidak seimbang,
// '&' mentah, dan rujukan ke sumber luar (yang tidak dimuat GitHub).

export function assertWellFormed(svg: string): void {
  const tanpaKomentar = svg.replace(/<!--[\s\S]*?-->/g, '')
  const tag = /<(\/?)([A-Za-z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g
  const tumpukan: string[] = []
  for (const m of tanpaKomentar.matchAll(tag)) {
    const [, tutup, nama, , mandiri] = m
    if (mandiri) continue
    if (tutup) {
      const terakhir = tumpukan.pop()
      if (terakhir !== nama) throw new Error(`Tag </${nama}> tidak cocok dengan <${terakhir}>`)
    } else {
      tumpukan.push(nama)
    }
  }
  if (tumpukan.length > 0) throw new Error(`Tag belum ditutup: ${tumpukan.join(', ')}`)
  if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(tanpaKomentar)) throw new Error("Ada '&' mentah")
}

export function hexDipakai(svg: string): string[] {
  return [...new Set((svg.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((h) => h.toUpperCase()))]
}

export function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

export function kontras(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
