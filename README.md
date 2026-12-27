# 🎬 CineMatch AI — Sistem Rekomendasi Film Berbasis Content-Based Filtering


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

Seluruh tangkapan layar diambil langsung dari aplikasi yang berjalan secara lokal menggunakan dataset **TMDB 5000** dan poster resmi TMDB (utama dalam **Bahasa Indonesia**, dilengkapi perbandingan **English**).

### Halaman Utama & Section

| Beranda Lengkap (`Home`) | Hero & Live Search Dropdown |
| :---: | :---: |
| ![Beranda Lengkap](./docs/screenshots/01-home-full.png) | ![Live Search Dropdown](./docs/screenshots/02-home-hero-search.png) |
| **Film Pilihan & Sedang Populer** | **Jelajahi Katalog (`Discover`)** |
| ![Film Pilihan & Sedang Populer](./docs/screenshots/03-home-featured-trending.png) | ![Jelajahi Katalog](./docs/screenshots/04-discover-full.png) |
| **Filter Genre Katalog (`Aksi`)** | **Rekomendasi AI (`AI Match`)** |
| ![Filter Genre Aksi](./docs/screenshots/05-discover-genre-filter.png) | ![Rekomendasi AI](./docs/screenshots/06-ai-match-full.png) |
| **Pencarian di Rekomendasi AI** | **Detail Film (`Movie Detail`)** |
| ![Pencarian AI Match](./docs/screenshots/07-ai-match-search-dropdown.png) | ![Detail Film](./docs/screenshots/08-movie-detail-full.png) |

### Daftar Tonton, Autentikasi, Informasi & Fitur Dwibahasa

| Daftar Tonton — Mode Tamu (`Guest`) | Daftar Tonton — Setelah Login |
| :---: | :---: |
| ![Watchlist Tamu](./docs/screenshots/09-watchlist-guest.png) | ![Watchlist Login](./docs/screenshots/10-watchlist-logged-in.png) |
| **Tentang CineMatch AI (`About`)** | **Masuk (`Login`)** |
| ![Tentang CineMatch AI](./docs/screenshots/11-about-full.png) | ![Masuk](./docs/screenshots/12-login.png) |
| **Daftar Akun (`Sign Up`)** | **Mode Dwibahasa (`EN`)** |
| ![Daftar Akun](./docs/screenshots/13-signup.png) | ![Mode Dwibahasa EN](./docs/screenshots/14-bilingual-en.png) |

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

## 👨‍💻 Pengembang
- **Nama:** Arya Raka Permana
- **Proyek:** CineMatch AI *(First Machine Learning Project)*
- **Repositori:** [https://github.com/aryarakapermana/CineMatch-AI](https://github.com/aryarakapermana/CineMatch-AI)
