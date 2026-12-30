import { lessonSchema, type Lesson } from "../../schema";

export const m3EkspresiLessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m3-ekspresi-dan-operator",
    moduleId: "M3",
    version: 1,
    order: 2,
    title: "Ekspresi, Operator, dan Kalkulator Pertama",
    subtitle: "Expression vs statement, operator, integer division, dan format output",
    estimatedMinutes: 35,
    objectives: [
      { id: "m3.expressions", text: "Membedakan expression dan statement serta memahami nilai blok." },
      { id: "m3.operators", text: "Mengevaluasi operator aritmetika, perbandingan, dan logika." },
      { id: "m3.numeric-types", text: "Menangani ketidakcocokan tipe angka dan konversi dengan as secara hati-hati." },
      { id: "m3.formatting", text: "Menampilkan hasil dengan println! dan placeholder format." },
    ],
    prerequisites: ["m3.bindings", "m3.scalar", "m3.compound"],
    story: {
      arcTitle: "The Elements of Data",
      panels: [
        {
          id: "m3e-p1",
          title: "Dua Timbangan di Ruang Ramuan",
          visual: "scroll",
          caption:
            "Mentor Sera menimbang dua ramuan: satu dengan bilangan bulat, satu dengan bilangan desimal. Timbangan menunjukkan hasil yang berbeda untuk pembagian yang sama.",
          alt: "Ilustrasi dua timbangan dengan angka 7 dibagi 2 menghasilkan 3 dan 3.5.",
          dialogue: [
            {
              speaker: "Mentor Sera",
              text: "Tujuh dibagi dua itu berapa?",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Tiga setengah... tapi kalau tipenya bilangan bulat, hasilnya tiga? Aneh.",
              side: "right",
            },
            {
              speaker: "Mentor Sera",
              text: "Itulah integer division. Compiler tidak mengira-ngira. Kalau kamu ingin hasil desimal, pakai tipe desimal sejak awal.",
              side: "left",
            },
          ],
        },
        {
          id: "m3e-p2",
          title: "Mantra Kalkulator Diskon",
          visual: "spark",
          caption:
            "Dengan beberapa operator, Kael berhasil menghitung harga setelah diskon untuk timbangan ramuan.",
          alt: "Ilustrasi percikan cahaya membentuk simbol tambah, kali, dan persen.",
          dialogue: [
            {
              speaker: "Kael",
              text: "Jadi harga dikali persen dulu, dibagi 100, baru dikurangkan dari harga?",
              side: "right",
            },
            {
              speaker: "Mentor Sera",
              text: "Tepat. Perhatikan urutan operasinya, dan jangan lupa uji harga 0 serta diskon 100%.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Expression menghasilkan nilai, statement melakukan aksi",
          paragraphs: [
            "Expression adalah potongan kode yang menghasilkan sebuah nilai. Contohnya 5 + 3, nama variabel, pemanggilan fungsi, dan blok yang nilai terakhirnya ditulis tanpa titik koma. Statement adalah instruksi yang menjalankan aksi dan umumnya diakhiri titik koma, seperti let x = 5;.",
            "Blok { ... } juga bisa menjadi expression. Nilai blok adalah nilai ekspresi terakhir di dalamnya—asalkan ekspresi itu tidak diakhiri titik koma. Kalau diberi titik koma, nilainya menjadi ().",
          ],
          code: {
            language: "rust",
            source:
              'let x = 5;                        // statement\nlet y = 5 + 3;                    // 5 + 3 adalah expression\nlet z = {\n    let a = 2;\n    a * 3                         // tanpa titik koma: block bernilai 6\n};                                // z = 6',
            caption: "Statement mengakhiri baris dengan titik koma; expression terakhir blok menjadi nilainya.",
          },
          callout: {
            tone: "note",
            title: "if juga expression",
            body: "Di Rust, if dan match menghasilkan nilai. Karena itu nanti kita bisa menulis let hasil = if kondisi { 1 } else { 2 };. Konsep ini akan sering muncul mulai M4.",
          },
        },
        {
          heading: "Operator aritmetika dan integer division",
          paragraphs: [
            "Operator aritmetika dasar adalah + (tambah), - (kurang), * (kali), / (bagi), dan % (modulo, sisa bagi). Perkalian, pembagian, dan modulo dikerjakan sebelum penjumlahan dan pengurangan. Gunakan tanda kurung jika ingin menentukan urutan sendiri.",
            "Pembagian dua bilangan bulat selalu menghasilkan bilangan bulat: bagian pecahannya dibuang, bukan dibulatkan. Untuk hasil desimal, minimal satu operand harus bertipe float.",
          ],
          code: {
            language: "rust",
            source:
              'let a = 7 / 2;            // 3  (integer division)\nlet b = 7 % 2;            // 1  (sisa bagi)\nlet c = 7.0 / 2.0;        // 3.5 (float)\nlet d = (2 + 3) * 4;      // 20 (kurung dulu)\nlet e = 2 + 3 * 4;        // 14 (kali dulu)',
            caption: "Integer division membuang bagian pecahan; float mempertahankannya.",
          },
        },
        {
          heading: "Perbandingan dan operator logika",
          paragraphs: [
            "Operator perbandingan ==, !=, <, <=, >, >= selalu menghasilkan bool. Operator logika && (dan), || (atau), ! (bukan) menggabungkan nilai bool. Rust memakai short-circuit: pada a && b, jika a bernilai false, b tidak perlu dievaluasi.",
          ],
          code: {
            language: "rust",
            source:
              'let umur = 20;\nlet punya_tiket = false;\nlet cukup_umur = umur >= 18;               // true\nlet boleh_masuk = cukup_umur && punya_tiket; // false\nlet dilarang = !cukup_umur;                // false',
            caption: "Perbandingan menghasilkan bool; logika menggabungkan bool.",
          },
        },
        {
          heading: "Tipe angka tidak otomatis bercampur",
          paragraphs: [
            "Rust tidak akan menjumlahkan i32 dengan i64 secara diam-diam. Compiler akan melaporkan mismatched types. Kamu perlu menyamakan tipenya, misalnya dengan mengubah tipe sejak awal atau memakai konversi eksplisit as.",
          ],
          code: {
            language: "rust",
            source:
              'let a: i32 = 5;\nlet b: i64 = 2;\n// let c = a + b;             // gagal: i32 + i64\nlet c = a as i64 + b;         // 7 (i64)\nlet d = 3.9 as i32;           // 3 (bagian desimal dibuang)',
            caption: "Konversi eksplisit dengan as. Hati-hati: konversi float ke integer memotong bagian desimal.",
          },
          callout: {
            tone: "warning",
            title: "as bukan pembulatan",
            body: "3.9 as i32 menghasilkan 3, bukan 4. Selain itu, konversi pada tipe yang lebih kecil bisa membungkus nilai secara tak terduga. Gunakan as hanya ketika kamu paham rentang nilainya.",
          },
        },
        {
          heading: "Menampilkan hasil dengan println!",
          paragraphs: [
            "Placeholder {} di dalam string format akan diganti nilai argumen berikutnya secara berurutan. Untuk tipe yang tidak punya tampilan Display bawaan—seperti tuple dan array—gunakan {:?} (Debug).",
          ],
          code: {
            language: "rust",
            source:
              'let nama = "Kael";\nlet skor = 90;\nprintln!("{} mendapat skor {}", nama, skor);\nprintln!("{:?}", [1, 2, 3]);\nprintln!("{skor}");',
            caption: "{} untuk Display, {:?} untuk Debug, dan nama variabel langsung di dalam kurung kurawal.",
          },
        },
      ],
      glossary: [
        { term: "Expression", definition: "Potongan kode yang menghasilkan nilai." },
        { term: "Statement", definition: "Instruksi yang menjalankan aksi, umumnya diakhiri titik koma." },
        { term: "Integer division", definition: "Pembagian bilangan bulat yang membuang bagian pecahan." },
        { term: "Modulo (%)", definition: "Sisa hasil pembagian." },
        { term: "Operator perbandingan", definition: "==, !=, <, <=, >, >= yang menghasilkan bool." },
        { term: "Operator logika", definition: "&&, ||, ! untuk menggabungkan atau membalik nilai bool." },
        { term: "Short-circuit", definition: "Operan kedua && atau || tidak dievaluasi bila hasil sudah pasti." },
        { term: "Cast (as)", definition: "Konversi tipe eksplisit, misalnya 3.9 as i32." },
        { term: "Placeholder format", definition: "Kurung kurawal {} di string format println! yang diganti nilai argumen." },
        { term: "Display ({})", definition: "Format tampilan ramah pengguna untuk tipe seperti angka dan teks." },
        { term: "Debug ({:?})", definition: "Format tampilan untuk pengembang, berguna untuk tuple dan array." },
      ],
    },
    workedExample: {
      title: "Menghitung harga setelah diskon",
      problem:
        "Sebuah ramuan berharga 25000. Toko memberi diskon 20%. Hitung nominal diskon dan harga yang harus dibayar, lalu tampilkan keduanya.",
      steps: [
        {
          subgoal: "Hitung nominal diskon",
          explanation:
            "Kalikan harga dengan persen terlebih dahulu, baru bagi 100. Urutan ini penting: kalau membagi dulu, bagian pecahan dari integer division akan hilang.",
          code: "let harga: u32 = 25000;\nlet persen: u32 = 20;\nlet diskon = harga * persen / 100; // 25000 * 20 = 500000, / 100 = 5000",
        },
        {
          subgoal: "Hitung harga akhir",
          explanation: "Kurangkan nominal diskon dari harga awal. Hasilnya 20000.",
          code: "let bayar = harga - diskon;",
        },
        {
          subgoal: "Tampilkan hasil",
          explanation: "Gunakan placeholder {} untuk menampilkan kedua nilai.",
          code: 'println!("Diskon: {}, Bayar: {}", diskon, bayar);\n// Diskon: 5000, Bayar: 20000',
        },
      ],
      pitfall: {
        title: "Membagi sebelum mengali",
        explanation:
          "Jika ditulis harga / 100 * persen, maka 25000 / 100 = 250 lalu dikali 20 = 5000 (kebetulan benar). Namun untuk harga 25050, 25050 / 100 = 250, sehingga diskon 20% menjadi 5000, bukan 5010. Kalikan dulu, baru bagi.",
      },
    },
    activities: [
      {
        id: "m3e-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: pembagian bulat",
        prompt: "Jika kedua angka bertipe i32, berapa hasil 7 / 2?",
        xp: 0,
        options: ["3.5", "3", "4", "Error"],
        correctIndex: 1,
        optionFeedback: [
          "3.5 hanya muncul jika minimal satu angka bertipe float.",
          "Tepat. Integer division membuang bagian pecahan.",
          "Rust tidak membulatkan ke atas; bagian pecahan dibuang.",
          "Pembagian integer adalah operasi yang valid.",
        ],
        explanation: "Pembagian dua integer menghasilkan integer. 7 / 2 = 3 dengan sisa 1.",
      },
      {
        id: "m3e-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: kalkulator diskon",
        prompt: "Angka berapa yang dicetak program ini?",
        xp: 10,
        language: "rust",
        code: 'fn main() {\n    let harga = 25000;\n    let diskon = 20;\n    let bayar = harga - harga * diskon / 100;\n    println!("{}", bayar);\n}',
        requireReason: true,
        options: ["20000", "5000", "25000", "19999"],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. harga * diskon / 100 = 5000, lalu 25000 - 5000 = 20000.",
          "5000 adalah nominal diskonnya, bukan harga yang dibayar.",
          "25000 adalah harga sebelum diskon.",
          "Tidak ada pembulatan yang menghasilkan 19999.",
        ],
        explanation:
          "Perkalian dan pembagian dikerjakan lebih dulu: 25000 * 20 = 500000, / 100 = 5000. Lalu 25000 - 5000 = 20000.",
      },
      {
        id: "m3e-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Tipe yang tidak cocok",
        prompt:
          "Perhatikan kode ini: let a: i32 = 5; let b: i64 = 2; let c = a + b; Apa yang terjadi saat dikompilasi?",
        xp: 12,
        options: [
          "c bernilai 7",
          "Gagal compile: i32 dan i64 tidak bisa dijumlahkan langsung",
          "c otomatis bertipe f64",
          "Berhasil, tetapi c bertipe string",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Rust tidak menjumlahkan dua tipe integer berbeda tanpa konversi.",
          "Tepat. Compiler melaporkan mismatched types.",
          "Rust tidak mengubah tipe angka menjadi f64 secara otomatis.",
          "Hasil penjumlahan bukan string.",
        ],
        explanation:
          "i32 dan i64 adalah tipe berbeda. Salah satu perlu dikonversi, misalnya a as i64 + b.",
      },
      {
        id: "m3e-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: luas persegi panjang",
        prompt: "Lengkapi fungsi hitung_luas_persegi_panjang yang mengembalikan hasil panjang dikali lebar.",
        xp: 15,
        starterCode:
          "fn hitung_luas_persegi_panjang(panjang: u32, lebar: u32) -> u32 {\n    // TODO: kembalikan luas persegi panjang\n    0\n}",
        publicExamples: ["hitung_luas_persegi_panjang(5, 3) == 15", "hitung_luas_persegi_panjang(0, 9) == 0"],
        hiddenTests:
          "#[test]\nfn case_1() {\n    assert_eq!(hitung_luas_persegi_panjang(5, 3), 15);\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(hitung_luas_persegi_panjang(0, 9), 0);\n}\n\n#[test]\nfn case_3() {\n    assert_eq!(hitung_luas_persegi_panjang(12, 12), 144);\n}\n\n#[test]\nfn case_4() {\n    assert_eq!(hitung_luas_persegi_panjang(1, 1), 1);\n}",
        hints: [
          "Luas persegi panjang adalah panjang dikali lebar.",
          "Gunakan operator * di antara panjang dan lebar.",
          "Kembalikan hasilnya sebagai ekspresi terakhir tanpa titik koma: panjang * lebar",
        ],
        workedSolution:
          "fn hitung_luas_persegi_panjang(panjang: u32, lebar: u32) -> u32 {\n    panjang * lebar\n}",
      },
      {
        id: "m3e-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Format output",
        prompt:
          "Kamu punya let skor = 90; Pernyataan mana yang mencetak teks persis 'Skor: 90'?",
        xp: 12,
        options: [
          'println!("Skor: {}", skor);',
          'println!("Skor: skor");',
          'println!("{}", "Skor: skor");',
          "println!(Skor: {});",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. {} diganti nilai skor, sehingga tercetak 'Skor: 90'.",
          "Tanpa kurung kurawal, kata skor dicetak apa adanya sebagai teks.",
          "Ini mencetak teks 'Skor: skor' karena placeholder diisi string literal.",
          "String format wajib diapit tanda kutip.",
        ],
        explanation:
          "Placeholder {} diganti argumen setelah koma. Untuk mencetak isi variabel, tulis kurung kurawal di dalam string dan variabelnya sebagai argumen.",
      },
      {
        id: "m3e-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: hitung diskon",
        prompt:
          "Lengkapi fungsi hitung_diskon yang menerima harga dan persen diskon, lalu mengembalikan nominal diskon yang dibulatkan ke bawah. Contoh: harga 25000 dengan diskon 20% menghasilkan 5000.",
        xp: 30,
        starterCode:
          "fn hitung_diskon(harga: u32, persen: u32) -> u32 {\n    // TODO: hitung nominal diskon (dibulatkan ke bawah)\n    0\n}",
        publicExamples: [
          "hitung_diskon(100000, 10) == 10000",
          "hitung_diskon(25000, 20) == 5000",
          "hitung_diskon(999, 0) == 0",
        ],
        hiddenTests:
          "#[test]\nfn case_1() {\n    assert_eq!(hitung_diskon(100000, 10), 10000);\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(hitung_diskon(25000, 20), 5000);\n}\n\n#[test]\nfn case_3() {\n    assert_eq!(hitung_diskon(999, 0), 0);\n}\n\n#[test]\nfn case_4() {\n    assert_eq!(hitung_diskon(50000, 100), 50000);\n}\n\n#[test]\nfn case_5() {\n    assert_eq!(hitung_diskon(12345, 15), 1851);\n}",
        hints: [
          "Kalikan harga dengan persen terlebih dahulu, baru bagi 100.",
          "Rumusnya harga * persen / 100.",
          "Karena integer division membuang bagian pecahan, urutan kali-dulu-bagi menghasilkan pembulatan ke bawah.",
          "Kembalikan ekspresi harga * persen / 100 tanpa titik koma.",
        ],
        workedSolution: "fn hitung_diskon(harga: u32, persen: u32) -> u32 {\n    harga * persen / 100\n}",
      },
      {
        id: "m3e-make-1",
        kind: "quiz",
        stage: "make",
        title: "Expression atau statement?",
        prompt: "Manakah potongan kode yang merupakan expression bernilai 6?",
        xp: 15,
        options: [
          "let x = 6;",
          "{ let a = 2; a * 3 }",
          "fn main() {}",
          'println!("6");',
        ],
        correctIndex: 1,
        optionFeedback: [
          "let x = 6; adalah statement yang membuat binding.",
          "Tepat. Blok menghasilkan nilai ekspresi terakhirnya, yaitu 2 * 3 = 6.",
          "fn main() {} adalah definisi fungsi (item), bukan expression bernilai 6.",
          "println! mencetak teks, bukan expression bernilai 6.",
        ],
        explanation:
          "Ekspresi terakhir di dalam blok tanpa titik koma menjadi nilai blok. Di sini 2 * 3 = 6.",
      },
      {
        id: "m3e-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Nilai blok dan modulo",
        prompt: "Apa output program berikut?",
        xp: 30,
        language: "rust",
        code: 'fn main() {\n    let nilai = {\n        let dasar = 4;\n        dasar * dasar + 1\n    };\n    let sisa = nilai % 5;\n    println!("{} {}", nilai, sisa);\n}',
        requireReason: true,
        options: ["17 2", "16 1", "17 0", "Gagal compile: blok tidak bisa menghasilkan nilai"],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Blok bernilai 4 * 4 + 1 = 17, dan 17 % 5 = 2.",
          "16 akan muncul jika + 1 terlewat, dan 16 % 5 = 1.",
          "17 % 5 bukan 0 karena 17 tidak habis dibagi 5.",
          "Blok tanpa titik koma pada ekspresi terakhir menghasilkan nilai, jadi ini valid.",
        ],
        explanation:
          "Ekspresi terakhir blok (dasar * dasar + 1) menjadi nilai blok, yaitu 17. Modulo 17 % 5 = 2. Output: 17 2.",
      },
      {
        id: "m3e-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Operator logika",
        prompt:
          "Perhatikan: let umur = 20; let punya_tiket = false; let boleh_masuk = umur >= 18 && punya_tiket; Berapa nilai boleh_masuk?",
        xp: 30,
        options: [
          "true",
          "false",
          "Gagal compile karena && tidak bisa dipakai dengan bool",
          "20",
        ],
        correctIndex: 1,
        optionFeedback: [
          "true hanya jika kedua sisi && bernilai true.",
          "Tepat. umur >= 18 bernilai true, tetapi punya_tiket false, sehingga true && false = false.",
          "&& justru dirancang untuk nilai bool.",
          "Panjang && menghasilkan bool, bukan angka.",
        ],
        explanation:
          "umur >= 18 menghasilkan true. true && false menghasilkan false. Jadi boleh_masuk bernilai false.",
      },
    ],
    reflection: {
      prompt:
        "Jelaskan dengan bahasamu sendiri mengapa 7 / 2 menghasilkan 3 pada integer, tetapi 7.0 / 2.0 menghasilkan 3.5. Kapan kamu perlu berhati-hati dengan urutan operasi?",
      placeholder: "Tuliskan penjelasanmu...",
      minLength: 40,
    },
    reviews: [
      {
        conceptId: "m3.operators",
        label: "Integer division dan modulo",
        activity: {
          id: "review-m3-operators",
          kind: "prediction",
          stage: "review",
          title: "Review · Bagi dan modulo",
          prompt: "Apa output dari potongan program ini?",
          xp: 6,
          language: "rust",
          code: 'let a = 10;\nlet b = 3;\nprintln!("{} {}", a / b, a % b);',
          requireReason: false,
          options: ["3 1", "3.33 1", "4 1", "3 0"],
          correctIndex: 0,
          optionFeedback: [
            "Tepat. 10 / 3 = 3 dan 10 % 3 = 1.",
            "Kedua bilangan bertipe integer, jadi hasil bagi tidak desimal.",
            "Integer division membuang pecahan, bukan membulatkan ke atas.",
            "Sisa 10 dibagi 3 adalah 1, bukan 0.",
          ],
          explanation: "10 / 3 = 3 (sisa 1), dan 10 % 3 = 1. Outputnya: 3 1.",
        },
      },
      {
        conceptId: "m3.numeric-types",
        label: "Konversi dengan as",
        activity: {
          id: "review-m3-cast",
          kind: "quiz",
          stage: "review",
          title: "Review · Cast float ke integer",
          prompt: "Berapa nilai dari 3.9 as i32?",
          xp: 6,
          options: ["3", "4", "3.9", "Gagal compile"],
          correctIndex: 0,
          optionFeedback: [
            "Tepat. Konversi float ke integer membuang bagian desimal, bukan membulatkan.",
            "Rust tidak membulatkan pada cast ini.",
            "Hasilnya harus bertipe i32, tidak mungkin 3.9.",
            "Cast ini valid secara sintaks.",
          ],
          explanation: "3.9 as i32 menghasilkan 3 karena bagian desimal dibuang (truncation), bukan dibulatkan.",
        },
      },
    ],
  }),
];
