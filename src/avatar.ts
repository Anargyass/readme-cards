// Foto GitHub diambil di server lalu ditanam sebagai data URI, karena SVG di README
// (lewat proxy camo GitHub) tidak boleh memuat gambar dari luar.
const POLA_USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i
const TIPE_BOLEH = ['image/png', 'image/jpeg', 'image/gif'] // SVG sengaja tidak boleh
const MAKS_BYTE = 200_000

export const USERNAME_BAWAAN = 'Anargyass'

// Aturan username GitHub: huruf/angka/strip tunggal, maks. 39. Ini juga mencegah URL dibelokkan (bukan proxy bebas).
export function usernameSah(nama: string): boolean {
  return POLA_USERNAME.test(nama) && !nama.includes('\n')
}

// Mengembalikan data URI, atau null kalau gagal apa pun (banner lalu memakai inisial).
export async function ambilAvatar(nama: string, batasMs = 3000): Promise<string | null> {
  if (!usernameSah(nama)) return null
  try {
    const res = await fetch(`https://github.com/${nama}.png?size=200`, { signal: AbortSignal.timeout(batasMs) })
    const tipe = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
    if (!res.ok || !TIPE_BOLEH.includes(tipe)) return null
    const isi = await res.arrayBuffer()
    if (isi.byteLength === 0 || isi.byteLength > MAKS_BYTE) return null
    return `data:${tipe};base64,${Buffer.from(isi).toString('base64')}`
  } catch {
    return null
  }
}
