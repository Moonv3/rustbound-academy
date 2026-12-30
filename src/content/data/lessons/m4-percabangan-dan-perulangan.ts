import { lessonSchema, type Lesson } from "../../schema";

export const m4PercabanganLessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m4-percabangan-dan-perulangan",
    moduleId: "M4",
    version: 1,
    order: 1,
    title: "Percabangan dan Perulangan",
    subtitle: "if/else, loop, while, for, break, dan continue",
    estimatedMinutes: 35,
    objectives: [
      { id: "m4.branch", text: "Menggunakan if/else sebagai expression untuk memilih jalur." },
      { id: "m4.loops", text: "Menulis loop, while, dan for dengan kondisi berhenti yang benar." },
      { id: "m4.loop-control", text: "Menggunakan break dan continue secara tepat." },
      { id: "m4.infinite-loop", text: "Mengenali risiko infinite loop dan cara menghindarinya." },
    ],
    prerequisites: ["m1.kontrol", "m3.operators"],
    story: {
      arcTitle: "Paths and Spellcraft",
      panels: [
        {
          id: "m4-p1",
          title: "Tiga Cabang di Hutan Batu",
          visual: "path",
          caption:
            "Di depan Kael ada percabangan jalan. Ia harus memilih satu jalur berdasarkan tanda yang dilihatnya—bukan berdasarkan tebakan.",
          alt: "Ilustrasi percabangan tiga jalur batu dengan tanda panah bercahaya.",
          dialogue: [
            {
              speaker: "Mentor Sera",
              text: "if hanya mau menerima kondisi yang bernilai benar atau salah. Bukan angka, bukan tebakan. Kalau kondisinya benar, jalur pertama diambil; kalau tidak, jalur else.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Jadi 'kalau hujan maka bawa mantel' itu if?",
              side: "right",
            },
            {
              speaker: "Mentor Sera",
              text: "Tepat. Dan mantelnya bisa jadi nilai—kita akan lihat if juga bisa menghasilkan nilai.",
              side: "left",
            },
          ],
        },
        {
          id: "m4-p2",
          title: "Tangga Tak Berujung",
          visual: "spark",
          caption:
            "Kael berdiri di depan tangga berulang. Setiap putaran, lentera di dinding menyala satu per satu. Tangga berhenti ketika lentera terakhir menyala.",
          alt: "Ilustrasi tangga berulang dengan lentera menyala di setiap tingkat.",
          dialogue: [
            {
              speaker: "Mentor Sera",
              text: "Setiap perulangan butuh kondisi berhenti yang jelas. Kalau variabel yang dicek tidak pernah berubah, kau akan menaiki tangga itu selamanya.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "if/else: memilih jalur",
          paragraphs: [
            "if mengevaluasi sebuah kondisi yang harus bertipe bool. Jika true, blok pertama dijalankan; jika false, blok else (jika ada) yang dijalankan. Rangkaian else if dipakai untuk banyak pilihan yang saling eksklusif dan diperiksa dari atas ke bawah.",
            "Rust tidak memiliki konsep 'truthy' seperti beberapa bahasa lain. Angka atau string tidak otomatis dianggap benar/salah; kamu harus menulis perbandingan yang menghasilkan bool.",
          ],
          code: {
            language: "rust",
            source:
              'let suhu = 20;\nif suhu < 15 {\n    println!("dingin");\n} else if suhu <= 28 {\n    println!("nyaman");\n} else {\n    println!("panas");\n}\n\nlet umur = 20;\nlet kategori = if umur >= 18 { "dewasa" } else { "anak" }; // if sebagai expression',
            caption: "if/else if/else, dan if yang menghasilkan nilai.",
          },
          callout: {
            tone: "tip",
            title: "if sebagai expression",
            body: "Karena if menghasilkan nilai, semua cabangnya harus bertipe sama. Ini berguna untuk memilih nilai secara ringkas: let kategori = if umur >= 18 { \"dewasa\" } else { \"anak\" };",
          },
        },
        {
          heading: "loop, while, dan for",
          paragraphs: [
            "Ada tiga bentuk perulangan utama di Rust. Pilih yang paling menggambarkan alasan berhentinya.",
          ],
          bullets: [
            "loop — mengulang terus-menerus tanpa kondisi bawaan. Berhenti hanya jika ada break (atau panic/return). Cocok untuk 'ulangi sampai sesuatu terjadi'.",
            "while — memeriksa kondisi sebelum setiap putaran; berhenti ketika kondisi bernilai false. Cocok saat jumlah putaran bergantung pada keadaan.",
            "for — mengulang setiap nilai dalam sebuah range atau koleksi. Cocok saat jumlah putaran diketahui atau sedang menelusuri data.",
          ],
          code: {
            language: "rust",
            source:
              '// while: jalan selama kondisi benar\nlet mut i = 1;\nwhile i <= 3 {\n    println!("putaran {}", i);\n    i += 1;\n}\n\n// for: 1..=4 berarti 1, 2, 3, 4 (inklusif)\nfor i in 1..=4 {\n    println!("nilai {}", i);\n}\n\n// 1..4 berarti 1, 2, 3 (tanpa 4)\nfor i in 1..4 {\n    print!("{} ", i);\n}',
            caption: "while memakai kondisi; for menelusuri range.",
          },
        },
        {
          heading: "break dan continue",
          paragraphs: [
            "break menghentikan perulangan sepenuhnya dan keluar dari loop. continue melewati sisa tubuh loop pada putaran saat ini, lalu langsung melanjutkan ke putaran berikutnya. Keduanya hanya berlaku di dalam loop terdekat.",
          ],
          code: {
            language: "rust",
            source:
              'for i in 1..=10 {\n    if i > 6 {\n        break;      // berhenti sebelum 7\n    }\n    if i % 2 != 0 {\n        continue;   // lewati angka ganjil\n    }\n    println!("{}", i); // mencetak 2, 4, 6\n}',
            caption: "continue melewati putaran, break menghentikan loop.",
          },
        },
        {
          heading: "Mewaspadai infinite loop",
          paragraphs: [
            "Infinite loop terjadi ketika kondisi loop tidak pernah menjadi false. Penyebab paling umum: variabel yang dipakai di kondisi tidak pernah diubah di dalam loop, atau perubahan terjadi di cabang yang tidak pernah dijalankan.",
            "Sebelum menjalankan loop, tanyakan: variabel apa yang membuat loop berhenti, dan di baris mana variabel itu berubah? Saat menguji, mulai dari input kecil agar loop yang salah cepat terlihat.",
          ],
          code: {
            language: "rust",
            source:
              'let mut i = 0;\nwhile i < 3 {\n    println!("{}", i);\n    i += 1;   // tanpa baris ini, i selalu 0 dan loop tak berujung\n}',
            caption: "Loop yang benar mengubah variabel kondisi di dalam tubuhnya.",
          },
          callout: {
            tone: "warning",
            title: "Jangan menghapus baris pengubah kondisi",
            body: "Saat merapikan kode, baris seperti i += 1; mudah terhapus tanpa sengaja. Selalu uji loop dengan jumlah putaran kecil.",
          },
        },
      ],
      glossary: [
        { term: "Kondisi", definition: "Ekspresi yang menghasilkan bool untuk memilih jalur atau melanjutkan loop." },
        { term: "Branch", definition: "Cabang eksekusi yang dipilih berdasarkan kondisi." },
        { term: "if expression", definition: "if yang menghasilkan nilai sehingga bisa dipakai di let." },
        { term: "loop", definition: "Perulangan tanpa kondisi bawaan; berhenti lewat break." },
        { term: "while", definition: "Perulangan yang memeriksa kondisi sebelum setiap putaran." },
        { term: "for", definition: "Perulangan yang menelusuri range atau koleksi." },
        { term: "Range", definition: "Rentang nilai seperti 1..=4 (inklusif) atau 1..4 (tanpa batas atas)." },
        { term: "break", definition: "Menghentikan perulangan sepenuhnya." },
        { term: "continue", definition: "Melewati sisa putaran saat ini dan lanjut ke putaran berikutnya." },
        { term: "Infinite loop", definition: "Perulangan yang kondisinya tidak pernah berhenti." },
      ],
    },
    workedExample: {
      title: "Menghitung total belanja dengan while dan for",
      problem:
        "Kael punya daftar harga [12000, 8000, 15000]. Ia ingin menjumlahkan total belanja dan menghitung berapa barang yang harganya di atas 10000.",
      steps: [
        {
          subgoal: "Siapkan variabel yang berubah",
          explanation: "Total dan penghitung barang mahal dimulai dari 0 dan akan diubah di dalam loop.",
          code: "let harga = [12000, 8000, 15000];\nlet mut total = 0;\nlet mut mahal = 0;",
        },
        {
          subgoal: "Telusuri dengan for",
          explanation: "for menelusuri setiap elemen array tanpa kita perlu mengurus indeks secara manual.",
          code: "for h in harga {\n    total += h;\n    if h > 10000 {\n        mahal += 1;\n    }\n}",
        },
        {
          subgoal: "Amati hasil",
          explanation: "Total menjadi 35000 dan mahal menjadi 2 (12000 dan 15000). Kondisi berhenti sudah pasti karena for menelusuri seluruh elemen.",
          code: 'println!("Total: {}, Mahal: {}", total, mahal);\n// Total: 35000, Mahal: 2',
        },
      ],
      pitfall: {
        title: "Lupa mengubah variabel kondisi pada while",
        explanation:
          "Pada while i < harga.len(), jika i tidak pernah ditambah di dalam loop, kondisi selalu benar. Pada for, pengulangan dikelola otomatis sehingga risiko ini lebih kecil.",
      },
    },
    activities: [
      {
        id: "m4-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: kapan while berhenti?",
        prompt: "Kapan perulangan while berhenti?",
        xp: 0,
        options: [
          "Selalu setelah satu putaran",
          "Ketika kondisinya bernilai false; kondisi diperiksa sebelum setiap putaran",
          "Setelah 10 putaran",
          "Ketika program selesai",
        ],
        correctIndex: 1,
        optionFeedback: [
          "while bisa berjalan berkali-kali; itu tugas break atau kondisi.",
          "Tepat. Jika kondisi false sejak awal, tubuh loop bahkan tidak dijalankan sama sekali.",
          "Tidak ada batas 10 bawaan.",
          "Jika tidak pernah berhenti, program menggantung di loop itu.",
        ],
        explanation: "while memeriksa kondisi sebelum setiap putaran. Selama true ia mengulang; begitu false ia berhenti.",
      },
      {
        id: "m4-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: jumlah genap",
        prompt: "Angka berapa yang dicetak program ini?",
        xp: 10,
        language: "rust",
        code: 'fn main() {\n    let mut hitung = 0;\n    for i in 1..=4 {\n        if i % 2 == 0 {\n            hitung += i;\n        }\n    }\n    println!("{}", hitung);\n}',
        requireReason: true,
        options: ["6", "4", "10", "24"],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. 1..=4 berarti 1, 2, 3, 4; angka genapnya 2 dan 4; jumlahnya 6.",
          "4 hanya angka genap terakhir.",
          "10 adalah jumlah 1 + 2 + 3 + 4 tanpa menyaring.",
          "24 adalah hasil kali 1 * 2 * 3 * 4.",
        ],
        explanation:
          "Range 1..=4 inklusif berisi 1, 2, 3, 4. Hanya 2 dan 4 yang genap, sehingga hitung = 2 + 4 = 6.",
      },
      {
        id: "m4-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "loop vs while",
        prompt: "Apa perbedaan mendasar antara loop dan while?",
        xp: 12,
        options: [
          "loop mengulang tanpa kondisi bawaan sehingga butuh break; while memeriksa kondisi sebelum setiap putaran",
          "loop hanya untuk angka; while hanya untuk teks",
          "while selalu berjalan minimal sekali; loop tidak pernah berhenti",
          "Keduanya identik, hanya nama berbeda",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. loop = ulangi sampai ada break; while = ulangi selama kondisi true.",
          "Keduanya tidak dibatasi jenis data tertentu.",
          "while bisa berjalan nol kali jika kondisi awalnya false.",
          "Cara berhentinya berbeda.",
        ],
        explanation:
          "loop sengaja dibuat tanpa kondisi; kamu yang harus menyediakan break. while memeriksa kondisi bool sebelum setiap putaran.",
      },
      {
        id: "m4-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: klasifikasi suhu",
        prompt:
          "Lengkapi fungsi klasifikasi_suhu. Kembalikan \"dingin\" jika suhu < 15, \"nyaman\" jika 15 sampai 28 (termasuk keduanya), dan \"panas\" jika lebih dari 28.",
        xp: 15,
        starterCode:
          'fn klasifikasi_suhu(suhu: i32) -> &\'static str {\n    // TODO: gunakan if / else if / else\n    ""\n}',
        publicExamples: [
          'klasifikasi_suhu(20) == "nyaman"',
          'klasifikasi_suhu(10) == "dingin"',
          'klasifikasi_suhu(30) == "panas"',
        ],
        hiddenTests:
          '#[test]\nfn case_1() {\n    assert_eq!(klasifikasi_suhu(-5), "dingin");\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(klasifikasi_suhu(14), "dingin");\n}\n\n#[test]\nfn case_3() {\n    assert_eq!(klasifikasi_suhu(15), "nyaman");\n}\n\n#[test]\nfn case_4() {\n    assert_eq!(klasifikasi_suhu(28), "nyaman");\n}\n\n#[test]\nfn case_5() {\n    assert_eq!(klasifikasi_suhu(29), "panas");\n}\n\n#[test]\nfn case_6() {\n    assert_eq!(klasifikasi_suhu(100), "panas");\n}',
        hints: [
          "Periksa dari kasus paling kecil: if suhu < 15, lalu else if suhu <= 28, lalu else.",
          "Hati-hati dengan batas: 15 dan 28 harus termasuk nyaman.",
          "Struktur: if suhu < 15 { \"dingin\" } else if suhu <= 28 { \"nyaman\" } else { \"panas\" }",
          "Karena if dipakai sebagai ekspresi terakhir fungsi, jangan tambahkan titik koma setelah kurung kurawal penutup.",
        ],
        workedSolution:
          'fn klasifikasi_suhu(suhu: i32) -> &\'static str {\n    if suhu < 15 {\n        "dingin"\n    } else if suhu <= 28 {\n        "nyaman"\n    } else {\n        "panas"\n    }\n}',
      },
      {
        id: "m4-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Kondisi harus bool",
        prompt:
          "Apa yang terjadi saat mengompilasi kode ini? let umur = 20; if umur { println!(\"dewasa\"); }",
        xp: 12,
        options: [
          "Mencetak 'dewasa'",
          "Gagal compile: kondisi if harus bertipe bool, ditemukan integer",
          "Mencetak 'dewasa' dua kali",
          "Program berjalan tanpa mencetak apa pun",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Rust tidak menganggap angka bukan nol sebagai true.",
          "Tepat. Kamu harus menulis perbandingan yang menghasilkan bool, misalnya umur >= 18.",
          "Kompilasi gagal sebelum program berjalan.",
          "Kompilasi gagal sebelum program berjalan.",
        ],
        explanation:
          "Rust tidak memiliki nilai truthy. Tulis kondisi yang jelas: if umur >= 18 { ... }.",
      },
      {
        id: "m4-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: jumlah bilangan genap",
        prompt:
          "Lengkapi fungsi jumlah_genap yang mengembalikan jumlah semua bilangan genap dari 1 sampai n (termasuk n). Contoh: n = 5 menghasilkan 2 + 4 = 6; n = 1 menghasilkan 0.",
        xp: 30,
        starterCode:
          "fn jumlah_genap(n: u32) -> u32 {\n    // TODO: gunakan for atau while untuk menjumlahkan bilangan genap 1..=n\n    0\n}",
        publicExamples: ["jumlah_genap(5) == 6", "jumlah_genap(10) == 30"],
        hiddenTests:
          "#[test]\nfn case_1() {\n    assert_eq!(jumlah_genap(1), 0);\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(jumlah_genap(2), 2);\n}\n\n#[test]\nfn case_3() {\n    assert_eq!(jumlah_genap(5), 6);\n}\n\n#[test]\nfn case_4() {\n    assert_eq!(jumlah_genap(10), 30);\n}\n\n#[test]\nfn case_5() {\n    assert_eq!(jumlah_genap(0), 0);\n}",
        hints: [
          "Siapkan binding mutable total = 0, lalu telusuri angka 1..=n dengan for.",
          "Di dalam loop, periksa apakah angka genap dengan i % 2 == 0.",
          "Jika genap, tambahkan i ke total; jika tidak, biarkan.",
          "Setelah loop selesai, kembalikan total. Untuk n = 0, range 1..=0 kosong sehingga total tetap 0.",
        ],
        workedSolution:
          "fn jumlah_genap(n: u32) -> u32 {\n    let mut total = 0;\n    for i in 1..=n {\n        if i % 2 == 0 {\n            total += i;\n        }\n    }\n    total\n}",
      },
      {
        id: "m4-make-1",
        kind: "quiz",
        stage: "make",
        title: "Break atau continue?",
        prompt:
          "Di dalam sebuah for, kamu ingin melewati angka ganjil dan hanya memproses angka genap. Perintah apa yang kamu pakai saat angkanya ganjil?",
        xp: 15,
        options: ["break", "continue", "return", "loop"],
        correctIndex: 1,
        optionFeedback: [
          "break akan menghentikan seluruh perulangan, bukan hanya melewati satu angka.",
          "Tepat. continue melewati sisa putaran saat ini lalu lanjut ke angka berikutnya.",
          "return keluar dari fungsi sepenuhnya, bukan sekadar melewati satu putaran.",
          "loop adalah bentuk perulangan, bukan perintah lompat.",
        ],
        explanation:
          "continue dipakai untuk melewati sisa tubuh loop pada putaran saat ini dan melanjutkan ke putaran berikutnya.",
      },
      {
        id: "m4-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Trace while",
        prompt: "Berapa nilai langkah yang dicetak program berikut?",
        xp: 30,
        language: "rust",
        code: 'fn main() {\n    let mut n: u32 = 10;\n    let mut langkah = 0;\n    while n > 1 {\n        if n % 2 == 0 {\n            n = n / 2;\n        } else {\n            n = n * 3 + 1;\n        }\n        langkah += 1;\n    }\n    println!("{}", langkah);\n}',
        requireReason: true,
        options: ["6", "5", "7", "Loop tidak pernah berhenti"],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Urutan n: 10 → 5 → 16 → 8 → 4 → 2 → 1, yaitu 6 langkah.",
          "5 langkah berarti berhenti di n = 2, padahal kondisi n > 1 masih benar.",
          "7 langkah terlalu banyak; loop berhenti saat n = 1.",
          "n terus berubah dan mencapai 1, sehingga loop berhenti.",
        ],
        explanation:
          "n = 10 → 5 (1) → 16 (2) → 8 (3) → 4 (4) → 2 (5) → 1 (6). Saat n = 1, kondisi n > 1 false dan loop berhenti. langkah = 6.",
      },
      {
        id: "m4-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Infinite loop",
        prompt:
          "Mengapa potongan kode ini tidak pernah berhenti? let mut i = 0; while i < 3 { println!(\"{}\", i); }",
        xp: 30,
        options: [
          "Karena i tidak pernah diubah, sehingga kondisi i < 3 selalu true",
          "Karena println! tidak boleh berada di dalam while",
          "Karena while tidak memiliki kurung kurawal penutup",
          "Karena i seharusnya bertipe i64",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Tanpa i += 1; (atau perubahan lain), i selalu 0 dan kondisi selalu benar.",
          "println! boleh berada di dalam while.",
          "Kurung kurawal penutup ada di akhir baris; sintaksnya valid.",
          "i32 sudah cukup untuk angka kecil; masalahnya bukan tipe.",
        ],
        explanation:
          "Loop hanya berhenti jika kondisi menjadi false. Karena i tidak pernah berubah dari 0, i < 3 selalu benar. Tambahkan i += 1; di dalam loop.",
      },
    ],
    reflection: {
      prompt:
        "Kapan kamu akan memilih for, kapan while, dan kapan loop? Jelaskan satu pengalaman saat tracing loop membantumu menemukan kesalahan.",
      placeholder: "Tuliskan alasan memilih jenis perulangan...",
      minLength: 40,
    },
    reviews: [
      {
        conceptId: "m4.loops",
        label: "Range pada for",
        activity: {
          id: "review-m4-range",
          kind: "prediction",
          stage: "review",
          title: "Review · Range eksklusif",
          prompt: "Apa output dari potongan program ini?",
          xp: 6,
          language: "rust",
          code: 'for i in 0..3 {\n    print!("{} ", i);\n}',
          requireReason: false,
          options: ["0 1 2 ", "0 1 2 3 ", "1 2 3 ", "0 1 2 3"],
          correctIndex: 0,
          optionFeedback: [
            "Tepat. 0..3 berarti 0, 1, 2 (tanpa 3).",
            "3 tidak termasuk karena range ini eksklusif di batas atas.",
            "Range dimulai dari 0, bukan 1.",
            "Batas atas 3 tidak termasuk.",
          ],
          explanation: "Range a..b tidak menyertakan b. Jadi 0..3 berisi 0, 1, 2.",
        },
      },
      {
        conceptId: "m4.branch",
        label: "if sebagai expression",
        activity: {
          id: "review-m4-branch",
          kind: "quiz",
          stage: "review",
          title: "Review · if expression",
          prompt: "Berapa nilai x setelah kode ini? let x = if 3 > 5 { 1 } else { 2 };",
          xp: 6,
          options: ["1", "2", "3", "Gagal compile"],
          correctIndex: 1,
          optionFeedback: [
            "Cabang pertama hanya dipilih jika 3 > 5 bernilai true.",
            "Tepat. 3 > 5 bernilai false, jadi cabang else menghasilkan 2.",
            "3 adalah bagian dari kondisi, bukan nilai hasil.",
            "Kedua cabang bertipe integer, jadi kode valid.",
          ],
          explanation: "Kondisi 3 > 5 false, sehingga if menghasilkan nilai dari cabang else, yaitu 2.",
        },
      },
    ],
  }),
];
