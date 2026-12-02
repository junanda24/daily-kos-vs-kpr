# KOS vs KPR! — Ngekos vs KPR: Mana yang Bikin Kamu Lebih Kaya?

Simulator adu kekayaan bersih 30 tahun antara **tetap ngekos** vs **ambil KPR**.
Kamu masukkan angka hidupmu sendiri — gaji, harga rumah, sewa kos, bunga KPR —
dan aplikasi mensimulasikan bulan per bulan, lalu menjawab dengan angka:
tim mana yang lebih kaya di akhir horizon, selisihnya berapa, dan di tahun
berapa keadaan berbalik.

> Program **1 Hari 1 Project** — 2026-12-03. Repo `junanda24/daily-kos-vs-kpr`.
> Artifact: `kos-vs-kpr` (link dibagikan saat delivery).

## Kenapa ide ini dipilih

Debat "mending ngekos apa KPR" adalah debat abadi anak muda Indonesia — tapi
selalu dijawab opini. Riset 2026-12-03: kalkulator KPR ada banyak, tapi tidak
ada yang mengadu dua skenario **apel-ke-apel** (penghasilan dan tabungan awal
sama, hanya keputusan propertinya yang beda) sampai keluar vonis "siapa lebih
kaya 20 tahun lagi" lengkap dengan titik baliknya. Sudut pandang itu yang
membuat app ini beda: bukan "berapa cicilanku", melainkan "siapa yang menang".

Rotasi hari ini sebenarnya mengarah ke package, tapi riset mematikan tiga
kandidat: **zakat** (sudah ada `sharia-compliant-finance` v2 dan
`@islam/zakat` Rust/WASM yang sangat lengkap), **hijri Dart**
(`hijri_date`, `misri_hijri`, `hijri_toolkit`, `hijri_calendar` — ramai),
dan **kode bank** (sudah ditutup `@ghifari29/id-kit`, rilis seminggu lalu).
Bikin klon ketiganya = melanggar aturan program. KOS vs KPR! adalah ide
terkuat yang tersisa dan lolos bar TERCENGANG.

## Fitur

- **Mesin simulasi bulanan dua skenario** (5–30 tahun): Tim KPR (DP +
  angsuran anuitas + perawatan + PBB/asuransi, nilai rumah naik) vs Tim
  Ngekos (tabungan awal + selisih penghasilan−sewa diinvestasikan).
  Bunga KPR **berjenjang ala bank Indonesia**: fixed tahun 1–3, lalu
  floating, angsuran dihitung ulang tiap pergantian tingkat.
- **Kartu vonis** bergaya headline koran: pemenang, selisih Rupiah,
  kekayaan bersih kedua tim, total uang keluar tiap tim, tahun balik
  (breakeven), peringatan keterjangkauan (angsuran > 35% gaji), dan
  peringatan bila tabungan < DP.
- **Grafik garis SVG** kekayaan bersih tahunan kedua tim + tooltip
  hover/ketuk + animasi garis saat dihitung.
- **Tabel tahunan** buka/tutup: per tahun kekayaan bersih kedua tim,
  selisih, dan siapa unggul.
- **4 chip what-if sekali ketuk**: "Bunga naik" (floating +2%), "Rumah
  naik 6%/thn", "Sewa naik 8%/thn", "Investasi 12%/thn" + tombol Reset.
- **Preset 6 kota** (estimasi pasar 2026, bisa diubah): Jakarta, Bandung,
  Surabaya, Yogyakarta, Batam, Medan.
- **Simpan skenario** bernama (maks 10, localStorage) + muat + hapus;
  **bagikan lewat kode skenario** (`#s=` base64url di akhir alamat) —
  membuka alamat berkode memulihkan input dan hasil yang sama; autosave
  input terakhir dan dipulihkan saat dibuka (kode hash menang).
- **Delight**: angka vonis count-up, confetti CSS saat vonis muncul,
  kutipan debat tiap tim yang berganti tiap hitung. Semua animasi mati
  bila `prefers-reduced-motion`.
- **Desain koran ekonomi**: kertas #faf7f0, tinta hitam, garis rambut,
  headline serif tebal; Tim Ngekos biru tinta, Tim KPR merah bata.
  Mobile-first, tanpa emoji di label UI.

## Cara pakai

1. Buka aplikasinya di HP.
2. Isi angkamu (atau ketuk preset kotamu — harga rumah + sewa terisi
   otomatis sebagai estimasi yang bisa diubah).
3. Tekan **Adu Sekarang** — vonis langsung muncul sebagai headline.
4. Geser grafik untuk melihat perjalanan tiap tahun, buka tabel tahunan
   untuk angka detail, coba chip what-if untuk melihat "bagaimana kalau...".
5. Simpan skenariomu dengan nama, atau salin kode skenario dan kirim ke
   pasangan/keluargamu — mereka membuka alamat berkode dan melihat angka
   yang sama persis.

## Cara menjalankan dari source

Tidak perlu build tool. Buka `src/index.html` langsung di browser
(double-click, atau `python3 -m http.server` dari folder project lalu
buka `http://localhost:8000/src/`). 100% client-side, tanpa jaringan.

## Cara menjalankan tes verifikasi

```bash
node tests/verify.js
```

Harness jsdom (memakai `jsdom` dari `~/workspace/tagihkandulu/node_modules`)
menggerakkan alur penuh lewat DOM event dan membandingkan semua angka uang
dengan reimplementasi independen mesin simulasi. **46/46 hijau, 0 error**
(2026-12-03, setelah edit perbaikan audit).

## Tech stack

- HTML + CSS + JavaScript murni, satu file (`src/index.html`), tanpa
  dependensi eksternal, tanpa backend, tanpa panggilan jaringan.
- Penyimpanan: `localStorage` (skenario + autosave).
- Tes: Node.js + jsdom + `node --test`-style harness mandiri.

## Struktur folder

```
2026-12-03-kos-vs-kpr/
├── README.md
├── PRODUCT.md            # product truth (fakta [INFERRED] dari brief, run terpisah)
├── src/
│   └── index.html        # aplikasi lengkap (hasil export artifact)
├── tests/
│   └── verify.js         # harness verifikasi jsdom (46 tes)
└── openspec/
    └── changes/
        ├── 2026-12-03-kos-vs-kpr/          # proposal, spec, design, tasks
        └── archive/2026-12-03-kos-vs-kpr/  # arsip setelah selesai
```

## Cara kerja mesin (ringkas)

Tiap bulan `m`: penghasilan = gaji·(1+g)^(m/12); nilai rumah =
harga·(1+h)^(m/12); sewa = sewa·(1+s)^(m/12). Angsuran anuitas
`pmt = saldo·r/(1−(1+r)^−n)` dihitung ulang saat bunga berubah (bulan 0
dan 36). Portofolio tumbuh compounding bulanan (return/12) lalu ditambah
sisa arus kas. Kekayaan bersih KPR = ekuitas rumah + portofolio; Ngekos =
portofolio. Vonis di akhir horizon; seri bila selisih < Rp 1.000.000.

## Catatan/temuan saat build

- **Hasil default** (gaji Rp 8jt, rumah Rp 600jt, DP 20%, tenor 20 thn,
  fixed 4% → floating 10%, sewa Rp 1,5jt, return 8%): **Tim Ngekos menang
  Rp 1.028.623.183** di tahun ke-20 (Rp 6.291.327.611 vs Rp 5.262.704.428).
  Angsuran bulan pertama Rp 2.908.706 = 36,4% gaji → peringatan
  keterjangkauan tampil. Angka ini terverifikasi silang dengan perhitungan
  Node independen (identik persis) dan harness 46 tes.
- **"Salin Link" → "Salin Kode Skenario"**: satu-satunya penyimpangan
  dari brief. Sandbox artifact melarang halaman menyalin URL-nya sendiri,
  jadi tombol menyalin **kode** `#s=…` yang ditempel di akhir alamat
  halaman; mekanisme hash + pemulihan tetap utuh dan teruji.
- **Audit kualitas (detector Impeccable)**: 5 temuan — 3 diperbaiki
  (floor 20px untuk "vs" di judul, letter-spacing `.notice b` .06em →
  .02em, em-dash 19 → 6), 2 dicatat sebagai bukan-defek: hierarki tipe
  sebenarnya kuat (headline vonis 38–68px vs body 14px; detector hanya
  mengukur h2 footer 16px) dan palet kertas adalah pilihan arah koran
  yang disengaja, bukan default.
- **Arah visual**: koran ekonomi (seed fcfccaa2, kandidat 4 dari 7).
  Roll berjalan degraded (layanan roll tak terjangkau: tanpa challenger
  dan tanpa quality-bar board) dan build code-led karena run terjadwal
  terpisah tanpa mekanisme jawab user; bukan default berdiri.
- **Sumber data**: kisaran rumah tipe 36 (Bank Mega Syariah, Jan 2026);
  pertumbuhan harga rumah BI SHPR Q3 2026 (nasional +0,58% yoy);
  rata-rata bunga KPR survei BI 7,44% (Q2 2026), floating 11–13%.
- **Yang sengaja tidak dibuat**: bunga berjenjang penuh per bank
  (dipakai model dua tingkat fixed → floating); pajak & biaya akad
  (BPHTB, PPN, notaris, provisi) — dinyatakan sebagai batasan di footer;
  mode gelap (dunia koran adalah kertas terang).
- **Bukan nasihat keuangan** — simulasi edukasi; cek ke bank sebelum akad.
