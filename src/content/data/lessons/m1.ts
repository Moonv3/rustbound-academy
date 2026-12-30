import { lessonSchema, type Lesson } from "../../schema";

export const m1Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m1-logika-sebelum-sintaks",
    moduleId: "M1",
    version: 1,
    order: 1,
    title: "Logika Sebelum Sintaks",
    subtitle: "Memecah masalah, menulis pseudocode, melakukan tracing, dan menyiapkan test case",
    estimatedMinutes: 30,
    objectives: [
      { id: "m1.ipo", text: "Mengidentifikasi input, process, dan output dari masalah." },
      { id: "m1.dekomposisi", text: "Memecah masalah menjadi langkah kecil dan menuliskannya sebagai algoritma/pseudocode." },
      { id: "m1.kontrol", text: "Menerapkan sequence, selection, dan repetition dalam algoritma." },
      { id: "m1.trace-test", text: "Melakukan tracing dengan trace table serta membuat test case normal, boundary, dan invalid." },
    ],
    prerequisites: ["m0.pipeline"],
    story: {
      arcTitle: "The First Thought",
      panels: [
        {
          id: "m1-p1",
          title: "Ujian Tanpa Keyboard",
          visual: "path",
          caption:
            "Mentor Sera menutup layar terminal di depan Kael. Di meja hanya ada selembar kertas dan pena.",
          alt: "Ilustrasi dua jalur bercabang di tengah kabut, melambangkan pilihan langkah.",
          dialogue: [
            {
              speaker: "Mentor Sera",
              text: "Hari ini kau tidak menyentuh komputer. Hitung total belanja dengan diskon 10% jika totalnya lebih dari 100 ribu. Jelaskan langkahmu.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Aku belum hafal sintaks Rust... bagaimana aku menjawabnya?",
              side: "right",
            },
            {
              speaker: "Mentor Sera",
              text: "Justru itu intinya. Logika tidak butuh sintaks. Kalau langkahmu jelas, menuliskannya dalam Rust nanti hanya soal terjemahan.",
              side: "left",
            },
          ],
        },
        {
          id: "m1-p2",
          title: "Peta Langkah",
          visual: "scroll",
          caption:
            "Kael memecah masalah menjadi tiga bagian: apa yang masuk, apa yang diolah, dan apa yang keluar. Lalu ia menuliskan langkah-langkahnya satu per satu.",
          alt: "Ilustrasi gulungan berisi daftar langkah dengan cabang keputusan.",
          dialogue: [
            {
              speaker: "Kael",
              text: "Masukannya total belanja. Prosesnya memeriksa apakah total lebih dari 100 ribu. Keluarannya jumlah yang harus dibayar.",
              side: "right",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Input – Process – Output",
          paragraphs: [
            "Hampir semua program bisa dibaca sebagai tiga bagian: data yang masuk (input), pengolahan yang dilakukan (process), dan hasil yang ditampilkan atau disimpan (output). Memisahkan ketiganya membantu kita tahu apa yang harus disiapkan dan apa yang harus diuji.",
          ],
          bullets: [
            "Input: total belanja, nama pengguna, isi file, angka dari keyboard.",
            "Process: menjumlahkan, membandingkan, mengurutkan, memvalidasi.",
            "Output: teks di layar, file baru, nilai yang dikembalikan fungsi.",
          ],
        },
        {
          heading: "Memecah masalah menjadi langkah kecil",
          paragraphs: [
            "Computational thinking adalah cara berpikir yang bisa dilatih: memecah masalah besar menjadi bagian kecil (decomposition), mengenali pola yang berulang (pattern recognition), membuang detail yang tidak perlu (abstraction), lalu menyusun langkah penyelesaian (algorithm design).",
            "Algoritma adalah urutan langkah yang jelas dan berhenti. Pseudocode adalah cara menulis algoritma dengan bahasa sehari-hari yang mirip kode, tanpa aturan sintaks bahasa pemrograman tertentu.",
          ],
          callout: {
            tone: "tip",
            title: "Aturan pseudocode yang baik",
            body: "Setiap langkah harus bisa dikerjakan tanpa menebak-nebak. Tulis apa yang dibaca, apa yang dihitung, kapan berhenti, dan apa yang ditampilkan.",
          },
        },
        {
          heading: "Tiga struktur kontrol",
          paragraphs: [
            "Hanya dengan tiga struktur ini, semua algoritma bisa disusun. Sequence berarti langkah dijalankan berurutan. Selection berarti memilih cabang berdasarkan kondisi. Repetition berarti mengulang langkah selama kondisi tertentu terpenuhi.",
          ],
          bullets: [
            "Sequence: langkah 1, lalu langkah 2, lalu langkah 3.",
            "Selection: JIKA kondisi MAKA ... SELAIN ITU ...",
            "Repetition: SELAMA kondisi LAKUKAN ... atau UNTUK setiap item ...",
          ],
          code: {
            language: "pseudocode",
            source:
              "BACA total\nJIKA total > 100000 MAKA\n    diskon ← total * 10 / 100\nSELAIN ITU\n    diskon ← 0\ntampilkan total - diskon",
            caption: "Contoh pseudocode: sequence, selection, dan perhitungan.",
          },
        },
        {
          heading: "Boolean dan dry run",
          paragraphs: [
            "Kondisi seperti 'total > 100000' menghasilkan nilai boolean: benar atau salah. Operator perbandingan yang umum adalah >, <, >=, <=, =, dan ≠. Kondisi bisa digabung dengan DAN (keduanya harus benar) serta ATAU (salah satu benar).",
            "Dry run atau tracing berarti menjalankan algoritma dengan tangan memakai nilai contoh, lalu mencatat perubahan setiap variabel di trace table. Ini cara termurah menemukan logika yang salah sebelum menulis kode.",
          ],
          code: {
            language: "text",
            source:
              "total = 120000\nputaran | i | total sebelum | total sesudah\n1       | 1 | 0             | 2\n2       | 2 | 2             | 6\n3       | 3 | 6             | 12",
            caption: "Contoh trace table untuk perulangan total ← total + i * 2, i dari 1 sampai 3.",
          },
        },
        {
          heading: "Test case: normal, boundary, invalid",
          paragraphs: [
            "Program yang benar untuk satu contoh belum tentu benar untuk semua contoh. Karena itu kita menyiapkan test case: masukan yang representatif beserta hasil yang diharapkan.",
          ],
          bullets: [
            "Normal: masukan yang biasa terjadi, misalnya total = 150000.",
            "Boundary: masukan tepat di batas aturan, misalnya total = 100000 (tepat di ambang diskon).",
            "Invalid: masukan yang tidak seharusnya diterima, misalnya total = -5000 atau teks 'seratus'.",
          ],
          callout: {
            tone: "warning",
            title: "Hanya menguji happy path",
            body: "Kalau kamu hanya menguji kasus normal, bug di batas dan input tidak valid akan lolos begitu saja ke pengguna.",
          },
        },
      ],
      glossary: [
        { term: "Algoritma", definition: "Urutan langkah yang jelas dan berhenti untuk menyelesaikan masalah." },
        { term: "Pseudocode", definition: "Penulisan algoritma dengan bahasa mirip kode tanpa aturan sintaks ketat." },
        { term: "Input", definition: "Data yang masuk ke program." },
        { term: "Output", definition: "Hasil yang ditampilkan atau disimpan program." },
        { term: "Sequence", definition: "Langkah yang dijalankan berurutan." },
        { term: "Selection", definition: "Memilih cabang berdasarkan kondisi." },
        { term: "Iteration", definition: "Mengulang langkah selama kondisi terpenuhi." },
        { term: "Boolean", definition: "Nilai benar atau salah." },
        { term: "Dry run", definition: "Menjalankan algoritma dengan tangan memakai nilai contoh." },
        { term: "Trace table", definition: "Tabel yang mencatat nilai variabel di setiap langkah." },
        { term: "Test case", definition: "Masukan beserta hasil yang diharapkan untuk menguji program." },
        { term: "Boundary", definition: "Nilai tepat di batas aturan, rawan bug." },
      ],
    },
    workedExample: {
      title: "Diskon Akademi: dari cerita menjadi pseudocode",
      problem:
        "Sebuah toko memberi diskon 10% jika total belanja lebih dari 100000. Total belanja tidak boleh negatif. Tulis algoritma yang menampilkan jumlah yang harus dibayar.",
      steps: [
        {
          subgoal: "Tentukan input, process, output",
          explanation:
            "Input: total belanja. Process: validasi total, hitung diskon bila memenuhi syarat. Output: jumlah yang harus dibayar atau pesan kesalahan.",
        },
        {
          subgoal: "Tulis langkah utama",
          explanation:
            "Periksa dulu apakah total valid. Setelah itu baru hitung diskon dan jumlah bayar.",
          code:
            "BACA total\nJIKA total < 0 MAKA\n    tampilkan \"Total tidak valid\"\nSELAIN ITU\n    JIKA total > 100000 MAKA\n        diskon ← total * 10 / 100\n    SELAIN ITU\n        diskon ← 0\n    tampilkan total - diskon",
        },
        {
          subgoal: "Dry run dengan tiga test case",
          explanation:
            "total = 120000 → diskon 12000 → bayar 108000 (normal). total = 100000 → tidak lebih dari 100000 → diskon 0 → bayar 100000 (boundary). total = -5000 → 'Total tidak valid' (invalid).",
        },
      ],
      pitfall: {
        title: "Batas 'lebih dari' vs 'lebih dari atau sama dengan'",
        explanation:
          "Aturan mengatakan 'lebih dari 100000', jadi 100000 tidak mendapat diskon. Kesalahan >= vs > adalah salah satu bug batas paling umum.",
      },
    },
    activities: [
      {
        id: "m1-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Langkah pertama",
        prompt: "Apa langkah pertama yang paling masuk akal saat menghadapi masalah pemrograman baru?",
        xp: 0,
        options: [
          "Langsung menulis kode sebanyak mungkin",
          "Memahami masalah dan menentukan input serta output-nya",
          "Menghafal semua sintaks bahasa pemrograman",
          "Mencari kode orang lain untuk disalin",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Menulis kode sebelum memahami masalah biasanya menghasilkan solusi yang salah sasaran.",
          "Tepat. Memahami input dan output membuat langkah berikutnya lebih jelas.",
          "Sintaks bisa dicari; yang perlu dilatih adalah cara berpikir.",
          "Menyalin tanpa memahami tidak melatih kemampuan memecahkan masalah.",
        ],
        explanation:
          "Sebelum menulis kode, tentukan dulu apa yang masuk, apa yang diolah, dan apa yang harus keluar.",
      },
      {
        id: "m1-investigate-1",
        kind: "prediction",
        stage: "investigate",
        title: "Trace perulangan",
        prompt: "Tanpa menjalankan kode, prediksi nilai yang ditampilkan pseudocode berikut.",
        xp: 15,
        language: "pseudocode",
        code: "total ← 0\nuntuk i dari 1 sampai 3:\n    total ← total + i * 2\ntampilkan total",
        requireReason: true,
        options: ["8", "10", "12", "6"],
        correctIndex: 2,
        optionFeedback: [
          "8 hanya jika salah satu putaran terlewat.",
          "10 jika putaran terakhir dihitung 4.",
          "Tepat: 2 + 4 + 6 = 12.",
          "6 hanya jumlah 1 + 2 + 3 tanpa dikali 2.",
        ],
        explanation:
          "Putaran i = 1 menambah 2, i = 2 menambah 4, i = 3 menambah 6. Totalnya 12. Trace table membantu memastikan.",
      },
      {
        id: "m1-modify-1",
        kind: "parsons",
        stage: "modify",
        title: "Susun pseudocode diskon",
        prompt: "Susun potongan pseudocode berikut menjadi algoritma diskon yang benar dan lengkap.",
        xp: 15,
        language: "pseudocode",
        lines: [
          "BACA total",
          "JIKA total > 100000 MAKA",
          "    diskon ← total * 10 / 100",
          "SELAIN ITU",
          "    diskon ← 0",
          "tampilkan total - diskon",
        ],
        explanation:
          "Baca input, periksa kondisi, hitung diskon di masing-masing cabang, lalu tampilkan hasil. Urutan cabang dan indentasi menunjukkan struktur selection.",
      },
      {
        id: "m1-guided-1",
        kind: "quiz",
        stage: "guided",
        title: "Klasifikasi test case",
        prompt:
          "Fungsi hitung_diskon(total) hanya menerima total ≥ 0. Data uji mana yang merupakan test case boundary?",
        xp: 12,
        options: [
          "total = 150000",
          "total = 0",
          "total = -5000",
          "total = 'seratus'",
        ],
        correctIndex: 1,
        optionFeedback: [
          "150000 adalah kasus normal yang jauh dari batas.",
          "Tepat. 0 adalah nilai tepat di batas bawah yang masih diizinkan.",
          "-5000 berada di luar rentang yang diizinkan, jadi ini kasus invalid.",
          "'seratus' bukan angka, jadi ini kasus invalid.",
        ],
        explanation:
          "Boundary adalah nilai tepat di batas aturan. Karena total ≥ 0, maka 0 adalah boundary; nilai negatif dan bukan angka adalah invalid.",
      },
      {
        id: "m1-make-1",
        kind: "parsons",
        stage: "make",
        title: "Algoritma nilai terbesar",
        prompt: "Susun pseudocode untuk menampilkan angka terbesar dari dua angka yang dibaca.",
        xp: 20,
        language: "pseudocode",
        lines: ["BACA a", "BACA b", "JIKA a > b MAKA", "    tampilkan a", "SELAIN ITU", "    tampilkan b"],
        explanation:
          "Kedua angka dibaca dulu, lalu selection memilih cabang yang menampilkan angka lebih besar. Jika sama, cabang SELAIN ITU menampilkan b—hasilnya tetap benar.",
      },
      {
        id: "m1-independent-1",
        kind: "explain",
        stage: "independent",
        title: "Rancang algoritma sendiri",
        prompt:
          "Tulis pseudocode (bahasa Indonesia sederhana) untuk menentukan apakah sebuah bilangan bulat N genap atau ganjil. Mulai dari BACA N, gunakan selection, lalu tampilkan hasilnya.",
        xp: 25,
        minLength: 40,
        placeholder: "BACA N\nJIKA ...",
        checklist: [
          "Diawali dengan membaca input N",
          "Menggunakan selection (JIKA / SELAIN ITU) untuk memeriksa sisa bagi 2",
          "Menampilkan 'genap' atau 'ganjil'",
        ],
        sampleAnswer:
          "BACA N\nJIKA N mod 2 = 0 MAKA\n    tampilkan \"genap\"\nSELAIN ITU\n    tampilkan \"ganjil\"",
      },
      {
        id: "m1-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Selection bertingkat",
        prompt: "Nilai apa yang ditampilkan pseudocode berikut?",
        xp: 30,
        language: "pseudocode",
        code:
          "nilai ← 75\njika nilai >= 80 maka\n    grade ← \"A\"\nselain itu jika nilai >= 70 maka\n    grade ← \"B\"\nselain itu\n    grade ← \"C\"\ntampilkan grade",
        requireReason: true,
        options: ["A", "B", "C", "tidak menampilkan apa pun"],
        correctIndex: 1,
        optionFeedback: [
          "75 tidak memenuhi syarat >= 80.",
          "Tepat. 75 tidak >= 80, tetapi memenuhi >= 70 sehingga grade = B.",
          "Cabang C hanya dipilih jika nilai < 70.",
          "Pseudocode selalu menampilkan grade.",
        ],
        explanation:
          "Kondisi pertama salah (75 tidak >= 80), lalu kondisi kedua benar (75 >= 70), sehingga grade berisi B dan ditampilkan.",
      },
      {
        id: "m1-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Kualitas pengujian",
        prompt: "Mengapa menguji hanya happy path tidak cukup?",
        xp: 30,
        options: [
          "Karena program hanya perlu benar untuk kasus normal.",
          "Karena kesalahan sering muncul pada input batas, kosong, atau tidak valid yang tidak muncul di happy path.",
          "Karena test case normal selalu salah.",
          "Karena boundary tidak perlu diuji kalau kode sudah rapi.",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Justru program harus benar untuk semua masukan yang mungkin, bukan hanya yang biasa.",
          "Tepat. Bug sering bersembunyi di batas dan input tidak valid.",
          "Test case normal tetap penting; ia memastikan alur utama bekerja.",
          "Batas aturan adalah tempat paling rawan bug.",
        ],
        explanation:
          "Happy path hanya menguji satu jalur. Test case normal, boundary, dan invalid bersama-sama memberi gambaran yang lebih lengkap tentang kebenaran program.",
      },
    ],
    reflection: {
      prompt:
        "Kapan kamu merasa paling terbantu oleh pseudocode atau trace table? Ceritakan satu langkah yang tadi kamu kerjakan dan mengapa langkah itu penting.",
      placeholder: "Tuliskan pengalamanmu mengerjakan latihan di atas...",
      minLength: 40,
    },
    reviews: [
      {
        conceptId: "m1.kontrol",
        label: "Repetition dan trace",
        activity: {
          id: "review-m1-kontrol",
          kind: "prediction",
          stage: "review",
          title: "Review · Trace perulangan",
          prompt: "Nilai y berapa yang ditampilkan pseudocode ini?",
          xp: 6,
          language: "pseudocode",
          code: "x ← 4\ny ← 0\nselama x > 0:\n    y ← y + x\n    x ← x - 1\ntampilkan y",
          requireReason: false,
          options: ["10", "6", "4", "0"],
          correctIndex: 0,
          optionFeedback: ["Tepat: 4 + 3 + 2 + 1 = 10.", "6 hanya jika dua putaran terakhir terlewat.", "4 hanya putaran pertama.", "y bertambah di setiap putaran."],
          explanation: "Perulangan berjalan untuk x = 4, 3, 2, 1, lalu berhenti saat x = 0. Jumlahnya 10.",
        },
      },
      {
        conceptId: "m1.trace-test",
        label: "Test case invalid",
        activity: {
          id: "review-m1-testcase",
          kind: "quiz",
          stage: "review",
          title: "Review · Jenis test case",
          prompt: "Fungsi pendaftaran hanya menerima jumlah peserta 1 sampai 30. Input 0 adalah contoh kasus...",
          xp: 6,
          options: ["normal", "boundary", "invalid", "tidak perlu diuji"],
          correctIndex: 2,
          optionFeedback: [
            "Normal berada di dalam rentang, misalnya 15.",
            "Boundary adalah 1 atau 30, bukan 0.",
            "Tepat. 0 berada di luar rentang yang diizinkan, jadi termasuk invalid.",
            "Input di luar rentang justru penting untuk diuji.",
          ],
          explanation: "Rentang yang diizinkan 1–30. Nilai 1 dan 30 adalah boundary; 0 berada di luar rentang sehingga invalid.",
        },
      },
    ],
  }),
];
