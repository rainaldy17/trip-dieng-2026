# Trip Keluarga Dieng 2026

Aplikasi web untuk perjalanan keluarga (8 dewasa + 2 anak) dari Nambo Jaya, Karawaci ke Villa Omah Danau, Sembungan, Dieng, 23 (malam) – 26 Desember 2026.

Bisa dibuka di HP siapa saja lewat browser, tanpa akun dan tanpa instal. Setelah dibuka sekali saat ada sinyal, tetap bisa dipakai tanpa sinyal di Dieng.

## Isi aplikasi

| Menu | Gunanya |
|---|---|
| Beranda | Berubah sesuai fase: hitung mundur dan tugas (persiapan), saran tunggu/lanjut (di jalan), agenda berikutnya (di Dieng), penyelesaian kas (selesai) |
| Jalan | Asisten perjalanan pergi dan pulang. Tekan "Sampai" di setiap titik; perkiraan tiba titik berikutnya dan saran ikut menyesuaikan |
| Jadwal | 4 hari. Program hari pertama dihitung ulang dari jam tiba sebenarnya di Dieng |
| Kas | Catat pengeluaran (dari kas atau ditalangi), setoran per orang, kalkulator anggaran, tarif tol, penyelesaian akhir, laporan untuk WA |
| Menu | Rute, wisata, villa, checklist, tim & sopir, darurat, pindah data antar HP |

## Aturan waktu (inti asisten jalan)

Berangkat 22.00 bisa membuat rombongan terlalu cepat sampai dan naik Krakalan dalam gelap. Karena itu:

1. **Rest Area KM 287A (Pejagan–Pemalang) adalah titik tahan.** Tiba jam berapa pun, jangan lanjut sebelum 04.30. Isi solar, tidur, salat Subuh. (Banjaratma KM 260B hanya untuk arah Jakarta, dipakai saat pulang.)
2. GT Batang: jangan keluar sebelum 05.15.
3. **Tiba di GT Batang lewat 11.00 → Rencana B** (lanjut tol ke Bawen, naik lewat Wonosobo).
4. Jangan mulai naik Krakalan lewat 13.00.
5. Pulang selalu lewat Dieng – Kejajar – Wonosobo – GT Bawen. Tidak turun lewat Krakalan atau Sikarim.

Perkiraan normal: tiba Dieng ± 08.10 (rentang 07.45–09.30), tiba kembali di Nambo Jaya ± 21.10.

## Struktur

```
index.html          kerangka halaman dan navigasi bawah
css/app.css         tampilan (terang/gelap otomatis)
js/data.js          SEMUA isi rencana: titik, jadwal, wisata, anggaran, checklist, nomor darurat
js/engine.js        hitungan: perkiraan tiba, saran tunggu/lanjut, jadwal hari 1, anggaran, kas
js/app.js           tampilan dan penyimpanan di HP (localStorage)
sw.js               mode offline (hanya aktif di GitHub Pages)
test/engine.test.js tes hitungan
```

Mengubah rencana cukup edit `js/data.js`. Setelah mengubah, naikkan `VERSI` di `sw.js` supaya HP keluarga mengambil versi baru.

## Menjalankan tes

```bash
node test/engine.test.js
```

## Memasang di GitHub Pages

1. Repo → Settings → Pages.
2. Source: **Deploy from a branch**, branch `main`, folder `/ (root)`, Save.
3. Alamatnya akan menjadi `https://<username>.github.io/trip-dieng-2026/`. Bagikan ke grup WA keluarga.
4. Di HP: buka alamat itu di Chrome → menu ⋮ → **Tambahkan ke layar utama**.

## Catatan data

Data yang dicatat (jam tiba, kas, checklist, nama tim) tersimpan di masing-masing HP, tidak di server. Supaya kas tidak dobel, pengeluaran cukup dicatat oleh bendahara. Menu **Data & bagikan** bisa menyalin semua data ke HP lain lewat WA.
