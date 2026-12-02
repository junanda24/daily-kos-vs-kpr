# Product

<!-- impeccable:product-schema 1 -->

<!-- CATATAN: file ini ditulis dalam run terjadwal terpisah (detached, 2026-12-03 05:00 WIB).
     Tidak ada mekanisme tanya-jawab ke user pada run ini, jadi semua fakta di bawah
     diinferensi dari brief eksplisit program "1 Hari 1 Project" dan perintah berdiri
     Junan. Fakta berlabel [INFERRED] belum dikonfirmasi user dan boleh dikoreksi. -->

## Platform

web

## Stack

delegated: static HTML/CSS/JS single-file web artifact (client-side only, tanpa backend),
dipilih karena simulasi 30 tahun murni komputasi lokal dan program harian memakai
artifact static untuk web app frontend-only. [INFERRED]

## Users

- Anak muda Indonesia (20–35 tahun) yang sedang menimbang beli rumah pertama:
  karyawan/gig worker dengan gaji bulanan, tinggal di kos/kontrakan atau bersama
  keluarga, aktif di debat "mending ngekos apa KPR" di media sosial. [INFERRED]
- Pengguna HP Android sebagai perangkat utama; memakai aplikasi sambil santai,
  bukan di meja kerja. [INFERRED]

## Product Purpose

**KOS vs KPR!** — simulator adu kekayaan bersih 30 tahun antara dua jalan hidup:
tetap ngekos sambil menginvestasikan selisihnya, vs ambil KPR dan punya rumah.
User memasukkan angka hidupnya sendiri (gaji, harga rumah, sewa, bunga KPR),
aplikasi mensimulasikan bulan per bulan dan menjawab dengan angka: tim mana yang
lebih kaya di tahun ke-30, selisihnya berapa, dan tahun berapa keadaan berbalik.
Sukses = user mendapat jawaban yang bisa dipercaya untuk keputusannya sendiri,
bukan sekadar opini.

## Positioning

Bukan kalkulator cicilan KPR biasa (sudah banyak) dan bukan artikel opini
"mending kos vs beli". Mekanismenya: **simulasi neraca dua skenario yang
apel-ke-apel** — penghasilan, tabungan awal, dan gaya hidup yang sama; yang
berbeda hanya keputusan propertinya — lalu hasilnya divisualkan sebagai
perlombaan garis kekayaan bersih tahun demi tahun, lengkap dengan titik balik
(breakeven year). Preset kota memakai kisaran harga rumah tipe 36 hasil riset
2026 dan bunga KPR berjenjang ala bank Indonesia (fixed 3 tahun → floating).

## Operating Context

- Dipakai sekali-sekali saat momen keputusan besar (mau ambil KPR / pindah kos),
  lalu dibagikan ke pasangan/keluarga lewat link (state di URL hash).
- Angka-angka sensitif (gaji, tabungan) hanya tersimpan lokal di perangkat user
  (localStorage); tidak ada akun, tidak ada server.
- Bahasa Indonesia kasual; rupiah sebagai mata uang tunggal.

## Capabilities and Constraints

- Simulasi bulanan 5–30 tahun, dua skenario paralel (Ngekos vs KPR).
- Input: gaji + kenaikan gaji, tabungan awal, harga rumah, DP %, tenor, bunga
  fixed tahun 1–3 + bunga floating, sewa/bulan + kenaikan sewa, kenaikan harga
  rumah, return investasi, biaya perawatan + PBB/asuransi rumah.
- Output: grafik garis kekayaan bersih, kartu vonis (pemenang + selisih),
  tahun balik (breakeven), tabel tahunan, peringatan keterjangkauan
  (cicilan > 35% gaji), skenario what-if sekali ketuk, preset 6 kota,
  simpan skenario (localStorage), bagikan lewat URL.
- Batasan: bunga KPR dimodelkan dua tingkat (fixed lalu floating), bukan
  jadwal berjenjang penuh tiap bank; pajak (BPHTB, PPN, biaya notaris) tidak
  dimodelkan dan dinyatakan eksplisit; harga rumah & sewa preset adalah
  estimasi pasar 2026 yang bisa diubah user.
- Tanpa login, tanpa backend, tanpa API berbayar.

## Brand Commitments

- Nama: **KOS vs KPR!** — nada debat seru ala warung kopi, bukan nasihat
  keuangan kaku. Dua tim: "Tim Ngekos" vs "Tim KPR". [INFERRED]
- Copy Bahasa Indonesia natural, tanpa emoji di label UI (preferensi user).

## Evidence on Hand

- Harga rumah tipe 36 per kota (Bank Mega Syariah, Jan 2026, dari situs jual
  beli properti): Jakarta Rp470jt–1M; Bandung Rp390–500jt; Yogyakarta
  Rp296–315jt; Solo Rp233–350jt; Depok Rp360–599jt; Makassar Rp248–460jt.
- Pertumbuhan harga rumah (BI SHPR Q3 2026, rilis 6 Nov 2026): nasional
  +0,58% yoy; Batam +1,97%; Bandung +0,96%; Jabodebek +0,49%; Surabaya +0,16%.
- Bunga KPR 2026: rata-rata survei BI 7,44% (Q2 2026); floating bank besar
  11–13%; BRI berjenjang 4% (3 thn) → 8,5% → 9,75%; KPR FLPP subsidi 5%
  fixed; BI-Rate 5,75% (Okt 2026).
- Tidak ada aset pihak ketiga yang dipakai; semua visual digambar dari kode.

## Product Principles

1. **Angka user, jawaban user** — tidak ada jawaban generik; semua vonis
   berasal dari input yang dimasukkan sendiri.
2. **Apel-ke-apel atau tidak sama sekali** — kedua tim mendapat penghasilan
   dan tabungan awal yang sama; hanya keputusan propertinya yang beda.
3. **Jujur soal asumsi** — setiap asumsi (bunga, kenaikan harga, return)
   terlihat, bisa diubah, dan keterbatasannya dinyatakan.
4. **Satu jawaban, satu layar** — vonis harus terbaca dalam 5 detik pertama.

## Accessibility & Inclusion

- Mobile-first; kontrol besar ramah sentuhan; kontras teks ≥ 4.5:1;
  hormat `prefers-reduced-motion` (matikan animasi confetti/gerak).
