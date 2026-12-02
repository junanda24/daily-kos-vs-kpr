# Proposal — KOS vs KPR! (2026-12-03)

## Apa ini

Simulator adu kekayaan bersih 30 tahun antara **tetap ngekos** vs **ambil KPR**.
User memasukkan angka hidupnya sendiri — gaji, harga rumah, sewa kos, bunga KPR —
dan aplikasi mensimulasikan bulan per bulan, lalu menjawab dengan angka:
tim mana yang lebih kaya di akhir horizon, selisihnya berapa, dan di tahun berapa
keadaan berbalik. Bukan kalkulator cicilan biasa, bukan artikel opini: ini
**perlombaan dua neraca yang apel-ke-apel**.

## Kenapa ide ini mengejutkan

- Debat "mending ngekos apa KPR" adalah debat abadi anak muda Indonesia di
  Twitter/TikTok — selalu dijawab opini. Aplikasi ini menjawabnya dengan
  **angka user sendiri**, bukan angka orang lain.
- Sudut pandangnya bukan "berapa cicilanku" melainkan **"siapa yang lebih kaya
  20 tahun lagi"** — pertanyaan yang jauh lebih tajam dan belum pernah dibuat
  sebagai produk harian (riset 2026-12-03: kalkulator KPR ada banyak, tapi
  simulator adu dua skenario dengan titik balik + preset kota + bunga
  berjenjang ala bank Indonesia tidak ada).
- Modelnya jujur ala Indonesia: bunga KPR **berjenjang** (fixed 3 tahun lalu
  floating, sesuai promo bank 2026), harga rumah tipe 36 per kota dari riset,
  dan pertumbuhan harga rumah dari data BI SHPR Q3 2026.

## Kenapa bentuk output ini (web app static, tanpa backend)

- Semua logika adalah komputasi lokal (360 iterasi bulanan) — tidak ada data
  yang perlu disimpan di server, tidak ada login, tidak ada API berbayar.
- Hasilnya harus bisa langsung dibuka di HP dan dibagikan ke pasangan/keluarga
  lewat link (state di URL hash) — artifact static adalah jalurnya.
- Backend akan menambah biaya dan latensi tanpa menambah nilai apa pun.

## Kenapa bukan ide package hari ini

Rotasi mengarah ke package, tapi riset pagi ini mematikan dua kandidat:
**zakat** (ada `sharia-compliant-finance` v2 + `@islam/zakat` Rust/WASM yang
sangat lengkap) dan **hijri Dart** (`hijri_date`, `misri_hijri`,
`hijri_toolkit`, `hijri_calendar` — ramai). **Kode bank** juga sudah ditutup
`@ghifari29/id-kit` (rilis seminggu lalu: kode bank + NIK + NPWP + libur).
Bikin klon ketiganya = melanggar aturan "package yang sudah ada 100 klonnya".
Web app KOS vs KPR! adalah ide terkuat yang tersisa dan lolos bar TERCENGANG.

## Uji bar scope

- Bukan utilitas satu fungsi: 2 mesin simulasi paralel, grafik interaktif,
  tabel tahunan, what-if, preset kota, simpan skenario, bagikan via URL.
- Bukan sekelas kata-angka/Berani Resign: ada state bertahan (localStorage),
  alur end-to-end (input → vonis → bandingkan → simpan/bagikan), visual
  mobile-first yang niat (arah koran ekonomi, lihat design.md).
- Kalau Junan lihat jam 5 pagi: "wah, ini yang gue debatin sama temen gue
  kemarin" — senyum kaget, bukan "oh".

## Anti-AI-slop

Copy Bahasa Indonesia natural, nada debat warung kopi (bukan nasihat bank).
Tanpa kata "Jelajahi / Rasakan / Temukan / Revolusioner". Tanpa emoji di label
UI. Angka memakai format Rupiah Indonesia yang benar.

## IP check

Semua aset visual digambar dari kode (SVG + CSS). Tidak ada gambar, logo bank,
atau foto pihak ketiga. Data harga/preset diberi label "estimasi" dengan sumber
(Bank Mega Syariah Jan 2026, BI SHPR Q3 2026, survei BI Q2 2026) di footer.

## Kepatuhan

Mengikuti `ARCHITECTURE.md` §1 (single-file static: state → render → events,
satu modul store untuk localStorage) dan `CODE_STANDARDS.md`. Arah visual ikut
`local-impeccable` (direction koran ekonomi, seed fcfccaa2, code-led karena run
terpisah tanpa mekanisme jawab user; roll degraded — tanpa challenger/board).
`local-ui-ux-pro-max-skill` hanya berisi catatan recovered tanpa panduan
operasional, jadi dicatat skip dengan alasan ini.
