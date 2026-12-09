import type { ThemeName } from './types'

// SATU-SATUNYA tempat warna. Sumber palet: Color Hunt
// https://colorhunt.co/palette/d98327ece8af4a943e186049  (#D98327 tembaga, #ECE8AF emas pucat, #4A943E hijau, #186049 hijau tua)
// Alasan: papan sirkuit (PCB) = solder mask hijau tua + jalur tembaga + pad emas. Cocok dengan minat IoT.
// Warna lain diturunkan dari empat warna itu (lebih gelap/terang). Medali emas/perak/perunggu mengikuti konvensi medali.
// Kartu selalu punya latar sendiri, jadi tampil sama baiknya di halaman GitHub gelap (#0D1117) maupun terang (#FFFFFF).
export interface Palet {
  latar: string      // latar kartu
  latar2: string     // latar medali / lapisan kedua
  tepi: string       // garis tepi kartu
  grid: string       // titik-titik grid papan
  tembaga: string    // jalur sirkuit
  pulsa: string      // cahaya yang mengalir di jalur
  hijau: string      // inti simpul, LED
  teks: string
  teksRedup: string
  cip: string        // badan chip
  cipTepi: string
  emas: string
  perak: string
  perunggu: string
}

export const PALET: Record<ThemeName, Palet> = {
  dark: {
    latar: '#0E2620', latar2: '#143A31', tepi: '#2A5B4F', grid: '#1B4137',
    tembaga: '#D98327', pulsa: '#ECE8AF', hijau: '#4A943E',
    teks: '#ECE8AF', teksRedup: '#A8C9B0',
    cip: '#0A1C17', cipTepi: '#3E7F6C',
    emas: '#E2B13C', perak: '#C9CFD6', perunggu: '#C98150',
  },
  light: {
    latar: '#F6F2D3', latar2: '#E9E4B8', tepi: '#BDB57A', grid: '#E2DCAA',
    tembaga: '#B3641A', pulsa: '#186049', hijau: '#4A943E',
    teks: '#12332B', teksRedup: '#3F594E',
    cip: '#186049', cipTepi: '#12332B',
    emas: '#C8961C', perak: '#8A939E', perunggu: '#A6622F',
  },
}

// Nilai di luar dark/light (atau kosong) jatuh ke dark supaya URL yang salah ketik tetap menghasilkan gambar.
export function parseTheme(nilai: string | null | undefined): ThemeName {
  return (nilai ?? '').toLowerCase() === 'light' ? 'light' : 'dark'
}
