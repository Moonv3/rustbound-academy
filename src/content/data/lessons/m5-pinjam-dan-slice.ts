import { lessonSchema, type Lesson } from "../../schema";

export const m5PinjamLessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m5-pinjam-dan-slice",
    moduleId: "M5",
    version: 1,
    order: 2,
    title: "Pinjam Meminjam dan Slice",
    subtitle: "Referensi immutable dan mutable, aturan aliasing, slice, dan dangling reference",
    estimatedMinutes: 45,
    objectives: [
      { id: "m5.borrow-rules", text: "Menjelaskan bahwa referensi meminjam nilai tanpa mengambil ownership." },
      { id: "m5.mut-borrow", text: "Menerapkan aturan banyak immutable borrow atau satu mutable borrow, tidak keduanya saat aktif." },
      { id: "m5.slice", text: "Membedakan String dan &str serta menggunakan slice sederhana." },
      { id: "m5.dangling", text: "Menjelaskan mengapa compiler mencegah dangling reference." },
    ],
    prerequisites: ["m5.owner-scope", "m5.move", "m4.functions"],
    story: {
      arcTitle: "The Borrower's Oath",
      panels: [
        {
          id: "m5b-p1",
          title: "Kontrak Peminjaman",
          visual: "guardian",
          caption:
            "Di Aula Kontrak, Kael boleh meminjamkan Buku Mantra kepada banyak sarjana untuk dibaca bersama-sama. Namun jika seseorang ingin menulis catatan baru di buku itu, semua pembaca lain harus menutup buku lebih dulu.",
          alt: "Ilustrasi penjaga kontrak dengan beberapa pembaca memegang salinan cahaya dari satu buku.",
          dialogue: [
            {
              speaker: "Penjaga Kontrak",
              text: "Banyak pembaca sekaligus: boleh. Satu penulis tanpa pembaca lain: boleh. Satu penulis bersama pembaca lain: tidak.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Kenapa begitu?",
              side: "right",
            },
            {
              speaker: "Penjaga Kontrak",
              text: "Bayangkan seseorang membaca halaman yang sedang dihapus orang lain. Kacau, bukan? Compiler mencegahnya sebelum program berjalan.",
              side: "left",
            },
          ],
        },
        {
          id: "m5b-p2",
          title: "Jendela ke Arsip",
          visual: "lighthouse",
          caption:
            "Slice diibaratkan jendela yang melihat sebagian isi arsip. Jendela bukan salinan arsip, dan jendela tidak boleh tetap ada setelah arsipnya musnah.",
          alt: "Ilustrasi jendela bercahaya yang menampilkan sebagian rak arsip.",
          dialogue: [
            {
              speaker: "Mentor Sera",
              text: "&str adalah jendela ke teks milik orang lain. Ia tidak memiliki teksnya; ia hanya menunjuk ke sana.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Referensi: meminjam tanpa memiliki",
          paragraphs: [
            "Referensi memungkinkan fungsi atau variabel lain memakai sebuah nilai tanpa mengambil kepemilikannya. Kamu membuat referensi dengan tanda &, misalnya let r = &nama;. Tipe r adalah &String, dibaca 'referensi ke String'.",
            "Selama dipinjam, pemilik asli tetap bertanggung jawab atas nilai itu dan tetap menjadi pemilik setelah peminjaman selesai. Karena referensi tidak memiliki data, ia tidak di-drop bersama datanya. Untuk membaca nilai di balik referensi, gunakan *r (dereference) bila diperlukan; banyak method seperti len() bisa dipanggil langsung.",
          ],
          code: {
            language: "rust",
            source:
              'fn hitung_panjang(teks: &String) -> usize {\n    teks.len()\n}\n\nfn main() {\n    let nama = String::from("rustbound");\n    let r = &nama;                        // meminjam secara immutable\n    let panjang = hitung_panjang(&nama);  // meminjam lagi: boleh\n    println!("{} {} {}", nama, r, panjang); // nama tetap pemilik\n}',
            caption: "Banyak referensi immutable ke nilai yang sama diperbolehkan.",
          },
        },
        {
          heading: "Mutable reference dan aturan aliasing",
          paragraphs: [
            "Jika kamu perlu mengubah nilai lewat referensi, gunakan mutable reference &mut T. Pembuatnya juga harus mutable. Namun ada batas tegas: selama sebuah mutable reference aktif, tidak boleh ada referensi lain (mutable maupun immutable) ke nilai yang sama. Pemilik asli juga tidak boleh dipakai selama pinjaman mutable itu masih aktif.",
            "Aturan ini sering disebut aturan aliasing: pada satu waktu, untuk sebuah nilai, kamu boleh punya banyak &T, atau tepat satu &mut T, tetapi tidak keduanya sekaligus.",
          ],
          code: {
            language: "rust",
            source:
              'fn main() {\n    let mut nama = String::from("Kael");\n\n    // let r1 = &nama;\n    // let r2 = &mut nama;   // error[E0502]: tidak boleh mutable saat ada immutable borrow\n    // println!("{} {}", r1, r2);\n\n    {\n        let r = &mut nama;\n        r.push_str(" dari Akademi"); // boleh: hanya ada satu mutable borrow\n        println!("{}", r);\n    } // pinjaman mutable berakhir di sini\n\n    println!("{}", nama); // pemilik bisa dipakai lagi\n}',
            caption: "Mutable borrow bersifat eksklusif; setelah selesai, pemilik kembali bebas dipakai.",
          },
          callout: {
            tone: "note",
            title: "Pinjaman berakhir setelah pemakaian terakhir",
            body: "Compiler modern memakai non-lexical lifetimes (NLL): pinjaman dianggap selesai setelah pemakaian terakhirnya, bukan selalu sampai akhir blok. Karena itu dua mutable borrow boleh ditulis berurutan selama tidak tumpang tindih.",
          },
        },
        {
          heading: "Mengapa aturan ini ada?",
          paragraphs: [
            "Aturan borrow mencegah dua masalah besar sekaligus. Pertama, data race: dua akses bersamaan di mana setidaknya satu menulis, tanpa sinkronisasi. Kedua, dangling reference: referensi ke data yang sudah dibebaskan. Karena pelanggaran ditolak saat kompilasi, program Rust yang lolos tidak akan mengalami kedua masalah itu di bagian kode yang diperiksa compiler.",
            "Konsekuensinya, kamu tidak perlu dan tidak boleh 'hati-hati' agar dua mutable borrow tidak bentrok. Compiler tidak mengizinkannya sama sekali; solusinya adalah mengatur urutan pemakaian atau mempersempit scope pinjaman.",
          ],
        },
        {
          heading: "Slice: jendela ke data",
          paragraphs: [
            "Slice adalah referensi ke sebagian atau seluruh data milik orang lain. Untuk teks ada string slice &str. String literal seperti \"rust\" sebenarnya bertipe &'static str: teksnya tertanam di program dan dipinjam selama program hidup. Fungsi yang menerima &str bisa dipanggil dengan String lewat peminjaman (&nama), karena &String dapat dikonversi otomatis menjadi &str (deref coercion).",
            "Untuk array dan koleksi, slice-nya bertipe &[T]. Kamu juga bisa mengambil potongan dengan range, misalnya &angka[1..3]. Untuk teks, slicing dengan indeks byte hanya aman di batas karakter UTF-8; kita akan membahas ini lebih dalam di M7.",
          ],
          code: {
            language: "rust",
            source:
              'fn sapa(teks: &str) -> String {\n    format!("Halo, {}!", teks)\n}\n\nfn main() {\n    let nama = String::from("Kael");\n    let hasil = sapa(&nama);      // &String → &str\n    println!("{}", hasil);        // Halo, Kael!\n    println!("{}", nama);         // nama tetap milik main\n\n    let angka = [10, 20, 30, 40];\n    let potongan: &[i32] = &angka[1..3]; // [20, 30]\n    println!("{:?}", potongan);\n}',
            caption: "&str dan &[T] adalah pandangan tanpa kepemilikan.",
          },
        },
        {
          heading: "Dangling reference: referensi ke data yang sudah hilang",
          paragraphs: [
            "Dangling reference adalah referensi yang menunjuk ke data yang sudah tidak ada. Rust mencegahnya lewat aturan borrow dan pemeriksaan lifetime: kamu tidak bisa mengembalikan referensi ke variabel lokal yang akan di-drop saat fungsi selesai.",
            "Lifetime di Rust adalah tentang seberapa lama sebuah referensi valid, bukan timer runtime. Anotasi lifetime seperti 'a baru akan kita pelajari secara bertahap di M10; untuk sekarang cukup pahami bahwa compiler memastikan referensi tidak hidup lebih lama dari datanya.",
          ],
          code: {
            language: "rust",
            source:
              '// fn rujukan() -> &String {      // error: missing lifetime specifier\n//     let s = String::from("x");\n//     &s                         // s di-drop di akhir fungsi → referensi menggantung\n// }\n\nfn panjang_sementara() -> usize {\n    let s = String::from("sementara");\n    s.len() // mengembalikan nilai usize (Copy), bukan referensi ke s\n}',
            caption: "Mengembalikan nilai milik sendiri boleh; mengembalikan referensi ke data lokal tidak.",
          },
        },
      ],
      glossary: [
        { term: "Referensi", definition: "Alamat ke data milik pihak lain, ditulis dengan &." },
        { term: "Borrow", definition: "Tindakan meminjam nilai lewat referensi tanpa mengambil kepemilikan." },
        { term: "&T", definition: "Referensi immutable: hanya membaca data." },
        { term: "&mut T", definition: "Referensi mutable: boleh mengubah data, tetapi eksklusif." },
        { term: "Dereference (*)", definition: "Mengakses nilai yang ditunjuk referensi." },
        { term: "Aliasing", definition: "Adanya lebih dari satu jalur akses ke data yang sama." },
        { term: "NLL", definition: "Non-lexical lifetimes: pinjaman berakhir setelah pemakaian terakhirnya." },
        { term: "Slice", definition: "Referensi ke sebagian atau seluruh data tanpa mengambil kepemilikan." },
        { term: "&str", definition: "String slice: pandangan ke data teks UTF-8." },
        { term: "&[T]", definition: "Slice dari array atau koleksi bertipe T." },
        { term: "Dangling reference", definition: "Referensi ke data yang sudah dibebaskan." },
        { term: "Lifetime", definition: "Rentang validitas sebuah referensi." },
      ],
    },
    workedExample: {
      title: "Konflik pinjaman dan cara memperbaikinya",
      problem:
        "Kael menulis program yang gagal dikompilasi karena konflik peminjaman. Temukan penyebabnya dan perbaiki tanpa menghapus kebutuhan untuk membaca maupun mengubah data.",
      steps: [
        {
          subgoal: "Baca error compiler",
          explanation:
            "Baris let r2 = &mut nama; ditolak karena nama masih dipinjam secara immutable oleh r1, dan r1 masih dipakai di println! terakhir.",
          code: 'let mut nama = String::from("Kael");\nlet r1 = &nama;\nlet r2 = &mut nama; // error[E0502]\nprintln!("{}", r2);\nprintln!("{}", r1);',
        },
        {
          subgoal: "Tentukan masa hidup pinjaman",
          explanation:
            "r1 dipakai sampai println! terakhir, jadi pinjaman immutable-nya masih aktif saat r2 dibuat. Kita perlu menyelesaikan pemakaian r1 sebelum meminjam secara mutable.",
          code: 'let mut nama = String::from("Kael");\nlet r1 = &nama;\nprintln!("{}", r1);    // pemakaian terakhir r1\nlet r2 = &mut nama;   // sekarang boleh\nr2.push_str("!");\nprintln!("{}", r2);',
        },
        {
          subgoal: "Periksa hasil",
          explanation:
            "Program mencetak Kael lalu Kael!. Setelah r2 selesai dipakai, pemilik nama juga bisa dipakai kembali.",
          code: 'println!("{}", nama); // Kael!',
        },
      ],
      pitfall: {
        title: "'Aku hati-hati kok' bukan solusi",
        explanation:
          "Rust tidak mengizinkan dua mutable borrow aktif walaupun programmer berjanji akan berhati-hati. Jika butuh mengubah data dari beberapa tempat, aturlah urutannya atau gunakan mekanisme interior mutability yang dibahas di M14.",
      },
    },
    activities: [
      {
        id: "m5b-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: siapa pemiliknya?",
        prompt:
          "Fungsi fn baca(teks: &String) menerima referensi. Apa yang terjadi pada kepemilikan teks di pemanggil?",
        xp: 0,
        options: [
          "Kepemilikan berpindah ke fungsi baca",
          "Pemanggil tetap pemilik karena fungsi hanya meminjam",
          "Teks langsung dihapus",
          "Gagal compile karena fungsi tidak boleh menerima referensi",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Kepemilikan hanya berpindah jika teks dikirim tanpa &.",
          "Tepat. Referensi meminjam; pemilik asli tidak berubah.",
          "Tidak ada yang dihapus saat meminjam.",
          "Fungsi sangat boleh menerima referensi.",
        ],
        explanation:
          "Dengan parameter &String, fungsi hanya meminjam. Pemanggil tetap pemilik dan bisa memakai teksnya lagi setelah peminjaman selesai.",
      },
      {
        id: "m5b-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: dua pinjaman yang bentrok",
        prompt: "Apa yang terjadi saat program ini dikompilasi dan dijalankan?",
        xp: 10,
        language: "rust",
        code: 'fn main() {\n    let mut nama = String::from("Kael");\n    let r1 = &nama;\n    let r2 = &mut nama;\n    println!("{}", r2);\n    println!("{}", r1);\n}',
        requireReason: true,
        options: [
          "Mencetak Kael lalu Kael",
          "Gagal compile: nama dipinjam immutable oleh r1 saat r2 mencoba meminjam mutable",
          "Gagal compile karena let mut tidak boleh dipakai dengan String",
          "Mencetak Kael sekali",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Mutable borrow tidak boleh aktif bersamaan dengan immutable borrow yang masih dipakai.",
          "Tepat. Karena r1 masih dipakai di akhir, pinjaman immutable-nya aktif saat r2 dibuat (E0502).",
          "let mut dengan String sepenuhnya valid.",
          "Kompilasi gagal, jadi tidak ada yang dicetak.",
        ],
        explanation:
          "r1 masih dipakai di println! terakhir, sehingga pinjaman immutable-nya belum selesai saat r2 = &mut nama dibuat. Compiler menolak kombinasi ini. Perbaiki dengan memakai r1 lebih dulu, baru meminjam mutable.",
      },
      {
        id: "m5b-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Berapa banyak mutable borrow?",
        prompt: "Pada satu waktu, berapa banyak mutable reference yang boleh aktif untuk satu nilai yang sama?",
        xp: 12,
        options: ["Nol", "Tepat satu", "Dua", "Tak terbatas"],
        correctIndex: 1,
        optionFeedback: [
          "Nol mutable borrow berarti nilai tidak pernah bisa diubah lewat referensi.",
          "Tepat. Mutable borrow bersifat eksklusif: tepat satu, dan tanpa pinjaman lain.",
          "Dua mutable reference aktif bersamaan ditolak compiler.",
          "Justru banyak immutable reference yang boleh; mutable dibatasi satu.",
        ],
        explanation:
          "Aturan aliasing: banyak &T, atau tepat satu &mut T, dan tidak ada pinjaman lain selama &mut T aktif.",
      },
      {
        id: "m5b-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: perbaiki pemanggilan yang memindahkan ownership",
        prompt:
          "Program di editor gagal dikompilasi karena teks dikirim ke hitung_panjang tanpa dipinjam. Perbaiki pemanggilan di main agar teks dipinjam sehingga tetap bisa dicetak setelahnya. Jangan mengubah signature hitung_panjang.",
        xp: 15,
        starterCode:
          'fn hitung_panjang(teks: &String) -> usize {\n    teks.len()\n}\nfn main() {\n    let teks = String::from("rustbound");\n    let panjang = hitung_panjang(teks);\n    println!("{} {}", teks, panjang);\n}',
        publicExamples: [
          'hitung_panjang(&String::from("rust")) == 4',
          'teks tetap bisa dipakai setelah dipinjam ke hitung_panjang',
        ],
        hiddenTests:
          '#[test]\nfn case_1() {\n    assert_eq!(hitung_panjang(&String::from("rust")), 4);\n}\n\n#[test]\nfn case_2() {\n    let teks = String::from("akademi");\n    let p = hitung_panjang(&teks);\n    assert_eq!(p, 7);\n    assert_eq!(teks, "akademi");\n}\n\n#[test]\nfn case_3() {\n    let kosong = String::new();\n    assert_eq!(hitung_panjang(&kosong), 0);\n}',
        hints: [
          "Lihat parameter hitung_panjang: ia meminta &String, bukan String.",
          "Di main, kirim referensi ke teks dengan menambahkan & di depan nama variabel.",
          "Ubah baris menjadi let panjang = hitung_panjang(&teks);",
        ],
        workedSolution:
          'fn hitung_panjang(teks: &String) -> usize {\n    teks.len()\n}\nfn main() {\n    let teks = String::from("rustbound");\n    let panjang = hitung_panjang(&teks);\n    println!("{} {}", teks, panjang);\n}',
      },
      {
        id: "m5b-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Tipe string literal",
        prompt: 'Apa tipe dari string literal "akademi"?',
        xp: 12,
        options: ["String", "&str (lebih tepatnya &'static str)", "char", "&[u8]"],
        correctIndex: 1,
        optionFeedback: [
          "String adalah tipe milik (owned) yang dibuat dengan String::from atau String::new.",
          "Tepat. String literal adalah slice teks statis yang dipinjam selama program hidup.",
          "char hanya satu karakter dengan kutip tunggal.",
          "Slice byte bukan tipe teks yang ditulis dengan kutip ganda.",
        ],
        explanation:
          "String literal bertipe &'static str: referensi ke teks yang tertanam dalam program. Karena itu fungsi yang menerima &str bisa langsung dipanggil dengan literal.",
      },
      {
        id: "m5b-make-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: mengapa aturan borrow penting?",
        prompt:
          "Jelaskan dengan bahasamu sendiri mengapa Rust melarang dua mutable borrow aktif, atau mutable borrow yang aktif bersamaan dengan immutable borrow. Hubungkan dengan keamanan data (referensi menggantung dan perubahan yang tidak terduga).",
        xp: 20,
        minLength: 50,
        placeholder: "Tuliskan penjelasanmu...",
        checklist: [
          "Menyebut aturan: banyak &T atau satu &mut T, tidak keduanya saat aktif",
          "Menyebut referensi mutable bisa mengubah data yang sedang dibaca pinjaman lain",
          "Menyebut alasan keamanan seperti mencegah data race atau referensi menggantung",
        ],
        sampleAnswer:
          "Jika ada satu &mut dan satu &T yang aktif bersamaan, kode bisa mengubah data lewat &mut sementara pembaca lain masih memegang referensi ke data lama, sehingga referensi itu bisa menjadi menggantung atau membaca nilai yang tidak terduga. Dengan aturan banyak &T atau satu &mut T, Rust menjamin selama ada pembaca tidak ada yang mengubah, dan selama ada penulis tidak ada pembaca lain.",
      },
      {
        id: "m5b-make-2",
        kind: "quiz",
        stage: "make",
        title: "Pilih signature untuk mengubah data",
        prompt:
          "Kamu punya let mut daftar = String::from(\"a\"); dan ingin menambahkan isi lewat sebuah fungsi agar daftar tetap dimiliki main. Signature fungsi mana yang paling tepat?",
        xp: 15,
        options: [
          "fn tambah(daftar: String)",
          "fn tambah(daftar: &String)",
          "fn tambah(daftar: &mut String)",
          "fn tambah(daftar: i32)",
        ],
        correctIndex: 2,
        optionFeedback: [
          "Parameter String mengambil kepemilikan; daftar di main tidak bisa dipakai lagi kecuali dikembalikan.",
          "&String hanya bisa membaca; fungsi tidak bisa mengubah isinya.",
          "Tepat. &mut String meminjam secara mutable sehingga fungsi bisa mengubah isi tanpa mengambil kepemilikan.",
          "i32 adalah angka, bukan teks.",
        ],
        explanation:
          "Untuk mengubah nilai tanpa mengambil kepemilikan, gunakan mutable reference &mut String. Pemanggil juga harus memiliki binding mutable.",
      },
      {
        id: "m5b-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: fungsi sapa dengan &str",
        prompt:
          "Lengkapi fungsi sapa yang menerima &str dan mengembalikan String berisi \"Halo, \" + teks + \"!\". Gunakan format!(\"Halo, {}!\", teks) — seperti println!, tetapi hasilnya dikembalikan sebagai String, bukan dicetak. Pemanggil tetap memiliki teks setelah dipanggil.",
        xp: 30,
        starterCode:
          'fn sapa(teks: &str) -> String {\n    // TODO: kembalikan String "Halo, " + teks + "!"\n    // Petunjuk: format!("Halo, {}!", teks)\n    String::new()\n}',
        publicExamples: ['sapa("Kael") == "Halo, Kael!"', 'sapa("") == "Halo, !"'],
        hiddenTests:
          '#[test]\nfn case_1() {\n    assert_eq!(sapa("Kael"), "Halo, Kael!");\n}\n\n#[test]\nfn case_2() {\n    assert_eq!(sapa(""), "Halo, !");\n}\n\n#[test]\nfn case_3() {\n    let nama = String::from("Sera");\n    let hasil = sapa(&nama);\n    assert_eq!(hasil, "Halo, Sera!");\n    assert_eq!(nama, "Sera");\n}\n\n#[test]\nfn case_4() {\n    assert_eq!(sapa("Rustbound"), "Halo, Rustbound!");\n}',
        hints: [
          "format! bekerja seperti println!, tetapi mengembalikan String alih-alih mencetak ke layar.",
          "Tulis format!(\"Halo, {}!\", teks) sebagai ekspresi terakhir fungsi, tanpa titik koma.",
          "Jangan mengubah signature: parameter harus tetap teks: &str dan return type String.",
          "Isi fungsi: format!(\"Halo, {}!\", teks)",
        ],
        workedSolution: 'fn sapa(teks: &str) -> String {\n    format!("Halo, {}!", teks)\n}',
      },
      {
        id: "m5b-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Borrow yang berurutan",
        prompt: "Apa yang terjadi saat program ini dikompilasi dan dijalankan?",
        xp: 30,
        language: "rust",
        code: 'fn main() {\n    let mut pesan = String::from("Halo");\n    {\n        let r = &mut pesan;\n        println!("{}", r);\n    }\n    let r2 = &mut pesan;\n    println!("{}", r2);\n}',
        requireReason: true,
        options: [
          "Mencetak Halo lalu Halo (dua baris)",
          "Gagal compile karena ada dua mutable borrow atas pesan",
          "Gagal compile karena pesan tidak bisa dipinjam dua kali",
          "Tidak mencetak apa pun",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Pinjaman mutable pertama berakhir di akhir blok dalam, sehingga pinjaman kedua sah. Keduanya mencetak Halo.",
          "Kedua pinjaman tidak aktif bersamaan: yang pertama sudah berakhir sebelum r2 dibuat.",
          "Meminjam ulang setelah pinjaman sebelumnya selesai adalah hal yang wajar.",
          "Kedua println! dijalankan dan mencetak Halo.",
        ],
        explanation:
          "r adalah mutable borrow yang hanya hidup di dalam blok { }. Setelah blok selesai, pinjaman berakhir dan pesan bisa dipinjam lagi secara mutable oleh r2. Output: Halo lalu Halo.",
      },
      {
        id: "m5b-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Dangling reference",
        prompt:
          'Mengapa fungsi fn rujukan() -> &String { let s = String::from("x"); &s } gagal dikompilasi?',
        xp: 30,
        options: [
          "Karena s lokal akan di-drop saat fungsi selesai, sehingga referensi yang dikembalikan akan menggantung",
          "Karena String tidak boleh dikembalikan dari fungsi",
          "Karena &String bukan tipe yang valid di Rust",
          "Karena s harus dideklarasikan mutable",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Referensi tidak boleh hidup lebih lama dari data yang ditunjuknya.",
          "String boleh dikembalikan dari fungsi (tanpa &), misalnya String::from(\"x\").",
          "&String adalah tipe yang valid; masalahnya adalah masa hidupnya.",
          "Mutability tidak ada hubungannya dengan referensi menggantung.",
        ],
        explanation:
          "s adalah variabel lokal yang di-drop di akhir fungsi. Mengembalikan &s berarti mengembalikan referensi ke data yang sudah tidak ada. Compiler menolaknya lewat pemeriksaan lifetime.",
      },
    ],
    reflection: {
      prompt:
        "Jelaskan aturan pinjam-meminjam dengan analogi Perpustakaan Kontrak, lalu tuliskan batas analoginya: apa yang tidak persis sama dengan aturan Rust yang sebenarnya?",
      placeholder: "Tuliskan penjelasan dan batas analoginya...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m5.borrow-rules",
        label: "Kapan mutable borrow boleh?",
        activity: {
          id: "review-m5-borrow-rules",
          kind: "quiz",
          stage: "review",
          title: "Review · Mutable borrow",
          prompt: "Kapan sebuah nilai boleh dipinjam secara mutable (&mut)?",
          xp: 6,
          options: [
            "Kapan saja, selama programmer berhati-hati",
            "Ketika tidak ada pinjaman lain yang aktif atas nilai itu",
            "Hanya jika tipe nilainya Copy",
            "Hanya di dalam fungsi main",
          ],
          correctIndex: 1,
          optionFeedback: [
            "Rust tidak mengandalkan kehati-hatian programmer untuk aturan ini.",
            "Tepat. &mut harus eksklusif: tidak ada &T atau &mut lain yang aktif.",
            "Tipe Copy justru disalin, bukan dipinjam secara mutable.",
            "Aturan berlaku di semua fungsi.",
          ],
          explanation: "Mutable reference bersifat eksklusif: hanya boleh ada satu, dan tidak ada pinjaman lain yang aktif bersamaan.",
        },
      },
      {
        conceptId: "m5.slice",
        label: "Slice &str",
        activity: {
          id: "review-m5-slice",
          kind: "quiz",
          stage: "review",
          title: "Review · Apa itu &str?",
          prompt: "Apa yang dimaksud dengan &str?",
          xp: 6,
          options: [
            "String yang dimiliki sendiri oleh variabel",
            "Referensi ke data teks (slice) tanpa mengambil kepemilikan",
            "Array karakter berukuran tetap",
            "Tipe angka untuk panjang teks",
          ],
          correctIndex: 1,
          optionFeedback: [
            "Tipe milik untuk teks adalah String, bukan &str.",
            "Tepat. &str adalah pandangan ke data teks milik pihak lain.",
            "&str bukan array char; ia menunjuk ke data teks UTF-8.",
            "Panjang teks bertipe usize.",
          ],
          explanation: "&str adalah string slice: referensi ke data teks tanpa mengambil kepemilikan.",
        },
      },
    ],
  }),
];
