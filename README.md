# readme-cards

**Ringkasan:** dua endpoint kecil di Vercel yang menghasilkan gambar SVG beranimasi untuk README profil GitHub: `/api/banner` (papan sirkuit IoT dengan foto GitHub) dan `/api/prestasi` (notifikasi "Achievement unlocked"). Keduanya punya tema `dark` dan `light`. Data prestasi ada di satu file JSON. Tes dan preview bisa dijalankan tanpa login Vercel.

```
/api/banner?theme=dark|light     banner nama + foto GitHub, listrik mengalir ke foto
/api/prestasi?theme=dark|light   kartu trofi yang selalu tampil, isi dari data/prestasi.json
```

## Menjalankan di komputer sendiri

```bash
npm install
npm test            # 72 tes (escape XML, tema, avatar, jumlah item dari JSON, handler)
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

Edit `data/prestasi.json`, tambahkan satu objek, simpan, push. Tinggi gambar menyesuaikan sendiri.

```json
{
  "ikon": "piala",
  "peringkat": 3,
  "judul": "3rd Place · Event name",
  "acara": "Organiser · Year",
  "rincian": ["One line about the work.", "A second line."]
}
```

`ikon` = `piala` (juara; `peringkat` 1 emas, 2 perak, lainnya perunggu) atau `perisai` (penghargaan lain). Tiap baris `rincian` maksimal sekitar 56 karakter; yang lebih panjang dipotong dengan "…". GitHub menyimpan gambar di cache (sekitar 1 jam).

## Struktur

| File | Fungsi |
|---|---|
| `api/banner.ts`, `api/prestasi.ts` | Handler Vercel: baca `?theme=`, panggil pembuat SVG, kirim respons |
| `src/banner.ts`, `src/prestasi.ts` | Fungsi murni (data + tema → string SVG) |
| `src/theme.ts` | Semua warna di satu tempat (`PALET`), ganti tema cukup di sini |
| `src/xml.ts` | `escapeXml` dan `potong` (teks aman untuk SVG) |
| `src/avatar.ts` | Ambil foto GitHub (batas 3 detik, maks. 200 KB) jadi data URI |
| `src/svgResponse.ts` | Header: `image/svg+xml`, `Cache-Control` 1 jam (5 menit kalau foto gagal) |
| `scripts/preview.ts` | Pembuat preview lokal |
| `tests/` | Tes vitest |

## Alasan desain

- **Banner papan sirkuit:** minatnya IoT, jadi jalur sirkuit mengalirkan listrik dari tiap simpul menuju foto profil. Foto bulat dikelilingi cincin putus-putus pink-emas yang berputar pelan. Teks berada di sisi kiri yang bebas jalur.
- **Kartu prestasi:** meniru notifikasi trofi di game. Kartu masuk satu per satu lalu tetap tampil; yang berulang hanya kilau dan bintang kecil. Piala digambar sendiri di SVG.
- **Warna:** pink permen karet, putih bersih, dan emas pirang (palet "Gwenpool", hanya warnanya, tanpa gambar atau logo). Nilai hex dipilih sendiri dari tiga nama warna itu. Perak dan perunggu mengikuti konvensi medali. Di mode terang pink dan emas hanya untuk hiasan; teks memakai merah-keunguan tua dengan kontras minimal 4,5:1 (dicek di tes).
- **Foto:** diambil di server dan ditanam di SVG, karena GitHub memblokir gambar luar di dalam SVG. Alamat foto dikunci ke akun Anargyass di kode, jadi endpoint tidak bisa dipakai mengambil alamat lain. Kalau gagal, tampil inisial.
- **Batasan GitHub:** README membuang JavaScript dan CSS, jadi gerak memakai CSS `@keyframes` di dalam SVG yang dimuat lewat `<img>`. Tidak ada font web atau gambar luar. Dengan `prefers-reduced-motion` semua gerak berhenti dan isi tetap terbaca.
