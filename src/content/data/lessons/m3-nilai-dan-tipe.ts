import { lessonSchema, type Lesson } from "../../schema";

export const m3NilaiDanTipeLessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m3-nilai-dan-tipe",
    moduleId: "M3",
    version: 1,
    order: 1,
    title: "Nilai, Binding, dan Tipe",
    subtitle: "let, mut, shadowing, tipe scalar, tuple, dan array",
    estimatedMinutes: 35,
    objectives: [
      { id: "m3.bindings", text: "Membedakan let, let mut, const, dan shadowing." },
      { id: "m3.scalar", text: "Memilih tipe scalar (integer, float, bool, char) yang tepat." },
      { id: "m3.compound", text: "Menggunakan tuple dan array sederhana." },
      { id: "m3.inference", text: "Menjelaskan type inference dan kapan menulis anotasi tipe." },
    ],
    prerequisites: ["m2.first-program"],
    story: {
      arcTitle: "The Elements of Data",
      panels: [
        {
          id: "m3-p1",
          title: "Empat Botol Unsur",
          visual: "scroll",
          caption:
            "Di ruang ramuan, Mentor Sera meletakkan empat botol: angka bulat, angka desimal, benar/salah, dan satu huruf. Setiap data harus masuk ke botol yang tepat.",
          alt: "Ilustrasi rak berisi empat botol bercahaya dengan simbol angka, desimal, centang, dan huruf.",
          dialogue: [
            {
              speaker: "Mentor Sera",
              text: "Rust sangat peduli pada jenis data. Salah botol, mantramu tidak akan menyala. Tapi tenang—compiler akan menunjukkan botol yang salah.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Jadi aku harus menulis jenis datanya setiap saat?",
              side: "right",
            },
            {
              speaker: "Mentor Sera",
              text: "Tidak selalu. Rust bisa menyimpulkan banyak hal dari nilai yang kamu tulis. Anotasi baru diperlukan saat ada ambiguitas atau saat ingin tegas.",
              side: "left",
            },
          ],
        },
        {
          id: "m3-p2",
          title: "Label yang Berganti",
          visual: "spark",
          caption:
            "Kael diajari bahwa menempel label kedua dengan nama yang sama bukan mengubah kotak lama, melainkan menyiapkan kotak baru.",
          alt: "Ilustrasi dua kotak kayu dengan label sama, kotak lama memudar di belakang.",
          dialogue: [
            {
              speaker: "Kael",
              text: "Jadi 'let x' dua kali bukan error?",
              side: "right",
            },
            {
              speaker: "Mentor Sera",
              text: "Bukan. Itu shadowing: binding baru menutupi binding lama. Yang lama tetap ada sampai akhir scope, tetapi tidak bisa dipanggil dengan nama itu lagi.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Binding: memberi nama pada nilai",
          paragraphs: [
            "Di Rust, let membuat binding, yaitu nama yang menempel pada sebuah nilai. Secara bawaan binding bersifat immutable: nilainya tidak bisa diubah setelah dibuat. Kalau kamu memang perlu mengubahnya, tambahkan mut.",
          ],
          code: {
            language: "rust",
            source:
              'fn main() {\n    let skor = 10;           // immutable\n    let mut langkah = 0;     // mutable\n    langkah = langkah + 1;   // boleh karena mut\n    const BATAS: u32 = 100;  // konstanta\n    println!("{} {} {}", skor, langkah, BATAS);\n}',
            caption: "let, let mut, dan const dalam satu program.",
          },
          bullets: [
            "let — binding immutable. Mencoba mengubah nilainya menghasilkan compile error.",
            "let mut — binding mutable. Nilainya boleh diubah, tetapi tipenya tetap sama.",
            "const — konstanta yang nilainya diketahui saat kompilasi. Wajib menulis tipe dan namanya biasanya HURUF_BESAR. Tidak bisa memakai mut.",
          ],
          callout: {
            tone: "tip",
            title: "Default yang aman",
            body: "Biasakan menulis let dulu. Tambahkan mut hanya ketika kamu benar-benar perlu mengubah nilai. Ini membuat niat kode lebih jelas dan bug lebih sulit muncul.",
          },
        },
        {
          heading: "Shadowing: nama sama, binding baru",
          paragraphs: [
            "Kamu boleh membuat binding baru dengan nama yang sama di scope yang sama. Ini disebut shadowing. Binding baru 'menutupi' binding lama setelah barisnya, dan binding baru itu kembali immutable kecuali ditulis mut.",
            "Shadowing juga bisa mengubah tipe, karena ini benar-benar binding baru—bukan sekadar mengganti nilai.",
          ],
          code: {
            language: "rust",
            source:
              'fn main() {\n    let x = 5;\n    let x = x + 3;             // binding baru, nilainya 8\n    let ruang = "akademi";     // &str\n    let ruang = ruang.len();   // binding baru bertipe usize\n    println!("{} {}", x, ruang);\n}',
            caption: "Shadowing: dua binding berbeda dengan nama yang sama.",
          },
        },
        {
          heading: "Tipe scalar",
          paragraphs: [
            "Tipe scalar adalah tipe nilai tunggal. Empat kelompok utamanya: integer (bilangan bulat), float (bilangan desimal), boolean (benar/salah), dan char (satu karakter).",
          ],
          bullets: [
            "Integer: i32 (default, bisa negatif), u32 (tidak negatif), i64, u8, dan lain-lain. Pilih berdasarkan rentang nilai yang masuk akal.",
            "Float: f64 (default) dan f32, untuk nilai desimal seperti suhu atau berat.",
            "bool: hanya true atau false.",
            "char: satu karakter Unicode, ditulis dengan kutip tunggal seperti 'K'. Berbeda dengan string literal \"K\" yang memakai kutip ganda.",
          ],
          code: {
            language: "rust",
            source:
              'let umur: u32 = 20;\nlet suhu: f64 = 36.5;\nlet aktif: bool = true;\nlet inisial: char = \'K\';',
            caption: "Contoh pemilihan tipe untuk data sehari-hari.",
          },
        },
        {
          heading: "Tuple dan array",
          paragraphs: [
            "Tuple mengelompokkan beberapa nilai yang boleh berbeda tipe. Panjangnya tetap. Isinya diakses dengan nomor indeks (.0, .1, ...) atau dipecah dengan pattern destructuring. Array menyimpan banyak nilai dengan tipe yang sama dan panjang tetap; isinya diakses dengan kurung siku.",
          ],
          code: {
            language: "rust",
            source:
              'let koordinat: (i32, i32) = (10, -3);\nlet x = koordinat.0;\nlet (a, b) = koordinat;\nlet sensor: [i32; 4] = [21, 22, 20, 23];\nlet pertama = sensor[0]; // indeks dimulai dari 0',
            caption: "Tuple boleh beda tipe; array semua elemennya sama tipe dan panjangnya tercatat di tipe.",
          },
          callout: {
            tone: "warning",
            title: "Indeks dimulai dari 0",
            body: "Elemen pertama array ada di indeks 0, bukan 1. Mengakses indeks di luar panjang array akan panic saat program berjalan.",
          },
        },
        {
          heading: "Type inference dan anotasi",
          paragraphs: [
            "Rust bisa menyimpulkan tipe dari nilai yang diberikan dan dari cara nilai itu dipakai. Karena itu let x = 5; biasanya cukup. Namun jika ada beberapa kemungkinan tipe yang tidak bisa dipastikan, atau saat kamu ingin kontrak yang tegas, tulislah anotasi.",
          ],
          code: {
            language: "rust",
            source:
              'let jumlah = 10;              // disimpulkan sebagai i32\nlet harga: u32 = 25000;      // anotasi eksplisit\nlet harga_diskon = harga as i64; // konversi antar tipe integer',
            caption: "Inferensi bekerja untuk kasus jelas; anotasi membuat niat eksplisit.",
          },
          callout: {
            tone: "note",
            title: "Tipe harus cocok",
            body: "Rust tidak otomatis mencampur dua tipe integer berbeda. i32 dan i64 bukan tipe yang sama, walaupun sama-sama angka.",
          },
        },
      ],
      glossary: [
        { term: "Binding", definition: "Nama yang menempel pada sebuah nilai, dibuat dengan let." },
        { term: "Immutable", definition: "Tidak bisa diubah setelah dibuat." },
        { term: "Mutable", definition: "Bisa diubah; di Rust ditandai dengan mut." },
        { term: "Shadowing", definition: "Membuat binding baru dengan nama sama sehingga binding lama tertutup." },
        { term: "Konstanta", definition: "Nilai tetap yang diketahui saat kompilasi, dibuat dengan const." },
        { term: "Integer", definition: "Bilangan bulat seperti i32 atau u32." },
        { term: "Float", definition: "Bilangan desimal seperti f64." },
        { term: "Boolean", definition: "Tipe dengan nilai true atau false." },
        { term: "Char", definition: "Satu karakter Unicode, ditulis dengan kutip tunggal." },
        { term: "String literal", definition: "Teks di antara kutip ganda, bertipe &str." },
        { term: "Tuple", definition: "Kumpulan nilai berpanjang tetap yang boleh berbeda tipe." },
        { term: "Array", definition: "Kumpulan nilai bertipe sama dengan panjang tetap." },
        { term: "Type inference", definition: "Kemampuan compiler menyimpulkan tipe dari konteks." },
        { term: "Anotasi tipe", definition: "Penulisan tipe secara eksplisit, misalnya let umur: u32 = 20." },
      ],
    },
    workedExample: {
      title: "Kartu data penjelajah",
      problem:
        "Kael perlu menyimpan data seorang penjelajah: umur 20, suhu tubuh 36.5, status aktif, inisial 'K', posisi (10, -3), dan empat nilai sensor. Tentukan tipe yang tepat lalu tulis binding-nya.",
      steps: [
        {
          subgoal: "Pilih tipe scalar",
          explanation:
            "Umur tidak pernah negatif dan kecil, jadi u32. Suhu tubuh butuh desimal, jadi f64. Status aktif cukup bool. Inisial satu karakter memakai char.",
          code: "let umur: u32 = 20;\nlet suhu: f64 = 36.5;\nlet aktif: bool = true;\nlet inisial: char = 'K';",
        },
        {
          subgoal: "Pilih tipe compound",
          explanation:
            "Posisi punya dua angka yang keduanya i32 dan maknanya berbeda (x dan y), jadi tuple. Empat nilai sensor bertipe sama dan jumlahnya tetap, jadi array [i32; 4].",
          code: "let posisi: (i32, i32) = (10, -3);\nlet sensor: [i32; 4] = [21, 22, 20, 23];",
        },
        {
          subgoal: "Akses nilainya",
          explanation:
            "Komponen tuple bisa diambil dengan .0 / .1 atau dipecah dengan destructuring. Elemen array diakses dengan indeks yang dimulai dari 0.",
          code: 'let (x, y) = posisi;\nprintln!("Posisi: ({}, {})", x, y);\nprintln!("Sensor pertama: {}", sensor[0]);',
        },
      ],
      pitfall: {
        title: "Mengira let selalu bisa diubah",
        explanation:
          "Tanpa mut, menulis skor = 11; setelah let skor = 10; adalah compile error. Ini disengaja: Rust membantumu mencegah perubahan yang tidak direncanakan.",
      },
    },
    activities: [
      {
        id: "m3-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: let vs let mut",
        prompt: "Apa perbedaan let dan let mut?",
        xp: 0,
        options: [
          "let membuat binding immutable; let mut membuat binding yang nilainya boleh diubah",
          "let dan let mut sama saja",
          "let mut sama persis dengan const",
          "let hanya untuk angka; let mut hanya untuk teks",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. mut berarti mutable: nilainya boleh diubah.",
          "Ada perbedaan penting: tanpa mut nilainya tidak bisa diubah.",
          "const adalah konstanta saat kompilasi dan tidak bisa memakai mut.",
          "Keduanya bisa dipakai untuk berbagai tipe data.",
        ],
        explanation:
          "Binding di Rust immutable secara default. Menambahkan mut mengizinkan nilainya diubah, sementara tipenya tetap.",
      },
      {
        id: "m3-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: shadowing",
        prompt: "Kode berikut berhasil dikompilasi. Angka berapa yang dicetak?",
        xp: 10,
        language: "rust",
        code: 'fn main() {\n    let x = 5;\n    let x = x + 3;\n    println!("{}", x);\n}',
        requireReason: true,
        options: ["8", "5", "3", "Gagal dikompilasi karena x dideklarasikan dua kali"],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Binding kedua menutupi yang pertama dan bernilai 5 + 3 = 8.",
          "5 adalah nilai binding pertama, yang sudah tertutup sebelum println!.",
          "3 hanya angka yang ditambahkan, bukan hasil akhirnya.",
          "Deklarasi ulang dengan let adalah shadowing yang sah di Rust.",
        ],
        explanation:
          "Baris let x = x + 3; membuat binding baru yang memakai nilai x lama (5) lalu menambahkan 3. Binding baru bernilai 8 dan dipakai oleh println!.",
      },
      {
        id: "m3-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Memilih tipe yang tepat",
        prompt: "Nilai mana yang paling tepat disimpan sebagai f64?",
        xp: 12,
        options: [
          "Jumlah siswa di kelas (25)",
          "Suhu tubuh (36.5)",
          "Status lampu menyala (true)",
          "Inisial nama ('K')",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Jumlah siswa adalah bilangan bulat, cocok dengan u32.",
          "Tepat. Suhu tubuh punya nilai desimal, jadi f64.",
          "Status menyala/tidak adalah boolean.",
          "Satu huruf adalah char.",
        ],
        explanation: "f64 dipakai untuk nilai desimal seperti suhu. Pilihan tipe sebaiknya mengikuti makna data.",
      },
      {
        id: "m3-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: binding mutable",
        prompt:
          "Lengkapi fungsi langkah_setelah_tiga. Buat binding mutable bernama langkah bernilai 0 bertipe u32, tambahkan 1 sebanyak tiga kali, lalu kembalikan nilainya.",
        xp: 15,
        starterCode:
          "fn langkah_setelah_tiga() -> u32 {\n    // TODO: buat binding mutable `langkah` bernilai 0,\n    // tambahkan 1 sebanyak tiga kali, lalu kembalikan nilainya.\n    0\n}",
        publicExamples: ["langkah_setelah_tiga() == 3"],
        hiddenTests:
          "#[test]\nfn case_1() {\n    let hasil: u32 = langkah_setelah_tiga();\n    assert_eq!(hasil, 3);\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(langkah_setelah_tiga(), 3);\n}",
        hints: [
          "Kamu perlu binding yang nilainya bisa diubah: gunakan let mut.",
          "Tulis: let mut langkah: u32 = 0;",
          "Tambahkan langkah = langkah + 1; (atau langkah += 1;) tiga kali sebelum mengembalikan langkah.",
          "Jangan menaruh titik koma setelah kata langkah di baris terakhir, karena nilainya harus dikembalikan sebagai ekspresi.",
        ],
        workedSolution:
          "fn langkah_setelah_tiga() -> u32 {\n    let mut langkah: u32 = 0;\n    langkah = langkah + 1;\n    langkah = langkah + 1;\n    langkah = langkah + 1;\n    langkah\n}",
      },
      {
        id: "m3-modify-1",
        kind: "code-test",
        stage: "modify",
        title: "Code lab: perbaiki luas persegi",
        prompt:
          "Fungsi hitung_luas_persegi seharusnya mengembalikan luas persegi dengan panjang sisi sesuai parameter. Saat ini ada baris yang mengubah nilai sisi sebelum dihitung. Perbaiki fungsi tersebut.",
        xp: 20,
        starterCode:
          "fn hitung_luas_persegi(sisi: u32) -> u32 {\n    let sisi = sisi + 2;\n    sisi * sisi\n}",
        publicExamples: [
          "hitung_luas_persegi(3) == 9",
          "hitung_luas_persegi(0) == 0",
          "hitung_luas_persegi(10) == 100",
        ],
        hiddenTests:
          "#[test]\nfn case_1() {\n    assert_eq!(hitung_luas_persegi(3), 9);\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(hitung_luas_persegi(0), 0);\n}\n\n#[test]\nfn case_3() {\n    assert_eq!(hitung_luas_persegi(10), 100);\n}\n\n#[test]\nfn case_4() {\n    assert_eq!(hitung_luas_persegi(7), 49);\n}",
        hints: [
          "Perhatikan baris let sisi = sisi + 2;. Apakah sisi yang dipakai untuk menghitung luas masih sisi asli?",
          "Hapus atau ubah baris yang menambahkan 2 pada sisi.",
          "Cukup kembalikan sisi * sisi tanpa mengubah nilai sisi.",
          "Isi fungsi yang benar hanya satu baris: sisi * sisi",
        ],
        workedSolution: "fn hitung_luas_persegi(sisi: u32) -> u32 {\n    sisi * sisi\n}",
      },
      {
        id: "m3-make-1",
        kind: "quiz",
        stage: "make",
        title: "Array atau tuple?",
        prompt:
          "Kamu menyimpan 4 hasil sensor yang selalu berjumlah 4 dan semuanya bertipe i32. Tipe mana yang paling tepat?",
        xp: 15,
        options: ["(i32, i32, i32, i32)", "[i32; 4]", "String", "(i32, f64, bool, char)"],
        correctIndex: 1,
        optionFeedback: [
          "Tuple bisa menampung 4 i32, tetapi array lebih tepat untuk kumpulan elemen sejenis yang diakses dengan indeks.",
          "Tepat. Array [i32; 4] menyimpan 4 nilai i32 dan panjangnya bagian dari tipe.",
          "String menyimpan teks, bukan kumpulan angka.",
          "Tuple ini untuk tipe yang berbeda-beda, bukan 4 angka.",
        ],
        explanation:
          "Array dipakai saat jumlah elemen tetap dan semua bertipe sama. Tuple lebih cocok untuk menggabungkan nilai yang makna dan tipenya berbeda.",
      },
      {
        id: "m3-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: koordinat",
        prompt:
          "Lengkapi fungsi jumlahkan_koordinat yang menerima tuple (i32, i32) dan mengembalikan jumlah kedua komponennya.",
        xp: 25,
        starterCode:
          "fn jumlahkan_koordinat(titik: (i32, i32)) -> i32 {\n    // TODO: kembalikan jumlah kedua komponen tuple\n    0\n}",
        publicExamples: ["jumlahkan_koordinat((2, 3)) == 5", "jumlahkan_koordinat((-1, 4)) == 3"],
        hiddenTests:
          "#[test]\nfn case_1() {\n    assert_eq!(jumlahkan_koordinat((2, 3)), 5);\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(jumlahkan_koordinat((-1, 4)), 3);\n}\n\n#[test]\nfn case_3() {\n    assert_eq!(jumlahkan_koordinat((0, 0)), 0);\n}\n\n#[test]\nfn case_4() {\n    assert_eq!(jumlahkan_koordinat((-5, -7)), -12);\n}",
        hints: [
          "Kamu bisa mengakses komponen tuple dengan titik dan nomor: titik.0 dan titik.1.",
          "Alternatifnya, pecah tuple dengan let (x, y) = titik; lalu gunakan x dan y.",
          "Kembalikan penjumlahan kedua komponen sebagai ekspresi terakhir tanpa titik koma.",
          "Solusi: let (x, y) = titik; x + y",
        ],
        workedSolution: "fn jumlahkan_koordinat(titik: (i32, i32)) -> i32 {\n    let (x, y) = titik;\n    x + y\n}",
      },
      {
        id: "m3-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Tuple dan array",
        prompt: "Angka berapa yang dicetak program berikut?",
        xp: 30,
        language: "rust",
        code: 'fn main() {\n    let (a, b) = (2, 5);\n    let data = [10, 20, 30];\n    println!("{}", a * b + data[1]);\n}',
        requireReason: true,
        options: ["30", "25", "40", "Gagal dikompilasi: indeks array dimulai dari 1"],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. a * b = 10 dan data[1] = 20, totalnya 30.",
          "25 akan muncul jika data[1] dianggap 15 atau salah hitung.",
          "40 akan muncul jika data[1] dianggap 30 (itu data[2]).",
          "Indeks array Rust dimulai dari 0, dan itu legal.",
        ],
        explanation:
          "Destructuring memberi a = 2 dan b = 5. Indeks array dimulai dari 0, jadi data[1] = 20. Hasilnya 2 * 5 + 20 = 30.",
      },
      {
        id: "m3-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Shadowing vs mut",
        prompt: "Pernyataan mana yang paling tepat tentang shadowing?",
        xp: 30,
        options: [
          "Shadowing membuat binding baru dengan nama sama; binding lama tidak bisa diakses lewat nama itu di scope tersebut.",
          "Shadowing hanya bisa dilakukan pada binding mutable.",
          "Shadowing mengubah nilai binding yang sama, termasuk mengubah tipenya.",
          "let mut dan shadowing adalah hal yang sama persis.",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Shadowing adalah binding baru yang menutupi binding lama.",
          "Binding immutable pun bisa di-shadow dengan let.",
          "Justru karena binding-nya baru, tipenya boleh berubah; binding lama tidak diubah.",
          "let mut mengubah nilai binding yang sama; shadowing membuat binding baru.",
        ],
        explanation:
          "Shadowing membuat binding baru dengan nama yang sama. Karena binding-nya baru, tipenya boleh berbeda dan ia kembali immutable kecuali ditulis mut.",
      },
    ],
    reflection: {
      prompt:
        "Kapan kamu akan memilih let mut, kapan memilih shadowing, dan kapan memilih const? Jelaskan dengan satu contoh untuk masing-masing.",
      placeholder: "Tuliskan alasanmu memilih salah satu...",
      minLength: 40,
    },
    reviews: [
      {
        conceptId: "m3.bindings",
        label: "Shadowing",
        activity: {
          id: "review-m3-shadowing",
          kind: "quiz",
          stage: "review",
          title: "Review · Shadowing",
          prompt: "Apa hasil kode ini? let x = 2; let x = x * 4; println!(\"{}\", x);",
          xp: 6,
          options: ["8", "2", "4", "Gagal dikompilasi"],
          correctIndex: 0,
          optionFeedback: [
            "Tepat. Binding baru bernilai 2 * 4 = 8.",
            "2 adalah nilai binding lama yang tertutup.",
            "4 hanya pengalinya.",
            "Shadowing dengan let adalah hal yang sah.",
          ],
          explanation: "Binding baru memakai nilai x lama (2) lalu mengalikannya dengan 4, menghasilkan 8.",
        },
      },
      {
        conceptId: "m3.inference",
        label: "Konstanta dan tipe",
        activity: {
          id: "review-m3-konstanta",
          kind: "quiz",
          stage: "review",
          title: "Review · Konstanta",
          prompt: "Manakah deklarasi konstanta yang valid di Rust?",
          xp: 6,
          options: [
            "const BATAS: u32 = 100;",
            "const BATAS = 100;",
            "let const BATAS: u32 = 100;",
            "const mut BATAS: u32 = 100;",
          ],
          correctIndex: 0,
          optionFeedback: [
            "Tepat. const wajib menuliskan tipe dan tidak memakai mut.",
            "const wajib menuliskan tipe secara eksplisit.",
            "const bukan bagian dari let.",
            "Konstanta tidak bisa mutable.",
          ],
          explanation: "Konstanta ditulis dengan const NAMA: TIPE = NILAI; dan tidak bisa memakai mut.",
        },
      },
    ],
  }),
];
