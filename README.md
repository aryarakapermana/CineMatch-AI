# 🎬 CineMatch AI — Sistem Rekomendasi Film Berbasis Content-Based Filtering

[![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-1.6+-F7931E?logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![React 19](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/TailwindCSS-v4.0-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MySQL](https://img.shields.io/badge/MySQL-phpMyAdmin-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Tests Passing](https://img.shields.io/badge/Tests-9%2F9%20PASS-brightgreen)](https://github.com/aryarakapermana/CineMatch-AI)

> **CineMatch AI** adalah proyek **Machine Learning pertama saya** — sebuah aplikasi web rekomendasi film berbasis *Content-Based Filtering* (TF-IDF + Cosine Similarity) yang dilatih menggunakan dataset **TMDB 5000 Movie Metadata** (4.803 film) dan disajikan melalui antarmuka web modern bertema *Dark Cinematic Aura* dengan dukungan dwibahasa (**English & Bahasa Indonesia**).

---

## 📑 Daftar Isi
- [Latar Belakang & Tujuan](#-latar-belakang--tujuan)
- [Cara Kerja Machine Learning](#-cara-kerja-machine-learning)
- [Fitur Utama](#-fitur-utama)
- [Tangkapan Layar Antarmuka (UI Showcase)](#-tangkapan-lar-antarmuka-ui-showcase)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Struktur Direktori Proyek](#-struktur-direktori-proyek)
- [Panduan Instalasi & Menjalankan Lokal](#-panduan-instalasi--menjalankan-lokal)
- [Daftar Endpoint API](#-daftar-endpoint-api)
- [Pengujian Otomatis (Testing)](#-pengujian-otomatis-testing)
- [Pengembang](#-pengembang)

---

## 🎯 Latar Belakang & Tujuan

Sering kali penonton ingin mencari film yang punya **nuansa, tema cerita, sutradara, dan jajaran pemeran** serupa dengan film favorit mereka, bukan sekadar label genre umum.

**CineMatch AI** dibangun untuk menjawab kebutuhan tersebut:
1. **Eksplorasi Cepat:** Pengguna dapat mencari film berdasarkan judul, genre, maupun sutradara secara *real-time*.
2. **Rekomendasi Cerdas Berbasis Konten:** Menghitung kemiripan antar 4.803 film menggunakan vektor TF-IDF berbobot dalam waktu **< 100 ms**.
3. **Pengalaman Web Utuh:** Dilengkapi katalog dengan filter genre & *pagination*, halaman detail film, autentikasi akun, *watchlist* yang tersimpan di **MySQL (phpMyAdmin)**, serta dukungan **EN / ID** (termasuk terjemahan sinopsis film otomatis).

---

## 🧠 Cara Kerja Machine Learning

Model dilatih pada notebook [CineMatch_AI_Movie_Recommendation.ipynb](./machine-learning/notebooks/CineMatch_AI_Movie_Recommendation.ipynb) menggunakan dataset TMDB 5000 dan diekspor ke artefak siap pakai (`cinematch_model.joblib`, ~3.16 MB):

1. **Ekstraksi & Pembobotan Fitur:** Menggabungkan metadata `genres`, `keywords`, `director`, `cast` (5 pemeran utama), dan `overview` menjadi matriks sparse TF-IDF tergabung berdimensi $4803 \times 38990$.
2. **Normalisasi L2 & Cosine Similarity:** Karena setiap vektor baris sudah dinormalisasi **L2** ($\|u\|_2 = 1$), perhitungan kemiripan kosinus cukup menggunakan `linear_kernel`:
   $$\text{similarity}(q, c) = \langle \mathbf{v}_q, \mathbf{v}_c \rangle \in [0.0, 1.0]$$
3. **Inferensi Cepat:** Backend memuat `feature_matrix` sekali saat startup (`FastAPI lifespan`) dan menggunakan `np.argpartition` untuk mengambil *Top-N* film paling mirip sambil mengecualikan film kueri itu sendiri.

---

## ✨ Fitur Utama

- **Beranda Sinematik (*Aura Theme*):** Hero pencarian *real-time*, kolase poster bergerak, section *Featured Cinema*, dan *Trending Now* berdasarkan popularitas TMDB.
- **AI Match (`/ai-match`):** Pilih film favorit dan lihat daftar rekomendasi beserta persentase kecocokan (`% Match`), rating, sinopsis, dan tombol simpan ke *Watchlist*.
- **Jelajahi Katalog (`/discover`):** Sorotan film unggulan, pencarian langsung, filter genre, dan navigasi halaman (*pagination*) untuk seluruh 4.803 film.
- **Detail Film (`/movie/:id`):** Informasi lengkap (rating, jumlah suara, tanggal rilis, sutradara, 5 pemeran utama, sinopsis) beserta daftar film serupa dari AI.
- **Daftar Tonton & Autentikasi (`/watchlist`, `/login`, `/signup`):** Registrasi dan login aman (*PBKDF2-SHA256 + JWT Bearer*) dengan penyimpanan *Watchlist* persisten ke **MySQL**.
- **Dwibahasa (EN / ID):** Pengalih bahasa instan di navbar yang menerjemahkan antarmuka, genre, serta sinopsis film ke Bahasa Indonesia dengan *cache* lokal.
- **Poster Film Resmi:** Terintegrasi dengan 4.770+ poster dan backdrop resmi TMDB (`99.3%` cakupan katalog) lengkap dengan *fallback artwork* sinematik.
- **Interaktivitas Modern:** Animasi *Text Reveal*, *Spotlight Card* yang mengikuti kursor, dan dukungan aksesibilitas `prefers-reduced-motion`.

---

<a id="-tangkapan-lar-antarmuka-ui-showcase"></a>
## 🖼️ Tangkapan Layar Antarmuka (UI Showcase)

| Halaman Beranda (`Home`) | Rekomendasi AI (`AI Match`) |
| :---: | :---: |
| ![Home](./docs/screenshots/01-home.png) | ![AI Match](./docs/screenshots/02-ai-match.png) |
| **Jelajahi Katalog (`Discover`)** | **Tentang CineMatch AI (`About`)** |
| ![Discover](./docs/screenshots/03-discover.png) | ![About](./docs/screenshots/04-about.png) |
| **Masuk (`Login`)** | **Daftar Akun (`Sign Up`)** |
| ![Login](./docs/screenshots/05-login.png) | ![Sign Up](./docs/screenshots/06-signup.png) |

---

## 🛠️ Teknologi yang Digunakan

- **Machine Learning:** Python, Pandas, NumPy, SciPy, Scikit-Learn (`TfidfVectorizer`, `linear_kernel`), Joblib
- **Backend API:** FastAPI, Uvicorn, Pydantic v2, PyJWT, PyMySQL
- **Database:** MySQL / MariaDB (siap import ke **phpMyAdmin** via `database/cinematch_ai.sql.gz`)
- **Frontend:** React 19, Vite 6, React Router v7, Tailwind CSS v4, Motion (`motion/react`)
- **Testing:** Pytest & FastAPI `TestClient`

---

## 📁 Struktur Direktori Proyek

```text
cinematch-ai/
├── database/
│   ├── cinematch_ai.sql           # Dump SQL lengkap (skema + 4.803 film + akun demo)
│   ├── cinematch_ai.sql.gz        # Versi terkompresi (~1.27 MB, ramah batas upload phpMyAdmin)
│   └── schema_only.sql            # Skema tabel & akun demo saja
├── docs/
│   └── screenshots/               # Tangkapan layar UI aplikasi untuk dokumentasi
├── machine-learning/
│   ├── notebooks/
│   │   └── CineMatch_AI_Movie_Recommendation.ipynb
│   └── artifacts/
│       ├── cinematch_model.joblib # Artefak model TF-IDF & metadata terlatih
│       ├── movie_metadata.csv     # Metadata bersih 4.803 film
│       └── movie_posters.json     # Pemetaan poster_path & backdrop_path TMDB
├── backend/
│   ├── app/
│   │   ├── main.py                # Entry point FastAPI, CORS, Lifespan, Routes
│   │   ├── recommender.py         # Engine rekomendasi berbasis linear_kernel
│   │   ├── translator.py          # Penerjemah sinopsis EN -> ID dengan cache
│   │   ├── database.py            # Lapisan koneksi MySQL (+ fallback SQLite dev)
│   │   ├── security.py            # PBKDF2-SHA256 & JWT token helper
│   │   └── schemas.py             # Skema request/response Pydantic
│   ├── scripts/                   # Utilitas generator dump SQL & seeder MySQL
│   ├── tests/
│   │   └── test_api.py            # Suite pengujian API & akurasi model
│   ├── .env.example
│   └── requirements.txt
└── frontend/
    ├── public/
    │   └── favicon.png
    ├── src/
    │   ├── assets/                # Logo & aset vektor/poster lokal dari Figma
    │   ├── components/            # Navbar, Footer, MotionPrimitives, MovieCards, dll.
    │   ├── context/               # LanguageContext (EN/ID) & AuthWatchlistContext
    │   ├── hooks/                 # useDebounce, useMovies
    │   ├── i18n/                  # Kamus terjemahan EN & ID
    │   ├── pages/                 # Home, Discover, AiMatch, MovieDetail, Watchlist, About, Login, SignUp
    │   ├── services/              # api.js & tmdb.js
    │   └── utils/                 # posterResolver.js
    ├── .env.example
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Panduan Instalasi & Menjalankan Lokal

### 1. Prasyarat Sistem
- **Python** `3.11+`
- **Node.js** `20+`
- **MySQL / MariaDB** (XAMPP / Laragon / WAMP) + **phpMyAdmin**

### 2. Kloning Repositori
```bash
git clone https://github.com/aryarakapermana/CineMatch-AI.git
cd CineMatch-AI
```

### 3. Import Database ke phpMyAdmin
1. Nyalakan **Apache** dan **MySQL** di XAMPP/Laragon.
2. Buka `http://localhost/phpmyadmin` → klik tab **Import**.
3. Pilih file `database/cinematch_ai.sql.gz` lalu klik **Import**.

### 4. Setup & Jalankan Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000 --reload
```
- API Docs (Swagger UI): `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

### 5. Setup & Jalankan Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Buka aplikasi di **`http://127.0.0.1:5173/`**.

---

## 📡 Daftar Endpoint API

| Endpoint | Method | Parameter | Deskripsi |
| --- | --- | --- | --- |
| `/health` | `GET` | — | Status model ML, total film, & status koneksi database |
| `/genres` | `GET` | — | Daftar genre film yang tersedia |
| `/movies` | `GET` | `page=1`, `limit=20`, `genre`, `lang` | Katalog film dengan *pagination* & filter genre |
| `/movies/search` | `GET` | `q` (wajib), `limit=10`, `lang` | Pencarian *case-insensitive* pada judul, sutradara, & genre |
| `/movies/{movie_id}` | `GET` | `lang` | Detail lengkap 1 film (`404` jika tidak ditemukan) |
| `/recommend/{movie_id}` | `GET` | `top_n=10`, `lang` | Top-N film paling mirip beserta `similarity_score` (`0.0–1.0`) |
| `/trending` | `GET` | `limit=20`, `lang` | Daftar film terpopuler |
| `/auth/signup`, `/auth/login`, `/auth/me` | `POST` / `GET` | — | Registrasi, login JWT, & profil pengguna |
| `/watchlist`, `/watchlist/{movie_id}` | `GET` / `POST` / `DELETE` | `lang` | Kelola daftar tonton pengguna di MySQL |

---

## 🧪 Pengujian Otomatis (Testing)

Seluruh endpoint, akurasi rekomendasi (*Interstellar* → *Inception*, *The Martian*, *Silent Running*, dst.), autentikasi, *watchlist*, dan validasi dump SQL diuji otomatis dengan Pytest:

```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

Hasil verifikasi terakhir:
```text
9 passed in ~6.0s
```

---

## 👨‍💻 Pengembang
- **Nama:** Arya Raka Permana
- **Proyek:** CineMatch AI *(First Machine Learning Project)*
- **Repositori:** [https://github.com/aryarakapermana/CineMatch-AI](https://github.com/aryarakapermana/CineMatch-AI)
