/**
 * Complete EN / ID copy matching all Figma screens for CineMatch AI.
 */

export const GENRE_ID_MAP = {
  'Science Fiction': 'Fiksi Ilmiah',
  Action: 'Aksi',
  Adventure: 'Petualangan',
  Animation: 'Animasi',
  Comedy: 'Komedi',
  Crime: 'Kriminal',
  Documentary: 'Dokumenter',
  Drama: 'Drama',
  Family: 'Keluarga',
  Fantasy: 'Fantasi',
  History: 'Sejarah',
  Horror: 'Horor',
  Music: 'Musik',
  Mystery: 'Misteri',
  Romance: 'Romansa',
  Thriller: 'Thriller',
  War: 'Perang',
  Western: 'Koboi',
};

export function localizeGenre(genre, lang) {
  if (lang === 'id' && GENRE_ID_MAP[genre]) {
    return GENRE_ID_MAP[genre];
  }
  return genre;
}

export const translations = {
  en: {
    nav: {
      home: 'Home',
      discover: 'Discover',
      aiMatch: 'AI Match',
      watchlist: 'My Watchlist',
      about: 'About',
      login: 'Login',
      signUp: 'Sign Up',
      logout: 'Log out',
      primaryNavAria: 'Primary Navigation',
      languageAria: 'Language selector',
      toggleMenuAria: 'Toggle Menu',
    },
    footer: {
      tagline: '• Content-Based Movie Discovery',
      discover: 'Discover',
      aiMatch: 'AI Match',
      watchlist: 'Watchlist',
      about: 'About',
      navAria: 'Footer navigation',
    },
    home: {
      heroTitleLine1: 'Discover Movies That',
      heroTitleLine2: 'Match Your Taste.',
      heroSubtitle:
        'Tell CineMatch AI a film you loved. Our recommendation engine analyzes directors, cast, themes, and pacing to surface cinema tailored to your exact mood.',
      searchPlaceholder: 'Search a movie title, genre, or director...',
      heroCta: 'Find Your Next Movie',
      featuredTitle: 'Featured Cinema',
      featuredSubtitle:
        'Handpicked atmospheric releases with high audience resonance.',
      exploreAll: 'Explore All',
      trendingTitle: 'Trending Now',
      trendingSubtitle: 'Most matched films across CineMatch AI this week.',
      searching: 'Searching catalog...',
      noResults: 'No matching films found.',
    },
    discover: {
      spotlightLabel: 'IN THE SPOTLIGHT',
      spotlightCta: 'Find similar films',
      catalogTitle: 'Discover films',
      catalogSubtitle:
        'Explore the CineMatch catalog, from sci-fi to slow-burn drama.',
      filmsCount: (count) => `${count.toLocaleString('en-US')} films`,
      allGenres: 'All genres',
      searchPlaceholder: 'Filter catalog by title, genre, or director...',
      previous: 'Previous',
      next: 'Next',
      pageOf: (page, total) => `Page ${page} of ${total}`,
    },
    aiMatch: {
      title: "Find Movies You'll Love",
      subtitle:
        'Choose a movie you enjoyed. CineMatch AI compares story themes, directors, and visual tone to curate your next watch.',
      searchPlaceholder: 'Search any movie title...',
      generateBtn: 'Generate Recommendations',
      selectedLabel: 'Selected:',
      tryLabel: 'Try:',
      removeChipAria: 'Remove selected movie',
      resultsPrefix: 'Recommended Because You Liked ',
      resultsSubtitle: (count) =>
        `${count} tailored matches ranked by content similarity and thematic alignment.`,
      matchBadge: (pct) => `${pct} Match`,
      viewDetails: 'View Details',
      watchlist: 'Watchlist',
      inWatchlist: 'Saved',
      emptyPrompt:
        'Pick or search a film above to see recommendations tailored to its story and tone.',
    },
    detail: {
      back: 'Back',
      findSimilar: 'Explore in AI Match',
      addWatchlist: 'Add to Watchlist',
      inWatchlist: 'In Watchlist',
      director: 'Director',
      releaseDate: 'Release Date',
      rating: 'Rating',
      votes: 'votes',
      cast: 'Top Cast',
      synopsis: 'Overview',
      similarTitle: 'AI Similar Movies',
      similarSubtitle: (title) =>
        `Films closest to ${title} in story themes, cast, and tone.`,
      notFoundTitle: 'Movie not found',
      notFoundDesc: 'We could not find that movie in the CineMatch AI catalog.',
      backHome: 'Return to Home',
    },
    watchlist: {
      eyebrow: 'PERSONAL COLLECTION',
      title: 'My Watchlist',
      subtitle: 'Your personal shortlist for movie night.',
      guestHint: 'Log in to keep your list synced across sessions.',
      loginPromptCta: 'Log in',
      emptyTitle: 'Your watchlist is empty',
      emptyDesc:
        'Browse Discover or run AI Match to bookmark films for your next movie night.',
      browseBtn: 'Discover films',
      remove: 'Remove',
      findSimilar: 'AI Match',
    },
    about: {
      eyebrow: 'ABOUT CINEMATCH AI',
      title: 'Find stories that stay with you.',
      description:
        'CineMatch AI looks beyond genre. It compares story themes, directors, casts, pacing, and visual tone to recommend films you’re more likely to enjoy.',
      howItWorks: 'How it works',
      steps: [
        {
          number: '01',
          title: 'Pick a film',
          description: 'Start with a film you already love.',
        },
        {
          number: '02',
          title: 'Compare what matters',
          description:
            'CineMatch looks for shared themes, pacing, and visual mood.',
        },
        {
          number: '03',
          title: 'Find your next watch',
          description:
            'Explore the recommended films and pick what catches your eye.',
        },
      ],
      tryAiMatch: 'Try AI Match',
      exploreFilms: 'Explore films',
    },
    login: {
      credit: 'Neon Horizon · 2024',
      panelTitle: 'Make tonight a movie night.',
      panelSubtitle:
        'Discover films that fit your taste, one recommendation at a time.',
      title: 'Welcome back',
      subtitle: 'Log in to return to your watchlist.',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      submit: 'Log in',
      submitting: 'Logging in...',
      switchPrompt: 'New to CineMatch?',
      switchLink: 'Sign up',
    },
    signup: {
      credit: 'Eclipse Protocol · 2025',
      panelTitle: 'Find your next favorite.',
      panelSubtitle:
        'Discover films that fit your taste, one recommendation at a time.',
      title: 'Create your account',
      subtitle: 'Start building a watchlist that feels like you.',
      nameLabel: 'Full name',
      namePlaceholder: 'Your full name',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      passwordHint: 'Use at least 8 characters.',
      submit: 'Create account',
      submitting: 'Creating account...',
      switchPrompt: 'Already have an account?',
      switchLink: 'Log in',
    },
    authErrors: {
      invalidCredentials: 'Invalid email or password.',
      emailExists: 'An account with this email already exists.',
      invalidInput: 'Please check your input and try again.',
      unavailable: 'Unable to reach CineMatch AI right now. Please try again.',
    },
    common: {
      backendError:
        'Could not load movie data right now. Please try again in a moment.',
      retry: 'Try again',
      unknownYear: 'TBA',
      defaultGenre: 'Cinema',
      posterAlt: (title) => (title ? `${title} poster` : 'Movie poster'),
    },
  },
  id: {
    nav: {
      home: 'Beranda',
      discover: 'Jelajahi',
      aiMatch: 'Rekomendasi AI',
      watchlist: 'Daftar Tonton',
      about: 'Tentang',
      login: 'Masuk',
      signUp: 'Daftar',
      logout: 'Keluar',
      primaryNavAria: 'Navigasi Utama',
      languageAria: 'Pemilih bahasa',
      toggleMenuAria: 'Buka Menu',
    },
    footer: {
      tagline: '• Rekomendasi Film Berbasis Konten',
      discover: 'Jelajahi',
      aiMatch: 'Rekomendasi AI',
      watchlist: 'Daftar Tonton',
      about: 'Tentang',
      navAria: 'Navigasi Footer',
    },
    home: {
      heroTitleLine1: 'Temukan Film yang',
      heroTitleLine2: 'Cocok dengan Selera.',
      heroSubtitle:
        'Sebutkan film favoritmu. CineMatch AI menilai sutradara, pemeran, tema, dan tempo cerita untuk menemukan film yang pas dengan suasana hatimu.',
      searchPlaceholder: 'Cari judul, genre, atau sutradara...',
      heroCta: 'Cari Film untuk Ditonton',
      featuredTitle: 'Film Pilihan',
      featuredSubtitle:
        'Pilihan film dengan suasana kuat yang berkesan bagi penonton.',
      exploreAll: 'Lihat Semua',
      trendingTitle: 'Sedang Populer',
      trendingSubtitle:
        'Film yang paling sering direkomendasikan CineMatch AI minggu ini.',
      searching: 'Mencari katalog...',
      noResults: 'Film tidak ditemukan.',
    },
    discover: {
      spotlightLabel: 'SOROTAN FILM',
      spotlightCta: 'Cari film serupa',
      catalogTitle: 'Jelajahi film',
      catalogSubtitle:
        'Jelajahi katalog CineMatch, dari fiksi ilmiah hingga drama bertempo pelan.',
      filmsCount: (count) => `${count.toLocaleString('id-ID')} film`,
      allGenres: 'Semua genre',
      searchPlaceholder: 'Filter katalog berdasarkan judul, genre, atau sutradara...',
      previous: 'Sebelumnya',
      next: 'Berikutnya',
      pageOf: (page, total) => `Halaman ${page} dari ${total}`,
    },
    aiMatch: {
      title: 'Temukan Film yang Akan Kamu Suka',
      subtitle:
        'Pilih film yang kamu suka. CineMatch AI membandingkan tema cerita, sutradara, dan nuansa visual untuk memilih tontonan berikutnya.',
      searchPlaceholder: 'Cari judul film...',
      generateBtn: 'Buat Rekomendasi',
      selectedLabel: 'Dipilih:',
      tryLabel: 'Coba:',
      removeChipAria: 'Hapus film terpilih',
      resultsPrefix: 'Rekomendasi karena Kamu Suka ',
      resultsSubtitle: (count) =>
        `${count} pilihan diurutkan berdasarkan kemiripan konten dan tema.`,
      matchBadge: (pct) => `${pct} Cocok`,
      viewDetails: 'Lihat Detail',
      watchlist: 'Daftar Tonton',
      inWatchlist: 'Tersimpan',
      emptyPrompt:
        'Pilih atau cari film di atas untuk melihat rekomendasi yang sesuai dengan cerita dan suasananya.',
    },
    detail: {
      back: 'Kembali',
      findSimilar: 'Cari di Rekomendasi AI',
      addWatchlist: 'Tambah ke Daftar Tonton',
      inWatchlist: 'Di Daftar Tonton',
      director: 'Sutradara',
      releaseDate: 'Tanggal Rilis',
      rating: 'Rating',
      votes: 'suara',
      cast: 'Pemeran Utama',
      synopsis: 'Sinopsis',
      similarTitle: 'Film Serupa dari AI',
      similarSubtitle: (title) =>
        `Film paling mirip dengan ${title} berdasarkan tema cerita, pemeran, dan nuansa.`,
      notFoundTitle: 'Film tidak ditemukan',
      notFoundDesc: 'Film tersebut tidak tersedia di katalog CineMatch AI.',
      backHome: 'Kembali ke Beranda',
    },
    watchlist: {
      eyebrow: 'KOLEKSI PRIBADI',
      title: 'Daftar Tonton',
      subtitle: 'Koleksi film pilihan untuk malam menontonmu.',
      guestHint: 'Masuk agar daftar tontonmu tetap tersimpan di akunmu.',
      loginPromptCta: 'Masuk',
      emptyTitle: 'Daftar tontonanmu masih kosong',
      emptyDesc:
        'Jelajahi katalog atau gunakan Rekomendasi AI untuk menyimpan film favoritmu.',
      browseBtn: 'Jelajahi film',
      remove: 'Hapus',
      findSimilar: 'Rekomendasi AI',
    },
    about: {
      eyebrow: 'TENTANG CINEMATCH AI',
      title: 'Temukan cerita yang membekas.',
      description:
        'CineMatch AI tidak hanya melihat genre. Sistem ini membandingkan tema cerita, sutradara, pemeran, tempo, dan nuansa visual untuk merekomendasikan film yang paling cocok untukmu.',
      howItWorks: 'Cara kerjanya',
      steps: [
        {
          number: '01',
          title: 'Pilih film',
          description: 'Mulai dengan film yang sudah kamu suka.',
        },
        {
          number: '02',
          title: 'Bandingkan yang penting',
          description:
            'CineMatch mencari kemiripan tema, tempo, dan suasana visual.',
        },
        {
          number: '03',
          title: 'Temukan tontonan berikutnya',
          description:
            'Jelajahi rekomendasi dan pilih film yang paling menarik bagimu.',
        },
      ],
      tryAiMatch: 'Coba Rekomendasi AI',
      exploreFilms: 'Jelajahi film',
    },
    login: {
      credit: 'Neon Horizon · 2024',
      panelTitle: 'Jadikan malam ini malam menonton.',
      panelSubtitle:
        'Temukan film yang pas dengan seleramu, satu rekomendasi demi satu.',
      title: 'Selamat datang kembali',
      subtitle: 'Masuk untuk membuka kembali daftar tontonanmu.',
      emailLabel: 'Alamat email',
      emailPlaceholder: 'kamu@contoh.com',
      passwordLabel: 'Kata sandi',
      passwordPlaceholder: 'Masukkan kata sandi',
      submit: 'Masuk',
      submitting: 'Sedang masuk...',
      switchPrompt: 'Baru di CineMatch?',
      switchLink: 'Daftar',
    },
    signup: {
      credit: 'Eclipse Protocol · 2025',
      panelTitle: 'Temukan favorit barumu.',
      panelSubtitle:
        'Temukan film yang pas dengan seleramu, satu rekomendasi demi satu.',
      title: 'Buat akunmu',
      subtitle: 'Mulai buat daftar tontonan yang sesuai seleramu.',
      nameLabel: 'Nama lengkap',
      namePlaceholder: 'Nama lengkapmu',
      emailLabel: 'Alamat email',
      emailPlaceholder: 'kamu@contoh.com',
      passwordLabel: 'Kata sandi',
      passwordPlaceholder: 'Masukkan kata sandi',
      passwordHint: 'Gunakan minimal 8 karakter.',
      submit: 'Buat akun',
      submitting: 'Membuat akun...',
      switchPrompt: 'Sudah punya akun?',
      switchLink: 'Masuk',
    },
    authErrors: {
      invalidCredentials: 'Email atau kata sandi salah.',
      emailExists: 'Email ini sudah terdaftar.',
      invalidInput: 'Periksa kembali data yang kamu masukkan.',
      unavailable: 'Tidak dapat terhubung saat ini. Silakan coba lagi.',
    },
    common: {
      backendError:
        'Gagal memuat data film saat ini. Silakan coba beberapa saat lagi.',
      retry: 'Coba lagi',
      unknownYear: 'TBA',
      defaultGenre: 'Sinema',
      posterAlt: (title) => (title ? `Poster ${title}` : 'Poster film'),
    },
  },
};
