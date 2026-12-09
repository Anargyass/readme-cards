# readme-cards

**Ringkasan:** dua endpoint kecil di Vercel yang menghasilkan gambar SVG beranimasi untuk README profil GitHub: `/api/banner` (papan sirkuit IoT) dan `/api/prestasi` (notifikasi "Achievement unlocked"). Keduanya punya tema `dark` dan `light`. Data prestasi ada di satu file JSON. Tes dan preview bisa dijalankan tanpa login Vercel.

```
/api/banner?theme=dark|light     banner nama + jalur sirkuit dengan cahaya mengalir
/api/prestasi?theme=dark|light   kartu trofi bergiliran, isi dari data/prestasi.json
```

## Menjalankan di komputer sendiri

```bash
npm install
npm test            # 45 tes (escape XML, tema, jumlah item dari JSON, handler)
npm run typecheck   # cek tipe TypeScript
npm run preview     # tulis SVG + preview/preview.html (gelap, terang, lebar laptop & HP)
```

Buka `preview/preview.html` di browser. Folder `preview/` tidak ikut git.

## Deploy ke Vercel (langkah untuk kamu)

1. Push repo ini ke GitHub (misalnya `Anargyass/readme-cards`).
2. Di vercel.com pilih **Add New → Project**, impor repo itu, biarkan pengaturan bawaan (tidak perlu `vercel.json`), lalu **Deploy**.
3. Catat alamatnya, misalnya `https://readme-cards-xxxx.vercel.app`. Cek `…/api/banner?theme=dark` di browser: harus tampil gambar.
4. Di README profil, ganti `https://READMECARDS.vercel.app` dengan alamat itu (komentar di bagian atas README profil menjelaskan caranya).

Catatan: belum diuji di Vercel sungguhan. Yang belum terbukti: file `data/prestasi.json` ikut terbawa ke fungsi. Kalau `/api/prestasi` error 500 setelah deploy, lihat log fungsi di dashboard Vercel.

## Menambah prestasi

Edit `data/prestasi.json`, tambahkan satu objek, simpan, push. Kartu bertambah sendiri.

```json
{
  "peringkat": 3,
  "judul": "Juara 3",
  "lomba": "Nama Lomba",
  "kategori": "Opsional, baris kedua",
  "tempat": "Penyelenggara, Kota"
}
```

`peringkat` 1 = emas, 2 = perak, 3 = perunggu. Teks yang terlalu panjang dipotong dengan "…" supaya tidak keluar kartu. GitHub menyimpan gambar di cache (sekitar 1 jam), jadi perubahan baru terlihat setelah itu.

## Struktur

| File | Fungsi |
|---|---|
| `api/banner.ts`, `api/prestasi.ts` | Handler Vercel: baca `?theme=`, panggil pembuat SVG, kirim respons |
| `src/banner.ts`, `src/prestasi.ts` | Fungsi murni (data + tema → string SVG) |
| `src/theme.ts` | Semua warna di satu tempat (`PALET`), ganti tema cukup di sini |
| `src/xml.ts` | `escapeXml` dan `potong` (teks aman untuk SVG) |
| `src/svgResponse.ts` | Header: `image/svg+xml`, `Cache-Control` 1 jam |
| `scripts/preview.ts` | Pembuat preview lokal |
| `tests/` | Tes vitest |

## Alasan desain

- **Banner papan sirkuit:** minatnya IoT, jadi latar diambil dari papan PCB: hijau solder mask, jalur tembaga, pad emas, dan cahaya kecil yang mengalir dari chip ke tiap simpul. Teks sengaja berada di sisi kiri yang bebas jalur.
- **Kartu prestasi:** meniru notifikasi trofi di game, karena lomba memang terasa seperti "level yang diselesaikan". Kartu muncul bergantian lalu mengulang. Piala emas dan perak digambar sendiri di SVG.
- **Warna:** dasar dari palet Color Hunt [#D98327 · #ECE8AF · #4A943E · #186049](https://colorhunt.co/palette/d98327ece8af4a943e186049). Warna medali (emas, perak, perunggu) mengikuti konvensi medali dan berada di luar palet itu. Semua teks dicek kontrasnya (minimal 4,5:1) di tes.
- **Batasan GitHub:** README membuang JavaScript dan CSS, jadi gerak memakai CSS `@keyframes` di dalam SVG yang dimuat lewat `<img>`. Tidak ada font web atau gambar luar. Dengan `prefers-reduced-motion` semua animasi berhenti dan isi tetap terbaca.
