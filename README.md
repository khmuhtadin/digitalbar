# digitalbar-web

Landing page komunitas **digitalbar**, dibuat dengan Astro dan Tailwind CSS v4. Gayanya mengikuti kartu member: kertas krem, gambar permata pixel, dan stempel.

## Jalankan lokal

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # hasil di dist/
```

## Deploy otomatis (Cloudflare Workers Builds)

Situs ini jalan sebagai Worker `digitalbar` (static assets, config di `wrangler.jsonc`) dengan custom domain `digitalbar.id`, di akun Cloudflare `bd59abf7e60d29a42afb41bff0103426`.

Repo ini sudah tersambung ke Workers Builds, jadi setiap push ke `main` otomatis di-build (`npm run build`) lalu di-deploy (`npx wrangler deploy`). Branch lain dan pull request dapat preview URL sendiri.

Status build: Cloudflare dashboard → Workers & Pages → `digitalbar` → Deployments.

Deploy manual (kalau perlu): `npm run build && npx wrangler deploy`, dengan wrangler login ke akun tersebut.

## Yang sering diubah

| Apa | Di mana |
|---|---|
| Link form pendaftaran, nama, tagline | `src/lib/site.ts` → `SITE` |
| Tier (nama, rentang nomor, warna) | `src/lib/site.ts` → `TIERS` (Ruby 001–005 khusus undangan, lainnya mulai 006; samakan dengan node *Hitung Tier & Kode* di n8n) |
| Teks halaman, FAQ, stempel | `src/pages/index.astro` |
| Warna & font | `src/styles/global.css` → `@theme` |
| Gambar permata pixel | `src/lib/gem.ts` |

## Worker (penghubung ke n8n)

`worker/index.js` melayani isi `dist/` dan meneruskan beberapa alamat ke webhook n8n, jadi pengguna hanya melihat `digitalbar.id`:

| Alamat situs | Diteruskan ke n8n |
|---|---|
| `POST /api/daftar` | `/webhook/daftar-member-web` |
| `GET /api/konfirmasi?t=` | `/webhook/konfirmasi-member` (balasan JSON) |
| `GET /kartu?id=` | `/webhook/kartu` (data kartu disisipkan ke halaman `/kartu`) |
| `POST /api/komdigi` | `/webhook/komdigi-members` (halaman admin `/komdigi`, password diatur di n8n node *Password Admin*) |
| `GET /event`, `GET /event/<slug>` | `/webhook/event-publik` (data event disisipkan ke halaman) |
| `POST /api/event/daftar` | `/webhook/event-daftar` (daftar event memakai token kartu) |
| `GET /join-komunitas` | pengalihan ke grup WhatsApp (atur di `REDIRECTS`) |

Alamat n8n bisa diganti lewat variabel `N8N_WEBHOOK_BASE` (bawaan: `https://n8n.atlr.dev/webhook`). `/daftar` lama dialihkan ke `/gabung`.

## Event

- **Pengurus** membuat event di `/komdigi/event` (password sama dengan `/komdigi`). Status: *draf* belum tampil, *segera* tampil tapi pendaftaran belum dibuka, *terbit* menerima pendaftaran, *tutup* tampil tanpa pendaftaran.
- **Jenis event** dipilih di awal form. *Offline* memakai tempat dan link peta. *Online* memakai link meeting, yang wajib diisi sebelum status *terbit*. Link meeting tidak pernah ada di `event-publik`; hanya dikirim lewat WhatsApp, email, dan balasan `event-daftar` untuk member yang sudah terdaftar.
- **Pemateri dan sponsor** diisi di form event. Logo sponsor diupload dan dipotong di browser menjadi PNG 480×192, lalu disimpan di Cloudflare KV (`LOGO`) dan tampil di `/logo/<id>.png`.
- **Pesan peserta** (WhatsApp dan email HTML) disusun di workflow *Event: Kabari Peserta*, berbeda untuk: terdaftar offline, terdaftar online, daftar tunggu, dan dapat tempat.
- **Member** membuka `/event/<slug>`, scan QR kartunya (atau pilih screenshot QR), dan langsung terdaftar. Kartu diingat di perangkat itu, jadi event berikutnya cukup satu ketukan.
- **Bukan member** lewat `/gabung?event=<slug>`. Setelah konfirmasi, otomatis terdaftar di event itu.
- **Hari H**: scan QR peserta di `/komdigi/event`. Member yang belum mendaftar langsung didaftarkan. Kartunya dapat stempel HADIR.
- Kuota tersedia: tetap urutan daftar. Kuota penuh: pendaftar berikutnya masuk daftar tunggu. Pengurus menekan *Beri tempat*, dengan antrean diurutkan dari jumlah stempel terbanyak, lalu waktu daftar paling awal. Jumlah stempel terlihat di tiap peserta.
- Hitungan memakai `community_members.stamps`: `meetup-5` bernilai 5, `ajak-3` bernilai 3, stempel lain bernilai 1. Stempel bawaan desain, tahun bergabung, dan minat tidak dihitung.
- Halaman event serta pesan WhatsApp dan email daftar tunggu menjelaskan prioritas stempel.

Di n8n: workflow *Event: Pendaftaran*, *Event: Admin & Check-in*, dan *Event: Kabari Peserta*, tabel `community_events` dan `community_event_registrations`.

## Form dan kartu member

`/gabung` menerima satu `profile_url` opsional berlabel **Link kamu** untuk LinkedIn, Instagram, portofolio, atau situs lain. URL wajib lengkap dengan `http://` atau `https://`; browser, Worker, dan n8n memeriksanya. Field LinkedIn lama tetap untuk data pengurus.

Worker meneruskan `profile_url` lewat `POST /api/daftar`. n8n menyimpannya di `community_registrations`, lalu `community_members` setelah konfirmasi. Data publik `/kartu?id=` menyertakan link itu. Tombol menampilkan hostname dan membuka tab baru dengan `noopener noreferrer`; nilai dipasang lewat properti DOM dan `textContent`. Email dan WhatsApp tetap tersembunyi. Tanpa link, tombol tidak tampil.

`id` adalah token member. QR mengarah ke URL kartu yang sama. Pemilik dan pemindai menerima data publik yang sama; token kartu tidak memberi izin mengubah link.

Member lama mengisi ulang `/gabung` dengan email yang sama untuk menerima ulang link kartu. `profile_url` kosong atau sama mempertahankan link lama. Jika link baru berbeda, email ke alamat member yang tersimpan menampilkan link baru dan tombol konfirmasi, dengan token yang terpisah dari token kartu. Konfirmasi berlaku 48 jam dan sekali pakai. Link kartu hanya diperbarui setelah konfirmasi.

## n8n untuk link kartu dan daftar tunggu

| Workflow | Node yang terkait |
|---|---|
| [Kartu Member: Pendaftaran & Verifikasi](https://n8n.atlr.dev/workflow/KajM41koxSJbKoYz) | `Form Pendaftaran Member`, `Data dari Website`, `Rapikan Data Form`, `Simpan Pendaftaran`: `profile_url`; `Kirim Ulang Link Kartu` dan `WA Kirim Ulang Link Kartu`: tombol konfirmasi hanya saat link berbeda |
| [Kartu Member: Konfirmasi Email](https://n8n.atlr.dev/workflow/9f0hacNSEgPTLDkj) | `Daftarkan Member`: simpan link; cabang member lama melewati `Perubahan Link Masih Berlaku?` → `Simpan Link Member` → `Tandai Perubahan Link` → `Jawab: Sudah Member` |
| [Kartu Member: Halaman Kartu & Verifikasi](https://n8n.atlr.dev/workflow/nfpmbFHmwgpoT9V3) | `Siapkan Data Kartu (Publik)`: kirim `profile_url` |
| [Event: Admin & Check-in](https://n8n.atlr.dev/workflow/puAv4Vfiq2CSehe4) | `Gabungkan Data`: hitung `stamp_count` dari stempel dan urutkan daftar tunggu |
| [Event: Kabari Peserta](https://n8n.atlr.dev/workflow/KonRZQGlmAObOn5v) | `Susun Pesan`: teks `tunggu` di pesan daftar tunggu menyebut prioritas stempel |

Kolom `profile_url` ada di `community_registrations` dan `community_members`. Pengurus tetap memilih peserta lewat **Beri tempat**; promosi tidak otomatis.

Tes lokal: `npm run build`, `node --test test/membership.test.mjs`.
