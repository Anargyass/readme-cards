// Karakter yang tidak boleh ada di XML 1.0 (SVG yang memuatnya ditolak browser).
const DILARANG = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g
const GANTI: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }

// Semua teks dari JSON wajib lewat sini sebelum masuk ke SVG.
export function escapeXml(nilai: string): string {
  if (nilai === null || nilai === undefined) return ''
  return String(nilai).replace(DILARANG, '').replace(/[&<>"']/g, (c) => GANTI[c])
}

// Memotong teks panjang supaya tidak keluar dari kartu (SVG tidak punya "overflow: ellipsis").
export function potong(teks: string, maks: number): string {
  return teks.length <= maks ? teks : `${teks.slice(0, maks - 1)}…`
}
