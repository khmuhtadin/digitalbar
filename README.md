# digitalbar-web

Landing page komunitas **digitalbar**, dibuat dengan Astro dan Tailwind CSS v4. Gayanya mengikuti kartu member: kertas krem, gambar permata pixel, dan stempel.

## Jalankan lokal

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # hasil di dist/
```

## Deploy otomatis (Cloudflare Workers Builds)

Situs ini jalan sebagai Worker `digitalbar` (static assets, config di `wrangler.jsonc`) dengan custom domain `digitalbar.khaisa.studio`.

Repo ini sudah tersambung ke Workers Builds, jadi setiap push ke `main` otomatis di-build (`npm run build`) lalu di-deploy (`npx wrangler deploy`). Branch lain dan pull request dapat preview URL sendiri.

Status build: Cloudflare dashboard → Workers & Pages → `digitalbar` → Deployments.

Deploy manual (kalau perlu): `npm run build && npx wrangler deploy`.

## Yang sering diubah

| Apa | Di mana |
|---|---|
| Link form pendaftaran, nama, tagline | `src/lib/site.ts` → `SITE` |
| Tier (nama, rentang nomor, warna) | `src/lib/site.ts` → `TIERS` (samakan dengan node *Hitung Tier & Kode* di n8n) |
| Teks halaman, FAQ, stempel | `src/pages/index.astro` |
| Warna & font | `src/styles/global.css` → `@theme` |
| Gambar permata pixel | `src/lib/gem.ts` |
