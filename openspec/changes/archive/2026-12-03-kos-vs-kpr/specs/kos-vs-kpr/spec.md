# Spec — KOS vs KPR!

## Kemampuan: simulasi dua skenario

- SHALL: Aplikasi mensimulasikan DUA skenario secara paralel, bulan per bulan,
  selama horizon yang dipilih user (5–30 tahun, default 20).
  - WHEN user menekan "Adu Sekarang" (atau mengubah input apa pun),
    THEN kedua skenario dihitung ulang dan seluruh output diperbarui tanpa
    reload halaman.
- SHALL: Skenario **Tim KPR** memakai: DP dari tabungan awal, cicilan anuitas
  dengan bunga dua tingkat (fixed tahun 1–3, floating setelahnya, angsuran
  dihitung ulang tiap pergantian tingkat bunga), biaya perawatan rumah
  (default 1%/tahun dari nilai rumah berjalan), PBB + asuransi (default
  0,3%/tahun), nilai rumah naik tiap bulan sesuai input.
  - WHEN tenor berakhir, THEN sisa pokok KPR = 0 dan cicilan berhenti, tapi
    biaya perawatan + PBB tetap berjalan.
- SHALL: Skenario **Tim Ngekos** memakai: seluruh tabungan awal langsung
  diinvestasikan di bulan 0, sewa bulanan naik tiap bulan sesuai input,
  selisih penghasilan − sewa diinvestasikan tiap bulan.
  - WHEN penghasilan − sewa bernilai negatif, THEN portofolio boleh negatif
    (ditampilkan apa adanya, jujur soal arus kas).
- SHALL: Kedua tim memakai penghasilan yang SAMA (gaji + kenaikan gaji
  tahunan yang sama) dan tabungan awal yang SAMA.
  - WHEN tabungan awal < DP, THEN tampil peringatan "Tabungan belum cukup
    untuk DP sebesar Rp X" dan Tim KPR mulai dengan portofolio 0.
- SHALL: Kekayaan bersih dihitung tiap bulan sebagai:
  - Tim KPR = (nilai rumah − sisa pokok KPR) + portofolio investasi.
  - Tim Ngekos = portofolio investasi.
- SHALL: Portofolio tumbuh dengan return investasi bulanan (return tahunan / 12,
  compounding bulanan) sebelum ditambah selisih arus kas bulan itu.

## Kemampuan: input

- SHALL: Input yang tersedia: gaji bulanan, kenaikan gaji %/tahun, tabungan
  awal, harga rumah, DP %, tenor KPR (tahun), bunga fixed % (tahun 1–3),
  bunga floating %, sewa/bulan, kenaikan sewa %/tahun, kenaikan harga rumah
  %/tahun, return investasi %/tahun, biaya perawatan %/tahun, PBB+asuransi
  %/tahun, horizon (tahun).
- SHALL: Semua input uang memakai format Rupiah saat diketik (pemisah ribuan)
  dan divalidasi: angka negatif ditolak (di-clamp ke 0), DP % dibatasi 0–100,
  tenor 1–30, horizon 5–30.
- SHALL: Preset 6 kota (Jakarta, Bandung, Surabaya, Yogyakarta, Batam, Medan)
  mengisi harga rumah + sewa dari tabel estimasi dan menandai dirinya aktif.
  - WHEN preset dipilih, THEN harga rumah & sewa terisi dan simulasi
    dihitung ulang; label "estimasi pasar 2026, bisa diubah" tampil di
    dekat preset.

## Kemampuan: output — vonis

- SHALL: Kartu vonis menampilkan pemenang di akhir horizon ("TIM KPR MENANG"
  / "TIM NGEKOS MENANG" / "SERI" bila selisih < Rp 1.000.000), selisih
  kekayaan bersih dalam Rupiah, dan angka kekayaan bersih kedua tim.
- SHALL: Tahun balik (breakeven) ditampilkan bila ada tahun pertama di mana
  Tim KPR menyalip Tim Ngekos; bila tidak pernah menyalip, tampil "Tim KPR
  tidak pernah menyalip dalam horizon ini".
- SHALL: Peringatan keterjangkauan tampil bila cicilan bulan pertama >
  35% gaji bulan pertama: "Cicilan Rp X = Y% gajimu — bank umumnya menolak
  di atas 35%".
- SHALL: Total uang keluar tiap tim (KPR: DP + cicilan + perawatan + PBB;
  Ngekos: total sewa) ditampilkan sebagai angka pembanding.

## Kemampuan: grafik & tabel

- SHALL: Grafik garis SVG menampilkan kekayaan bersih tahunan kedua tim
  (sumbu X = tahun 0–horizon, sumbu Y = Rupiah), dengan garis berbeda warna
  per tim dan legenda.
- SHALL: Hover/ketuk pada grafik menampilkan tooltip berisi tahun, kekayaan
  bersih Tim KPR, dan kekayaan bersih Tim Ngekos pada tahun itu.
- SHALL: Tabel tahunan (bisa dibuka/tutup) menampilkan per tahun: kekayaan
  bersih kedua tim, selisih, dan status siapa unggul.
- SHALL: Grafik digambar ulang dengan animasi garis saat hasil dihitung
  (dinonaktifkan bila `prefers-reduced-motion`).

## Kemampuan: what-if

- SHALL: Empat chip what-if sekali ketuk: "Bunga naik" (floating +2%),
  "Rumah naik 6%/thn", "Sewa naik 8%/thn", "Investasi 12%/thn".
  - WHEN chip aktif, THEN input terkait berubah dan simulasi dihitung ulang;
    chip bisa dimatikan untuk kembali (tombol "Reset" mengembalikan semua
    input ke default).

## Kemampuan: simpan & bagikan

- SHALL: Skenario bisa disimpan dengan nama ke localStorage (maks 10,
  menyimpan input + vonis + tanggal); daftar tersimpan bisa dimuat kembali
  dan dihapus.
- SHALL: Tombol "Salin Link" menyalin URL dengan state input di hash
  (`#s=<base64url JSON>`); membuka URL itu memulihkan input dan hasil yang sama.
- SHALL: Input terakhir yang dihitung otomatis tersimpan (autosave) dan
  dipulihkan saat halaman dibuka kembali (kecuali ada hash di URL, hash
  menang).

## Kemampuan: delight & copy

- SHALL: Ada momen delight: angka vonis menghitung naik (count-up) saat
  hasil muncul, dan ledakan confetti CSS saat vonis dihitung (dimatikan bila
  `prefers-reduced-motion`).
- SHALL: Setiap kartu tim menampilkan satu kutipan debat yang berganti tiap
  kali hasil dihitung (contoh Tim Ngekos: "Rumah itu liabilitas, bukan aset!").
- SHALL: Seluruh copy Bahasa Indonesia natural; tanpa emoji di label UI;
  tanpa lorem ipsum; tanpa placeholder palsu.

## Kemampuan: teknis & kualitas

- SHALL: Satu file HTML statis (inline CSS + JS), tanpa dependensi eksternal,
  tanpa backend, tanpa panggilan jaringan.
- SHALL: Mobile-first; layout satu kolom di HP, dua kolom input di layar
  lebar; semua kontrol bisa dipakai dengan sentuhan maupun keyboard.
- SHALL: Tidak ada error console saat alur utama dijalankan (input → hitung
  → simpan → muat → bagikan → reset).
