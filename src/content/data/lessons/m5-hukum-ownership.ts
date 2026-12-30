import { lessonSchema, type Lesson } from "../../schema";

export const m5HukumOwnershipLessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m5-hukum-ownership",
    moduleId: "M5",
    version: 1,
    order: 1,
    title: "Hukum Suci Ownership",
    subtitle: "Owner, scope, drop, move, Copy, Clone, dan memilih strategi yang tepat",
    estimatedMinutes: 45,
    objectives: [
      { id: "m5.owner-scope", text: "Menjelaskan owner, scope, dan drop." },
      { id: "m5.move", text: "Memprediksi kapan sebuah nilai dipindahkan (move) dan tidak bisa dipakai lagi." },
      { id: "m5.copy-clone", text: "Membedakan tipe Copy dan Clone serta kapan clone diperlukan." },
      { id: "m5.choose-ownership", text: "Memilih move, Copy, clone, atau borrow berdasarkan kontrak fungsi." },
    ],
    prerequisites: ["m2.first-program", "m3.bindings", "m4.functions"],
    ownershipLab: true,
    story: {
      arcTitle: "The Borrower's Oath",
      panels: [
        {
          id: "m5-p1",
          title: "Kontrak Artefak",
          visual: "guardian",
          caption:
            "Di Aula Kontrak, Penjaga Kontrak menyerahkan sebuah Buku Mantra kepada Kael. Hanya satu orang yang boleh memegang kepemilikan penuh atas artefak itu pada satu waktu.",
          alt: "Ilustrasi penjaga berjubah memegang buku bercahaya di aula tinggi.",
          dialogue: [
            {
              speaker: "Penjaga Kontrak",
              text: "Dengar baik-baik. Setiap artefak punya satu pemilik. Ketika pemiliknya meninggalkan ruangan, artefak itu dikembalikan ke kehampaan. Itulah drop.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Jadi selama aku di ruangan ini, aku yang bertanggung jawab atas bukunya?",
              side: "right",
            },
          ],
        },
        {
          id: "m5-p2",
          title: "Artefak yang Berpindah",
          visual: "treasury",
          caption:
            "Kael menyerahkan Buku Mantra kepada temannya. Sejak saat itu, tangan Kael kosong—bukan karena buku hilang, melainkan karena kepemilikannya berpindah.",
          alt: "Ilustrasi dua sosok dengan satu buku bercahaya berpindah tangan.",
          dialogue: [
            {
              speaker: "Kael",
              text: "Tapi aku masih ingin membacanya!",
              side: "right",
            },
            {
              speaker: "Penjaga Kontrak",
              text: "Pemilik baru sudah memegangnya. Kalau kau tetap memakainya, itulah yang dicegah compiler: dua pemilik atas satu nilai.",
              side: "left",
            },
          ],
        },
        {
          id: "m5-p3",
          title: "Segel Kembar",
          visual: "scroll",
          caption:
            "Untuk batu permata kecil, menyalin tiruan itu murah dan otomatis. Untuk Buku Mantra yang berat, menyalin berarti membuat buku baru secara sadar—dan itu punya biaya.",
          alt: "Ilustrasi dua buku identik dengan segel bercahaya dan tumpukan batu permata kecil.",
          dialogue: [
            {
              speaker: "Penjaga Kontrak",
              text: "Clone itu membuat salinan sungguhan, bukan memindahkan. Gunakan hanya ketika kau benar-benar butuh dua salinan.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Mengapa memori perlu dikelola",
          paragraphs: [
            "Setiap nilai yang dibuat program menempati memori. Di banyak bahasa, ada garbage collector yang mencari data yang sudah tidak dipakai lalu membersihkannya. Rust tidak memakai garbage collector; sebagai gantinya, Rust mengatur masa hidup data lewat aturan ownership yang diperiksa saat kompilasi. Kalau aturannya dilanggar, program tidak akan dikompilasi.",
            "Sebagai model konseptual, bayangkan dua area: stack untuk data berukuran tetap dan kecil yang dikelola sangat cepat, serta heap untuk data yang ukurannya bisa berubah seperti isi String. String menyimpan pegangan kecil (pointer, panjang, kapasitas) sementara teksnya berada di heap.",
          ],
          callout: {
            tone: "warning",
            title: "Batas analogi stack dan heap",
            body: "Jangan menghafal 'tipe X selalu di stack, tipe Y selalu di heap'. Compiler bebas mengoptimalkan penempatan. Yang penting untuk pemula: siapa yang memiliki data, kapan data dibersihkan, dan kapan kepemilikannya berpindah.",
          },
        },
        {
          heading: "Tiga aturan ownership",
          paragraphs: [
            "Ada tiga aturan yang menjadi dasar seluruh sistem ini. Bacalah sebagai hukum, bukan saran.",
          ],
          bullets: [
            "1. Setiap nilai yang dimiliki memiliki satu owner pada satu waktu. (Untuk tipe seperti String, hanya satu variabel yang memegang kepemilikan penuh.)",
            "2. Ketika owner keluar dari scope, nilainya di-drop: memori yang dimilikinya dibebaskan secara otomatis.",
            "3. Kepemilikan bisa dipindahkan (move) ke owner lain. Setelah dipindahkan, owner lama tidak lagi boleh memakai nilai itu.",
          ],
          code: {
            language: "rust",
            source:
              'fn main() {\n    let a = String::from("akademi"); // a memiliki String ini\n    {\n        let b = String::from("ruang"); // b owner di dalam blok\n        println!("{}", b);\n    } // b keluar scope → nilainya di-drop\n    println!("{}", a); // a masih hidup sampai akhir main\n}',
            caption: "Scope menentukan kapan sebuah nilai di-drop.",
          },
        },
        {
          heading: "Move: memindahkan kepemilikan",
          paragraphs: [
            "Untuk tipe yang memiliki data di heap seperti String, menulis let s2 = s1; tidak menyalin isi teksnya. Rust memindahkan kepemilikan: s2 sekarang menjadi pemilik, dan s1 dianggap tidak lagi valid. Hal yang sama terjadi saat kamu mengirim String ke fungsi atau mengembalikannya dari fungsi.",
            "Kalau kamu mencoba memakai s1 setelah dipindahkan, compiler menolak dengan error E0382: borrow of moved value. Ini bukan sekadar aturan formal—jika dua variabel sama-sama dianggap pemilik, keduanya bisa mencoba membebaskan memori yang sama saat drop.",
          ],
          code: {
            language: "rust",
            source:
              'fn main() {\n    let s1 = String::from("akademi");\n    let s2 = s1; // kepemilikan pindah ke s2\n    println!("{}", s2); // boleh\n    // println!("{}", s1); // error[E0382]: borrow of moved value: `s1`\n}\n\nfn pakai(teks: String) {\n    println!("{}", teks);\n} // teks di-drop di sini\n\n// let s = String::from("x");\n// pakai(s); // s dipindahkan ke parameter teks\n// println!("{}", s); // error: s sudah tidak valid',
            caption: "Move membuat owner lama tidak bisa dipakai lagi.",
          },
        },
        {
          heading: "Copy: tipe sederhana disalin otomatis",
          paragraphs: [
            "Tidak semua tipe dipindahkan. Tipe sederhana berukuran tetap seperti i32, u32, f64, bool, char, dan tuple yang seluruh isinya Copy, memiliki semantik Copy. Saat kamu menulis let y = x; untuk i32, nilainya disalin sehingga x dan y sama-sama valid.",
            "String, Vec, dan tipe lain yang memiliki data di heap tidak Copy. Jika kamu ingin salinannya, kamu harus memintanya secara eksplisit dengan Clone.",
          ],
          code: {
            language: "rust",
            source:
              'fn main() {\n    let x = 5;\n    let y = x; // i32 Copy: x disalin ke y\n    println!("{} {}", x, y); // 5 5, keduanya masih valid\n\n    let t = (true, \'K\', 3.5); // tuple dari tipe Copy juga Copy\n    let t2 = t;\n    println!("{:?} {:?}", t, t2);\n}',
            caption: "Tipe Copy disalin otomatis; kedua binding tetap bisa dipakai.",
          },
        },
        {
          heading: "Clone: salinan eksplisit dengan biaya",
          paragraphs: [
            "Clone membuat salinan data yang sepenuhnya baru. Untuk String, isi teks di heap ikut disalin, sehingga s1 dan s2 memiliki buffer masing-masing dan keduanya valid. Karena menyalin data bisa mahal, Rust tidak melakukannya diam-diam.",
          ],
          code: {
            language: "rust",
            source:
              'fn main() {\n    let s1 = String::from("akademi");\n    let s2 = s1.clone(); // salinan baru, keduanya pemilik sah\n    println!("{} {}", s1, s2); // akademi akademi\n}',
            caption: "clone() membuat salinan independen; s1 tetap valid.",
          },
          callout: {
            tone: "warning",
            title: "Clone bukan solusi default",
            body: "Memanggil .clone() di mana-mana membuat kode mudah dikompilasi, tetapi bisa membuang memori dan waktu. Sebelum memakai clone, tanyakan: apakah fungsi ini benar-benar butuh memiliki data sendiri, atau cukup meminjamnya?",
          },
        },
        {
          heading: "Memilih: move, Copy, clone, atau borrow",
          paragraphs: ["Gunakan pertanyaan-pertanyaan berikut saat memilih strategi kepemilikan."],
          bullets: [
            "Tipe Copy (angka, bool, char, tuple Copy): biarkan disalin otomatis.",
            "Fungsi hanya perlu membaca data dan pemanggil masih membutuhkannya: pinjam dengan referensi (akan dipelajari di pelajaran berikutnya).",
            "Pemanggil tidak membutuhkan nilai itu lagi dan fungsi menjadi pemilik barunya: pindahkan dengan move.",
            "Kamu benar-benar butuh dua salinan independen yang sama-sama dimiliki: gunakan clone secara sadar.",
          ],
        },
      ],
      glossary: [
        { term: "Ownership", definition: "Sistem aturan yang menentukan siapa pemilik data dan kapan data dibebaskan." },
        { term: "Owner", definition: "Variabel yang memegang kepemilikan penuh atas sebuah nilai." },
        { term: "Scope", definition: "Wilayah tempat sebuah binding hidup." },
        { term: "Drop", definition: "Pembebasan nilai secara otomatis saat owner keluar dari scope." },
        { term: "Move", definition: "Pemindahan kepemilikan dari satu binding ke binding lain." },
        { term: "Copy", definition: "Semantik salin otomatis untuk tipe sederhana seperti i32 dan bool." },
        { term: "Clone", definition: "Operasi salin eksplisit yang membuat data baru dan biasanya berbiaya." },
        { term: "Stack", definition: "Area memori untuk data berukuran tetap, dikelola cepat." },
        { term: "Heap", definition: "Area memori untuk data berukuran dinamis; diakses lewat pointer." },
        { term: "E0382", definition: "Kode error compiler saat nilai dipakai setelah dipindahkan." },
        { term: "Borrow", definition: "Meminjam nilai lewat referensi tanpa mengambil kepemilikan." },
      ],
    },
    workedExample: {
      title: "Menelusuri Buku Mantra baris demi baris",
      problem:
        "Kael ingin tahu mengapa program berikut gagal dikompilasi dan bagaimana dua perbaikan yang mungkin. Telusuri kepemilikan variabel di setiap baris.",
      steps: [
        {
          subgoal: "Amati keadaan awal",
          explanation:
            "Baris pertama membuat String di heap dengan teks 'akademi'. Pegangannya disimpan di s1, jadi s1 adalah owner.",
          code: 'let s1 = String::from("akademi"); // owner: s1',
        },
        {
          subgoal: "Terjadi move",
          explanation:
            "Baris kedua memindahkan kepemilikan ke s2. Mulai titik ini s1 tidak valid; yang memegang data hanya s2.",
          code: "let s2 = s1; // owner: s2, s1 tidak valid",
        },
        {
          subgoal: "Pemakaian pertama boleh, kedua tidak",
          explanation:
            "println! dengan s2 boleh. Jika baris terakhir diaktifkan, compiler menolak karena s1 sudah dipindahkan.",
          code: 'println!("{}", s2); // boleh\n// println!("{}", s1); // error[E0382]: borrow of moved value: `s1`',
        },
        {
          subgoal: "Perbaikan 1: clone sebelum move",
          explanation:
            "Jika kedua nilai memang dibutuhkan sebagai pemilik terpisah, clone membuat salinan baru. s1 tetap memegang data asli, s2 memegang salinannya.",
          code: "let s2 = s1.clone(); // sekarang keduanya valid",
        },
        {
          subgoal: "Perbaikan 2: pakai nilai Copy bila cukup",
          explanation:
            "Untuk angka kecil seperti i32, penyalinan otomatis. Tidak perlu clone dan tidak ada move.",
          code: "let x = 5;\nlet y = x; // x dan y sama-sama valid",
        },
      ],
      pitfall: {
        title: "Mengira clone selalu perbaikan terbaik",
        explanation:
          "clone memperbaiki error compile, tetapi belum tentu desain yang tepat. Jika fungsi hanya perlu membaca data, meminjamnya lebih hemat. Clone adalah pilihan sadar, bukan refleks.",
      },
    },
    activities: [
      {
        id: "m5-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: satu nilai, dua nama",
        prompt:
          'Apa yang terjadi saat kode ini dikompilasi? let s1 = String::from("halo"); let s2 = s1; println!("{}", s1);',
        xp: 0,
        options: [
          "Mencetak halo dua kali",
          "Gagal compile karena s1 sudah dipindahkan ke s2",
          "s2 menjadi tidak valid",
          "Mencetak teks kosong",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Hanya s2 yang memegang data setelah move; s1 tidak valid.",
          "Tepat. Inilah yang dijaga oleh aturan ownership (E0382).",
          "Justru s2 yang menjadi pemilik sah.",
          "Kompilasi gagal sebelum program berjalan.",
        ],
        explanation:
          "Untuk String, let s2 = s1; memindahkan kepemilikan. Memakai s1 setelahnya ditolak compiler.",
      },
      {
        id: "m5-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: Copy dan move dalam satu program",
        prompt: "Program berikut berhasil dikompilasi. Apa yang dicetak saat dijalankan?",
        xp: 10,
        language: "rust",
        code: 'fn main() {\n    let x = 5;\n    let y = x;\n    let s1 = String::from("rust");\n    let s2 = s1;\n    println!("{} {}", x, y);\n}',
        requireReason: true,
        options: [
          "5 5",
          "Gagal compile karena x sudah dipindah ke y",
          "Gagal compile karena s1 dipakai lagi",
          "5 0",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. x dan y sama-sama valid karena i32 Copy; s1 dipindahkan ke s2 tetapi tidak dipakai lagi.",
          "i32 adalah tipe Copy sehingga x disalin, bukan dipindah.",
          "s1 tidak dipakai setelah dipindahkan ke s2, jadi tidak ada pelanggaran.",
          "y bernilai 5, bukan 0.",
        ],
        explanation:
          "i32 memiliki semantik Copy, jadi x dan y sama-sama 5. String s1 dipindahkan ke s2, tetapi karena s1 tidak pernah dipakai lagi, program valid dan mencetak 5 5.",
      },
      {
        id: "m5-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Tipe mana yang Copy?",
        prompt: "Tipe mana yang memiliki semantik Copy sehingga penugasannya menyalin nilai secara otomatis?",
        xp: 12,
        options: ["String", "i32", "Vec<i32>", "(String, i32)"],
        correctIndex: 1,
        optionFeedback: [
          "String memiliki data di heap; penugasannya memindahkan kepemilikan.",
          "Tepat. i32 adalah tipe scalar sederhana berukuran tetap dan Copy.",
          "Vec memiliki data di heap; tidak Copy.",
          "Tuple hanya Copy jika semua elemennya Copy; String di dalamnya tidak Copy.",
        ],
        explanation:
          "Tipe sederhana berukuran tetap seperti i32, u32, f64, bool, dan char adalah Copy. Tipe yang memiliki data di heap seperti String dan Vec tidak Copy.",
      },
      {
        id: "m5-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: perbaiki dengan clone",
        prompt:
          "Fungsi duplikat gagal dikompilasi karena teks dipindahkan sebelum dikembalikan. Perbaiki dengan membuat salinan eksplisit memakai .clone() sehingga kedua String bisa dikembalikan.",
        xp: 15,
        starterCode:
          "fn duplikat(teks: String) -> (String, String) {\n    let salinan = teks;\n    (teks, salinan)\n}",
        publicExamples: [
          'duplikat(String::from("rust")) menghasilkan dua String berisi "rust"',
        ],
        hiddenTests:
          '#[test]\nfn case_1() {\n    let (a, b) = duplikat(String::from("rust"));\n    assert_eq!(a, "rust");\n    assert_eq!(b, "rust");\n}\n\n#[test]\nfn case_2() {\n    let (a, b) = duplikat(String::from(""));\n    assert_eq!(a.len() + b.len(), 0);\n}\n\n#[test]\nfn case_3() {\n    let (a, b) = duplikat(String::from("akademi"));\n    assert_eq!(a, b);\n    assert_eq!(a.len(), 7);\n}',
        hints: [
          "Baris let salinan = teks; memindahkan teks ke salinan, sehingga teks tidak valid lagi.",
          "Kamu perlu salinan baru tanpa menghilangkan teks asli: gunakan .clone().",
          "Ubah baris pertama menjadi let salinan = teks.clone();",
          "Isi fungsi: let salinan = teks.clone(); (teks, salinan)",
        ],
        workedSolution:
          "fn duplikat(teks: String) -> (String, String) {\n    let salinan = teks.clone();\n    (teks, salinan)\n}",
      },
      {
        id: "m5-make-explain-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: move vs Copy",
        prompt:
          "Jelaskan dengan kata-katamu sendiri mengapa let s2 = s1; membuat s1 tidak bisa dipakai untuk String, sedangkan let y = x; untuk x: i32 tetap membuat x bisa dipakai. Gunakan istilah move dan Copy.",
        xp: 20,
        minLength: 50,
        placeholder: "Tuliskan penjelasanmu...",
        checklist: [
          "Menyebut String memiliki data di heap sehingga kepemilikannya dipindahkan (move)",
          "Menyebut alasan keamanan: mencegah dua pemilik membebaskan data yang sama",
          "Menyebut i32 bertipe Copy sehingga nilainya disalin otomatis dan kedua binding tetap valid",
        ],
        sampleAnswer:
          "String memiliki data di heap. Saat let s2 = s1;, kepemilikan data dipindahkan (move) ke s2 dan s1 ditandai tidak valid, sehingga tidak ada dua pemilik yang bisa membebaskan memori yang sama. i32 adalah tipe Copy: nilainya disalin otomatis, jadi x dan y sama-sama valid.",
      },
      {
        id: "m5-make-1",
        kind: "quiz",
        stage: "make",
        title: "Pilih strategi yang tepat",
        prompt:
          "Kamu punya String bernama nama dan hanya perlu membacanya untuk mencetak salam. Setelah itu kamu masih memerlukan nama. Pilihan paling tepat adalah...",
        xp: 15,
        options: [
          "Kirim nama ke fungsi yang mengambil ownership lalu mengembalikannya",
          "Clone nama setiap kali akan dipakai",
          "Pinjam nama sebagai referensi (&nama atau &str) tanpa mengambil ownership",
          "Ubah nama menjadi i32",
        ],
        correctIndex: 2,
        optionFeedback: [
          "Bisa saja, tetapi merepotkan untuk fungsi yang hanya perlu membaca.",
          "Bekerja, tetapi menyalin data hanya untuk membaca itu boros dan bukan kebiasaan yang baik.",
          "Tepat. Fungsi yang hanya membaca cukup meminjam; pemanggil tetap memiliki nama. Detailnya di pelajaran berikutnya.",
          "Mengubah teks menjadi angka tidak masuk akal untuk kasus ini.",
        ],
        explanation:
          "Jika fungsi hanya perlu membaca data dan pemanggil masih membutuhkannya, meminjam lewat referensi adalah pilihan paling hemat. Clone adalah pilihan terakhir yang disadari.",
      },
      {
        id: "m5-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: array Copy",
        prompt:
          "Lengkapi fungsi jumlahkan yang menerima array [i32; 4] dan mengembalikan jumlah keempat elemennya. Perhatikan bahwa array berisi i32 adalah tipe Copy, sehingga pemanggil tetap bisa memakai array aslinya setelah dikirim ke fungsi.",
        xp: 30,
        starterCode:
          "fn jumlahkan(angka: [i32; 4]) -> i32 {\n    // TODO: jumlahkan keempat elemen array\n    0\n}",
        publicExamples: [
          "jumlahkan([1, 2, 3, 4]) == 10",
          "jumlahkan([0, 0, 0, 0]) == 0",
          "jumlahkan([-1, 1, -2, 2]) == 0",
        ],
        hiddenTests:
          "#[test]\nfn case_1() {\n    let data = [1, 2, 3, 4];\n    assert_eq!(jumlahkan(data), 10);\n    assert_eq!(data, [1, 2, 3, 4]);\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(jumlahkan([0, 0, 0, 0]), 0);\n}\n\n#[test]\nfn case_3() {\n    assert_eq!(jumlahkan([-1, 1, -2, 2]), 0);\n}\n\n#[test]\nfn case_4() {\n    let data = [10, 10, 10, 10];\n    let total = jumlahkan(data);\n    assert_eq!(total, 40);\n    assert_eq!(data[0], 10);\n}",
        hints: [
          "Kamu bisa menjumlahkan keempat elemen langsung: angka[0] + angka[1] + angka[2] + angka[3].",
          "Alternatifnya, siapkan total mutable lalu telusuri array dengan for n in angka { total += n; }.",
          "Jangan mengubah signature fungsi: parameter harus tetap angka: [i32; 4].",
          "Solusi dengan loop: let mut total = 0; for n in angka { total += n; } total",
        ],
        workedSolution:
          "fn jumlahkan(angka: [i32; 4]) -> i32 {\n    let mut total = 0;\n    for n in angka {\n        total += n;\n    }\n    total\n}",
      },
      {
        id: "m5-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Memakai nilai setelah move",
        prompt: "Apa yang terjadi saat program ini dikompilasi dan dijalankan?",
        xp: 30,
        language: "rust",
        code: 'fn main() {\n    let s1 = String::from("akademi");\n    let s2 = s1;\n    println!("{}", s2);\n    println!("{}", s1);\n}',
        requireReason: true,
        options: [
          "Mencetak akademi lalu akademi",
          "Gagal compile: s1 sudah dipindahkan ke s2 (E0382)",
          "Gagal compile karena String tidak bisa dicetak",
          "Mencetak akademi sekali",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Keduanya hanya akan valid jika s2 dibuat dengan s1.clone().",
          "Tepat. Setelah let s2 = s1;, s1 tidak lagi memiliki nilai; println! terakhir memakai nilai yang sudah dipindahkan.",
          "String bisa dicetak dengan {}; masalahnya bukan di situ.",
          "Kompilasi gagal seluruhnya, jadi program tidak berjalan sama sekali.",
        ],
        explanation:
          "let s2 = s1; memindahkan kepemilikan String ke s2. Pemakaian s1 di baris terakhir ditolak compiler dengan error E0382. Perbaikannya: pakai s1.clone() atau jangan memakai s1 lagi.",
      },
      {
        id: "m5-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Clone",
        prompt: "Pernyataan mana yang paling tepat tentang Clone?",
        xp: 30,
        options: [
          "Clone selalu lebih baik daripada meminjam.",
          "Clone membuat salinan data secara eksplisit dan bisa memiliki biaya, jadi gunakan hanya saat benar-benar perlu.",
          "Clone memindahkan kepemilikan ke variabel lain.",
          "Clone hanya berlaku untuk angka seperti i32.",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Clone menyalin data; untuk fungsi yang hanya membaca, meminjam lebih hemat.",
          "Tepat. Clone eksplisit, membuat data baru, dan bisa mahal untuk data besar.",
          "Clone menyalin, bukan memindahkan; pemilik asli tetap valid.",
          "Angka justru Copy dan tidak perlu clone; clone umumnya dipakai untuk tipe seperti String.",
        ],
        explanation:
          "Clone adalah operasi salin eksplisit yang membuat data baru dan bisa berbiaya. Ia bukan solusi default; pertimbangkan move, Copy, atau borrow terlebih dahulu.",
      },
    ],
    reflection: {
      prompt:
        "Jelaskan hukum ownership dengan bahasamu sendiri, lalu bandingkan analogi Buku Mantra dengan aturan Rust yang sebenarnya: apa yang sama dan apa yang tidak persis sama?",
      placeholder: "Tuliskan penjelasan dan batas analoginya...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m5.move",
        label: "Move dan variabel baru",
        activity: {
          id: "review-m5-move",
          kind: "prediction",
          stage: "review",
          title: "Review · Move",
          prompt: "Apa output dari program ini?",
          xp: 6,
          language: "rust",
          code: 'fn main() {\n    let nama = String::from("Kael");\n    let pindah = nama;\n    println!("{}", pindah);\n}',
          requireReason: false,
          options: [
            "Kael",
            "Gagal compile karena nama sudah dipindahkan",
            "Tidak mencetak apa pun",
            "Kael Kael",
          ],
          correctIndex: 0,
          optionFeedback: [
            "Tepat. Setelah move, pindah adalah pemilik yang sah, dan nama tidak dipakai lagi.",
            "nama memang tidak valid setelah move, tetapi ia tidak dipakai lagi di sini.",
            "println! mencetak isi pindah, yaitu Kael.",
            "println! hanya dipanggil sekali.",
          ],
          explanation:
            "Move membuat nama tidak valid, tetapi pindah menjadi pemilik sah. Karena nama tidak dipakai lagi, program valid dan mencetak Kael.",
        },
      },
      {
        conceptId: "m5.copy-clone",
        label: "Clone vs Copy",
        activity: {
          id: "review-m5-copy-clone",
          kind: "quiz",
          stage: "review",
          title: "Review · Copy",
          prompt: "Mengapa let y = x; tetap membuat x valid ketika x bertipe i32?",
          xp: 6,
          options: [
            "Karena i32 adalah tipe Copy sehingga nilainya disalin otomatis",
            "Karena i32 disimpan di heap",
            "Karena Rust lupa memeriksa x",
            "Karena i32 selalu dipindahkan",
          ],
          correctIndex: 0,
          optionFeedback: [
            "Tepat. Tipe sederhana seperti i32 memiliki semantik Copy.",
            "i32 adalah data kecil berukuran tetap; bukan karena heap.",
            "Rust memeriksa semua pemakaian; tidak ada yang terlewat.",
            "Jika dipindahkan, x tidak akan valid.",
          ],
          explanation: "i32 bertipe Copy: penugasan menyalin nilainya, sehingga x dan y sama-sama valid.",
        },
      },
    ],
  }),
];
