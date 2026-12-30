import { lessonSchema, type Lesson } from "../../schema";

export const m4FungsiLessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m4-fungsi-dan-tebak-angka",
    moduleId: "M4",
    version: 1,
    order: 2,
    title: "Fungsi dan Game Tebak Angka",
    subtitle: "Parameter, return type, expression terakhir, dan dekomposisi masalah",
    estimatedMinutes: 40,
    objectives: [
      { id: "m4.functions", text: "Membuat fungsi dengan parameter dan return type yang jelas." },
      { id: "m4.return-expr", text: "Membedakan ekspresi return tanpa titik koma dan statement." },
      { id: "m4.decomposition", text: "Memecah masalah menjadi fungsi kecil dengan satu tanggung jawab." },
      { id: "m4.debug-trace", text: "Melakukan tracing pemanggilan fungsi untuk menemukan kesalahan alur." },
    ],
    prerequisites: ["m4.branch", "m4.loops"],
    story: {
      arcTitle: "Paths and Spellcraft",
      panels: [
        {
          id: "m4f-p1",
          title: "Ramalan Angka Rahasia",
          visual: "spark",
          caption:
            "Mentor Sera menantang Kael membuat ramalan angka rahasia: penebak harus diberi tahu apakah tebakannya terlalu kecil, terlalu besar, atau benar.",
          alt: "Ilustrasi bola kristal memancarkan angka dengan percikan cahaya.",
          dialogue: [
            {
              speaker: "Mentor Sera",
              text: "Jangan langsung menulis semuanya di main. Pecah dulu: apa bagian yang memutuskan petunjuk, dan apa bagian yang mengatur alur permainan?",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Bagian penilai tebakan bisa jadi fungsi sendiri! Ia menerima rahasia dan tebakan, lalu mengembalikan petunjuk.",
              side: "right",
            },
          ],
        },
        {
          id: "m4f-p2",
          title: "Peta Fungsi",
          visual: "map",
          caption:
            "Kael menggambar fungsi sebagai kotak: panah masuk berisi argumen, panah keluar berisi nilai yang dikembalikan.",
          alt: "Ilustrasi peta berisi kotak fungsi dengan panah masuk dan keluar.",
          dialogue: [
            {
              speaker: "Mentor Sera",
              text: "Ingat: nilai kembali fungsi adalah ekspresi terakhirnya. Kalau kau menaruh titik koma di sana, nilainya berubah menjadi kosong.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Fungsi: resep bernama",
          paragraphs: [
            "Fungsi adalah blok kode bernama yang bisa dipanggil berkali-kali. Ia menerima input melalui parameter dan dapat mengembalikan sebuah nilai. Fungsi main yang sudah kamu pakai sejak M2 juga sebuah fungsi—hanya saja ia tidak menerima parameter dan tidak mengembalikan nilai.",
            "Saat memanggil fungsi, nilai yang kamu berikan disebut argumen. Argumen masuk ke parameter sesuai urutan. Jika fungsi punya return type, semua jalur keluar harus menghasilkan nilai dengan tipe tersebut.",
          ],
          code: {
            language: "rust",
            source:
              'fn luas_persegi_panjang(panjang: u32, lebar: u32) -> u32 {\n    panjang * lebar\n}\n\nfn main() {\n    let luas = luas_persegi_panjang(5, 3); // 5 dan 3 adalah argumen\n    println!("Luas: {}", luas);\n}',
            caption: "panjang dan lebar adalah parameter; 5 dan 3 adalah argumen; hasilnya dikembalikan sebagai u32.",
          },
        },
        {
          heading: "Nilai kembali adalah ekspresi terakhir",
          paragraphs: [
            "Di Rust, nilai yang dikembalikan fungsi adalah nilai ekspresi terakhir di dalam bloknya, tanpa titik koma. Jika kamu menambahkan titik koma, ekspresi itu berubah menjadi statement yang nilainya (), sehingga fungsi tidak mengembalikan apa pun dan compiler melaporkan tipe kembalian yang tidak cocok.",
            "Kata kunci return tetap tersedia untuk keluar lebih awal dari mana pun di dalam fungsi. Namun untuk kasus sederhana, ekspresi terakhir lebih idiomatis.",
          ],
          code: {
            language: "rust",
            source:
              'fn kali_dua(x: i32) -> i32 {\n    x * 2          // nilai kembali: x * 2\n}\n\nfn nilai_mutlak(x: i32) -> i32 {\n    if x < 0 {\n        return -x; // keluar lebih awal\n    }\n    x              // nilai kembali untuk jalur lainnya\n}',
            caption: "Ekspresi terakhir tanpa titik koma, atau return untuk keluar lebih awal.",
          },
          callout: {
            tone: "warning",
            title: "Titik koma yang mengubah segalanya",
            body: "x * 2 adalah ekspresi bernilai i32. x * 2; adalah statement yang nilainya (). Inilah sumber error 'expected i32, found ()' yang sangat umum bagi pemula.",
          },
        },
        {
          heading: "Scope dan blok ekspresi",
          paragraphs: [
            "Setiap blok { } punya scope sendiri. Variabel yang dibuat di dalam blok hanya hidup sampai blok itu berakhir. Parameter fungsi juga hanya terlihat di dalam fungsi tersebut, walaupun namanya sama dengan variabel di pemanggil.",
            "Blok juga bisa dipakai sebagai ekspresi yang menghasilkan nilai, seperti yang sudah kamu lihat di M3.",
          ],
          code: {
            language: "rust",
            source:
              'fn hitung(x: i32) -> i32 {\n    let y = x + 1;   // y hanya ada di dalam hitung\n    y * 2\n}\n\nfn main() {\n    let x = 10;              // x milik main\n    let hasil = hitung(3);   // parameter x di hitung bernilai 3, bukan 10\n    println!("{} {}", x, hasil); // 10 8\n}',
            caption: "Parameter x di hitung terpisah dari x di main.",
          },
        },
        {
          heading: "Memecah masalah menjadi fungsi kecil",
          paragraphs: [
            "Fungsi membantu kita memecah masalah besar menjadi bagian-bagian yang bisa diuji sendiri. Pedoman praktisnya: satu fungsi, satu tanggung jawab yang bisa dijelaskan dalam satu kalimat; beri nama dengan kata kerja; dan buat masukannya jelas.",
            "Untuk game tebak angka, logika penilaian tebakan adalah kandidat fungsi yang baik: ia hanya butuh rahasia dan tebakan, lalu mengembalikan petunjuk. Alur permainan—mengulang sampai benar—bisa ditambahkan di sekitar fungsi itu.",
          ],
          code: {
            language: "rust",
            source:
              'fn nilai_tebakan(rahasia: u32, tebakan: u32) -> &\'static str {\n    if tebakan < rahasia {\n        "terlalu kecil"\n    } else if tebakan > rahasia {\n        "terlalu besar"\n    } else {\n        "benar"\n    }\n}',
            caption: "Satu fungsi, satu tanggung jawab: menilai satu tebakan.",
          },
          callout: {
            tone: "tip",
            title: "Fungsi harus bisa diuji",
            body: "Kalau sebuah fungsi hanya menerima input dan mengembalikan hasil tanpa mencetak apa pun, kamu bisa mengujinya dengan banyak contoh tanpa perlu menjalankan permainan lengkap.",
          },
        },
        {
          heading: "Tracing pemanggilan fungsi",
          paragraphs: [
            "Saat membaca kode yang memanggil fungsi, ikuti tiga langkah: (1) nilai apa yang dikirim sebagai argumen, (2) apa yang terjadi di dalam fungsi dengan nilai itu, dan (3) nilai apa yang dikembalikan ke pemanggil. Catat hasilnya di kertas bila perlu.",
            "Kesalahan alur sering muncul karena kita mengira fungsi memakai variabel pemanggil, padahal ia hanya memakai parameter dan variabel di scope-nya sendiri.",
          ],
        },
      ],
      glossary: [
        { term: "Fungsi", definition: "Blok kode bernama yang bisa dipanggil dengan input dan mengembalikan nilai." },
        { term: "Parameter", definition: "Variabel di definisi fungsi yang menerima nilai masukan." },
        { term: "Argumen", definition: "Nilai yang dikirim saat fungsi dipanggil." },
        { term: "Return type", definition: "Tipe nilai yang dikembalikan fungsi, ditulis setelah ->." },
        { term: "Return value", definition: "Nilai yang dihasilkan fungsi kepada pemanggilnya." },
        { term: "Ekspresi terakhir", definition: "Ekspresi tanpa titik koma di akhir blok yang menjadi nilai blok." },
        { term: "return", definition: "Kata kunci untuk keluar dari fungsi lebih awal sambil membawa nilai." },
        { term: "Scope", definition: "Wilayah tempat sebuah nama bisa dipakai." },
        { term: "Call", definition: "Tindakan memanggil fungsi dengan argumen tertentu." },
        { term: "Dekomposisi", definition: "Memecah masalah besar menjadi bagian-bagian kecil." },
      ],
    },
    workedExample: {
      title: "Fungsi penilai tebakan",
      problem:
        "Rahasia = 42. Buat fungsi yang menerima rahasia dan tebakan, lalu mengembalikan 'terlalu kecil', 'terlalu besar', atau 'benar'. Uji dengan tebakan 41, 43, dan 42.",
      steps: [
        {
          subgoal: "Tentukan kontrak fungsi",
          explanation:
            "Nama: nilai_tebakan. Parameter: rahasia: u32 dan tebakan: u32. Return type: &'static str (teks yang hidup selama program).",
          code: "fn nilai_tebakan(rahasia: u32, tebakan: u32) -> &'static str { ... }",
        },
        {
          subgoal: "Tulis tiga cabang",
          explanation:
            "Jika tebakan lebih kecil dari rahasia, pemain perlu menebak lebih besar. Jika lebih besar, pemain perlu menebak lebih kecil. Selain itu, tebakannya benar.",
          code:
            'fn nilai_tebakan(rahasia: u32, tebakan: u32) -> &\'static str {\n    if tebakan < rahasia {\n        "terlalu kecil"\n    } else if tebakan > rahasia {\n        "terlalu besar"\n    } else {\n        "benar"\n    }\n}',
        },
        {
          subgoal: "Trace tiga pemanggilan",
          explanation:
            "nilai_tebakan(42, 41): 41 < 42 benar → 'terlalu kecil'. nilai_tebakan(42, 43): 43 > 42 → 'terlalu besar'. nilai_tebakan(42, 42): tidak kurang dan tidak lebih → 'benar'.",
          code: 'println!("{}", nilai_tebakan(42, 41)); // terlalu kecil\nprintln!("{}", nilai_tebakan(42, 43)); // terlalu besar\nprintln!("{}", nilai_tebakan(42, 42)); // benar',
        },
      ],
      pitfall: {
        title: "Titik koma setelah if expression",
        explanation:
          "Menulis if ... { \"benar\" }; dengan titik koma di akhir membuat fungsi mengembalikan () dan gagal dikompilasi. Pada ekspresi terakhir fungsi, jangan tambahkan titik koma setelah kurung kurawal penutup.",
      },
    },
    activities: [
      {
        id: "m4f-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: nilai kembali",
        prompt: "Apa yang dikembalikan fungsi berikut? fn kali_dua(x: i32) -> i32 { x * 2 }",
        xp: 0,
        options: ["x", "2", "Nilai x dikali 2, bertipe i32", "Tidak mengembalikan apa pun"],
        correctIndex: 2,
        optionFeedback: [
          "x hanyalah parameter; yang dikembalikan adalah hasil operasinya.",
          "2 adalah pengali, bukan hasil akhirnya.",
          "Tepat. Ekspresi terakhir x * 2 menjadi nilai kembali fungsi.",
          "Tanpa titik koma, x * 2 adalah ekspresi yang menghasilkan i32.",
        ],
        explanation:
          "Fungsi mengembalikan nilai ekspresi terakhirnya. Di sini x * 2 menghasilkan nilai bertipe i32.",
      },
      {
        id: "m4f-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: titik koma yang hilang... atau berlebih",
        prompt: "Apa yang terjadi saat program ini dikompilasi dan dijalankan?",
        xp: 10,
        language: "rust",
        code: 'fn tambah(a: i32, b: i32) -> i32 {\n    a + b;\n}\nfn main() {\n    println!("{}", tambah(2, 3));\n}',
        requireReason: true,
        options: [
          "Mencetak 5",
          "Gagal compile: tipe kembalian tidak cocok, karena titik koma membuat ekspresi menjadi statement",
          "Mencetak 0",
          "Gagal compile karena nama fungsi harus main",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Program tidak sampai berjalan karena kompilasi gagal.",
          "Tepat. a + b; bernilai () sehingga fungsi mengembalikan () padahal return type-nya i32.",
          "Tidak ada nilai yang dikembalikan; kompilasi gagal.",
          "Fungsi selain main boleh memiliki nama apa saja.",
        ],
        explanation:
          "Titik koma mengubah a + b dari ekspresi bernilai i32 menjadi statement bernilai (). Hapus titik koma itu agar fungsi mengembalikan i32.",
      },
      {
        id: "m4f-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Ciri fungsi yang baik",
        prompt: "Menurut prinsip dekomposisi, fungsi yang baik sebaiknya...",
        xp: 12,
        options: [
          "melakukan sebanyak mungkin hal agar jumlah fungsi sedikit",
          "memiliki satu tanggung jawab yang jelas dan bisa diuji",
          "selalu mencetak hasilnya ke layar, bukan mengembalikan nilai",
          "hanya boleh dipanggil satu kali",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Fungsi yang melakukan terlalu banyak hal sulit diuji dan dipahami.",
          "Tepat. Satu tanggung jawab membuat fungsi mudah dibaca, diuji, dan dipakai ulang.",
          "Fungsi yang mengembalikan nilai lebih mudah diuji daripada yang mencetak langsung.",
          "Fungsi justru berguna karena bisa dipanggil berkali-kali.",
        ],
        explanation:
          "Fungsi kecil dengan satu tanggung jawab lebih mudah dipahami, diuji, dan disusun ulang daripada satu fungsi besar yang melakukan segalanya.",
      },
      {
        id: "m4f-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: perbaiki kali_dua",
        prompt:
          "Fungsi kali_dua gagal dikompilasi karena satu titik koma. Perbaiki agar mengembalikan x dikali 2.",
        xp: 15,
        starterCode: "fn kali_dua(x: i32) -> i32 {\n    x * 2;\n}",
        publicExamples: ["kali_dua(0) == 0", "kali_dua(5) == 10", "kali_dua(-3) == -6"],
        hiddenTests:
          "#[test]\nfn case_1() {\n    assert_eq!(kali_dua(0), 0);\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(kali_dua(5), 10);\n}\n\n#[test]\nfn case_3() {\n    assert_eq!(kali_dua(-3), -6);\n}\n\n#[test]\nfn case_4() {\n    assert_eq!(kali_dua(100), 200);\n}",
        hints: [
          "Baca lagi pesan compiler: fungsi mengembalikan () padahal diminta i32.",
          "Perhatikan titik koma di akhir baris x * 2;.",
          "Hapus titik koma sehingga x * 2 menjadi ekspresi terakhir fungsi.",
        ],
        workedSolution: "fn kali_dua(x: i32) -> i32 {\n    x * 2\n}",
      },
      {
        id: "m4f-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: penilai tebakan",
        prompt:
          "Lengkapi fungsi nilai_tebakan. Jika tebakan lebih kecil dari rahasia, kembalikan \"terlalu kecil\". Jika lebih besar, kembalikan \"terlalu besar\". Jika sama, kembalikan \"benar\".",
        xp: 30,
        starterCode:
          'fn nilai_tebakan(rahasia: u32, tebakan: u32) -> &\'static str {\n    // TODO: kembalikan petunjuk yang tepat\n    ""\n}',
        publicExamples: [
          'nilai_tebakan(42, 41) == "terlalu kecil"',
          'nilai_tebakan(42, 43) == "terlalu besar"',
          'nilai_tebakan(42, 42) == "benar"',
        ],
        hiddenTests:
          '#[test]\nfn case_1() {\n    assert_eq!(nilai_tebakan(42, 41), "terlalu kecil");\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(nilai_tebakan(42, 43), "terlalu besar");\n}\n\n#[test]\nfn case_3() {\n    assert_eq!(nilai_tebakan(42, 42), "benar");\n}\n\n#[test]\nfn case_4() {\n    assert_eq!(nilai_tebakan(1, 1), "benar");\n}\n\n#[test]\nfn case_5() {\n    assert_eq!(nilai_tebakan(1, 100), "terlalu besar");\n}\n\n#[test]\nfn case_6() {\n    assert_eq!(nilai_tebakan(100, 1), "terlalu kecil");\n}',
        hints: [
          "Bandingkan tebakan dengan rahasia memakai <, >, dan ==.",
          "Gunakan if / else if / else, dan kembalikan teks dari masing-masing cabang.",
          "Jika if dipakai sebagai ekspresi terakhir fungsi, jangan menaruh titik koma setelah kurung kurawal penutup.",
          'Struktur: if tebakan < rahasia { "terlalu kecil" } else if tebakan > rahasia { "terlalu besar" } else { "benar" }',
        ],
        workedSolution:
          'fn nilai_tebakan(rahasia: u32, tebakan: u32) -> &\'static str {\n    if tebakan < rahasia {\n        "terlalu kecil"\n    } else if tebakan > rahasia {\n        "terlalu besar"\n    } else {\n        "benar"\n    }\n}',
      },
      {
        id: "m4f-make-1",
        kind: "parsons",
        stage: "make",
        title: "Susun fungsi maksimum",
        prompt: "Susun baris kode berikut menjadi fungsi maksimum yang mengembalikan nilai terbesar dari a dan b.",
        xp: 20,
        language: "rust",
        lines: [
          "fn maksimum(a: i32, b: i32) -> i32 {",
          "    if a > b {",
          "        a",
          "    } else {",
          "        b",
          "    }",
          "}",
        ],
        explanation:
          "Fungsi membandingkan a dan b. Cabang if dan else masing-masing menghasilkan nilai tanpa titik koma, dan seluruh if menjadi ekspresi terakhir fungsi.",
      },
      {
        id: "m4f-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Scope dan pemanggilan fungsi",
        prompt: "Apa output program berikut?",
        xp: 30,
        language: "rust",
        code: 'fn hitung(x: i32) -> i32 {\n    let y = x + 1;\n    y * 2\n}\nfn main() {\n    let x = 10;\n    let hasil = hitung(3);\n    println!("{} {}", x, hasil);\n}',
        requireReason: true,
        options: ["10 8", "3 8", "10 7", "8 10"],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. x di main tetap 10; hitung(3) memakai parameter x = 3, y = 4, lalu 4 * 2 = 8.",
          "Parameter x di hitung bernilai 3, tetapi x yang dicetak adalah x milik main, yaitu 10.",
          "y = 3 + 1 = 4, lalu 4 * 2 = 8, bukan 7.",
          "Urutan cetak adalah x lalu hasil: 10 8.",
        ],
        explanation:
          "Parameter x di hitung terpisah dari x di main. hitung(3) mengembalikan (3 + 1) * 2 = 8, sedangkan x di main tetap 10. Output: 10 8.",
      },
      {
        id: "m4f-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Dekomposisi",
        prompt: "Kamu diminta membuat game tebak angka. Pemecahan fungsi mana yang paling masuk akal?",
        xp: 30,
        options: [
          "Semua logika ditulis di main agar tidak perlu memahami fungsi.",
          "Pisahkan fungsi penilai tebakan (nilai_tebakan) dari alur permainan; fungsi itu mengembalikan petunjuk berdasarkan rahasia dan tebakan.",
          "Buat satu fungsi besar bernama proses yang membaca input, menilai, mencetak, dan mengulang sekaligus.",
          "Setiap baris println! dijadikan fungsi terpisah.",
        ],
        correctIndex: 1,
        optionFeedback: [
          "main yang terlalu panjang sulit dibaca dan diuji.",
          "Tepat. Penilai tebakan punya satu tanggung jawab, masukan jelas, dan mudah diuji dengan berbagai kasus.",
          "Fungsi yang melakukan semuanya sulit diuji dan diubah.",
          "Membuat fungsi untuk setiap println! berlebihan dan tidak menambah kejelasan.",
        ],
        explanation:
          "Dekomposisi yang baik memisahkan logika yang bisa diuji (penilaian tebakan) dari alur permainan. Fungsi kecil dengan kontrak jelas lebih mudah diuji dan dirawat.",
      },
    ],
    reflection: {
      prompt:
        "P0 · Mini-project: gabungkan fungsi nilai_tebakan dengan loop (dan nanti input pengguna) menjadi game tebak angka. Ceritakan rancangan alur permainanmu dan bagian mana yang paling mungkin salah.",
      placeholder: "Tuliskan rancangan alur game tebak angkamu...",
      minLength: 40,
    },
    reviews: [
      {
        conceptId: "m4.functions",
        label: "Return type",
        activity: {
          id: "review-m4-return-type",
          kind: "quiz",
          stage: "review",
          title: "Review · Return type",
          prompt: "Apa yang terjadi jika fungsi bertipe return i32 tidak menghasilkan nilai i32 di akhir bloknya?",
          xp: 6,
          options: [
            "Fungsi otomatis mengembalikan 0",
            "Gagal compile: tipe yang ditemukan tidak cocok dengan return type",
            "Fungsi mengembalikan teks kosong",
            "Program tetap berjalan tetapi mencetak peringatan",
          ],
          correctIndex: 1,
          optionFeedback: [
            "Rust tidak mengisi nilai kembali secara otomatis.",
            "Tepat. Compiler melaporkan mismatched types.",
            "Teks kosong bukan i32.",
            "Ini compile error, bukan sekadar peringatan.",
          ],
          explanation: "Setiap jalur keluar fungsi harus menghasilkan tipe yang sesuai dengan return type, jika tidak kompilasi gagal.",
        },
      },
      {
        conceptId: "m4.return-expr",
        label: "Ekspresi terakhir",
        activity: {
          id: "review-m4-return-expr",
          kind: "quiz",
          stage: "review",
          title: "Review · Ekspresi terakhir",
          prompt: "Fungsi mana yang berhasil dikompilasi dan mengembalikan 5?",
          xp: 6,
          options: [
            "fn lima() -> i32 { 5 }",
            "fn lima() -> i32 { 5; }",
            "fn lima() -> i32 { let x = 5; }",
            "fn lima() -> i32 { println!(\"5\"); }",
          ],
          correctIndex: 0,
          optionFeedback: [
            "Tepat. 5 adalah ekspresi terakhir tanpa titik koma, bertipe i32.",
            "5; adalah statement bernilai (), sehingga tidak cocok dengan i32.",
            "let x = 5; adalah statement; blok tidak menghasilkan i32.",
            "println! mengembalikan (), bukan i32.",
          ],
          explanation: "Ekspresi terakhir tanpa titik koma menjadi nilai kembali fungsi. Tanda titik koma mengubahnya menjadi statement bernilai ().",
        },
      },
    ],
  }),
];
