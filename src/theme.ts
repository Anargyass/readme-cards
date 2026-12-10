import type { ThemeName } from './types'

// SATU-SATUNYA tempat warna. Palet "Gwenpool" (arahan user): putih bersih, pink permen karet/pastel,
// emas pirang. Hanya warnanya; tanpa gambar, logo, atau karakter.
// Mode terang: pink dan emas hanya untuk garis/hiasan; teks selalu merah-keunguan tua (kontras AA).
// Medali perak/perunggu mengikuti konvensi medali.
// Kartu selalu punya latar sendiri, jadi tampil sama baiknya di halaman GitHub gelap maupun terang.
export interface Palet {
  latar: string      // latar kartu
  latar2: string     // latar medali / lapisan kedua
  tepi: string       // garis tepi kartu
  grid: string       // titik-titik grid papan
  jalur: string      // jalur sirkuit
  pulsa: string      // listrik yang mengalir di jalur, kilau
  inti: string       // inti simpul, cincin foto
  teks: string
  teksRedup: string
  emas: string       // bintang, trofi, cincin emas
  perak: string
  perunggu: string
}

export const PALET: Record<ThemeName, Palet> = {
  dark: {
    latar: '#170C22', latar2: '#2C1A3C', tepi: '#7A4A78', grid: '#32203F',
    jalur: '#F4A6C8', pulsa: '#F8E08E', inti: '#FF8FC0',
    teks: '#FFFFFF', teksRedup: '#EBD3E4',
    emas: '#F2CF66', perak: '#D9D6E8', perunggu: '#DD9C76',
  },
  light: {
    latar: '#FFFFFF', latar2: '#FFE8F2', tepi: '#F27FB0', grid: '#FBD5E5',
    jalur: '#F58CBA', pulsa: '#E6A817', inti: '#E8579A',
    teks: '#5A0F38', teksRedup: '#7D3459',
    emas: '#DDA520', perak: '#8E8AA0', perunggu: '#B26E45',
  },
}

// Nilai di luar dark/light (atau kosong) jatuh ke dark supaya URL yang salah ketik tetap menghasilkan gambar.
export function parseTheme(nilai: string | null | undefined): ThemeName {
  return (nilai ?? '').toLowerCase() === 'light' ? 'light' : 'dark'
}
