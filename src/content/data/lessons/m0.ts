import { lessonSchema, type Lesson } from "../../schema";

export const m0Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m0-dunia-digital",
    moduleId: "M0",
    version: 1,
    order: 1,
    title: "Di Balik Layar: Apa Itu Komputer?",
    subtitle: "Model mental mesin, file, terminal, dan perjalanan kode menjadi program",
    estimatedMinutes: 25,
    objectives: [
      { id: "m0.hardware-software", text: "Membedakan hardware, software, operating system, dan application." },
      { id: "m0.memori", text: "Menjelaskan peran CPU, RAM, dan storage secara konseptual." },
      { id: "m0.pipeline", text: "Menjelaskan alur source code → compiler → executable → program berjalan." },
      { id: "m0.terminal", text: "Mengenali terminal sebagai antarmuka untuk memberi instruksi kepada komputer." },
    ],
    prerequisites: [],
    story: {
      arcTitle: "The World Behind the Screen",
      panels: [
        {
          id: "m0-p1",
          title: "Layar yang Menyala",
          visual: "academy",
          caption:
            "Di balik gerbang Akademi Rustbound, seorang pemohon baru menatap kotak bercahaya di depannya. Ia belum tahu apa yang terjadi di balik kaca itu.",
          alt: "Ilustrasi gerbang akademi bercahaya di tengah kegelapan malam.",
          dialogue: [
            {
              speaker: "Penjaga Gerbang",
              text: "Selamat datang, Pemohon. Sebelum kau menyentuh mantra, kau harus tahu mesin apa yang kau ajak bicara.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Aku hanya menekan tombol... lalu layar berubah. Apa yang sebenarnya bekerja?",
              side: "right",
            },
          ],
        },
        {
          id: "m0-p2",
          title: "Peta di Balik Kaca",
          visual: "machine",
          caption:
            "Penjaga membuka gulungan berisi peta istana: ruang kerja sementara, arsip abadi, dan penafsir perintah.",
          alt: "Ilustrasi diagram istana dengan tiga menara berlabel CPU, RAM, dan storage.",
          dialogue: [
            {
              speaker: "Penjaga Gerbang",
              text: "Tiga kekuatan utama: pemikir (CPU), meja kerja sementara (RAM), dan arsip abadi (storage). Mari kita jelajahi.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Komputer: pemikir, meja kerja, dan arsip",
          paragraphs: [
            "Komputer adalah mesin yang menerima instruksi dan data, mengolahnya, lalu menghasilkan sesuatu. Supaya bisa membicarakannya, kita perlu beberapa istilah dasar.",
          ],
          bullets: [
            "Hardware — bagian fisik yang bisa disentuh: prosesor, memori, layar, keyboard, dan sebagainya.",
            "Software — kumpulan instruksi yang memberi tahu hardware apa yang harus dilakukan.",
            "Operating system (OS) — software utama yang mengatur hardware dan menjadi perantara bagi program lain. Contoh: Windows, Linux, macOS.",
            "Application — program yang kamu pakai untuk tugas tertentu: browser, editor kode, permainan.",
          ],
        },
        {
          heading: "CPU, RAM, dan storage",
          paragraphs: [
            "CPU (processor) adalah tempat instruksi dijalankan. Ia sangat cepat, tetapi hanya bisa mengerjakan hal-hal kecil dalam satu waktu, bergantian dengan sangat cepat.",
            "RAM adalah memori kerja sementara. Saat program berjalan, data dan instruksinya dimuat ke RAM agar bisa diakses cepat oleh CPU. RAM membutuhkan listrik: begitu komputer mati, isinya hilang.",
            "Storage (SSD atau hard disk) menyimpan data secara permanen, termasuk file dan program, walaupun listrik mati. Membaca dari storage jauh lebih lambat daripada membaca dari RAM.",
          ],
          callout: {
            tone: "warning",
            title: "Batas analogi",
            body: "Menyebut RAM sebagai 'meja kerja' dan storage sebagai 'arsip' membantu membayangkan, tetapi keduanya tetap perangkat elektronik nyata. Tidak ada meja sungguhan di dalam komputer.",
          },
        },
        {
          heading: "File, folder, path, dan proses",
          paragraphs: [
            "File adalah kumpulan data yang disimpan dengan nama, misalnya foto, dokumen, atau kode program. Folder mengelompokkan file. Path adalah alamat file di dalam folder, misalnya D:\\latihan\\main.rs.",
            "Proses adalah program yang sedang berjalan di memori. Satu file program yang sama bisa dijalankan dua kali, dan keduanya menjadi dua proses yang berbeda.",
          ],
        },
        {
          heading: "Dari source code ke program berjalan",
          paragraphs: [
            "Source code adalah teks yang ditulis manusia, misalnya dalam bahasa Rust. Komputer tidak menjalankan teks itu langsung. Compiler memeriksa source code, menerjemahkannya, lalu menghasilkan file executable yang bisa dijalankan mesin.",
            "Saat executable dijalankan, sistem operasi memuatnya ke RAM dan CPU mulai mengeksekusi instruksinya. Itulah saat program benar-benar berjalan.",
          ],
          code: {
            language: "text",
            source: "source code (main.rs)  ──compiler──▶  executable (program)  ──dijalankan──▶  proses",
            caption: "Pipeline sederhana: menulis kode, mengompilasi, lalu menjalankan.",
          },
          callout: {
            tone: "note",
            title: "File tersimpan bukan berarti program berjalan",
            body: "Menyimpan file hanya menyimpan teks di storage. Program baru berjalan setelah dikompilasi dan executable-nya dijalankan.",
          },
        },
        {
          heading: "Terminal: memberi instruksi langsung",
          paragraphs: [
            "Terminal (atau command line) adalah jendela tempat kamu mengetik perintah dalam bentuk teks. Perintah dijalankan di folder yang sedang aktif, lalu hasilnya ditampilkan dan biasanya diakhiri dengan exit code.",
            "Ada dua hal yang perlu kamu kenali lebih dulu: perintah untuk berpindah folder (cd) dan perintah untuk melihat isi folder (dir di Windows, ls di Linux/macOS). Detail pemakaiannya akan muncul di M2 bersama Cargo.",
          ],
          bullets: [
            "Command — teks perintah yang kamu ketik, misalnya 'cd proyek'.",
            "Current directory — folder tempat terminal sedang bekerja.",
            "Output — teks yang ditampilkan program di terminal.",
            "Exit code — angka penanda apakah perintah selesai dengan sukses (biasanya 0) atau gagal.",
          ],
          code: {
            language: "bash",
            source: "cd proyek\ncargo run",
            caption: "Contoh bentuk perintah terminal. Jangan dihafal dulu—kita akan memakainya di M2.",
          },
        },
      ],
      glossary: [
        { term: "Hardware", definition: "Bagian fisik komputer." },
        { term: "Software", definition: "Instruksi yang dijalankan komputer." },
        { term: "Operating system", definition: "Software yang mengatur hardware dan menjadi perantara program." },
        { term: "CPU", definition: "Unit yang mengeksekusi instruksi." },
        { term: "RAM", definition: "Memori kerja sementara yang isinya hilang saat komputer mati." },
        { term: "Storage", definition: "Penyimpanan permanen seperti SSD atau hard disk." },
        { term: "File", definition: "Kumpulan data bernama yang disimpan di storage." },
        { term: "Folder", definition: "Wadah untuk mengelompokkan file." },
        { term: "Path", definition: "Alamat lokasi file atau folder." },
        { term: "Proses", definition: "Program yang sedang berjalan di memori." },
        { term: "Source code", definition: "Teks instruksi yang ditulis manusia dalam bahasa pemrograman." },
        { term: "Compiler", definition: "Program yang memeriksa dan mengubah source code menjadi executable." },
        { term: "Executable", definition: "File program yang bisa dijalankan oleh sistem operasi." },
        { term: "Terminal", definition: "Antarmuka berbasis teks untuk memberi perintah kepada komputer." },
      ],
    },
    workedExample: {
      title: "Mengapa program yang sudah ditulis belum tentu berjalan?",
      problem:
        "Kael menulis file 'salam.rs', menyimpannya, lalu menutup laptop. Ia mengira programnya sudah berjalan. Apa yang salah, dan bagaimana urutan yang benar?",
      steps: [
        {
          subgoal: "Kenali bentuk kode",
          explanation:
            "File salam.rs baru berisi source code: teks yang ditulis manusia. Isinya belum dijalankan dan belum menjadi program yang bisa dieksekusi.",
          code: 'fn main() {\n    println!("Halo, Rustbound!");\n}',
        },
        {
          subgoal: "Kompilasi dengan compiler",
          explanation:
            "Compiler membaca source code, memeriksa kesalahan, lalu menerjemahkannya menjadi executable. Kalau ada kesalahan sintaks, executable tidak terbentuk dan compiler menampilkan pesan error.",
          code: "rustc salam.rs",
        },
        {
          subgoal: "Jalankan executable",
          explanation:
            "Sekarang sistem operasi bisa memuat executable ke RAM. CPU menjalankan instruksinya sebagai proses baru, dan hasilnya muncul di layar.",
          code: "./salam",
        },
      ],
      pitfall: {
        title: "Jebakan pemula",
        explanation:
          "Mengira 'menyimpan file' sama dengan 'menjalankan program'. Menyimpan hanya menaruh teks di storage; program baru berjalan setelah dikompilasi dan executable-nya dijalankan.",
      },
    },
    activities: [
      {
        id: "m0-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Apa yang kamu ketahui?",
        prompt: "Menurutmu, di mana file tugasmu disimpan saat komputer dimatikan?",
        xp: 0,
        options: [
          "Di RAM, karena RAM menyimpan semuanya",
          "Di storage seperti SSD atau hard disk",
          "Di dalam CPU",
          "Di dalam monitor",
        ],
        correctIndex: 1,
        optionFeedback: [
          "RAM membutuhkan listrik. Saat komputer mati, isinya hilang.",
          "Tepat. Storage menyimpan data secara permanen.",
          "CPU menjalankan instruksi, bukan tempat menyimpan file.",
          "Monitor hanya menampilkan gambar.",
        ],
        explanation:
          "File disimpan permanen di storage. RAM adalah memori kerja sementara yang isinya hilang saat komputer mati.",
      },
      {
        id: "m0-pre-2",
        kind: "quiz",
        stage: "precheck",
        title: "Peran compiler",
        prompt: "Apa tugas utama compiler?",
        xp: 0,
        options: [
          "Menulis kode untukmu",
          "Mengubah source code menjadi program yang bisa dijalankan",
          "Menghapus file lama",
          "Menggambar tampilan aplikasi",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Compiler tidak menulis kode; kode tetap ditulis manusia.",
          "Tepat. Compiler memeriksa dan menerjemahkan source code menjadi executable.",
          "Itu bukan tugas compiler.",
          "Itu tugas bagian tampilan aplikasi.",
        ],
        explanation:
          "Compiler memeriksa source code dan menerjemahkannya menjadi executable. Kalau ada kesalahan, compiler melaporkannya.",
      },
      {
        id: "m0-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Mesin mana yang bekerja?",
        prompt:
          "Saat kamu mengetik dokumen lalu menyimpannya ke folder, bagian mana yang menyimpan file tersebut secara permanen?",
        xp: 10,
        options: ["RAM", "Storage (SSD atau hard disk)", "CPU", "Monitor"],
        correctIndex: 1,
        optionFeedback: [
          "RAM hanya menyimpan sementara selama komputer menyala.",
          "Tepat. File tersimpan permanen di storage.",
          "CPU mengolah data, bukan menyimpan file secara permanen.",
          "Monitor hanya menampilkan gambar.",
        ],
        explanation:
          "File yang disimpan ditulis ke storage. Saat komputer dimatikan, isi storage tetap ada, sedangkan RAM hilang.",
      },
      {
        id: "m0-modify-1",
        kind: "parsons",
        stage: "modify",
        title: "Susun pipeline program",
        prompt: "Urutkan langkah berikut dari awal hingga program berjalan. Gunakan tombol naik/turun untuk mengatur posisi.",
        xp: 15,
        language: "text",
        lines: [
          "Kamu menulis source code di file main.rs",
          "Compiler membaca source code dan memeriksa kesalahan",
          "Compiler menghasilkan file executable",
          "Kamu menjalankan file executable",
          "Program berjalan sebagai proses dan menampilkan output",
        ],
        explanation:
          "Urutannya: tulis source code → compile → executable → jalankan → program berjalan sebagai proses. Menyimpan file saja hanya menyelesaikan langkah pertama.",
      },
      {
        id: "m0-make-1",
        kind: "quiz",
        stage: "make",
        title: "Skenario terminal",
        prompt:
          "Kamu membuka terminal di folder D:\\latihan lalu mengetik 'cd proyek'. Apa yang berubah?",
        xp: 15,
        options: [
          "Folder proyek dibuat",
          "Folder yang sedang aktif di terminal berpindah ke D:\\latihan\\proyek",
          "Program proyek langsung dijalankan",
          "Semua file di folder proyek dihapus",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Membuat folder memakai perintah lain (mkdir).",
          "Tepat. cd berarti change directory: berpindah folder aktif.",
          "cd hanya berpindah folder; program dijalankan dengan perintah lain.",
          "cd tidak menghapus file apa pun.",
        ],
        explanation:
          "Perintah 'cd proyek' memindahkan folder aktif terminal ke subfolder 'proyek'. Perintah berikutnya akan dijalankan di folder itu.",
      },
      {
        id: "m0-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Urutan perintah",
        prompt:
          "Apa yang terjadi saat tiga perintah ini dijalankan berurutan di terminal?",
        xp: 30,
        language: "bash",
        code: "rustc main.rs\n./main\ncd ..",
        requireReason: true,
        options: [
          "main.rs dikompilasi, program hasilnya dijalankan, lalu terminal pindah ke folder induk",
          "Program dijalankan dua kali",
          "Folder main dibuat, lalu dijalankan",
          "main.rs langsung dijalankan tanpa dikompilasi",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. rustc mengompilasi, ./main menjalankan executable, cd .. naik satu folder.",
          "Tidak ada program yang dijalankan dua kali.",
          "rustc bukan perintah untuk membuat folder.",
          "rustc dibutuhkan dulu sebelum executable bisa dijalankan.",
        ],
        explanation:
          "rustc main.rs menghasilkan executable bernama main (di Windows: main.exe). './main' menjalankannya. 'cd ..' berpindah ke folder induk.",
      },
      {
        id: "m0-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Miskonsepsi umum",
        prompt: "Pernyataan mana yang PALING tepat tentang komputer?",
        xp: 30,
        options: [
          "RAM menyimpan file secara permanen walaupun listrik mati.",
          "Menulis kode berarti program sudah berjalan.",
          "Program yang sedang berjalan adalah proses yang memakai CPU dan RAM.",
          "Compiler adalah tempat menulis kode.",
        ],
        correctIndex: 2,
        optionFeedback: [
          "Salah. RAM membutuhkan listrik; penyimpanan permanen ada di storage.",
          "Salah. Kode harus dikompilasi dan dijalankan dulu.",
          "Tepat. Proses adalah program yang sedang berjalan di memori dengan instruksi yang dieksekusi CPU.",
          "Salah. Tempat menulis kode adalah editor atau file source code.",
        ],
        explanation:
          "Proses adalah program yang sedang berjalan: instruksinya dieksekusi CPU dan datanya berada di RAM. Source code hanyalah teks sampai dikompilasi dan dijalankan.",
      },
    ],
    reflection: {
      prompt:
        "Jelaskan dengan bahasamu sendiri: apa bedanya menulis source code, mengompilasi, dan menjalankan program? Mengapa menyimpan file saja belum berarti program berjalan?",
      placeholder: "Tulis seperti sedang menjelaskan kepada Kael...",
      minLength: 40,
    },
    reviews: [
      {
        conceptId: "m0.memori",
        label: "RAM vs storage",
        activity: {
          id: "review-m0-memori",
          kind: "quiz",
          stage: "review",
          title: "Review · RAM dan storage",
          prompt: "Jika listrik mati saat sebuah program sedang berjalan, data di bagian mana yang hilang?",
          xp: 6,
          options: ["Storage", "RAM", "File di SSD", "Source code di hard disk"],
          correctIndex: 1,
          optionFeedback: [
            "Storage tetap menyimpan data tanpa listrik.",
            "Tepat. RAM membutuhkan listrik; isinya hilang saat listrik mati.",
            "File di SSD tersimpan permanen.",
            "Source code di hard disk tetap ada.",
          ],
          explanation: "RAM adalah memori kerja sementara. Tanpa listrik, isinya hilang; data permanen ada di storage.",
        },
      },
      {
        conceptId: "m0.pipeline",
        label: "Pipeline program",
        activity: {
          id: "review-m0-pipeline",
          kind: "quiz",
          stage: "review",
          title: "Review · Peran compiler",
          prompt: "Apa yang dihasilkan compiler dari source code?",
          xp: 6,
          options: ["File executable", "RAM baru", "Folder proyek", "Perintah terminal"],
          correctIndex: 0,
          optionFeedback: [
            "Tepat. Compiler menghasilkan executable yang bisa dijalankan.",
            "RAM adalah hardware, bukan hasil compiler.",
            "Folder proyek dibuat oleh pengguna atau tool lain.",
            "Perintah terminal ditulis pengguna.",
          ],
          explanation: "Compiler memeriksa source code lalu menghasilkan executable. Executable itulah yang dijalankan sebagai proses.",
        },
      },
    ],
  }),
];
