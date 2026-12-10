// Foto GitHub diambil di server lalu ditanam sebagai data URI, karena SVG di README
// (lewat proxy camo GitHub) tidak boleh memuat gambar dari luar.
// Alamat foto dikunci: endpoint tidak bisa dipakai mengambil foto atau alamat lain.
const ALAMAT_FOTO = 'https://github.com/Anargyass.png?size=200'
const TIPE_BOLEH = ['image/png', 'image/jpeg', 'image/gif'] // SVG sengaja tidak boleh
const MAKS_BYTE = 200_000

// Mengembalikan data URI, atau null kalau gagal apa pun (banner lalu memakai inisial).
export async function ambilAvatar(batasMs = 3000): Promise<string | null> {
  try {
    const res = await fetch(ALAMAT_FOTO, { signal: AbortSignal.timeout(batasMs) })
    const tipe = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
    if (!res.ok || !TIPE_BOLEH.includes(tipe)) return null
    const isi = await res.arrayBuffer()
    if (isi.byteLength === 0 || isi.byteLength > MAKS_BYTE) return null
    return `data:${tipe};base64,${Buffer.from(isi).toString('base64')}`
  } catch {
    return null
  }
}
