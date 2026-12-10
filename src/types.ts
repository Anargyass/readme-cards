export type ThemeName = 'dark' | 'light'

// Satu kartu di data/prestasi.json
export interface Prestasi {
  ikon: 'piala' | 'perisai' // perisai = penghargaan yang bukan juara
  peringkat?: number        // untuk piala: 1 = emas, 2 = perak, selain itu perunggu
  judul: string             // mis. "1st Place · HOLOGY 9.0"
  acara: string             // lomba/penyelenggara dan tahun
  rincian: string[]         // karya, satu elemen = satu baris (maks. ±56 karakter)
}
