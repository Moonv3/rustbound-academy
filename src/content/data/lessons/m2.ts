import { lessonSchema, type Lesson } from "../../schema";

const helloStarter = `fn main() {
    println!("Halo, Rustbound!");
}`;

export const m2Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m2-kontak-pertama-rust",
    moduleId: "M2",
    version: 1,
    order: 1,
    title: "Pertemuan Pertama dengan Rust",
    subtitle: "rustup, rustc, Cargo, dan program Rust pertamamu",
    estimatedMinutes: 35,
    objectives: [
      { id: "m2.toolchain", text: "Menjelaskan peran rustup, rustc, dan Cargo." },
      { id: "m2.cargo-project", text: "Membuat proyek melalui Cargo dan mengenali Cargo.toml, src/main.rs, serta Cargo.lock." },
      { id: "m2.cargo-commands", text: "Membedakan efek cargo check, cargo build, dan cargo run." },
      { id: "m2.first-program", text: "Menulis dan memodifikasi program main() dengan println!." },
    ],
    prerequisites: ["m0.pipeline", "m1.kontrol"],
    story: {
      arcTitle: "The First Spell",
      panels: [
        {
          id: "m2-p1",
          title: "Tiga Perkakas di Meja Mentor",
          visual: "terminal",
          caption:
            "Mentor Sera menaruh tiga perkakas di meja: sebuah pengelola perkakas, sebuah penerjemah mantra, dan sebuah asisten proyek.",
          alt: "Ilustrasi terminal bercahaya dengan tiga ikon perkakas berjajar.",
          dialogue: [
            {
              speaker: "Mentor Sera",
              text: "Banyak pemula mengira ketiganya sama. Padahal rustup, rustc, dan Cargo punya tugas berbeda. Hari ini kita pakai ketiganya untuk mantra pertamamu.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Kalau aku salah memanggil salah satunya, apakah akademi meledak?",
              side: "right",
            },
            {
              speaker: "Mentor Sera",
              text: "Tidak. Compiler akan memberitahumu apa yang salah. Anggap pesan errornya sebagai guru, bukan hukuman.",
              side: "left",
            },
          ],
        },
        {
          id: "m2-p2",
          title: "Mantra Pertama Menyala",
          visual: "spark",
          caption:
            "Untuk pertama kalinya, Kael melihat tulisannya sendiri menjadi program yang benar-benar berjalan.",
          alt: "Ilustrasi percikan cahaya membentuk teks di layar gelap.",
          dialogue: [
            {
              speaker: "Kael",
              text: "Layarnya benar-benar menampilkan kalimatku... Aku yang menulisnya!",
              side: "right",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Tiga alat yang sering tertukar",
          paragraphs: [
            "Di ekosistem Rust ada tiga nama yang mirip tetapi berbeda peran. Memahami pembagian tugasnya akan menghemat banyak kebingungan.",
          ],
          bullets: [
            "rustup — pengelola toolchain. Ia yang memasang dan mengganti versi Rust (stable, beta, nightly) beserta komponen seperti rustfmt dan clippy.",
            "rustc — compiler Rust itu sendiri. Ia membaca file .rs dan menghasilkan executable atau library, serta menampilkan diagnostic saat ada kesalahan.",
            "Cargo — manajer proyek dan build tool. Ia membuat proyek, mengunduh dependency, memanggil rustc dengan benar, dan menjalankan test.",
          ],
          callout: {
            tone: "tip",
            title: "Cara mengingat",
            body: "rustup mengurus perkakas, rustc menerjemahkan kode, Cargo mengurus proyek. Saat belajar, kamu hampir selalu memakai Cargo; rustc dipanggil oleh Cargo di belakang layar.",
          },
        },
        {
          heading: "Membuat proyek pertama",
          paragraphs: [
            "Semua proyek Rust dimulai dari folder proyek. Cargo bisa membuatkan struktur awalnya untukmu. Buka terminal, lalu jalankan dua perintah berikut.",
          ],
          code: {
            language: "bash",
            source: "cargo new latihan_pertama\ncd latihan_pertama",
            caption: "Membuat proyek baru dan masuk ke foldernya.",
          },
          bullets: [
            "Cargo.toml — manifest proyek: nama, versi, edition Rust, dan daftar dependency. Ini bukan source code program.",
            "src/main.rs — source code program utama yang kamu tulis.",
            "Cargo.lock — catatan versi dependency yang terkunci agar build bisa diulang. Jangan diedit manual; kelola lewat Cargo.",
            "target/ — hasil build. Boleh dihapus; Cargo akan membuatnya lagi. Jangan menulis kode di sini.",
            ".gitignore — memberi tahu Git bahwa folder target/ tidak perlu ikut disimpan.",
          ],
        },
        {
          heading: "cargo check, cargo build, dan cargo run",
          paragraphs: [
            "Tiga perintah ini sering dipakai sehari-hari. Ketiganya memeriksa kode, tetapi hasil akhirnya berbeda.",
          ],
          bullets: [
            "cargo check — memeriksa apakah kode bisa dikompilasi secepat mungkin, tanpa menghasilkan executable akhir dan tanpa menjalankan program.",
            "cargo build — mengompilasi kode dan menghasilkan executable di folder target/debug.",
            "cargo run — mengompilasi bila perlu, lalu menjalankan executable tersebut.",
          ],
          callout: {
            tone: "warning",
            title: "cargo check bukan menjalankan program",
            body: "Setelah cargo check berhasil, program belum tentu sudah dijalankan. Kamu tidak akan melihat output println! sampai memakai cargo run.",
          },
        },
        {
          heading: "Program pertama: main dan println!",
          paragraphs: [
            "Setiap program Rust yang bisa dijalankan dimulai dari fungsi main. Di dalam main kita memanggil println! untuk mencetak teks ke layar diikuti baris baru.",
          ],
          code: {
            language: "rust",
            source: 'fn main() {\n    println!("Halo, Rustbound!");\n}',
            caption: "Isi src/main.rs. Jalankan dengan cargo run.",
          },
          bullets: [
            "fn main() — titik masuk program. Kurung kurawal { } membungkus isi fungsi.",
            "println! — macro untuk mencetak teks. Tanda seru (!) menandakan ia macro, bukan fungsi biasa.",
            "\"Halo, Rustbound!\" — string literal, yaitu teks yang ditulis langsung di antara tanda kutip ganda.",
            "Titik koma (;) mengakhiri sebuah statement. Lupa titik koma adalah kesalahan pemula yang paling sering muncul.",
          ],
        },
        {
          heading: "Toolchain yang dapat diulang",
          paragraphs: [
            "Supaya kode yang sama berperilaku sama di komputer lain, kita mencatat versi toolchain. File rust-toolchain.toml di akar proyek memberi tahu rustup versi mana yang harus dipakai, sedangkan edition dicatat di Cargo.toml.",
          ],
          code: {
            language: "toml",
            source: '[toolchain]\nchannel = "1.101.0"\n',
            caption: "Contoh isi rust-toolchain.toml. Proyek akademi ini dipatok ke Rust 1.101.0 dengan edition 2024.",
          },
          callout: {
            tone: "note",
            title: "Edition dan versi",
            body: "Edition (misalnya 2024) adalah aturan bahasa untuk proyekmu. Versi toolchain (misalnya 1.101.0) adalah versi compiler-nya. Keduanya dicatat agar hasilnya bisa direproduksi.",
          },
        },
      ],
      glossary: [
        { term: "rustup", definition: "Pengelola toolchain Rust: memasang dan memilih versi compiler serta komponennya." },
        { term: "rustc", definition: "Compiler Rust yang mengubah source code menjadi executable atau library." },
        { term: "Cargo", definition: "Manajer proyek dan build tool Rust." },
        { term: "Cargo.toml", definition: "Manifest proyek berisi metadata dan dependency." },
        { term: "Cargo.lock", definition: "Catatan versi dependency yang terkunci untuk build yang dapat diulang." },
        { term: "target/", definition: "Folder hasil build." },
        { term: "Toolchain", definition: "Kombinasi compiler, standard library, dan perkakas pendukung." },
        { term: "Edition", definition: "Aturan bahasa Rust yang dipakai sebuah proyek, dicatat di Cargo.toml." },
        { term: "Macro", definition: "Kode yang menghasilkan kode; dipanggil dengan tanda seru seperti println!." },
      ],
    },
    workedExample: {
      title: "Dari folder kosong sampai program berjalan",
      problem: "Kael ingin membuat proyek baru bernama 'salam_akademi' yang mencetak sapaan, lalu menjalankannya.",
      steps: [
        {
          subgoal: "Buat proyek",
          explanation: "Cargo membuat folder proyek beserta Cargo.toml dan src/main.rs yang sudah berisi program 'Hello, world!'.",
          code: "cargo new salam_akademi\ncd salam_akademi",
        },
        {
          subgoal: "Ubah isi src/main.rs",
          explanation: "Buka src/main.rs di editor, lalu ganti isinya dengan program berikut. Simpan file.",
          code: 'fn main() {\n    println!("Selamat datang di Rustbound Academy!");\n}',
        },
        {
          subgoal: "Periksa lalu jalankan",
          explanation: "cargo check memastikan kode bisa dikompilasi. Setelah itu cargo run mengompilasi dan menjalankan program.",
          code: "cargo check\ncargo run",
        },
        {
          subgoal: "Amati output",
          explanation: "Program mencetak teks dari println! ke layar, lalu selesai dengan exit code 0.",
          code: "Selamat datang di Rustbound Academy!",
        },
      ],
      pitfall: {
        title: "Mengira Cargo.toml adalah kode program",
        explanation:
          "Menulis println! di Cargo.toml tidak akan membuat program mencetak apa pun. Kode program tinggal di src/main.rs; Cargo.toml hanya mengatur proyek.",
      },
    },
    activities: [
      {
        id: "m2-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Masih ingat M0?",
        prompt:
          "Kael menulis kode di src/main.rs lalu menyimpannya. Apa yang terjadi saat itu juga?",
        xp: 0,
        options: [
          "Program langsung berjalan",
          "Belum terjadi apa-apa sampai kode dikompilasi dan dijalankan",
          "Cargo otomatis menghapus file lama",
          "Compiler langsung mencetak output",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Menyimpan file hanya menaruh teks di storage.",
          "Tepat. Kode harus dikompilasi lalu executable-nya dijalankan.",
          "Menyimpan file tidak menghapus apa pun.",
          "Compiler tidak menjalankan program; ia menghasilkan executable.",
        ],
        explanation:
          "Menyimpan hanya menyimpan teks. Program baru berjalan setelah dikompilasi dan executable-nya dijalankan, misalnya lewat cargo run.",
      },
      {
        id: "m2-pre-2",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal",
        prompt: "Menurutmu, apa perbedaan rustup dan Cargo?",
        xp: 0,
        options: [
          "Keduanya sama saja, hanya nama berbeda",
          "rustup mengelola toolchain Rust; Cargo mengelola proyek dan menjalankan build",
          "rustup adalah editor kode; Cargo adalah compiler",
          "Cargo mengelola toolchain; rustup adalah compiler",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Keduanya berbeda peran.",
          "Tepat. Itulah pembagian tugasnya.",
          "rustup bukan editor; Cargo bukan compiler.",
          "Terbalik: rustup yang mengelola toolchain.",
        ],
        explanation:
          "rustup mengurus toolchain (versi compiler dan komponennya), sedangkan Cargo mengurus proyek: membuat, membangun, menguji, dan menjalankan.",
      },
      {
        id: "m2-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: dua baris output",
        prompt: "Sebelum menjalankan, prediksi apa yang ditampilkan program ini saat dijalankan dengan cargo run.",
        xp: 10,
        language: "rust",
        code: 'fn main() {\n    println!("Halo, Rustbound!");\n    println!("Petualangan dimulai.");\n}',
        requireReason: true,
        options: [
          "Halo, Rustbound! lalu Petualangan dimulai. (dua baris)",
          "Hanya Petualangan dimulai.",
          "Gagal dikompilasi karena ada dua println!.",
          "Tidak menampilkan apa pun.",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Kedua println! dijalankan berurutan dari atas ke bawah.",
          "Baris pertama juga dijalankan.",
          "Dua println! dalam satu main adalah hal yang wajar.",
          "println! selalu mencetak teksnya saat program berjalan.",
        ],
        explanation:
          "Program dijalankan dari atas ke bawah di dalam main. Masing-masing println! mencetak teksnya lalu pindah baris, jadi outputnya dua baris.",
      },
      {
        id: "m2-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Investigate: cargo check",
        prompt: "Kamu mengubah src/main.rs lalu menjalankan cargo check. Apa yang terjadi?",
        xp: 12,
        options: [
          "Cargo memeriksa apakah kode bisa dikompilasi, tetapi program tidak dijalankan.",
          "Cargo mengompilasi lalu langsung menjalankan program.",
          "Cargo membuat proyek baru.",
          "Cargo menghapus folder target.",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. cargo check hanya memeriksa, tanpa menjalankan dan tanpa menghasilkan executable akhir.",
          "Itu yang dilakukan cargo run.",
          "Proyek baru dibuat dengan cargo new.",
          "cargo check tidak menghapus hasil build.",
        ],
        explanation:
          "cargo check adalah pemeriksaan cepat. Output println! baru terlihat saat kamu menjalankan cargo run.",
      },
      {
        id: "m2-guided-1",
        kind: "quiz",
        stage: "guided",
        title: "Mengenali file proyek",
        prompt: "File mana yang berisi kode program yang kamu tulis?",
        xp: 12,
        options: ["Cargo.toml", "src/main.rs", "Cargo.lock", "target/debug"],
        correctIndex: 1,
        optionFeedback: [
          "Cargo.toml adalah manifest berisi metadata dan dependency.",
          "Tepat. src/main.rs adalah source code program utama.",
          "Cargo.lock mencatat versi dependency yang terkunci.",
          "target/debug berisi hasil build, bukan kode yang kamu tulis.",
        ],
        explanation:
          "Kode program ditulis di src/main.rs. Cargo.toml mengatur proyek, Cargo.lock mengunci dependency, dan target/ menyimpan hasil build.",
      },
      {
        id: "m2-modify-1",
        kind: "code-run",
        stage: "modify",
        title: "Code lab: kartu sambutan",
        prompt:
          "Ubah program di editor sehingga mencetak DUA baris persis seperti ini:\nbaris 1: Halo, Rustbound!\nbaris 2: Aku siap belajar Rust.\nSetelah yakin, klik 'Jalankan program'.",
        xp: 25,
        starterCode: helloStarter,
        examples: [
          {
            name: "Keluaran yang diharapkan",
            stdin: "",
            expectedStdout: "Halo, Rustbound!\nAku siap belajar Rust.\n",
          },
        ],
        hiddenCases: [
          {
            name: "Kasus tersembunyi 1",
            stdin: "",
            expectedStdout: "Halo, Rustbound!\nAku siap belajar Rust.\n",
          },
        ],
        hints: [
          "Program sudah mencetak baris pertama. Kamu hanya perlu menambahkan satu baris cetakan lagi.",
          "Tambahkan println! kedua di dalam main, setelah println! yang pertama.",
          'Tulis persis: println!("Aku siap belajar Rust.");',
          'Isi lengkap main: println!("Halo, Rustbound!"); lalu println!("Aku siap belajar Rust.");',
        ],
        workedSolution:
          'fn main() {\n    println!("Halo, Rustbound!");\n    println!("Aku siap belajar Rust.");\n}',
      },
      {
        id: "m2-make-1",
        kind: "parsons",
        stage: "make",
        title: "Susun alur kerja Cargo",
        prompt: "Susun perintah terminal berikut agar proyek baru dibuat, folder aktif berpindah, lalu program dijalankan.",
        xp: 20,
        language: "text",
        lines: ["cargo new latihan_pertama", "cd latihan_pertama", "cargo run"],
        explanation:
          "cargo new membuat folder proyek, cd masuk ke folder itu, lalu cargo run mengompilasi dan menjalankan program di dalamnya. Tanpa cd, cargo run akan dijalankan di folder yang salah.",
      },
      {
        id: "m2-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Membaca kesalahan compiler",
        prompt: "Apa yang terjadi saat program ini dijalankan dengan cargo run?",
        xp: 30,
        language: "rust",
        code: 'fn main() {\n    let x = 5\n    println!("{}", x);\n}',
        requireReason: true,
        options: [
          "Mencetak 5",
          "Gagal dikompilasi karena ada kesalahan sintaks: statement 'let x = 5' tidak diakhiri titik koma",
          "Mencetak 0",
          "Gagal dikompilasi karena println! tidak boleh mencetak variabel",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Program tidak sampai berjalan karena kompilasi gagal.",
          "Tepat. Compiler menunjuk baris 'let x = 5' dan meminta titik koma.",
          "Tidak ada yang dicetak; kompilasi berhenti lebih dulu.",
          "println! justru biasa mencetak variabel dengan format {}.",
        ],
        explanation:
          "Setiap statement let diakhiri titik koma. Tanpa itu compiler melaporkan syntax error pada baris tersebut. Perbaikannya: let x = 5;",
      },
      {
        id: "m2-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Peran alat",
        prompt: "Pernyataan mana yang BENAR tentang rustup, rustc, dan Cargo?",
        xp: 30,
        options: [
          "rustup mengelola toolchain; rustc adalah compiler; Cargo membuat dan membangun proyek.",
          "Cargo adalah compiler; rustc mengelola toolchain; rustup membuat proyek.",
          "rustup, rustc, dan Cargo adalah tiga nama untuk program yang sama.",
          "rustup menjalankan program; Cargo hanya untuk menguji; rustc hanya untuk mengedit kode.",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Itulah pembagian tugas ketiganya.",
          "Terbalik. rustc adalah compiler, bukan Cargo.",
          "Ketiganya program berbeda dengan tugas berbeda.",
          "Tidak ada yang benar di pernyataan ini.",
        ],
        explanation:
          "rustup mengurus toolchain, rustc mengompilasi kode, dan Cargo mengelola proyek serta memanggil compiler di belakang layar.",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan dengan bahasamu sendiri: apa perbedaan cargo check, cargo build, dan cargo run? Kapan kamu akan memakai masing-masing?",
      placeholder: "Tuliskan pemahamanmu tentang tiga perintah Cargo...",
      minLength: 40,
    },
    reviews: [
      {
        conceptId: "m2.cargo-commands",
        label: "Perintah Cargo",
        activity: {
          id: "review-m2-cargo-commands",
          kind: "quiz",
          stage: "review",
          title: "Review · cargo run",
          prompt: "Perintah mana yang mengompilasi (bila perlu) lalu menjalankan program?",
          xp: 6,
          options: ["cargo new", "cargo check", "cargo run", "cargo fmt"],
          correctIndex: 2,
          optionFeedback: [
            "cargo new membuat proyek baru.",
            "cargo check hanya memeriksa tanpa menjalankan.",
            "Tepat. cargo run mengompilasi lalu menjalankan program.",
            "cargo fmt merapikan format kode.",
          ],
          explanation: "cargo run mengompilasi program bila perlu lalu langsung menjalankannya.",
        },
      },
      {
        conceptId: "m2.cargo-project",
        label: "Struktur proyek Cargo",
        activity: {
          id: "review-m2-project-files",
          kind: "quiz",
          stage: "review",
          title: "Review · Cargo.toml",
          prompt: "Di file mana nama proyek, edition, dan daftar dependency dideklarasikan?",
          xp: 6,
          options: ["src/main.rs", "Cargo.toml", "Cargo.lock", "target/debug"],
          correctIndex: 1,
          optionFeedback: [
            "src/main.rs berisi kode program.",
            "Tepat. Cargo.toml adalah manifest proyek.",
            "Cargo.lock mencatat versi dependency yang terkunci secara otomatis.",
            "target/debug berisi hasil build.",
          ],
          explanation: "Cargo.toml adalah manifest: metadata proyek, edition, dan dependency ditulis di sana.",
        },
      },
    ],
  }),
];
