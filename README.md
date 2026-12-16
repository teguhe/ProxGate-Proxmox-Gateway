# ProxGate

**ProxGate** adalah aplikasi manajemen bookmark infrastruktur virtualisasi (Proxmox, VMware, ESXi, Hyper-V, dll.) yang dirancang untuk memetakan hierarki **Hypervisor Group → Node → VM / LXC → Service & Port** dengan pelacakan parent secara instan.

## Fitur Utama
- **Landing Page & Autentikasi**: Halaman login berbasis sesi HTTP-only cookie (`jose` JWT + `bcryptjs`) dengan role `ADMIN` dan `USER`.
- **Dashboard Hierarkis**: Rekapitulasi jumlah Group, Node, VM/LXC, dan Service beserta tampilan nested tree yang dapat langsung diklik.
- **Daftar Bookmark & Pelacakan Parent**: Pencarian cepat berdasarkan nama service, port, IP, VM/LXC, atau node, lengkap dengan breadcrumb parent (`Group > Node > VM/LXC`) dan tombol *Copy IP:Port*.
- **Log Aktivitas**: Pencatatan otomatis untuk setiap aksi `LOGIN`, `CREATE`, `UPDATE`, `DELETE`, `BACKUP`, dan `RESTORE`.
- **Panel Admin**: Manajemen CRUD penuh (Tambah, Edit, Hapus) untuk Hypervisor Group, Node, VM/LXC, Service Bookmark, dan Users.
- **Backup & Restore Database**: Unduh/unggah database SQLite (`.db`) maupun ekspor/impor data dalam format JSON.

## Tech Stack
- **Framework**: Next.js (App Router + TypeScript)
- **Styling**: Tailwind CSS + Lucide React
- **Database**: SQLite dengan Prisma ORM

## Menjalankan Secara Lokal
```bash
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run build
npm start -- -p 3002
```

Akun admin default:
- **Username**: `admin`
- **Password**: `admin123`
