export type ThemeName = 'dark' | 'light'

// Satu baris di data/prestasi.json
export interface Prestasi {
  peringkat: number // 1 = emas, 2 = perak, selain itu perunggu
  judul: string     // mis. "Juara 1"
  lomba: string     // mis. "Hology 9.0"
  kategori?: string // opsional, mis. "IoT Innovation Proposal"
  tempat: string    // penyelenggara/kota
}
