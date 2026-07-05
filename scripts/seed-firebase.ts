// Firestore seed script — populates all demo data into Firestore.
// Run: bun run scripts/seed-firebase.ts
import {
  clearCollection,
  create,
  upsert,
  getByField,
} from "../src/lib/firestore";
import { hashPassword } from "../src/lib/auth";

async function main() {
  console.log("Seeding Firestore (this may take a minute)...");

  // Clear all collections first (idempotent re-runs)
  const collections = [
    "admin_users",
    "school_profile",
    "statistik",
    "program_unggulan",
    "kategori_berita",
    "kategori_dokumen",
    "berita",
    "pengumuman",
    "guru",
    "prestasi",
    "galeri",
    "dokumen",
    "banner",
    "activity_logs",
  ];
  for (const c of collections) {
    await clearCollection(c);
    console.log("  cleared:", c);
  }

  // Admin users
  await create("admin_users", {
    email: "admin@sd-harapanbangsa.sch.id",
    password: hashPassword("admin123"),
    name: "Administrator Utama",
    role: "super_admin",
  });
  await create("admin_users", {
    email: "operator@sd-harapanbangsa.sch.id",
    password: hashPassword("operator123"),
    name: "Operator Sekolah",
    role: "operator",
  });

  // School Profile (singleton)
  await upsert("school_profile", "singleton", {
    name: "SD Negeri Harapan Bangsa",
    npsn: "20104567",
    address:
      "Jl. Pendidikan No. 45, Kelurahan Sukamaju, Kecamatan Cibadak, Kota Bandung, Jawa Barat 40231",
    phone: "(022) 6612-3456",
    email: "info@sd-harapanbangsa.sch.id",
    website: "www.sd-harapanbangsa.sch.id",
    logo: "/images/logo-sekolah.png",
    sejarah:
      "SD Negeri Harapan Bangsa didirikan pada tahun 1985 oleh Yayasan Pendidikan Sukamaju dengan tujuan menyediakan pendidikan dasar berkualitas bagi anak-anak di lingkungan Cibadak. Berawal dari sebuah rumah sederhana dengan 3 ruang kelas dan 60 siswa, sekolah kami terus berkembang.\n\nPada tahun 1998, sekolah memperoleh gedung permanen dengan 6 ruang kelas. Tahun 2010, kami meraih Akreditasi A dan terus mempertahankannya hingga kini. Saat ini, SD Negeri Harapan Bangsa memiliki 12 ruang kelas, perpustakaan, laboratorium komputer, dan beragam fasilitas penunjang.\n\nSelama lebih dari tiga dekade, sekolah kami telah meluluskan ribuan siswa yang sukses di berbagai bidang. Kami berkomitmen untuk terus berinovasi dalam pendidikan demi mencetak generasi yang cerdas, berakhlak mulia, dan siap menghadapi tantangan masa depan.",
    visi: "Menjadi sekolah dasar unggulan yang mencetak generasi cerdas, berakhlak mulia, mandiri, dan berwawasan teknologi pada tahun 2030.",
    misi:
      "1. Menyelenggarakan pendidikan berkualitas berbasis kurikulum nasional dan nilai karakter\n2. Mengembangkan potensi akademik dan non-akademik siswa secara optimal\n3. Membentuk kepribadian siswa yang religius, disiplin, dan bertanggung jawab\n4. Meningkatkan kompetensi pendidik dan tenaga kependidikan secara berkelanjutan\n5. Memanfaatkan teknologi informasi dalam proses pembelajaran\n6. Membangun kerja sama dengan orang tua dan masyarakat",
    identitas:
      "Nama: SD Negeri Harapan Bangsa\nNPSN: 20104567\nNIS: 10102345\nStatus: Negeri\nYayasan: Pendidikan Sukamaju\nAkreditasi: A (Unggul)\nTahun Berdiri: 1985",
    akreditasi:
      "A (Unggul) — Berlaku hingga 2027. Sertifikat Nomor: 0123/BAN-SM/SK/2022",
    sambutan:
      "Assalamu'alaikum warahmatullahi wabarakatuh,\n\nSelamat datang di website resmi SD Negeri Harapan Bangsa. Melalui media ini, kami berharap dapat memberikan informasi yang bermanfaat kepada seluruh warga sekolah, orang tua siswa, dan masyarakat luas.\n\nPendidikan adalah investasi terpenting bagi masa depan anak-anak kita. Di SD Negeri Harapan Bangsa, kami berkomitmen menyediakan lingkungan belajar yang menyenangkan, aman, dan inspiratif. Kami percaya setiap anak adalah bintang dengan potensi unik yang perlu dikembangkan.\n\nMari bekerja sama membangun generasi yang cerdas, berakhlak mulia, dan siap menghadapi masa depan. Terima kasih atas kepercayaan Anda kepada kami.\n\nWassalamu'alaikum warahmatullahi wabarakatuh.",
    sambutanFoto: "/images/kepala-sekolah.png",
    kepalaNama: "Dra. Hj. Siti Aminah, M.Pd.",
    kepalaNip: "196805121994032005",
    fasilitas: JSON.stringify([
      { nama: "12 Ruang Kelas", icon: "DoorOpen", desc: "Ruang kelas yang nyaman dan ber-AC" },
      { nama: "Perpustakaan", icon: "BookOpen", desc: "Koleksi 5.000+ buku" },
      { nama: "Lab Komputer", icon: "Monitor", desc: "20 unit komputer dengan internet" },
      { nama: "Lab IPA", icon: "FlaskConical", desc: "Peralatan praktikum lengkap" },
      { nama: "Lapangan Olahraga", icon: "Trophy", desc: "Lapangan multifungsi" },
      { nama: "Musholla", icon: "Building2", desc: "Tempat ibadah yang nyaman" },
      { nama: "Kantin Sehat", icon: "Utensils", desc: "Kantin dengan makanan bergizi" },
      { nama: "UKS", icon: "HeartPulse", desc: "Unit Kesehatan Sekolah" },
      { nama: "Taman Bermain", icon: "Trees", desc: "Area bermain hijau dan aman" },
      { nama: "Ruang BK", icon: "Users", desc: "Bimbingan konseling siswa" },
    ]),
    strukturImg: null,
    mapsEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.7!2d107.6!3d-6.9!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNsKwNTQnMDAuMCJTIDEwN8KwMzYnMDAuMCJF!5e0!3m2!1sen!2sid!4v1700000000000",
    facebook: "https://facebook.com/sdnharapanbangsa",
    instagram: "https://instagram.com/sdnharapanbangsa",
    youtube: "https://youtube.com/@sdnharapanbangsa",
    tiktok: "",
  });

  // Statistik (singleton)
  await upsert("statistik", "singleton", {
    siswa: 480,
    guru: 28,
    kelas: 12,
    prestasi: 156,
    alumni: 3200,
  });

  // Program Unggulan
  const programs = [
    { title: "Tahfidz Quran", description: "Program menghafal Al-Quran dengan metode menyenangkan", icon: "BookOpen", order: 1 },
    { title: "Sains & Robotik", description: "Pembelajaran sains terapan dan robotika dasar", icon: "FlaskConical", order: 2 },
    { title: "Bahasa Inggris", description: "Kelas bahasa Inggris interaktif dengan native speaker", icon: "Languages", order: 3 },
    { title: "Seni & Budaya", description: "Tari, musik, dan seni rupa tradisional", icon: "Palette", order: 4 },
    { title: "Olahraga", description: "Futsal, voli, atletik, dan renang", icon: "Trophy", order: 5 },
    { title: "Literasi Digital", description: "Komputer, coding dasar, dan keamanan digital", icon: "Monitor", order: 6 },
  ];
  for (const p of programs) await create("program_unggulan", p);

  // Kategori Berita
  const kategoriBerita = [
    { name: "Kegiatan Sekolah", slug: "kegiatan-sekolah" },
    { name: "Prestasi", slug: "prestasi" },
    { name: "Akademik", slug: "akademik" },
    { name: "Pengumuman", slug: "pengumuman" },
    { name: "Ekstrakurikuler", slug: "ekstrakurikuler" },
  ];
  const kategoriIds: Record<string, string> = {};
  for (const k of kategoriBerita) {
    const c = await create("kategori_berita", k);
    kategoriIds[k.slug] = c.id;
  }

  // Kategori Dokumen
  const kategoriDokumen = [
    "Modul Pembelajaran",
    "Formulir",
    "Surat Edaran",
    "Brosur",
    "Dokumen Lainnya",
  ];
  const kategoriDokIds: Record<string, string> = {};
  for (const k of kategoriDokumen) {
    const c = await create("kategori_dokumen", { name: k });
    kategoriDokIds[k] = c.id;
  }

  // Berita
  const beritaList = [
    {
      title: "Siswa SD Harapan Bangsa Raih Juara 1 Olimpiade Sains Tingkat Provinsi",
      slug: "siswa-raih-juara-1-olimpiade-sains",
      excerpt:
        "Aldi Pratama, siswa kelas 6, mengharumkan nama sekolah dengan meraih juara 1 Olimpiade Sains Nasional tingkat provinsi.",
      content:
        "Bandung — Bangga! Siswa kami, Aldi Pratama (kelas 6B), berhasil meraih juara 1 dalam Olimpiade Sains Nasional (OSN) tingkat provinsi Jawa Barat yang diadakan pada 15 Oktober 2024.\n\nAldi mengalahkan lebih dari 200 peserta dari seluruh kabupaten/kota di Jawa Barat. Ia akan mewakili Jawa Barat pada tingkat nasional di Jakarta bulan depan.\n\nKepala Sekolah, Dra. Hj. Siti Aminah, M.Pd., menyampaikan rasa bangganya. 'Aldi adalah siswa yang gigih dan pantang menyerah. Prestasi ini bukti bahwa kerja keras pasti membuahkan hasil,' ujarnya.\n\nSelamat kepada Aldi dan pembimbingnya, Bpk. Ahmad Fauzi, S.Pd. Semoga sukses di tingkat nasional!",
      thumbnail: "/images/news-1.png",
      categoryId: kategoriIds["prestasi"],
      tags: "OSN,Sains,Prestasi",
      status: "published",
      views: 342,
    },
    {
      title: "Festival Budaya Nusantara Meriahkan HUT ke-39 Sekolah",
      slug: "festival-budaya-nusantara-hut-sekolah",
      excerpt:
        "Ragam tarian tradisional dari seluruh Indonesia ditampilkan siswa dalam peringatan HUT ke-39 SD Harapan Bangsa.",
      content:
        "Suasana meriah menyelimuti halaman SD Negeri Harapan Bangsa dalam rangka memperingati HUT ke-39. Seluruh siswa dari kelas 1 sampai 6 menampilkan tarian tradisional dari berbagai daerah.\n\nAcara dihadiri oleh pejabat Dinas Pendidikan, tokoh masyarakat, dan orang tua siswa. Penampilan tari Saman dari kelas 5 menjadi sorotan dan mendapat standing ovation.\n\n'Kegiatan ini bertujuan menanamkan cinta budaya bangsa sejak dini,' kata Koordinator Kesenian, Ibu Dewi Susanti, S.Pd.",
      thumbnail: "/images/news-2.png",
      categoryId: kategoriIds["kegiatan-sekolah"],
      tags: "Budaya,Festival,HUT",
      status: "published",
      views: 218,
    },
    {
      title: "Tim Futsal SD Harapan Bangsa Juara Umum Liga Pelajar Kota Bandung",
      slug: "tim-futsal-juara-liga-pelajar",
      excerpt:
        "Dengan 7 kemenangan beruntun, tim futsal sekolah berhasil meraih juara umum Liga Pelajar Kota Bandung 2024.",
      content:
        "Tim futsal putra SD Negeri Harapan Bangsa berhasil meraih juara umum Liga Pelajar Kota Bandung 2024 setelah mengalahkan SD Negeri Cipta Karya di final dengan skor 3-1.\n\nPelatih, Bpk. Rudi Hartono, S.Pd., menyampaikan apresiasi tinggi kepada para pemain. 'Latihan rutin selama 6 bulan membuahkan hasil. Disiplin dan kerja sama tim adalah kunci,' ujarnya.\n\nPara pemain akan mendapatkan beasiswa olahraga dan pelatihan lanjutan dari Persib Bandung Academy.",
      thumbnail: "/images/news-3.png",
      categoryId: kategoriIds["ekstrakurikuler"],
      tags: "Futsal,Olahraga,Juara",
      status: "published",
      views: 187,
    },
    {
      title: "Penerapan Kurikulum Merdeka: Belajar Lebih Menyenangkan",
      slug: "penerapan-kurikulum-merdeka",
      excerpt:
        "SD Harapan Bangsa sukses menerapkan Kurikulum Merdeka dengan pendekatan project-based learning.",
      content:
        "Sejak tahun ajaran 2023/2024, SD Negeri Harapan Bangsa telah menerapkan Kurikulum Merdeka secara penuh. Pendekatan project-based learning membuat siswa lebih aktif dan kreatif.\n\n'Anak-anak sekarang lebih bersemangat belajar. Mereka tidak hanya mendengar, tapi juga praktik langsung,' kata Waka Kurikulum, Ibu Endang Larasati, S.Pd., M.Pd.\n\nKegiatan P5 (Projek Penguatan Profil Pelajar Pancasila) dilaksanakan setiap semester dengan tema yang berbeda.",
      thumbnail: "/images/news-1.png",
      categoryId: kategoriIds["akademik"],
      tags: "Kurikulum Merdeka,Akademik",
      status: "published",
      views: 156,
    },
    {
      title: "Workshop Parenting: Mendidik Anak di Era Digital",
      slug: "workshop-parenting-era-digital",
      excerpt:
        "Sekolah mengadakan workshop parenting untuk orang tua siswa tentang mendidik anak di era digital.",
      content:
        "Dalam rangka meningkatkan kualitas pendidikan karakter, SD Negeri Harapan Bangsa mengadakan workshop parenting dengan tema 'Mendidik Anak di Era Digital'.\n\nNarasumber, Dr. Anindita Pratiwi, M.Psi., menjelaskan pentingnya pengawasan orang tua terhadap penggunaan gadget. 'Keseimbangan antara teknologi dan interaksi sosial sangat penting,' ungkapnya.\n\nWorkshop dihadiri 150 orang tua siswa dan berjalan dengan antusias.",
      thumbnail: "/images/news-2.png",
      categoryId: kategoriIds["kegiatan-sekolah"],
      tags: "Parenting,Workshop,Orang Tua",
      status: "published",
      views: 98,
    },
    {
      title: "Peringatan Hari Pendidikan Nasional 2024",
      slug: "peringatan-hardiknas-2024",
      excerpt:
        "Serangkaian kegiatan dilaksanakan untuk memperingati Hari Pendidikan Nasional ke-39.",
      content:
        "SD Negeri Harapan Bangsa memperingati Hari Pendidikan Nasional (Hardiknas) dengan beragam kegiatan: upacara, lomba antar kelas, dan pameran karya siswa.\n\nTema tahun ini adalah 'Bergotong Royong untuk Pendidikan Berkualitas'. Kepala Sekolah dalam sambutannya menekankan pentingnya gotong royong seluruh warga sekolah.\n\nPuncak acara adalah penghargaan bagi siswa dan guru berprestasi.",
      thumbnail: "/images/news-3.png",
      categoryId: kategoriIds["kegiatan-sekolah"],
      tags: "Hardiknas,Pendidikan",
      status: "draft",
      views: 0,
    },
  ];
  for (const b of beritaList) {
    const dup = await getByField("berita", "slug", b.slug);
    if (!dup) await create("berita", b);
  }

  // Pengumuman
  const pengumumanList = [
    {
      title: "Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2025/2026",
      content:
        "Diberitahukan kepada seluruh calon orang tua/wali siswa baru bahwa Penerimaan Peserta Didik Baru (PPDB) tahun ajaran 2025/2026 akan dibuka mulai tanggal 1 Juni 2025.\n\nPersyaratan:\n1. Fotokopi KK dan Akta Kelahiran\n2. Pas foto 3x4 sebanyak 2 lembar\n3. Fotokopi rapor (jika ada)\n4. Mengisi formulir pendaftaran\n\nPendaftaran dapat dilakukan secara online maupun offline. Untuk informasi lebih lanjut, hubungi panitia PPDB di (022) 6612-3456.",
      priority: "penting",
      status: "published",
    },
    {
      title: "Libur Semester dan Jadwal Ujian Akhir",
      content:
        "Diberitahukan kepada seluruh siswa dan wali kelas bahwa jadwal Ujian Akhir Semester (UAS) Ganjil telah ditetapkan pada tanggal 9-13 Desember 2024.\n\nLibur semester akan dimulai tanggal 16 Desember 2024 hingga 5 Januari 2025. Kegiatan belajar kembali dimulai pada 6 Januari 2025.\n\nMohon perhatian seluruh siswa dan orang tua.",
      priority: "penting",
      status: "published",
    },
    {
      title: "Pengisian Daftar Nilai oleh Guru",
      content:
        "Kepada seluruh Bapak/Ibu guru, dimohon untuk menyelesaikan pengisian daftar nilai siswa paling lambat tanggal 14 Desember 2024.\n\nPengisian dilakukan melalui sistem e-rapor. Mohon kerja sama seluruh guru.",
      priority: "normal",
      status: "published",
    },
    {
      title: "Rapat Komite Sekolah",
      content:
        "Diberitahukan kepada pengurus komite sekolah bahwa akan diadakan rapat pada:\n\nHari/Tanggal: Sabtu, 23 November 2024\nWaktu: 09.00 WIB s.d. selesai\nTempat: Aula SD Negeri Harapan Bangsa\n\nAgenda: Pembahasan program kerja tahun ajaran 2025/2026.\n\nMohon kehadiran tepat waktu.",
      priority: "normal",
      status: "published",
    },
    {
      title: "Pembagian Rapor Semester Ganjil",
      content:
        "Pembagian rapor semester ganjil tahun ajaran 2024/2025 akan dilaksanakan pada hari Sabtu, 14 Desember 2024 pukul 08.00 WIB di masing-masing kelas.\n\nOrang tua/wali diharapkan mendampingi siswa. Acara akan diakhiri dengan pertemuan wali kelas dan orang tua.",
      priority: "normal",
      status: "published",
    },
  ];
  for (const p of pengumumanList) await create("pengumuman", p);

  // Guru
  const guruList = [
    { name: "Dra. Hj. Siti Aminah, M.Pd.", photo: "/images/kepala-sekolah.png", jabatan: "Kepala Sekolah", mapel: "Kepemimpinan", nip: "196805121994032005", pendidikan: JSON.stringify(["S1 - PGSD UPI Bandung", "S2 - Manajemen Pendidikan UPI Bandung"]), pengalaman: "30 tahun di dunia pendidikan, 15 tahun sebagai kepala sekolah", prestasi: "Penghargaan Kepala Sekolah Berprestasi Tingkat Kota (2022)", email: "siti.aminah@sd-harapanbangsa.sch.id", phone: "081234567890" },
    { name: "Ahmad Fauzi, S.Pd.", jabatan: "Waka Kurikulum", mapel: "Matematika & IPA", nip: "197503152000121002", pendidikan: JSON.stringify(["S1 - Pendidikan Matematika UPI Bandung"]), pengalaman: "20 tahun mengajar, 8 tahun sebagai waka kurikulum", prestasi: "Guru Inspiratif Tingkat Provinsi (2021)" },
    { name: "Dewi Susanti, S.Pd.", jabatan: "Waka Kesiswaan", mapel: "Bahasa Indonesia & Seni Budaya", nip: "198006102006042003", pendidikan: JSON.stringify(["S1 - Pendidikan Bahasa Indonesia UPI Bandung"]), pengalaman: "15 tahun mengajar, pembina seni tari", prestasi: "Pembina seni terbaik Tingkat Kota (2023)" },
    { name: "Endang Larasati, S.Pd., M.Pd.", jabatan: "Guru Kelas 6A", mapel: "Guru Kelas", nip: "197811202003122004", pendidikan: JSON.stringify(["S1 - PGSD UPI Bandung", "S2 - Pendidikan Dasar UPI Bandung"]), pengalaman: "18 tahun mengajar SD", prestasi: "Guru Berprestasi Tingkat Kota (2020)" },
    { name: "Rudi Hartono, S.Pd.", jabatan: "Guru PJOK & Pembina Futsal", mapel: "PJOK", nip: "198203152008011005", pendidikan: JSON.stringify(["S1 - Pendidikan Olahraga UPI Bandung"]), pengalaman: "12 tahun mengajar, pelatih futsal bersertifikat C", prestasi: "Pelatih terbaik Liga Pelajar (2024)" },
    { name: "Sri Wahyuni, S.Kom.", jabatan: "Guru TIK & Robotik", mapel: "Informatika", nip: "199001052015012006", pendidikan: JSON.stringify(["S1 - Teknik Informatika ITB"]), pengalaman: "8 tahun mengajar, sertifikasi Mikrotik & Python", prestasi: "Pembina tim robotik juara tingkat provinsi (2024)" },
    { name: "Hj. Fatimah Zahra, S.Pd.I.", jabatan: "Guru Agama & Tahfidz", mapel: "PAI", nip: "197609122002032007", pendidikan: JSON.stringify(["S1 - PAI UIN Sunan Gunung Djati", "Hafidzah 15 Juz"]), pengalaman: "20 tahun mengajar, pembina tahfidz", prestasi: "Musyrifah tahfidz terbaik (2023)" },
    { name: "Budi Santoso, S.Pd.", jabatan: "Guru Kelas 5A", mapel: "Guru Kelas", nip: "198507202010011008", pendidikan: JSON.stringify(["S1 - PGSD UPI Bandung"]), pengalaman: "10 tahun mengajar", prestasi: "" },
    { name: "Maya Anggraini, S.Pd.", jabatan: "Guru Bahasa Inggris", mapel: "Bahasa Inggris", nip: "199002152014032009", pendidikan: JSON.stringify(["S1 - Pendidikan Bahasa Inggris UPI"]), pengalaman: "9 tahun mengajar, sertifikasi TKT Band 7", prestasi: "Guru Bahasa Inggris berprestasi (2022)" },
    { name: "Joko Prasetyo, A.Md.", jabatan: "Administrator", mapel: "-", nip: "198810052015011010", pendidikan: JSON.stringify(["D3 - Manajemen Informatika"]), pengalaman: "7 tahun sebagai tenaga kependidikan", prestasi: "" },
    { name: "Rina Marlina", jabatan: "Tata Usaha", mapel: "-", nip: "199203102018012011", pendidikan: JSON.stringify(["SMA", "Kursus Administrasi"]), pengalaman: "5 tahun di tata usaha", prestasi: "" },
    { name: "Asep Sutisna", jabatan: "Petugas Kebersihan", mapel: "-", nip: "-", pendidikan: JSON.stringify(["SMP"]), pengalaman: "12 tahun", prestasi: "" },
  ];
  for (const g of guruList) await create("guru", g);

  // Prestasi
  const prestasiList = [
    { title: "Juara 1 Olimpiade Sains Nasional (OSN) Tingkat Provinsi", type: "siswa", level: "provinsi", year: "2024", description: "Aldi Pratama, siswa kelas 6B", dokumentasi: JSON.stringify(["/images/prestasi-1.png"]) },
    { title: "Juara Umum Liga Pelajar Futsal Kota Bandung", type: "siswa", level: "kabupaten", year: "2024", description: "Tim futsal putra" },
    { title: "Juara 2 Lomba Cerdas Cermat Tingkat Nasional", type: "siswa", level: "nasional", year: "2023", description: "Tim LCC sekolah" },
    { title: "Juara 1 Festival Tari Tradisional Tingkat Kota", type: "siswa", level: "kabupaten", year: "2024", description: "Tim tari Saman" },
    { title: "Penghargaan Kepala Sekolah Berprestasi Tingkat Kota", type: "guru", level: "kabupaten", year: "2022", description: "Dra. Hj. Siti Aminah, M.Pd." },
    { title: "Guru Inspiratif Tingkat Provinsi", type: "guru", level: "provinsi", year: "2021", description: "Ahmad Fauzi, S.Pd." },
    { title: "Sekolah Berakreditasi A (Unggul)", type: "sekolah", level: "nasional", year: "2022", description: "BAN-SM" },
    { title: "Adiwiyata Mandiri", type: "sekolah", level: "provinsi", year: "2023", description: "Sekolah berwawasan lingkungan" },
    { title: "Juara 1 Robotic Competition Tingkat Provinsi", type: "siswa", level: "provinsi", year: "2024", description: "Tim robotik sekolah" },
  ];
  for (const p of prestasiList) await create("prestasi", p);

  // Galeri
  const galeriList = [
    { title: "Festival Budaya Nusantara 2024", type: "foto", description: "Penampilan tarian tradisional siswa", cover: "/images/news-2.png", items: JSON.stringify(["/images/news-2.png", "/images/gallery-1.png", "/images/gallery-2.png"]) },
    { title: "Laboratorium Sains", type: "foto", description: "Kegiatan praktikum siswa", cover: "/images/news-1.png", items: JSON.stringify(["/images/news-1.png", "/images/gallery-1.png"]) },
    { title: "Lapangan & Area Bermain", type: "foto", description: "Fasilitas olahraga dan bermain", cover: "/images/gallery-3.png", items: JSON.stringify(["/images/gallery-3.png", "/images/news-3.png"]) },
    { title: "Perpustakaan Sekolah", type: "foto", description: "Ruang baca nyaman", cover: "/images/gallery-2.png", items: JSON.stringify(["/images/gallery-2.png"]) },
    { title: "Profil Sekolah", type: "video", description: "Video profil SD Harapan Bangsa", cover: "/images/campus.png", items: JSON.stringify(["https://www.youtube.com/embed/dQw4w9WgXcQ"]) },
  ];
  for (const g of galeriList) await create("galeri", g);

  // Dokumen
  const dokumenList = [
    { title: "Modul Matematika Kelas 6", deskripsi: "Modul pembelajaran matematika semester ganjil", categoryId: kategoriDokIds["Modul Pembelajaran"], fileUrl: "#", fileName: "modul-mtk-6.pdf", fileSize: "2.4 MB", fileType: "pdf" },
    { title: "Modul IPA Terpadu Kelas 5", deskripsi: "Modul pembelajaran IPA semester ganjil", categoryId: kategoriDokIds["Modul Pembelajaran"], fileUrl: "#", fileName: "modul-ipa-5.pdf", fileSize: "3.1 MB", fileType: "pdf" },
    { title: "Formulir Pendaftaran PPDB 2025", deskripsi: "Formulir pendaftaran peserta didik baru", categoryId: kategoriDokIds["Formulir"], fileUrl: "#", fileName: "form-ppdb-2025.pdf", fileSize: "480 KB", fileType: "pdf" },
    { title: "Formulir Izin Siswa", deskripsi: "Format surat izin siswa", categoryId: kategoriDokIds["Formulir"], fileUrl: "#", fileName: "form-izin.docx", fileSize: "32 KB", fileType: "docx" },
    { title: "Surat Edaran Kenaikan Kelas", deskripsi: "SE tentang kriteria kenaikan kelas", categoryId: kategoriDokIds["Surat Edaran"], fileUrl: "#", fileName: "se-kenaikan-kelas.pdf", fileSize: "210 KB", fileType: "pdf" },
    { title: "Brosur Profil Sekolah", deskripsi: "Profil lengkap SD Harapan Bangsa", categoryId: kategoriDokIds["Brosur"], fileUrl: "#", fileName: "brosur-sekolah.pdf", fileSize: "5.6 MB", fileType: "pdf" },
    { title: "Kalender Pendidikan 2024/2025", deskripsi: "Kalender pendidikan tahun ajaran 2024/2025", categoryId: kategoriDokIds["Dokumen Lainnya"], fileUrl: "#", fileName: "kalpend-2024.pdf", fileSize: "1.2 MB", fileType: "pdf" },
  ];
  for (const d of dokumenList) await create("dokumen", { ...d, downloads: 0 });

  // Banners
  const bannerList = [
    { title: "PPDB 2025/2026 Telah Dibuka!", subtitle: "Daftar sekarang dan wujudkan masa depan cerah anak anda", image: "/images/hero-school.png", link: "ppdb", order: 1, active: true },
    { title: "Sekolah Berkualitas, Generasi Berkarakter", subtitle: "Mendidik dengan hati, mencetak pemimpin masa depan", image: "/images/campus.png", link: null, order: 2, active: true },
    { title: "Akreditasi A (Unggul)", subtitle: "Komitmen kami untuk pendidikan terbaik", image: "/images/prestasi-1.png", link: null, order: 3, active: true },
  ];
  for (const b of bannerList) await create("banner", b);

  // Activity log
  await create("activity_logs", {
    userName: "Administrator Utama",
    action: "seed_data",
    detail: "Inisialisasi data demo Firestore",
  });

  console.log("\n✅ Firestore seed completed!");
  console.log("Admin login: admin@sd-harapanbangsa.sch.id / admin123");
  console.log("Operator login: operator@sd-harapanbangsa.sch.id / operator123");
}

main().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
