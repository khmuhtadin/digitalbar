# digitalbar-web

Landing page komunitas **digitalbar**, dibuat dengan Astro dan Tailwind CSS v4. Gayanya mengikuti kartu member: kertas krem, gambar permata pixel, dan stempel.

## Jalankan lokal

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # hasil di dist/
```

## Deploy otomatis (Cloudflare Pages)

Hubungkan sekali, setelah itu setiap push ke `main` langsung ter-deploy.

1. Dashboard Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pilih repo `digitalbar-web`, production branch `main`.
3. Build settings:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`
4. **Save and Deploy**.
5. Buka project → **Custom domains** → **Set up a custom domain** → `digitalbar.khaisa.studio`. Karena DNS `khaisa.studio` ada di Cloudflare, record CNAME-nya dibuat otomatis.

Branch selain `main` otomatis dapat preview URL sendiri.

## Yang sering diubah

| Apa | Di mana |
|---|---|
| Link form pendaftaran, nama, tagline | `src/lib/site.ts` → `SITE` |
| Tier (nama, rentang nomor, warna) | `src/lib/site.ts` → `TIERS` (samakan dengan node *Hitung Tier & Kode* di n8n) |
| Teks halaman, FAQ, stempel | `src/pages/index.astro` |
| Warna & font | `src/styles/global.css` → `@theme` |
| Gambar permata pixel | `src/lib/gem.ts` |
