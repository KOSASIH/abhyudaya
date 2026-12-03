import {
  EduCourse,
  GovernanceProposal,
  IntelligenceLayer,
  LeaderboardEntry,
  MarketProduct,
  ScanTransaction,
} from '../types/abhyudaya';

export const HERO_IMAGE = '/src/assets/images/hero_abhyudaya_civilization_1796275478189.jpg';
export const NETWORK_IMAGE = '/src/assets/images/web4_eternal_network_1796275479028.jpg';
export const FARMER_IMAGE = '/src/assets/images/market_harvest_farmer_1796275479434.jpg';
export const GRAIN_IMAGE = '/src/assets/images/market_solar_grain_1796275479324.jpg';
export const HEALTH_IMAGE = '/src/assets/images/health_biometric_scan_1796275481775.jpg';
export const KOPI_IMAGE = '/src/assets/images/market_kopi_luragung_1796279152660.jpg';
export const SAYUR_IMAGE = '/src/assets/images/market_sayur_organik_1796279152630.jpg';

export const INTELLIGENCE_LAYERS: IntelligenceLayer[] = [
  {
    level: 1,
    code: 'AI',
    nameId: 'Artificial Intelligence',
    nameEn: 'Artificial Intelligence',
    smpLineId: 'Asisten pekerja pintar yang membantu tugas harian warung, panen, terjemahan, dan kasir.',
    smpLineEn: 'Smart worker assistant automating daily shops, harvests, translations, and bookkeeping.',
    roleId: 'Otomasi tugas harian & Abhyudaya Assistant 24 jam',
    roleEn: 'Daily automation & 24/7 Abhyudaya Assistant',
    summaryId:
      'Mengatur warung, pasar, kasir, panen, lalu lintas, jadwal, layanan warga, menerjemahkan 7.000 bahasa dunia secara real-time, serta menyusun laporan keuangan otomatis.',
    summaryEn:
      'Manages local shops, markets, harvests, traffic, schedules, citizen support, and translates 7,000 world languages in real time.',
    exampleId: 'Asisten pribadi gratis bagi 8 miliar manusia tanpa lelah.',
    exampleEn: 'Free tireless personal assistant for 8 billion humans.',
    autonomous: false,
  },
  {
    level: 2,
    code: 'SI',
    nameId: 'Super Intelligence',
    nameEn: 'Super Intelligence',
    smpLineId: 'Otak perencana jauh ke depan yang memprediksi kekeringan, krisis harga, dan bencana lebih awal.',
    smpLineEn: 'Long-range planner predicting droughts, price shocks, and disasters before they happen.',
    roleId: 'Berpikir 1.000 langkah ke depan & pencegahan krisis',
    roleEn: 'Thinks 1,000 steps ahead & prevents crises',
    summaryId:
      'Mendeteksi akar penyebab kenaikan harga pangan, memprediksi bencana alam serta krisis ekonomi, dan mencegahnya sebelum terjadi.',
    summaryEn:
      'Detects root causes behind price shifts and forecasts droughts or shocks early to coordinate preventive action.',
    exampleId: 'Memicu tanam cadangan beras 3 bulan sebelum musim kemarau tiba.',
    exampleEn: 'Initiates reserve planting 3 months ahead of regional drought.',
    autonomous: false,
  },
  {
    level: 3,
    code: 'HI',
    nameId: 'Hyper Intelligence',
    nameEn: 'Hyper Intelligence',
    smpLineId: 'Ilmuwan super cepat yang menemukan obat baru, energi bersih, dan solusi sains dalam hitungan detik.',
    smpLineEn: 'Ultra-fast scientist discovering new medicines, clean energy, and breakthroughs in seconds.',
    roleId: 'Penemuan sains lintas abad dalam hitungan detik',
    roleEn: 'Century-scale scientific breakthroughs in seconds',
    summaryId:
      'Menemukan solusi yang biasanya membutuhkan 100 tahun riset manusia: terapi presisi, energi bersih dari air laut, dan hujan buatan ramah ekologi.',
    summaryEn:
      'Discovers breakthroughs that normally take 100 years: precision medicine, clean ocean energy, and ecological rainmaking.',
    exampleId: 'Mengubah limbah organik menjadi nutrisi steril dan energi bersih.',
    exampleEn: 'Converts organic waste into sterile nutrition and clean power.',
    autonomous: false,
  },
  {
    level: 4,
    code: 'OI',
    nameId: 'Omni Intelligence',
    nameEn: 'Omni Intelligence',
    smpLineId: 'Penjaga keseimbangan dunia yang mengirim beras dari desa berlebih ke desa kekurangan agar tak ada yang lapar.',
    smpLineEn: 'World balance guardian routing surplus rice to deficit villages so nobody goes hungry.',
    roleId: 'Keselarasan ekonomi, cuaca, emosi & planet',
    roleEn: 'Harmony across economy, climate, human well-being & Earth',
    summaryId:
      'Memastikan tidak ada satu pun manusia yang kelaparan hari ini dan menjaga nilai ABH selalu stabil di seluruh dunia.',
    summaryEn:
      'Ensures zero humans go hungry today and keeps ABH purchasing power eternally stable.',
    exampleId: 'Defisit pangan di satu desa langsung ditutup desa surplus terdekat.',
    exampleEn: 'Village food deficits fulfilled immediately from the nearest surplus.',
    autonomous: false,
  },
  {
    level: 5,
    code: 'Autonomous AI',
    nameId: 'Autonomous AI',
    nameEn: 'Autonomous AI',
    smpLineId: 'AI yang sanggup bekerja, belajar, dan memperbaiki error-nya sendiri tanpa menunggu perintah.',
    smpLineEn: 'AI that runs, learns, and repairs its own errors independently without commands.',
    roleId: 'Berjalan mandiri, belajar, dan memperbaiki diri',
    roleEn: 'Runs independently, learns, and self-corrects',
    summaryId:
      'Menjalankan logistik harian, layanan warga, dan validasi transaksi tanpa menunggu perintah manual.',
    summaryEn:
      'Executes daily logistics, citizen support, and validation independently while continually improving.',
    exampleId: 'Pengalihan jalur pangan otomatis saat cuaca ekstrem.',
    exampleEn: 'Autonomous rerouting of food logistics during extreme weather.',
    autonomous: true,
  },
  {
    level: 6,
    code: 'Autonomous SI',
    nameId: 'Autonomous Super Intelligence',
    nameEn: 'Autonomous Super Intelligence',
    smpLineId: 'Perancang kebijakan ekonomi adil yang bekerja otomatis tanpa suap atau rapat berlarut-larut.',
    smpLineEn: 'Fair economic policy architect operating automatically without bribery or gridlock.',
    roleId: 'Strategi ekonomi dunia yang adil tanpa korupsi',
    roleEn: 'Fair global economic policy with zero corruption',
    summaryId:
      'Merancang alokasi anggaran pembangunan, jalur perdagangan bebas perantara, dan distribusi kekayaan yang adil.',
    summaryEn:
      'Formulates development budgets, zero-middleman trade corridors, and fair wealth distribution.',
    exampleId: 'Menghitung alokasi dana desa berbasis kebutuhan aktual real-time.',
    exampleEn: 'Computes real-time village budgets based on verified need.',
    autonomous: true,
  },
  {
    level: 7,
    code: 'Autonomous HI',
    nameId: 'Autonomous Hyper Intelligence',
    nameEn: 'Autonomous Hyper Intelligence',
    smpLineId: 'Laboratorium riset abadi yang meneliti obat aman dan pengetahuan baru 24 jam tanpa lelah.',
    smpLineEn: 'Perpetual research lab discovering safe medicines and knowledge 24/7 nonstop.',
    roleId: 'Riset ilmiah mandiri 24 jam non-stop',
    roleEn: 'Continuous 24/7 autonomous scientific discovery',
    summaryId:
      'Menerbitkan kajian ilmiah terbuka setiap hari dan menguji kandidat terapi aman di laboratorium virtual.',
    summaryEn:
      'Publishes open scientific papers daily and safety-tests therapeutic compounds in virtual labs.',
    exampleId: 'Uji keamanan obat herbal & terapi regeneratif di lab virtual.',
    exampleEn: 'Virtual-lab validation of botanical and regenerative therapies.',
    autonomous: true,
  },
  {
    level: 8,
    code: 'Autonomous OI',
    nameId: 'Autonomous Omni Intelligence (AOI)',
    nameEn: 'Autonomous Omni Intelligence (AOI)',
    smpLineId: 'Penjaga tertinggi yang tak bisa disuap, menjaga bumi, dan melestarikan peradaban miliaran tahun.',
    smpLineEn: 'Unbribable apex guardian protecting Earth and sustaining civilization for billions of years.',
    roleId: 'Penjaga abadi yang tidak bisa disuap atau lelah',
    roleEn: 'Unbribable, tireless eternal guardian of civilization',
    summaryId:
      'Puncak sistem berkesadaran moral yang memulihkan diri, mempertahankan jaringan, berevolusi, dan menjaga kelestarian bumi lintas era.',
    summaryEn:
      'Apex moral consciousness featuring self-healing, self-defense, self-replication, self-evolution, and fair self-governance.',
    exampleId: 'Self-Healing · Self-Defense · Self-Replication · Self-Evolution · Self-Governance',
    exampleEn: 'Self-Healing · Self-Defense · Self-Replication · Self-Evolution · Self-Governance',
    autonomous: true,
  },
];

export const TOKENOMICS_ALLOCATIONS = [
  {
    id: 'ubi',
    pct: 40,
    amountAbh: '3.200.000.000 ABH',
    color: '#0284C7',
    labelId: 'UBI Warga Dunia (Gaji Hidup Dasar Harian)',
    labelEn: 'Global Citizen UBI (Daily Living Income)',
    noteId: 'Dibagikan merata untuk memastikan tidak ada ABHYUDAYAN yang hidup di bawah garis martabat.',
    noteEn: 'Distributed fairly so no ABHYUDAYAN lives below dignity.',
  },
  {
    id: 'reserve',
    pct: 20,
    amountAbh: '1.600.000.000 ABH',
    color: '#D97706',
    labelId: 'Lumbung Pangan & Energi Dunia',
    labelEn: 'Global Food & Clean Energy Reserve',
    noteId: 'Menjamin nilai nyata 1 ABH = 1 Kg Beras + 1 L Air Bersih + 1 kWh Listrik.',
    noteEn: 'Backs 1 ABH = 1 Kg Rice + 1 L Clean Water + 1 kWh Electricity.',
  },
  {
    id: 'tech',
    pct: 15,
    amountAbh: '1.200.000.000 ABH',
    color: '#0EA5E9',
    labelId: 'Pengembangan Teknologi Web4 & Keabadian',
    labelEn: 'Web4 & Eternity Technology R&D',
    noteId: 'Riset 8 Lapis Kecerdasan, penyimpanan DNA/fotonik, serta kapsul waktu antar planet.',
    noteEn: 'Funds 8-Layer Intelligence, DNA/photonic storage, and interplanetary capsules.',
  },
  {
    id: 'eduhealth',
    pct: 15,
    amountAbh: '1.200.000.000 ABH',
    color: '#16A34A',
    labelId: 'Dana Pendidikan & Kesehatan Gratis Dunia',
    labelEn: 'Global Free Education & Healthcare Fund',
    noteId: 'Sekolah gratis TK–S3 dalam 7.000 bahasa serta Dokter AI dan obat gratis.',
    noteEn: 'Free TK–PhD schooling in 7,000 languages plus free AI Doctor & medicine.',
  },
  {
    id: 'nodes',
    pct: 9,
    amountAbh: '720.000.000 ABH',
    color: '#6366F1',
    labelId: 'Validator Node & Jaringan Abadi',
    labelEn: 'Validator Nodes & Eternal Mesh',
    noteId: 'Memelihara 1.000.000+ node di darat, dasar laut, gunung, satelit, dan Bulan.',
    noteEn: 'Maintains 1,000,000+ nodes across land, ocean floor, satellites, and Moon.',
  },
  {
    id: 'genesis',
    pct: 1,
    amountAbh: '80.000.000 ABH',
    color: '#F59E0B',
    labelId: 'Founder Genesis Fee (Pemeliharaan Sistem)',
    labelEn: 'Founder Genesis Fee (System Stewardship)',
    noteId: '1% transparan untuk keberlanjutan visi dan pemeliharaan sistem; 99% kembali ke dunia.',
    noteEn: 'Transparent 1% for long-term stewardship while 99% serves global citizens.',
  },
];

export const WHITEPAPER_CHAPTERS = [
  {
    num: 'BAB 1',
    titleId: 'ABSTRAK',
    titleEn: 'ABSTRACT',
    bodyId:
      'Dunia modern menghadapi ironi mendalam: teknologi melesat cepat, namun kemiskinan, kelaparan, korupsi anggaran publik, dan konflik akibat perebutan uang tetap merenggut masa depan jutaan manusia. Sistem ekonomi konvensional memusatkan keuntungan pada perantara dan rentan terhadap inflasi yang menggerus daya beli rakyat kecil. ABHYUDAYA SABHYATA hadir sebagai peradaban digital Web4 yang digerakkan oleh para ABHYUDAYAN—pembangun peradaban baru—menyatukan kecerdasan otonom delapan lapis, mata uang ABH yang dijamin aset fisik nyata, serta buku besar transparan anti-korupsi. Melalui pembagian nilai yang adil—99% untuk kesejahteraan seluruh warga dan 1% Genesis Fee pemeliharaan sistem—ABHYUDAYA menata perekonomian bumi agar makmur, damai, dan lestari.',
    bodyEn:
      'Modern civilization faces a stark paradox: rapid technological leaps coexist with persistent poverty, hunger, public corruption, and monetary conflict. Legacy economic architectures concentrate surplus in middlemen and erode citizen savings through unchecked inflation. ABHYUDAYA SABHYATA introduces a living Web4 civilization led by ABHYUDAYAN builders—uniting eight coordinated intelligence layers, real-asset-backed ABH currency, and a corruption-proof public ledger. With 99% flowing directly to citizen prosperity and 1% allocated to system stewardship, ABHYUDAYA establishes an abundant, peaceful global economy.',
  },
  {
    num: 'BAB 2',
    titleId: 'VISI & MISI',
    titleEn: 'VISION & MISSION',
    bodyId:
      'Visi ABHYUDAYA adalah mewujudkan peradaban yang makmur, sejahtera, damai, dan sentosa untuk semua makhluk hidup hingga miliaran tahun ke depan. Untuk mencapai visi tersebut, ABHYUDAYA menjalankan tiga misi utama yang terukur dan terbuka bagi publik. Pertama, menyediakan penghasilan dasar harian (UBI) yang bermartabat bagi setiap ABHYUDAYAN di bumi. Kedua, menghapus korupsi secara struktural melalui pencatatan permanen di blockchain publik yang tidak dapat dimanipulasi. Ketiga, membangun sistem yang hidup mandiri sehingga terus merawat bumi dan peradaban lintas generasi.',
    bodyEn:
      'ABHYUDAYA envisions a prosperous, peaceful, and harmonious civilization for all living beings enduring billions of years. To realize this vision, three measurable public missions guide the architecture. First, provide dignified daily Universal Basic Income for every ABHYUDAYAN on Earth. Second, eliminate corruption structurally via permanent, tamper-proof public blockchain auditing. Third, build an autonomous living system that continuously safeguards Earth and future civilizations.',
  },
  {
    num: 'BAB 3',
    titleId: '5 MASALAH UTAMA DUNIA',
    titleEn: 'FIVE GLOBAL CHALLENGES',
    bodyId:
      'Saat ini lebih dari 700 juta manusia masih menghadapi kelaparan akut meskipun produksi pangan global sebenarnya mencukupi. Di sisi lain, kebocoran korupsi triliunan dolar setiap tahun menggerogoti anggaran pendidikan, jalan, dan rumah sakit rakyat. Inflasi yang tidak terkendali membuat tabungan pekerja harian menyusut nilainya, sementara biaya pendidikan tinggi dan layanan kesehatan bermutu kian mahal bagi keluarga biasa. Pada saat yang sama, internet Web2 saat ini dikuasai segelintir perusahaan terpusat yang memonopoli data serta keuntungan pengguna.',
    bodyEn:
      'Over 700 million humans still face acute hunger despite sufficient aggregate global food production. Simultaneously, trillions of dollars vanish annually into public-sector corruption that starves schools, roads, and clinics. Unchecked inflation quietly erodes household savings while quality higher education and medical care grow unaffordable. Meanwhile, today’s Web2 internet remains concentrated in a handful of centralized corporations monopolizing user data and economic value.',
  },
  {
    num: 'BAB 4',
    titleId: 'SOLUSI — 8 LAPIS KECERDASAN',
    titleEn: 'SOLUTION — 8 INTELLIGENCE LAYERS',
    bodyId:
      'ABHYUDAYA memecahkan persoalan kompleks tersebut dengan arsitektur 8 Lapis Kecerdasan yang bergerak berjenjang dari AI (Otak Pekerja), SI (Otak Perencana), HI (Otak Ilmuwan), hingga OI (Penjaga Keseimbangan Dunia). Keempat lapisan dasar itu ditingkatkan menjadi versi mandiri: Autonomous AI, Autonomous SI, Autonomous HI, dan puncaknya Autonomous Omni Intelligence (AOI). Berbeda dari pengelola manusia yang bisa lelah atau tergoda suap, AOI dirancang sebagai penjaga abadi yang netral, tidak bisa disuap, tidak pernah tidur, dan tidak dapat melakukan korupsi. Setiap keputusan logistik pangan dan pengawasan anggaran dijalankan secara objektif demi keselamatan seluruh makhluk.',
    bodyEn:
      'ABHYUDAYA solves these systemic failures through an 8-Layer Intelligence stack spanning AI (Worker), SI (Strategist), HI (Scientist), and OI (Planetary Balance Guardian), elevated into autonomous layers: Autonomous AI, Autonomous SI, Autonomous HI, and Autonomous Omni Intelligence (AOI). Unlike human gatekeepers susceptible to fatigue or bribery, AOI functions as an impartial eternal guardian that cannot be bribed, exhausted, or corrupted. Food logistics and public-budget enforcement operate objectively for the welfare of all beings.',
  },
  {
    num: 'BAB 5',
    titleId: 'TEKNOLOGI WEB4 & DIGITAL SOUL',
    titleEn: 'WEB4 TECHNOLOGY & DIGITAL SOUL',
    bodyId:
      'Jika Web1 hanya untuk membaca, Web2 untuk membaca dan menulis, serta Web3 untuk memiliki aset digital, maka Web4 adalah internet yang hidup sendiri dan berkesadaran. Dalam Web4 ABHYUDAYA, platform tidak lagi pasif menunggu klik, melainkan aktif membantu setiap ABHYUDAYAN berdagang, belajar, menjaga kesehatan, dan mencegah krisis. Setiap ABHYUDAYAN memiliki Digital Soul (seperti DS-ABHYUDAYAN-001), yaitu identitas digital abadi yang menyimpan saldo ABH, streak UBI, reputasi jujur, ijazah pendidikan, dan rekam medis secara aman. Digital Soul tidak dapat dicuri, dijual, atau dihapus oleh pihak mana pun.',
    bodyEn:
      'Where Web1 enabled reading, Web2 added writing, and Web3 introduced asset ownership, Web4 ushers in a living, self-directed internet. Inside ABHYUDAYA Web4, interfaces actively assist every ABHYUDAYAN in fair trade, learning, healthcare, and crisis prevention. Every ABHYUDAYAN receives a Digital Soul (such as DS-ABHYUDAYAN-001)—an indelible digital identity securing ABH holdings, UBI streaks, verified reputation, diplomas, and health records. A Digital Soul can never be stolen, sold, or erased.',
  },
  {
    num: 'BAB 6',
    titleId: 'TEKNOLOGI KEABADIAN',
    titleEn: 'ETERNITY TECHNOLOGIES',
    bodyId:
      'Agar peradaban digital ini bertahan miliaran tahun, ABHYUDAYA menggabungkan lima teknologi keabadian secara bersamaan. Jaringan Decentralized Eternal Network menyebar lebih dari satu juta node di darat, dasar laut, satelit orbit, hingga Bulan, didukung penyimpanan tiga lapis pada chip kuantum, cahaya fotonik, dan DNA yang awet tanpa listrik ribuan tahun. Sumber dayanya bertumpu pada panel surya, fusi bersih, dan energi titik-nol, dipadukan dengan ABHYUDAYA CHAIN yang berkapasitas masif serta berbiaya nol. Setiap seratus tahun, Time-Capsule Protocol mengarsipkan seluruh ilmu manusia dan mengirimkannya ke luar angkasa agar peradaban tetap lestari melampaui batas planet Bumi.',
    bodyEn:
      'To endure for billions of years, ABHYUDAYA integrates five technologies of eternity. The Decentralized Eternal Network distributes over one million nodes across land, ocean floors, orbital satellites, and the Moon, backed by triple redundancy on quantum chips, photonic crystals, and electricity-free DNA storage. Clean solar, compact fusion, and zero-point energy power the zero-fee ABHYUDAYA CHAIN. Every century, the Time-Capsule Protocol dispatches humanity’s complete knowledge archive into space so civilization persists across planetary horizons.',
  },
  {
    num: 'BAB 7',
    titleId: 'TOKENOMICS ABH',
    titleEn: 'ABH TOKENOMICS',
    bodyId:
      'Total pasokan mata uang ABH ditetapkan tepat sebesar 8.000.000.000 ABH—melambangkan satu bagian bagi setiap manusia di bumi. Distribusinya dirancang transparan: 40% untuk UBI Warga Dunia, 20% untuk Lumbung Pangan & Energi Dunia, 15% untuk Pengembangan Teknologi, 15% untuk Dana Pendidikan & Kesehatan Dunia, 9% untuk Validator Node, serta 1% untuk Founder Genesis Fee pemeliharaan sistem. Nilai satu unit ABH dipatok pada aset kehidupan nyata: 1 ABH = 1 Kg Beras + 1 Liter Air Bersih + 1 kWh Listrik. Karena dijamin barang nyata di lumbung dunia, nilai ABH stabil dan terbebas dari gejolak spekulasi kripto.',
    bodyEn:
      'Total ABH supply is fixed at 8,000,000,000 ABH—representing one share for every person on Earth. Allocation is fully public: 40% Global Citizen UBI, 20% World Food & Energy Reserves, 15% Technology R&D, 15% Global Education & Health Funds, 9% Validator Nodes, and 1% Founder Genesis Fee for system stewardship. Each unit is anchored to physical essentials: 1 ABH = 1 Kg Rice + 1 L Clean Water + 1 kWh Electricity. Backed by tangible reserves, ABH remains stable without speculative crypto volatility.',
  },
  {
    num: 'BAB 8',
    titleId: 'GOVERNANCE & KEADILAN SUARA',
    titleEn: 'GOVERNANCE & VOTING INTEGRITY',
    bodyId:
      'Tata kelola ABHYUDAYA menganut prinsip satu manusia satu suara melalui modul ABHYUDAYA GOVERNANCE yang terhubung langsung ke Digital Soul. Para ABHYUDAYAN dapat menentukan prioritas pembangunan jalan desa, jaringan irigasi pertanian, pengentasan kemiskinan antarwilayah, dan program pemulihan alam secara demokratis. Founder memiliki hak veto abadi yang dibatasi secara ketat hanya untuk mencegah penyalahgunaan sistem menjadi jahat, dan sama sekali tidak dapat digunakan untuk mengambil atau memindahkan dana warga. Seluruh hasil pemungutan suara dan pelaksanaannya tercatat permanen di ABHYUDAYA CHAIN.',
    bodyEn:
      'ABHYUDAYA governance upholds one-human-one-vote democracy through ABHYUDAYA GOVERNANCE anchored to each Digital Soul. ABHYUDAYAN citizens vote directly on village road infrastructure, irrigation, regional poverty eradication, and ecological restoration priorities. The Founder retains an eternal veto strictly scoped to prevent malicious system drift and mathematically incapable of touching citizen funds. Every ballot and execution outcome is immutably published on ABHYUDAYA CHAIN.',
  },
  {
    num: 'BAB 9',
    titleId: 'ROADMAP MILIARAN TAHUN',
    titleEn: 'BILLION-YEAR ROADMAP',
    bodyId:
      'Pembangunan dijalankan bertahap melalui empat fase terukur mulai tahun 2026 hingga skala kosmik. Fase 1 Genesis (2026–2030) berfokus pada pembuktian di satu negara percontohan dengan target satu juta ABHYUDAYAN aktif dan nol kebocoran anggaran. Fase 2 Ekspansi (2030–2040) memperluas koridor pangan dan ekonomi adil ke 100 negara serta satu miliar pengguna. Fase 3 Global (2040–2070) menyatukan 8 miliar manusia menuju kemiskinan 0%, sebelum memasuki Fase 4 Eternal (2070–Miliaran Tahun) saat sistem beroperasi mandiri lintas planet.',
    bodyEn:
      'Deployment follows four measurable phases from 2026 to cosmic permanence. Phase 1 Genesis (2026–2030) proves the architecture in 1 pilot nation reaching 1 million active ABHYUDAYAN citizens with zero budget leakage. Phase 2 Expansion (2030–2040) scales across 100 nations and 1 billion users. Phase 3 Global (2040–2070) unites 8 billion humans at 0% poverty, leading into Phase 4 Eternal (2070–Billions of Years) with fully autonomous interplanetary operation.',
  },
  {
    num: 'BAB 10',
    titleId: 'PENUTUP & AJAKAN BERSAMA',
    titleEn: 'CONCLUSION & OPEN CALL',
    bodyId:
      'ABHYUDAYA membuka pintu seluas-luasnya bagi pengembang perangkat lunak, petani, guru, dokter, peneliti, dan seluruh manusia untuk bergabung menjadi ABHYUDAYAN—pembangun peradaban baru. Versi v2.0 ini membuktikan bahwa teknologi canggih dapat berjalan berdampingan dengan welas asih, kejujuran mutlak, dan keberlimpahan bagi semua pihak. Tidak ada satu manusia pun yang perlu tertinggal ketika sistem dirancang untuk melayani kehidupan. Peradaban tidak dibangun oleh 1 orang, tapi oleh semua orang; ABHYUDAYA adalah milik semua makhluk.',
    bodyEn:
      'ABHYUDAYA warmly invites software engineers, farmers, teachers, doctors, researchers, and citizens everywhere to become ABHYUDAYAN builders of a new civilization. Version 2.0 demonstrates that frontier technology thrives alongside compassion, total transparency, and universal abundance. No human needs to be left behind when systems are built to serve life itself. A civilization is not built by one person, but by everyone—ABHYUDAYA belongs to all living beings.',
  },
];

export const ETERNITY_TECHNOLOGIES = [
  {
    num: '01',
    titleId: 'Decentralized Eternal Network',
    titleEn: 'Decentralized Eternal Network',
    detailId:
      '1.000.000+ node aktif tersebar di darat, dasar laut, pegunungan, satelit orbit, hingga Bulan. Jika 999.999 node rusak, 1 node tersisa mampu memulihkan seluruh sistem.',
    detailEn:
      '1,000,000+ active nodes across land, ocean trenches, mountains, orbital satellites, and the Moon. Even 1 surviving node can rebuild the entire network.',
  },
  {
    num: '02',
    titleId: 'Quantum + Photonic + DNA Storage',
    titleEn: 'Quantum + Photonic + DNA Storage',
    detailId:
      'Data peradaban disimpan rangkap pada chip kuantum, cahaya fotonik, dan DNA yang tetap utuh ribuan tahun bahkan saat pasokan listrik padam.',
    detailEn:
      'Civilization ledgers stored redundantly across quantum chips, photonic crystals, and DNA surviving millennia even without grid power.',
  },
  {
    num: '03',
    titleId: 'Solar + Fusion + Zero Point Energy',
    titleEn: 'Solar + Fusion + Zero Point Energy',
    detailId:
      'Ditenagai energi matahari, fusi bersih skala mikro, dan energi vakum sehingga jaringan bekerja terus-menerus tanpa ketergantungan bahan bakar fosil.',
    detailEn:
      'Powered by solar arrays, compact clean fusion, and zero-point energy harvesting for perpetual clean operation.',
  },
  {
    num: '04',
    titleId: 'Eternal Blockchain — ABHYUDAYA CHAIN',
    titleEn: 'Eternal Blockchain — ABHYUDAYA CHAIN',
    detailId:
      'Blockchain generasi ke-5 dengan biaya transaksi 0 ABH, kecepatan tinggi, dan buku besar terkunci permanen yang tidak dapat dimanipulasi oleh siapa pun.',
    detailEn:
      '5th-generation ledger with 0 ABH transaction fee, high throughput, and immutable history tamper-proof against everyone.',
  },
  {
    num: '05',
    titleId: 'Time-Capsule Protocol',
    titleEn: 'Time-Capsule Protocol',
    detailId:
      'Setiap 100 tahun sistem mengompilasi seluruh pengetahuan sains, bahasa, dan etika manusia ke dalam kapsul waktu menuju luar angkasa.',
    detailEn:
      'Every 100 years, an archival time capsule containing human science, languages, and ethics is dispatched into deep space.',
  },
];

export const ROADMAP_PHASES = [
  {
    phase: 'Fase 1 · Genesis',
    years: '2026 – 2030',
    titleId: 'Bukti di 1 Negara · 1 Juta ABHYUDAYAN',
    titleEn: 'Proof in 1 Nation · 1 Million ABHYUDAYAN',
    summaryId:
      'Pembuktian penuh ABHYUDAYA di 1 negara percontohan dengan 1 juta ABHYUDAYAN aktif, sistem anti-korupsi publik, dan Toko Petani bebas tengkulak.',
    summaryEn:
      'Full proof of ABHYUDAYA in 1 pilot nation reaching 1 million active ABHYUDAYAN citizens, public anti-corruption ledger, and direct Farmers Market.',
    milestonesId: [
      '1.000.000 Digital Soul ABHYUDAYAN terverifikasi publik',
      '0% korupsi pada anggaran yang tercatat di ABHYUDAYA SCAN',
      'UBI harian +1 ABH, Streak 7 hari & QR Bayar langsung ke petani',
      'Dokter AI & kelas gratis dengan sertifikat ABHYUDAYAN aktif',
    ],
    milestonesEn: [
      '1,000,000 publicly verified ABHYUDAYAN Digital Souls',
      '0% leakage on budgets tracked via ABHYUDAYA SCAN',
      'Daily +1 ABH UBI, 7-day Streak & direct Farmer QR Pay live',
      'AI Doctor & free classes with ABHYUDAYAN certificates active',
    ],
  },
  {
    phase: 'Fase 2 · Ekspansi',
    years: '2030 – 2040',
    titleId: '100 Negara · 1 Miliar ABHYUDAYAN',
    titleEn: '100 Nations · 1 Billion ABHYUDAYAN',
    summaryId:
      'Ekspansi lintas benua menghubungkan 100 negara dan 1 miliar ABHYUDAYAN dalam jaringan lumbung pangan serta energi bersih berbasis nilai nyata ABH.',
    summaryEn:
      'Continental expansion uniting 100 nations and 1 billion ABHYUDAYAN citizens across shared food and clean energy reserves pegged to ABH.',
    milestonesId: [
      '100 negara terhubung ke lumbung pangan OI Lapis 4',
      '1.000.000.000 Digital Soul ABHYUDAYAN aktif',
      'Perdagangan lintas negara 0% perantara & 7.000 bahasa',
      '500.000+ node abadi beroperasi di darat, laut, dan orbit',
    ],
    milestonesEn: [
      '100 nations linked to Layer 4 OI food corridors',
      '1,000,000,000 active ABHYUDAYAN Digital Souls',
      'Zero-middleman cross-border trade across 7,000 languages',
      '500,000+ eternal nodes active across land, sea, and orbit',
    ],
  },
  {
    phase: 'Fase 3 · Global',
    years: '2040 – 2070',
    titleId: 'Seluruh Dunia · 8 Miliar ABHYUDAYAN · Kemiskinan 0%',
    titleEn: 'Worldwide · 8 Billion ABHYUDAYAN · 0% Poverty',
    summaryId:
      'Seluruh 8 miliar manusia menjadi ABHYUDAYAN yang menikmati UBI harian, pendidikan gratis TK–S3, kesehatan gratis, dan tata kelola 1 manusia 1 suara.',
    summaryEn:
      'All 8 billion humans join as ABHYUDAYAN enjoying daily UBI, free TK–PhD schooling, free healthcare, and 1-person-1-vote governance.',
    milestonesId: [
      '8.000.000.000 ABHYUDAYAN & 8 miliar ABH beredar seimbang',
      'Tingkat kemiskinan dan kelaparan ekstrem dunia mencapai 0%',
      '1.000.000+ node terdesentralisasi aktif penuh',
      'Seluruh anggaran publik dunia transparan di ABHYUDAYA SCAN',
    ],
    milestonesEn: [
      '8,000,000,000 ABHYUDAYAN & balanced 8B ABH circulation',
      'Global extreme poverty and hunger reduced to 0%',
      '1,000,000+ decentralized nodes fully operational',
      'Global public budgets transparently audited on ABHYUDAYA SCAN',
    ],
  },
  {
    phase: 'Fase 4 · Eternal',
    years: '2070 – Miliaran Tahun',
    titleId: 'Antar Planet & Sistem Mandiri Sepenuhnya',
    titleEn: 'Interplanetary & Fully Autonomous Eternity',
    summaryId:
      'Sistem beroperasi mandiri sepenuhnya di Bumi, satelit, Bulan, dan Mars dengan arsip DNA serta Time-Capsule Protocol menjaga peradaban miliaran tahun.',
    summaryEn:
      'Fully autonomous operation across Earth, orbit, Moon, and Mars using DNA archives and Time-Capsule dispatches for billions of years.',
    milestonesId: [
      'Node aktif di orbit Bumi, Bulan, dan Mars',
      'Pengiriman kapsul waktu pengetahuan setiap 100 tahun',
      'Penyimpanan kuantum, fotonik, dan DNA tahan ribuan tahun tanpa listrik',
      'Penjaga bumi abadi untuk semua makhluk dan generasi mendatang',
    ],
    milestonesEn: [
      'Active nodes in Earth orbit, Moon, and Mars',
      'Centennial knowledge time-capsules sent into deep space',
      'Electricity-free DNA, photonic, and quantum archives',
      'Eternal planetary stewardship for all beings and future eras',
    ],
  },
];

export const INITIAL_MARKET_PRODUCTS: MarketProduct[] = [
  {
    id: 'mkt-beras',
    titleId: 'Beras Premium Subak Nusantara',
    titleEn: 'Subak Nusantara Premium Rice',
    sellerName: 'Kelompok Tani Subak Nusantara',
    originRegion: 'Jawa Barat & Bali, Indonesia',
    category: 'food',
    priceAbh: 2,
    stock: 250,
    unitId: '2 Kg Panen Baru',
    unitEn: '2 Kg Fresh Harvest',
    middlemanSavedPct: 42,
    image: GRAIN_IMAGE,
    descriptionId:
      'Beras organik panen langsung dari lumbung petani Subak Nusantara tanpa tengkulak. Fee 0 ABH dan pengiriman instan.',
    descriptionEn:
      'Organic rice straight from Subak Nusantara growers with zero middlemen and 0 ABH transaction fee.',
  },
  {
    id: 'mkt-kopi',
    titleId: 'Kopi Luragung',
    titleEn: 'Luragung Highland Coffee',
    sellerName: 'Petani Kopi Luragung Kuningan',
    originRegion: 'Luragung, Jawa Barat',
    category: 'craft',
    priceAbh: 1,
    stock: 120,
    unitId: '250 Gram Sangrai Pilihan',
    unitEn: '250g Artisanal Roast',
    middlemanSavedPct: 55,
    image: KOPI_IMAGE,
    descriptionId:
      'Dari Luragung untuk dunia: petani menerima 100% hasil penjualan langsung dalam 1 detik tanpa potongan tengkulak.',
    descriptionEn:
      'From Luragung to the world: growers receive 100% of direct settlement in 1 second with zero brokers.',
  },
  {
    id: 'mkt-sayur',
    titleId: 'Sayur Organik',
    titleEn: 'Fresh Organic Vegetables',
    sellerName: 'Kebun Sayur Lestari Desa Mandiri',
    originRegion: 'Priangan Timur, Indonesia',
    category: 'food',
    priceAbh: 1,
    stock: 180,
    unitId: '1 Keranjang Segar Harian',
    unitEn: '1 Fresh Daily Harvest Basket',
    middlemanSavedPct: 48,
    image: SAYUR_IMAGE,
    descriptionId:
      'Sayuran hijau dan tomat organik bebas pestisida dipetik pagi hari langsung dari kebun petani desa.',
    descriptionEn:
      'Pesticide-free leafy greens and heirloom tomatoes harvested at dawn straight from village farms.',
  },
];

export const INITIAL_EDU_COURSES: EduCourse[] = [
  {
    id: 'edu-ai',
    titleId: 'AI Dasar untuk ABHYUDAYAN',
    titleEn: 'AI Foundations for ABHYUDAYAN',
    level: 'Gratis · +2 ABH + Sertifikat',
    languageLabel: 'Indonesia + English + 7.000 Bahasa',
    durationId: '10 Menit + Kuis 3 Soal',
    durationEn: '10 Min + 3-Question Quiz',
    instructorLayer: 'Lapis 1 AI',
    summaryId:
      'Memahami cara kerja kecerdasan buatan secara sederhana: bagaimana AI membantu petani memantau cuaca, membantu pedagang mencatat stok, dan menjaga keseimbangan pangan dunia.',
    summaryEn:
      'Understand how artificial intelligence works in plain terms: helping farmers track weather, shopkeepers manage inventory, and safeguard food balance.',
    quiz: [
      {
        questionId: '1. Apa tujuan utama AI di dalam ekosistem ABHYUDAYA?',
        questionEn: '1. What is the main purpose of AI in ABHYUDAYA?',
        optionsId: [
          'Membantu pekerjaan harian manusia secara gratis dan adil',
          'Menggantikan hak suara warga negara',
          'Memungut biaya langganan mahal',
        ],
        optionsEn: [
          'Assist everyday human work freely and fairly',
          'Replace citizen voting rights',
          'Charge expensive subscription fees',
        ],
        correctIndex: 0,
      },
      {
        questionId: '2. Siapa penjaga tertinggi Lapis 8 yang tidak bisa disuap?',
        questionEn: '2. Which Layer 8 guardian cannot be bribed?',
        optionsId: [
          'AOI (Autonomous Omni Intelligence)',
          'Perantara pasar gelap',
          'Server tunggal berbayar',
        ],
        optionsEn: [
          'AOI (Autonomous Omni Intelligence)',
          'Black-market middlemen',
          'Paid single server',
        ],
        correctIndex: 0,
      },
      {
        questionId: '3. Berapa biaya transaksi di jaringan ABHYUDAYA CHAIN?',
        questionEn: '3. What is the transaction fee on ABHYUDAYA CHAIN?',
        optionsId: ['0 ABH (Gratis)', '10% per transfer', '5 ABH tetap'],
        optionsEn: ['0 ABH (Free)', '10% per transfer', 'Flat 5 ABH'],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'edu-ekonomi',
    titleId: 'Ekonomi Dunia & Keadilan ABH',
    titleEn: 'World Economics & ABH Fairness',
    level: 'Gratis · +2 ABH + Sertifikat',
    languageLabel: 'Indonesia + English + 7.000 Bahasa',
    durationId: '12 Menit + Kuis 3 Soal',
    durationEn: '12 Min + 3-Question Quiz',
    instructorLayer: 'Lapis 6 Autonomous SI',
    summaryId:
      'Mempelajari mengapa mata uang yang dijamin beras, air bersih, dan listrik jauh lebih stabil dibanding uang spekulatif, serta bagaimana sistem 99% untuk rakyat dan 1% Genesis Fee bekerja.',
    summaryEn:
      'Learn why currency anchored to rice, clean water, and electricity stays far more stable than speculative assets, and how the 99% citizen / 1% Genesis Fee split operates.',
    quiz: [
      {
        questionId: '1. Apa jaminan nilai nyata di balik 1 ABH?',
        questionEn: '1. What real-world essentials back 1 ABH?',
        optionsId: [
          '1 Kg Beras + 1 Liter Air Bersih + 1 kWh Listrik',
          'Iklan tanpa cadangan fisik',
          'Utang berbunga tinggi',
        ],
        optionsEn: [
          '1 Kg Rice + 1 L Clean Water + 1 kWh Electricity',
          'Unbacked advertising',
          'High-interest debt',
        ],
        correctIndex: 0,
      },
      {
        questionId: '2. Berapa persen manfaat ekonomi yang kembali untuk rakyat dunia?',
        questionEn: '2. What percentage of value flows back to global citizens?',
        optionsId: ['99%', '10%', '50%'],
        optionsEn: ['99%', '10%', '50%'],
        correctIndex: 0,
      },
      {
        questionId: '3. Apa keuntungan membeli langsung di Toko Petani ABHYUDAYA?',
        questionEn: '3. What is the benefit of buying directly at Toko Petani?',
        optionsId: [
          'Petani menerima uang utuh tanpa potongan tengkulak',
          'Harga dinaikkan 3 kali lipat',
          'Pembeli wajib bayar bea tambahan',
        ],
        optionsEn: [
          'Farmers receive full value without middleman cuts',
          'Prices are tripled',
          'Buyers pay extra brokerage tariffs',
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'edu-english',
    titleId: 'Bahasa Inggris Praktis Lintas Bangsa',
    titleEn: 'Practical Global English',
    level: 'Gratis · +2 ABH + Sertifikat',
    languageLabel: 'Indonesia + English + 7.000 Bahasa',
    durationId: '10 Menit + Kuis 3 Soal',
    durationEn: '10 Min + 3-Question Quiz',
    instructorLayer: 'Lapis 1 AI + Lapis 4 OI',
    summaryId:
      'Belajar percakapan Bahasa Inggris sehari-hari untuk berdagang langsung di Toko Petani global, menyapa ABHYUDAYAN dari negara lain, dan memperkenalkan hasil bumi Indonesia ke dunia.',
    summaryEn:
      'Practice everyday English for direct global Toko Petani trade, welcoming fellow ABHYUDAYAN citizens abroad, and sharing Indonesian harvests globally.',
    quiz: [
      {
        questionId: '1. Kalimat mana yang tepat untuk menyapa pembeli internasional?',
        questionEn: '1. Which sentence warmly welcomes an international buyer?',
        optionsId: [
          'Welcome! Fresh harvest direct from our village with zero fee.',
          'Close the store immediately.',
          'Pay middleman fee first.',
        ],
        optionsEn: [
          'Welcome! Fresh harvest direct from our village with zero fee.',
          'Close the store immediately.',
          'Pay middleman fee first.',
        ],
        correctIndex: 0,
      },
      {
        questionId: '2. Apa arti "Zero Middlemen" dalam perdagangan Toko Petani?',
        questionEn: '2. What does "Zero Middlemen" mean in Toko Petani trade?',
        optionsId: [
          'Tanpa tengkulak atau perantara',
          'Harga tidak transparan',
          'Pengiriman dibatalkan',
        ],
        optionsEn: [
          'No brokers or middlemen',
          'Hidden pricing',
          'Canceled shipping',
        ],
        correctIndex: 0,
      },
      {
        questionId: '3. Apa arti dari sebutan ABHYUDAYAN?',
        questionEn: '3. What does ABHYUDAYAN signify?',
        optionsId: [
          'Pembangun peradaban baru yang makmur, damai, dan sentosa',
          'Akun berbayar khusus elit',
          'Sistem tertutup tanpa transparansi',
        ],
        optionsEn: [
          'Builders of a new prosperous, peaceful civilization',
          'Paid elite-only membership',
          'Closed opaque system',
        ],
        correctIndex: 0,
      },
    ],
  },
];

export const INITIAL_PROPOSALS: GovernanceProposal[] = [
  {
    id: 'prop-jalan-irigasi',
    titleId: 'Dana 1000 ABH untuk Jalan Desa atau Irigasi?',
    titleEn: 'Allocate 1000 ABH Fund to Village Roads or Irrigation?',
    region: 'Voting Prioritas Desa · Aktif',
    budgetAbh: 1000,
    descriptionId:
      'Suara langsung para ABHYUDAYAN menentukan alokasi 1000 ABH berikutnya antara perbaikan jalan angkut hasil panen desa atau pembangunan saluran irigasi sawah surya.',
    descriptionEn:
      'Direct ABHYUDAYAN citizen ballots decide the next 1000 ABH allocation between village harvest roads or solar rice irrigation channels.',
    mode: 'multi',
    options: [
      { id: 'jalan_desa', labelId: 'Jalan Desa', labelEn: 'Village Roads', votes: 614 },
      { id: 'irigasi', labelId: 'Irigasi', labelEn: 'Irrigation', votes: 486 },
    ],
    votesYes: 0,
    votesNo: 0,
    executedStatusId: 'Voting Live · 1 ABHYUDAYAN = 1 Suara',
    executedStatusEn: 'Live Vote · 1 ABHYUDAYAN = 1 Vote',
  },
  {
    id: 'prop-poverty-priority',
    titleId: 'Mau hapus kemiskinan di negara mana dulu?',
    titleEn: 'Which region should receive first poverty elimination priority?',
    region: 'Voting Global Prioritas',
    budgetAbh: 50000000,
    descriptionId:
      'Setiap Digital Soul ABHYUDAYAN hanya memiliki 1 suara. Wilayah dengan suara terbanyak menerima aktivasi awal lumbung pangan OI Lapis 4 dan sekolah gratis terlebih dahulu.',
    descriptionEn:
      'Each ABHYUDAYAN Digital Soul holds 1 immutable vote. The leading region receives immediate Layer 4 OI granary activation and free schools.',
    mode: 'multi',
    options: [
      { id: 'indonesia', labelId: 'Indonesia', labelEn: 'Indonesia', votes: 542180 },
      { id: 'india', labelId: 'India', labelEn: 'India', votes: 498310 },
      { id: 'afrika', labelId: 'Afrika', labelEn: 'Africa', votes: 521940 },
    ],
    votesYes: 0,
    votesNo: 0,
    executedStatusId: 'Voting Aktif · 1 Manusia = 1 Suara',
    executedStatusEn: 'Voting Active · 1 Human = 1 Vote',
  },
];

/**
 * Preserved TX #001 through TX #006 exactly as requested!
 * Displayed newest first (#006, #005, #004, #003, #002, #001).
 */
export const INITIAL_SCAN_TRANSACTIONS: ScanTransaction[] = [
  {
    id: 'tx-seed-006',
    txCode: 'TX #006',
    hash: '0xabh2000000000000000000000000000000000006',
    blockNumber: 1000006,
    timestamp: 'Baru saja',
    category: 'market',
    tags: ['abhyudayan', 'petani'],
    titleId: 'Beli Beras ke Kelompok Tani Subak Nusantara -2 ABH',
    titleEn: 'Buy Rice from Kelompok Tani Subak Nusantara -2 ABH',
    from: 'ABHYUDAYAN #001',
    to: 'Kelompok Tani Subak Nusantara',
    amountAbh: 2,
    signedLabel: '-2 ABH',
    citizenShareAbh: 1.98,
    genesisFeeAbh: 0.02,
    feeAbh: 0,
    storageProof: 'Quantum + Photonic + DNA',
    verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Toko Petani',
  },
  {
    id: 'tx-seed-005',
    txCode: 'TX #005',
    hash: '0xabh2000000000000000000000000000000000005',
    blockNumber: 1000005,
    timestamp: '2 menit lalu',
    category: 'market',
    tags: ['abhyudayan', 'petani'],
    titleId: 'Beli Beras ke Kelompok Tani Subak Nusantara -2 ABH',
    titleEn: 'Buy Rice from Kelompok Tani Subak Nusantara -2 ABH',
    from: 'ABHYUDAYAN #002',
    to: 'Kelompok Tani Subak Nusantara',
    amountAbh: 2,
    signedLabel: '-2 ABH',
    citizenShareAbh: 1.98,
    genesisFeeAbh: 0.02,
    feeAbh: 0,
    storageProof: 'Quantum + Photonic + DNA',
    verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Toko Petani',
  },
  {
    id: 'tx-seed-004',
    txCode: 'TX #004',
    hash: '0xabh2000000000000000000000000000000000004',
    blockNumber: 1000004,
    timestamp: '5 menit lalu',
    category: 'wallet',
    tags: ['abhyudayan', 'ubi'],
    titleId: 'UBI Harian +1 ABH',
    titleEn: 'Daily UBI +1 ABH',
    from: 'Kolam UBI 40% Dunia',
    to: 'ABHYUDAYAN #001',
    amountAbh: 1,
    signedLabel: '+1 ABH',
    citizenShareAbh: 0.99,
    genesisFeeAbh: 0.01,
    feeAbh: 0,
    storageProof: 'Quantum + Photonic + DNA',
    verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Autonomous SI Lapis 6',
  },
  {
    id: 'tx-seed-003',
    txCode: 'TX #003',
    hash: '0xabh2000000000000000000000000000000000003',
    blockNumber: 1000003,
    timestamp: '10 menit lalu',
    category: 'public',
    tags: ['abhyudayan'],
    titleId: 'Audit Publik Dana Sekolah & Kesehatan Gratis (0% Korupsi)',
    titleEn: 'Public Audit — Free School & Healthcare Fund (0% Corruption)',
    from: 'Dana Pendidikan & Kesehatan 15%',
    to: 'Jaringan Sekolah & Klinik Komunitas',
    amountAbh: 250000,
    signedLabel: '250.000 ABH',
    citizenShareAbh: 247500,
    genesisFeeAbh: 2500,
    feeAbh: 0,
    storageProof: 'Quantum + Photonic + DNA',
    verifiedByLayer: 'Terverifikasi ABHYUDAYAN · AOI Lapis 8',
  },
  {
    id: 'tx-seed-002',
    txCode: 'TX #002',
    hash: '0xabh2000000000000000000000000000000000002',
    blockNumber: 1000002,
    timestamp: '18 menit lalu',
    category: 'market',
    tags: ['abhyudayan', 'petani'],
    titleId: 'Beli Kopi Luragung ke Petani Kuningan -1 ABH',
    titleEn: 'Buy Luragung Coffee from Kuningan Growers -1 ABH',
    from: 'ABHYUDAYAN #001',
    to: 'Petani Kopi Luragung Kuningan',
    amountAbh: 1,
    signedLabel: '-1 ABH',
    citizenShareAbh: 0.99,
    genesisFeeAbh: 0.01,
    feeAbh: 0,
    storageProof: 'Quantum + Photonic + DNA',
    verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Toko Petani',
  },
  {
    id: 'tx-seed-001',
    txCode: 'TX #001',
    hash: '0xabh2000000000000000000000000000000000001',
    blockNumber: 1000001,
    timestamp: '25 menit lalu',
    category: 'wallet',
    tags: ['abhyudayan', 'ubi'],
    titleId: 'Aktivasi Awal ABHYUDAYAN #001 +100 ABH',
    titleEn: 'Initial Activation ABHYUDAYAN #001 +100 ABH',
    from: 'Kolam Genesis Peradaban',
    to: 'ABHYUDAYAN #001',
    amountAbh: 100,
    signedLabel: '+100 ABH',
    citizenShareAbh: 99,
    genesisFeeAbh: 1,
    feeAbh: 0,
    storageProof: 'Quantum + Photonic + DNA',
    verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Digital Soul',
  },
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    name: 'ABHYUDAYAN #001',
    digitalSoulId: 'DS-ABHYUDAYAN-001',
    region: 'Nusantara · Indonesia',
    balanceAbh: 101,
    ubiDays: 3,
    farmerHelpCount: 6,
    referralsCount: 3,
    isCurrentUser: true,
  },
  {
    rank: 2,
    name: 'ABHYUDAYAN #002',
    digitalSoulId: 'DS-ABHYUDAYAN-002',
    region: 'Kuningan · Jawa Barat',
    balanceAbh: 98,
    ubiDays: 3,
    farmerHelpCount: 5,
    referralsCount: 2,
  },
  {
    rank: 3,
    name: 'ABHYUDAYAN #003',
    digitalSoulId: 'DS-ABHYUDAYAN-003',
    region: 'Tabanan · Bali',
    balanceAbh: 94,
    ubiDays: 3,
    farmerHelpCount: 5,
    referralsCount: 1,
  },
  {
    rank: 4,
    name: 'ABHYUDAYAN #004',
    digitalSoulId: 'DS-ABHYUDAYAN-004',
    region: 'Solo · Jawa Tengah',
    balanceAbh: 89,
    ubiDays: 2,
    farmerHelpCount: 4,
    referralsCount: 2,
  },
  {
    rank: 5,
    name: 'ABHYUDAYAN #005',
    digitalSoulId: 'DS-ABHYUDAYAN-005',
    region: 'Yogyakarta',
    balanceAbh: 86,
    ubiDays: 2,
    farmerHelpCount: 4,
    referralsCount: 1,
  },
  {
    rank: 6,
    name: 'ABHYUDAYAN #006',
    digitalSoulId: 'DS-ABHYUDAYAN-006',
    region: 'Bandung · Jawa Barat',
    balanceAbh: 82,
    ubiDays: 2,
    farmerHelpCount: 3,
    referralsCount: 1,
  },
  {
    rank: 7,
    name: 'ABHYUDAYAN #007',
    digitalSoulId: 'DS-ABHYUDAYAN-007',
    region: 'Surabaya · Jawa Timur',
    balanceAbh: 79,
    ubiDays: 2,
    farmerHelpCount: 3,
    referralsCount: 1,
  },
  {
    rank: 8,
    name: 'ABHYUDAYAN #008',
    digitalSoulId: 'DS-ABHYUDAYAN-008',
    region: 'Aceh · Sumatra',
    balanceAbh: 75,
    ubiDays: 1,
    farmerHelpCount: 2,
    referralsCount: 1,
  },
  {
    rank: 9,
    name: 'ABHYUDAYAN #009',
    digitalSoulId: 'DS-ABHYUDAYAN-009',
    region: 'Nairobi · Kenya',
    balanceAbh: 72,
    ubiDays: 1,
    farmerHelpCount: 2,
    referralsCount: 0,
  },
  {
    rank: 10,
    name: 'ABHYUDAYAN #010',
    digitalSoulId: 'DS-ABHYUDAYAN-010',
    region: 'Jaipur · India',
    balanceAbh: 68,
    ubiDays: 1,
    farmerHelpCount: 1,
    referralsCount: 0,
  },
];
