# IMT Checker

Aplikasi pengukuran Indeks Massa Tubuh (IMT / BMI) berbasis web.

**Stack:** Node.js + Express · React (Vite) · SQLite (better-sqlite3)

---

## Instalasi

```bash
# 1. Install dependensi root (backend)
npm install

# 2. Install dependensi frontend
cd frontend && npm install && cd ..
```

Atau jalankan keduanya sekaligus:

```bash
npm run install:all
```

---

## Menjalankan Aplikasi

```bash
npm start
```

Perintah ini menjalankan backend dan frontend secara bersamaan (menggunakan `concurrently`).

---

## Akses

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost:5173       |
| Backend  | http://localhost:3001       |

---

## API Endpoints

| Method | Path              | Keterangan                         |
|--------|-------------------|------------------------------------|
| GET    | /api/imt          | Ambil semua data IMT               |
| GET    | /api/imt/:phone   | Ambil data IMT berdasarkan nomor HP |
| POST   | /api/imt          | Buat data IMT baru                 |
| PUT    | /api/imt/:phone   | Update data IMT berdasarkan nomor HP |

---

## Klasifikasi IMT

| IMT              | Kategori      |
|------------------|---------------|
| < 17             | Sangat Kurus  |
| 17 – < 18.5      | Kurus         |
| 18.5 – 25        | Normal        |
| 25 – 27          | Gemuk         |
| > 27             | Obesitas      |

---

## Struktur Proyek

```
imt-checkerq/
├── backend/
│   ├── server.js
│   ├── database.js
│   └── routes/imt.js
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── screens/
│       │   ├── FormScreen.jsx
│       │   ├── ListScreen.jsx
│       │   ├── DetailScreen.jsx
│       │   ├── EditScreen.jsx
│       │   └── ResultScreen.jsx
│       └── components/
│           └── Popup.jsx
└── package.json
```
