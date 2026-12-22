export const PAYMENT_METHODS = [
  {
    id: "qris-gopay",
    name: "QRIS GoPay (Semua E-Wallet & Bank)",
    shortName: "QRIS GoPay",
    type: "qris",
    accountName: "REMSDIGI DIGITAL STORE",
    accountNumber: "ID1020304050607",
    description:
      "Scan kode QRIS di bawah ini menggunakan GoPay, DANA, OVO, ShopeePay, LinkAja, atau aplikasi Mobile Banking Anda.",
    qrImageUrl:
      "https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=00020101021126570011ID.DANA.WWW011893600915300000000002090000000000303UMI51440014ID.CO.QRIS.WWW0215ID10203040506070303UMI5204599953033605802ID5921REMSDIGI DIGITAL STOR6007BANDUNG6105401326304ABCD"
  },
  {
    id: "bank-bca",
    name: "Transfer Bank BCA",
    shortName: "Bank BCA",
    type: "bank",
    accountName: "Rama Remsdigi",
    accountNumber: "1234567890",
    description:
      "Transfer tepat sesuai total tagihan ke rekening BCA di atas, lalu unggah bukti transfer pada kolom yang tersedia."
  },
  {
    id: "ewallet-dana",
    name: "E-Wallet DANA",
    shortName: "DANA",
    type: "ewallet",
    accountName: "Rama Remsdigi",
    accountNumber: "085199239420",
    description:
      "Kirim saldo DANA ke nomor di atas sesuai nominal tagihan, kemudian unggah screenshot bukti berhasil."
  },
  {
    id: "ewallet-gopay",
    name: "E-Wallet GoPay",
    shortName: "GoPay",
    type: "ewallet",
    accountName: "Rama Remsdigi",
    accountNumber: "085199239420",
    description:
      "Kirim saldo GoPay ke nomor di atas sesuai nominal tagihan, kemudian unggah screenshot bukti berhasil."
  }
];

export const CATEGORIES = [
  { id: "all", label: "Semua Produk" },
  { id: "aplikasi-premium", label: "Aplikasi Premium" },
  { id: "kebsos", label: "Kebutuhan Sosial Media" },
  { id: "topup", label: "Topup Game & E-Wallet" }
];

export const PRODUCTS = [
  // =========================================================================
  // KATEGORI 1: APLIKASI PREMIUM
  // =========================================================================
  {
    id: "youtube-premium",
    category: "aplikasi-premium",
    categoryLabel: "Aplikasi Premium",
    name: "YouTube Premium",
    subtitle: "Bebas iklan, putar latar belakang, dan termasuk YouTube Music.",
    badge: "Terlaris",
    accentGradient: "from-red-500 to-rose-600",
    iconText: "YT",
    description:
      "Nikmati pengalaman menonton YouTube tanpa gangguan iklan di HP, tablet, laptop, maupun Smart TV. Dilengkapi fitur putar di latar belakang saat layar terkunci serta akses penuh ke YouTube Music Premium.",
    terms: [
      "Proses aktivasi dilakukan melalui undangan (invite) keluarga ke Gmail pembeli.",
      "Pastikan Gmail yang dicantumkan tidak sedang tergabung dalam grup keluarga Google lain dalam 12 bulan terakhir.",
      "Garansi penuh selama masa aktif paket yang dipilih sesuai ketentuan remsdigi.",
      "Detail aktivasi dan konfirmasi akan dikirimkan langsung ke Gmail pembeli."
    ],
    variants: [
      { id: "yt-1m", label: "1 Bulan (Invite Gmail)", price: 15000 },
      { id: "yt-2m", label: "2 Bulan (Invite Gmail)", price: 28000 },
      { id: "yt-3m", label: "3 Bulan (Invite Gmail)", price: 40000 },
      { id: "yt-6m", label: "6 Bulan (Invite Gmail)", price: 75000 }
    ]
  },
  {
    id: "netflix-premium",
    category: "aplikasi-premium",
    categoryLabel: "Aplikasi Premium",
    name: "Netflix Premium 4K",
    subtitle: "Kualitas Ultra HD 4K, profil privat, anti hold, bergaransi.",
    badge: "Favorit",
    accentGradient: "from-neutral-900 to-red-700",
    iconText: "NF",
    description:
      "Akses ribuan film, serial TV, dan dokumenter Netflix original dengan kualitas hingga Ultra HD 4K. Tersedia pilihan profil sharing 1P1U (1 profil 1 pengguna) maupun akun private.",
    terms: [
      "Dilarang mengubah password atau pengaturan akun utama jika memilih paket Sharing.",
      "Gunakan hanya profil dan PIN yang diberikan oleh admin melalui Gmail.",
      "Garansi penggantian profil apabila terjadi kendala teknis selama masa aktif.",
      "Pengiriman data akun dilakukan melalui Gmail setelah pembayaran diverifikasi."
    ],
    variants: [
      { id: "nf-1m-share", label: "1 Bulan - Sharing 1P1U", price: 32000 },
      { id: "nf-2m-share", label: "2 Bulan - Sharing 1P1U", price: 60000 },
      { id: "nf-3m-share", label: "3 Bulan - Sharing 1P1U", price: 85000 },
      { id: "nf-1m-priv", label: "1 Bulan - Akun Private", price: 145000 }
    ]
  },
  {
    id: "spotify-premium",
    category: "aplikasi-premium",
    categoryLabel: "Aplikasi Premium",
    name: "Spotify Premium",
    subtitle: "Streaming musik jernih tanpa iklan dan unduh offline.",
    badge: "Hemat",
    accentGradient: "from-emerald-500 to-green-700",
    iconText: "SP",
    description:
      "Dengarkan jutaan lagu dan podcast tanpa iklan, lewati lagu tanpa batas, serta unduh lagu favorit untuk didengarkan secara offline dengan kualitas audio tinggi.",
    terms: [
      "Tersedia opsi Invite Family (menggunakan akun sendiri) atau Akun Baru.",
      "Jika memilih Invite, pastikan akun belum pernah bergabung di Family Plan berbeda dalam 12 bulan.",
      "Detail undangan dan panduan klaim akan dikirim ke Gmail pembeli.",
      "Garansi penuh sesuai durasi pembelian."
    ],
    variants: [
      { id: "sp-1m", label: "1 Bulan (Family Plan)", price: 18000 },
      { id: "sp-2m", label: "2 Bulan (Family Plan)", price: 33000 },
      { id: "sp-3m", label: "3 Bulan (Family Plan)", price: 48000 }
    ]
  },
  {
    id: "capcut-pro",
    category: "aplikasi-premium",
    categoryLabel: "Aplikasi Premium",
    name: "CapCut Pro",
    subtitle: "Buka semua efek Pro, transisi, font, dan ekspor tanpa watermark.",
    badge: "Kreator",
    accentGradient: "from-slate-800 to-cyan-700",
    iconText: "CC",
    description:
      "Tingkatkan kualitas edit video Reels, TikTok, dan YouTube Anda dengan akses penuh ke seluruh template Pro, fitur auto-caption canggih, efek AI, dan ekspor resolusi 4K tanpa watermark.",
    terms: [
      "Akun dapat digunakan di perangkat mobile (Android/iOS) dan Desktop sesuai paket.",
      "Dilarang membagikan akses akun kepada pihak lain di luar ketentuan paket.",
      "Detail login dikirim ke Gmail setelah verifikasi pembayaran selesai.",
      "Garansi aktif selama durasi berlangganan."
    ],
    variants: [
      { id: "cc-1m-share", label: "1 Bulan - Sharing", price: 20000 },
      { id: "cc-1m-priv", label: "1 Bulan - Private", price: 45000 },
      { id: "cc-3m-priv", label: "3 Bulan - Private", price: 120000 }
    ]
  },

  // =========================================================================
  // KATEGORI 2: KEBUTUHAN SOSIAL MEDIA (KEBSOS)
  // =========================================================================
  {
    id: "kebsos-tiktok",
    category: "kebsos",
    categoryLabel: "Kebutuhan Sosial Media",
    name: "Layanan TikTok",
    subtitle: "Tingkatkan Followers, Likes, dan Views akun TikTok Anda.",
    badge: "Cepat",
    accentGradient: "from-neutral-900 via-pink-600 to-cyan-500",
    iconText: "TT",
    description:
      "Solusi praktis untuk meningkatkan kredibilitas dan jangkauan konten TikTok Anda. Cukup masukkan link profil atau link video publik tanpa perlu memberikan password akun.",
    terms: [
      "Akun TikTok wajib bersifat publik (tidak boleh dikunci/private) selama proses berlangsung.",
      "Tidak memerlukan password akun, hanya username atau link video target.",
      "Estimasi pengerjaan 5 menit hingga maksimal 24 jam tergantung antrean server.",
      "Kesalahan input link atau username oleh pembeli bukan tanggung jawab remsdigi."
    ],
    serviceTypes: [
      { id: "followers", label: "Followers", basePricePer100: 12000 },
      { id: "likes", label: "Likes", basePricePer100: 5000 },
      { id: "views", label: "Views", basePricePer100: 2500 }
    ],
    quantities: [100, 200, 300, 500, 1000, 2000],
    targetLabel: "Username atau Link Video TikTok",
    targetPlaceholder: "Contoh: @username atau https://vt.tiktok.com/xxxxx"
  },
  {
    id: "kebsos-instagram",
    category: "kebsos",
    categoryLabel: "Kebutuhan Sosial Media",
    name: "Layanan Instagram",
    subtitle: "Boost Followers, Likes, dan Views Reels/Post Instagram.",
    badge: "Populer",
    accentGradient: "from-purple-600 via-pink-600 to-orange-500",
    iconText: "IG",
    description:
      "Tingkatkan interaksi dan kepercayaan audiens di akun bisnis maupun personal Instagram Anda. Aman tanpa password dan diproses melalui server berkualitas.",
    terms: [
      "Pastikan akun Instagram tidak di-private sebelum dan selama proses pengerjaan.",
      "Dilarang mengganti username selama pesanan berstatus Diproses.",
      "Masukkan link postingan jika memilih layanan Likes atau Views.",
      "Laporan penyelesaian akan diinformasikan melalui Gmail dan halaman Riwayat."
    ],
    serviceTypes: [
      { id: "followers", label: "Followers", basePricePer100: 14000 },
      { id: "likes", label: "Likes", basePricePer100: 4500 },
      { id: "views", label: "Views", basePricePer100: 3000 }
    ],
    quantities: [100, 200, 300, 500, 1000, 2500],
    targetLabel: "Username atau Link Postingan Instagram",
    targetPlaceholder: "Contoh: @namatoko atau https://instagram.com/p/xxxxx"
  },
  {
    id: "kebsos-youtube",
    category: "kebsos",
    categoryLabel: "Kebutuhan Sosial Media",
    name: "Layanan YouTube",
    subtitle: "Tambah Subscribers, Likes, dan Views untuk channel YouTube.",
    badge: "Rekomendasi",
    accentGradient: "from-red-600 to-orange-600",
    iconText: "YT+",
    description:
      "Bantu perkembangan channel YouTube Anda dengan peningkatan interaksi organik yang stabil untuk mendukung performa algoritma dan kepercayaan penonton baru.",
    terms: [
      "Channel atau video harus berstatus Publik (bukan Tidak Publik atau Pribadi).",
      "Masukkan link channel untuk Subscribers dan link video untuk Likes/Views.",
      "Dilarang menghapus video atau menyembunyikan jumlah subscriber saat proses berjalan.",
      "Estimasi masuk bertahap agar tetap aman bagi performa channel."
    ],
    serviceTypes: [
      { id: "subscribers", label: "Subscribers", basePricePer100: 35000 },
      { id: "likes", label: "Likes", basePricePer100: 9000 },
      { id: "views", label: "Views", basePricePer100: 6000 }
    ],
    quantities: [100, 200, 300, 500, 1000],
    targetLabel: "Link Channel atau Link Video YouTube",
    targetPlaceholder: "Contoh: https://youtube.com/watch?v=xxxxx"
  },

  // =========================================================================
  // KATEGORI 3: TOPUP (GAME & E-WALLET)
  // =========================================================================
  {
    id: "topup-mobile-legends",
    category: "topup",
    categoryLabel: "Topup Game & E-Wallet",
    name: "Mobile Legends: Bang Bang",
    subtitle: "Diamond & Weekly Diamond Pass proses cepat resmi.",
    badge: "Instan",
    accentGradient: "from-blue-600 to-indigo-800",
    iconText: "ML",
    description:
      "Topup Diamond Mobile Legends resmi dan aman untuk membeli skin, Starlight, maupun event terbatas. Cukup masukkan User ID dan Zone/Server ID akun Anda.",
    terms: [
      "Masukkan User ID dan Server ID (angka di dalam tanda kurung) dengan benar.",
      "Kesalahan penulisan User ID atau Server ID menjadi tanggung jawab pembeli.",
      "Diamond akan masuk langsung ke akun game setelah pembayaran diverifikasi admin.",
      "Bukti penyelesaian transaksi dapat dilihat di Riwayat dan Gmail Anda."
    ],
    requiresServer: true,
    targetLabel: "User ID Mobile Legends",
    targetPlaceholder: "Contoh: 123456789",
    serverLabel: "Zone / Server ID",
    serverPlaceholder: "Contoh: 2045",
    variants: [
      { id: "ml-86", label: "86 Diamonds (78 + 8 Bonus)", price: 21000 },
      { id: "ml-172", label: "172 Diamonds (156 + 16 Bonus)", price: 41000 },
      { id: "ml-257", label: "257 Diamonds (234 + 23 Bonus)", price: 61000 },
      { id: "ml-344", label: "344 Diamonds (312 + 32 Bonus)", price: 82000 },
      { id: "ml-wdp", label: "Weekly Diamond Pass", price: 29000 },
      { id: "ml-starlight", label: "Starlight Card", price: 45000 }
    ]
  },
  {
    id: "topup-free-fire",
    category: "topup",
    categoryLabel: "Topup Game & E-Wallet",
    name: "Free Fire",
    subtitle: "Diamond Free Fire & Membership Mingguan/Bulanan.",
    badge: "Murah",
    accentGradient: "from-amber-500 to-orange-700",
    iconText: "FF",
    description:
      "Topup Diamond Free Fire legal dengan harga bersahabat untuk kebutuhan gacha bundle, senjata, maupun Elite Pass. Hanya membutuhkan Player ID akun Anda.",
    terms: [
      "Pastikan Player ID Free Fire terdiri dari angka yang benar tanpa spasi.",
      "Proses pengisian dilakukan segera setelah bukti transfer terverifikasi.",
      "Tidak ada refund untuk kesalahan input Player ID."
    ],
    requiresServer: false,
    targetLabel: "Player ID Free Fire",
    targetPlaceholder: "Contoh: 987654321",
    variants: [
      { id: "ff-70", label: "70 Diamonds", price: 10500 },
      { id: "ff-140", label: "140 Diamonds", price: 20000 },
      { id: "ff-355", label: "355 Diamonds", price: 49000 },
      { id: "ff-720", label: "720 Diamonds", price: 97000 },
      { id: "ff-weekly", label: "Membership Mingguan", price: 29500 }
    ]
  },
  {
    id: "topup-ewallet-dana",
    category: "topup",
    categoryLabel: "Topup Game & E-Wallet",
    name: "Saldo E-Wallet DANA",
    subtitle: "Isi saldo DANA cepat langsung masuk ke nomor tujuan.",
    badge: "Layanan 24J",
    accentGradient: "from-sky-500 to-blue-600",
    iconText: "DN",
    description:
      "Isi ulang saldo DANA secara mudah dengan biaya admin rendah. Cocok untuk kebutuhan transaksi harian, belanja online, dan pembayaran tagihan.",
    terms: [
      "Masukkan nomor HP yang terdaftar di aplikasi DANA (awalan 08).",
      "Pastikan limit saldo bulanan akun DANA Anda masih mencukupi.",
      "Bukti transfer pengisian saldo akan diinformasikan melalui Gmail."
    ],
    requiresServer: false,
    targetLabel: "Nomor HP DANA Tujuan",
    targetPlaceholder: "Contoh: 081234567890",
    variants: [
      { id: "dana-10k", label: "Saldo DANA Rp10.000", price: 12000 },
      { id: "dana-20k", label: "Saldo DANA Rp20.000", price: 22000 },
      { id: "dana-50k", label: "Saldo DANA Rp50.000", price: 52000 },
      { id: "dana-100k", label: "Saldo DANA Rp100.000", price: 102000 },
      { id: "dana-200k", label: "Saldo DANA Rp200.000", price: 202500 }
    ]
  },
  {
    id: "topup-ewallet-gopay",
    category: "topup",
    categoryLabel: "Topup Game & E-Wallet",
    name: "Saldo E-Wallet GoPay",
    subtitle: "Isi saldo GoPay praktis dan aman tanpa ribet.",
    badge: "Cepat",
    accentGradient: "from-cyan-500 to-teal-600",
    iconText: "GP",
    description:
      "Layanan pengisian saldo GoPay untuk kebutuhan transportasi, pesan antar makanan, maupun transaksi digital lainnya secara cepat.",
    terms: [
      "Masukkan nomor HP aktif yang terdaftar pada akun GoPay Anda.",
      "Pastikan akun GoPay Anda tidak dalam status terblokir atau melebihi batas saldo.",
      "Konfirmasi penyelesaian dikirim ke Gmail yang tercantum saat checkout."
    ],
    requiresServer: false,
    targetLabel: "Nomor HP GoPay Tujuan",
    targetPlaceholder: "Contoh: 081234567890",
    variants: [
      { id: "gopay-10k", label: "Saldo GoPay Rp10.000", price: 12000 },
      { id: "gopay-25k", label: "Saldo GoPay Rp25.000", price: 27000 },
      { id: "gopay-50k", label: "Saldo GoPay Rp50.000", price: 52000 },
      { id: "gopay-100k", label: "Saldo GoPay Rp100.000", price: 102000 }
    ]
  }
];

export function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}
