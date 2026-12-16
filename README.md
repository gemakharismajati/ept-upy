# EPT UPY – Integrated English Proficiency Test Management System
**Pusat Bahasa Universitas PGRI Yogyakarta**

Aplikasi web full-stack berbasis **Next.js 14 (App Router) + Tailwind CSS + Supabase (PostgreSQL, Auth, Storage)** yang siap langsung di-deploy ke **GitHub + Vercel + Custom Domain**.

## Langkah Deploy Cepat (Supabase -> GitHub -> Vercel)

### 1. Setup Database di Supabase
1. Buka [supabase.com](https://supabase.com) dan buat Project baru (Region: `ap-southeast-1` Singapore).
2. Buka menu **SQL Editor** -> **New Query**.
3. Copy seluruh isi file `supabase/schema.sql`, paste, lalu klik **Run**.
4. Buka **Project Settings -> API**, catat:
   - `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`)
   - `anon public key` (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `service_role key` (`SUPABASE_SERVICE_ROLE_KEY`)

### 2. Upload ke GitHub
```bash
git init
git add .
git commit -m "Initial commit EPT UPY Full-Stack"
git branch -M main
git remote add origin https://github.com/USERNAME_ANDA/ept-upy.git
git push -u origin main
```

### 3. Deploy ke Vercel & Pasang Domain
1. Buka [vercel.com](https://vercel.com) -> **Add New Project** -> Import repository `ept-upy`.
2. Masukkan **Environment Variables** dari langkah 1 (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
3. Klik **Deploy**.
4. Untuk memasang domain resmi (misal `ept.upy.ac.id`), buka **Project Settings -> Domains** di Vercel, lalu tambahkan CNAME record di DNS kampus sesuai instruksi Vercel.

### 4. Menjalankan di Lokal
```bash
cp .env.example .env.local
# Isi kredensial Supabase di .env.local
npm install
npm run dev
```
Buka `http://localhost:3000`.
