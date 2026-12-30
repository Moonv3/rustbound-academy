import { lessonSchema, type Lesson } from "../../schema";

export const m11Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m11-closure-iterator",
    moduleId: "M11",
    version: 1,
    order: 1,
    title: "Aliran Sihir: Closure dan Iterator",
    subtitle: "Closure, capture, Fn/FnMut/FnOnce, iterator lazy, adapter, dan memilih loop atau pipeline",
    estimatedMinutes: 55,
    objectives: [
      { id: "m11.closure", text: "Membuat closure dan menjelaskan capture by reference/value serta Fn, FnMut, dan FnOnce secara pengenalan." },
      { id: "m11.iterator-lazy", text: "Menjelaskan iterator dan sifat lazy-nya serta perbedaan iter, iter_mut, dan into_iter." },
      { id: "m11.adapters", text: "Menyusun map, filter, enumerate, find, any, fold, dan collect dalam pipeline." },
      { id: "m11.choice", text: "Memilih loop atau iterator berdasarkan keterbacaan dan kebutuhan." },
    ],
    prerequisites: ["m7.iteration", "m7.vec", "m10.generic"],
    story: {
      arcTitle: "The River of Transformation",
      panels: [
        {
          id: "m11-p1",
          title: "Sungai Transformasi",
          visual: "storm",
          caption:
            "Di lembah berkabut, sebuah sungai mengalir melewati deretan gerbang batu. Setiap gerbang punya tugas satu hal: menyaring ranting, membalik arah, atau menggabungkan arus. Air tidak bergerak sampai ada yang membuka pintu di ujung hilir — itulah sifat lazy.",
          alt: "Ilustrasi sungai bercahaya melewati gerbang-gerbang batu bertuliskan simbol di lembah berkabut.",
          dialogue: [
            {
              speaker: "Penjaga Gerbang",
              text: "Gerbang map tidak mengambil air secangkir pun saat dipasang. Ia hanya menyiapkan cara mengubah setiap tetes yang lewat nanti.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Jadi rantai gerbang ini baru bekerja saat ada yang meminta hasilnya?",
              side: "right",
            },
            {
              speaker: "Penjaga Gerbang",
              text: "Tepat. collect, sum, for, atau next adalah yang membuka pintu di ujung hilir.",
              side: "left",
            },
          ],
        },
        {
          id: "m11-p2",
          title: "Jubah yang Mengingat",
          visual: "spark",
          caption:
            "Seorang penjelajah membawa jubah yang bisa mengingat warna kain dan potongan di sekitarnya. Jubah itu adalah closure: fungsi kecil yang membawa serta data dari lingkungan tempat ia dilahirkan.",
          alt: "Ilustrasi jubah bercahaya yang memantulkan warna-warna di sekitarnya.",
          dialogue: [
            {
              speaker: "Penenun",
              text: "Closure boleh meminjam variabel di sekitarnya untuk membaca, meminjamnya secara mutable untuk mengubah, atau mengambilnya dengan move.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Dan dari situ muncul Fn, FnMut, dan FnOnce?",
              side: "right",
            },
            {
              speaker: "Penenun",
              text: "Ya: sekali pakai, bisa mengubah, atau cukup membaca. Compiler memilih yang paling longgar sesuai kebutuhanmu.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Closure: fungsi anonim yang membawa lingkungannya",
          paragraphs: [
            "Closure ditulis dengan sepasang pipa: |x| x * 2. Berbeda dari fn biasa, tipe parameter dan nilai kembaliannya sering bisa disimpulkan compiler dari cara closure dipakai. Closure juga dapat menangkap (capture) variabel dari lingkungan sekitarnya tanpa harus dikirim sebagai parameter.",
            "Cara menangkap menentukan ability closure. Tanpa move, closure meminjam variabel: secara immutable (&T) bila hanya membaca, atau secara mutable (&mut T) bila mengubahnya. Kata kunci move memaksa closure mengambil kepemilikan variabel yang dipakai, berguna saat closure dikirim ke thread atau disimpan lebih lama dari variabel aslinya. Perhatikan bahwa move hanya relevan untuk variabel yang memang dirujuk di dalam closure.",
          ],
          code: {
            language: "rust",
            source: `fn main() {
    let faktor = 3;
    // meminjam faktor secara immutable
    let kali = |n: i32| n * faktor;
    println!("{}", kali(4)); // 12
    println!("faktor masih bisa dipakai: {}", faktor);

    let mut hitungan = 0;
    // meminjam hitungan secara mutable
    let mut tambah = |n: i32| {
        hitungan += n;
        hitungan
    };
    println!("{}", tambah(2)); // 2
    println!("{}", tambah(5)); // 7
    println!("hitungan: {}", hitungan); // 7

    let daftar = vec![10, 20, 30];
    // move: daftar dipindahkan ke dalam closure
    let jumlah = move || daftar.iter().sum::<i32>();
    println!("jumlah: {}", jumlah()); // 60
    // println!("{:?}", daftar); // error: daftar sudah dipindahkan
}`,
            caption: "Closure meminjam lingkungannya secara immutable, mutable, atau mengambilnya dengan move.",
          },
        },
        {
          heading: "Fn, FnMut, dan FnOnce: kontrak cara memanggil",
          paragraphs: [
            "Trait Fn, FnMut, dan FnOnce menggambarkan bagaimana closure (atau fungsi biasa) dipanggil. Fn bisa dipanggil berulang kali lewat &self tanpa mengubah apa pun — closure yang hanya membaca lingkungannya. FnMut bisa dipanggil berulang kali lewat &mut self dan boleh mengubah lingkungannya — closure yang memodifikasi variabel tangkapan. FnOnce hanya bisa dipanggil sekali karena memindahkan nilai yang ditangkap keluar — misalnya closure yang mengembalikan String miliknya.",
            "Hierarki kemampuannya: setiap Fn juga FnMut dan FnOnce; setiap FnMut juga FnOnce. Saat menulis fungsi yang menerima closure, pilih bound paling longgar yang kamu butuhkan: F: Fn(i32) -> i32 bila hanya memanggilnya berulang tanpa mengubah apa pun, F: FnMut(...) bila perlu memanggilnya sambil mengubah state, F: FnOnce(...) bila hanya sekali (mis. dipakai di thread::spawn atau Option::map).",
          ],
          code: {
            language: "rust",
            source: `// Fn: boleh dipanggil berkali-kali, tidak mengubah tangkapan
fn terapkan_dua_kali<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 {
    f(f(x))
}

// FnMut: boleh mengubah state yang ditangkap
fn panggil_n<F: FnMut() -> i32>(mut f: F, n: usize) -> Vec<i32> {
    (0..n).map(|_| f()).collect()
}

fn main() {
    let pengali = |x: i32| x * 10;
    println!("{}", terapkan_dua_kali(pengali, 3)); // 300

    let mut urutan = 0;
    let hasil = panggil_n(|| {
        urutan += 1;
        urutan
    }, 3);
    println!("{:?}", hasil); // [1, 2, 3]

    let nama = String::from("Kael");
    let ambil = move || nama; // FnOnce: memindahkan nama keluar
    let panggilan_pertama = ambil();
    println!("{}", panggilan_pertama); // Kael
    // ambil(); // error: closure FnOnce hanya bisa dipanggil sekali
}`,
            caption: "Bound Fn, FnMut, dan FnOnce menentukan bagaimana fungsi menerima closure.",
          },
        },
        {
          heading: "Iterator: urutan nilai dan sifat lazy",
          paragraphs: [
            "Iterator adalah nilai yang menghasilkan urutan item satu per satu lewat method next() -> Option<Item>. Saat next() mengembalikan None, iterator habis. Semua koleksi standar bisa diubah menjadi iterator: .iter() menghasilkan referensi &T (koleksi tetap dimiliki pemanggil), .iter_mut() menghasilkan &mut T untuk mengubah elemen di tempat, dan .into_iter() mengambil kepemilikan koleksi dan menghasilkan T. For loop mengikuti aturan yang sama: for x in &koleksi memakai iter(), for x in &mut koleksi memakai iter_mut(), for x in koleksi memakai into_iter().",
            "Method seperti map, filter, enumerate, take, dan zip adalah iterator adapter: mereka mengembalikan iterator baru tanpa menjalankan apa pun. Pekerjaan sebenarnya baru terjadi saat iterator dikonsumsi oleh consumer seperti collect, sum, count, fold, for, atau next. Sifat lazy ini penting: kamu bisa menyusun pipeline panjang dan hanya elemen yang dibutuhkan yang diproses — misalnya find atau take berhenti lebih awal tanpa menyentuh sisa data.",
          ],
          code: {
            language: "rust",
            source: `fn main() {
    let angka = vec![1, 2, 3, 4];

    // Adapter belum melakukan apa pun:
    let janji = angka.iter().map(|n| {
        println!("memproses {}", n); // tidak tercetak sampai dikonsumsi
        n * 10
    });

    // Baru saat collect dipanggil, map berjalan.
    let hasil: Vec<i32> = janji.collect();
    println!("{:?}", hasil); // [10, 20, 30, 40]

    // next() mengonsumsi satu per satu.
    let mut sumber = vec!["a", "b", "c"];
    let mut it = sumber.iter();
    println!("{:?}", it.next()); // Some("a")
    println!("{:?}", it.next()); // Some("b")

    // into_iter mengambil alih kepemilikan.
    let dimiliki: Vec<String> = vec![String::from("x"), String::from("y")];
    let panjang: usize = dimiliki.into_iter().map(|s| s.len()).sum();
    println!("{}", panjang); // 2
    // println!("{:?}", dimiliki); // error: sudah dipindahkan
}`,
            caption: "Adapter bersifat lazy; consumer seperti collect dan next yang menjalankannya.",
          },
          callout: {
            tone: "note",
            title: "iter, iter_mut, into_iter",
            body: "iter menghasilkan &T (baca saja), iter_mut menghasilkan &mut T (ubah di tempat), into_iter menghasilkan T (koleksi asli dipindahkan). Bila kamu hanya perlu membaca, jangan memakai into_iter agar koleksi tetap bisa dipakai setelahnya.",
          },
        },
        {
          heading: "Adapter yang paling sering dipakai",
          paragraphs: [
            "map mengubah setiap item dengan fungsi lain; filter mempertahankan item yang memenuhi predikat; enumerate memasangkan setiap item dengan indeksnya (0-based); find mengembalikan Option<Item> untuk item pertama yang cocok; any/ all menguji keberadaan tanpa harus mengumpulkan hasil; fold meringkas semua item menjadi satu nilai dengan akumulator; collect mengumpulkan hasil ke koleksi seperti Vec, String, atau HashMap.",
            "Perhatikan tipe item di setiap tahap karena closure menerima referensi tambahan pada beberapa adapter. .iter() menghasilkan &T; filter menerima &Item sehingga predikatnya menerima &&T; map menerima Item sehingga closure map menerima &T. Bila ragu, tulis tipe parameter closure atau pakai .copied()/.cloned() untuk mengubah &T menjadi T lebih awal agar sisa pipeline lebih sederhana.",
          ],
          code: {
            language: "rust",
            source: `fn main() {
    let nilai = vec![55, 82, 40, 91, 73, 66];

    // filter + map + collect, dengan copied() agar item menjadi i32
    let lulus: Vec<i32> = nilai
        .iter()
        .copied()
        .filter(|n| *n >= 70)
        .map(|n| n + 5)
        .collect();
    println!("{:?}", lulus); // [87, 96, 78]

    // enumerate memberi indeks
    let bernomor: Vec<String> = nilai
        .iter()
        .enumerate()
        .map(|(i, n)| format!("{}. {}", i + 1, n))
        .collect();
    println!("{:?}", bernomor);

    // find mengembalikan Option
    let pertama_di_atas_80 = nilai.iter().copied().find(|n| *n > 80);
    println!("{:?}", pertama_di_atas_80); // Some(82)

    // any / all berhenti lebih awal bila jawabannya sudah pasti
    println!("{}", nilai.iter().any(|n| *n < 50));   // true
    println!("{}", nilai.iter().all(|n| *n >= 40));  // true

    // fold: akumulator eksplisit
    let total = nilai.iter().fold(0, |acc, n| acc + n);
    println!("{}", total); // 407
}`,
            caption: "Pipeline yang sama dapat digabungkan; copied() membuat item menjadi nilai biasa.",
          },
        },
        {
          heading: "Loop atau iterator: pilih yang paling jelas",
          paragraphs: [
            "Iterator bukan pengganti loop secara mutlak. Pipeline iterator unggul saat transformasinya bisa dibaca sebagai satu alur: saring, ubah, kumpulkan. Loop lebih jelas saat ada beberapa efek samping, state kompleks, early exit bercabang banyak, atau saat kamu perlu menelusuri langkah demi langkah untuk debugging. Kode yang 'lebih fungsional' tetapi membuat rekan tim berhenti dan berpikir bukanlah kemenangan.",
            "Kesalahan umum: menjalankan iterator tanpa mengonsumsinya (tidak terjadi apa-apa, dan compiler biasanya memperingatkan hasil yang tidak dipakai), mengira into_iter meminjam, atau memaksakan rantai panjang yang menyembunyikan efek samping. Aturan praktis: pilih bentuk yang paling langsung menyatakan maksud; keduanya setara secara performa setelah optimisasi."
          ],
          code: {
            language: "rust",
            source: `fn main() {
    let transaksi = vec![("kopi", 25_000, true), ("teh", 10_000, false), ("kue", 15_000, true)];

    // Loop: jelas saat ada beberapa hal yang dikerjakan sekaligus.
    let mut total_sah = 0;
    let mut jumlah_sah = 0;
    for (nama, harga, sah) in &transaksi {
        if !*sah {
            continue;
        }
        total_sah += harga;
        jumlah_sah += 1;
        println!("mencatat {} seharga {}", nama, harga);
    }

    // Iterator: ringkas saat hanya ada satu alur transformasi.
    let nama_sah: Vec<&str> = transaksi
        .iter()
        .filter(|item| item.2)
        .map(|item| item.0)
        .collect();
    println!("sah: {:?}, total: {}, jumlah: {}", nama_sah, total_sah, jumlah_sah);
}`,
            caption: "Keduanya setara; pilih yang paling mudah dibaca untuk kasus yang sedang dihadapi.",
          },
        },
      ],
      glossary: [
        { term: "Closure", definition: "Fungsi anonim yang bisa menangkap variabel dari lingkungan sekitarnya; ditulis dengan |...|." },
        { term: "Capture", definition: "Tindakan closure memakai variabel dari luar dirinya, baik dengan pinjaman maupun move." },
        { term: "move closure", definition: "Closure yang mengambil kepemilikan variabel yang ditangkapnya." },
        { term: "Fn", definition: "Trait untuk callable yang bisa dipanggil berulang kali lewat &self tanpa mengubah tangkapan." },
        { term: "FnMut", definition: "Trait untuk callable yang bisa dipanggil berulang kali dan boleh mengubah tangkapan." },
        { term: "FnOnce", definition: "Trait untuk callable yang hanya bisa dipanggil sekali karena mengonsumsi nilai yang ditangkap." },
        { term: "Iterator", definition: "Nilai yang menghasilkan item satu per satu lewat method next() -> Option<Item>." },
        { term: "Lazy evaluation", definition: "Adapter iterator tidak menjalankan apa pun sampai iterator dikonsumsi." },
        { term: "Adapter", definition: "Method iterator yang mengembalikan iterator baru, misalnya map, filter, enumerate, take." },
        { term: "Consumer", definition: "Method yang mengonsumsi iterator, misalnya collect, sum, fold, count, for, next." },
        { term: "iter()", definition: "Membuat iterator yang meminjam elemen sebagai &T." },
        { term: "iter_mut()", definition: "Membuat iterator yang meminjam elemen sebagai &mut T." },
        { term: "into_iter()", definition: "Membuat iterator yang mengambil kepemilikan koleksi dan menghasilkan T." },
        { term: "collect()", definition: "Consumer yang mengumpulkan item iterator menjadi koleksi seperti Vec atau String." },
        { term: "fold()", definition: "Consumer yang meringkas item menjadi satu akumulator." },
      ],
    },
    workedExample: {
      title: "Pipeline laporan nilai",
      problem:
        "Kael punya daftar nilai siswa dan ingin menampilkan nama siswa yang lulus (nilai minimal 70) dengan nomor urut, menghitung total nilai, dan mengetahui apakah ada yang mendapat nilai di atas 90. Ia membangun pipeline dari iterator dan memeriksa tipe item di setiap tahap.",
      steps: [
        {
          subgoal: "Siapkan data dan pahami tipe item",
          explanation:
            "nilai bertipe Vec<(String, u32)>. Karena String tidak Copy, kita memakai nilai.iter() yang menghasilkan referensi &(String, u32); field diakses lewat item.0 dan item.1 tanpa memindahkan kepemilikan.",
          code: `fn main() {
    let nilai: Vec<(String, u32)> = vec![
        (String::from("Kael"), 82),
        (String::from("Lyra"), 55),
        (String::from("Bram"), 74),
        (String::from("Sari"), 91),
    ];

    // .iter() -> Item = &(String, u32)
    let lulus: Vec<String> = nilai
        .iter()
        .filter(|item| item.1 >= 70)
        .enumerate()
        .map(|(i, item)| format!("{}. {} ({})", i + 1, item.0, item.1))
        .collect();

    for baris in &lulus {
        println!("{}", baris);
    }
    // 1. Kael (82)
    // 2. Bram (74)
    // 3. Sari (91)`,
        },
        {
          subgoal: "Jumlahkan dengan fold dan uji dengan any",
          explanation:
            "fold membawa akumulator total dari 0 dan menambahkan setiap nilai. any berhenti pada item pertama yang memenuhi kondisi; all memeriksa bahwa semua item memenuhi. Keduanya tidak membuat koleksi perantara.",
          code: `    let total = nilai.iter().fold(0u32, |acc, item| acc + item.1);
    println!("total: {}", total); // 302

    let ada_di_atas_90 = nilai.iter().any(|item| item.1 > 90);
    println!("ada > 90: {}", ada_di_atas_90); // true

    let semua_lulus = nilai.iter().all(|item| item.1 >= 60);
    println!("semua >= 60: {}", semua_lulus); // false
}`,
        },
        {
          subgoal: "Versi loop untuk dibandingkan",
          explanation:
            "Versi loop di bawah menghasilkan keluaran yang sama. Ia lebih panjang, tetapi bagi sebagian pembaca lebih mudah diikuti karena nomor urut dan total diurus langsung. Keduanya sah; pilih yang paling jelas bagi konteksmu.",
          code: `    let mut nomor = 0;
    let mut total_loop = 0;
    for item in &nilai {
        total_loop += item.1;
        if item.1 >= 70 {
            nomor += 1;
            println!("{}. {} ({})", nomor, item.0, item.1);
        }
    }
    println!("total loop: {}", total_loop); // 302`,
        },
      ],
      pitfall: {
        title: "Lupa mengonsumsi iterator",
        explanation:
          "Menulis nilai.iter().filter(|item| item.1 >= 70); tanpa collect/for/count tidak memproses apa pun. Karena iterator lazy, tidak ada efek yang terjadi sampai ada consumer. Compiler biasanya memperingatkan hasil yang tidak dipakai — jangan abaikan peringatan itu.",
      },
    },
    activities: [
      {
        id: "m11-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: kapan map berjalan?",
        prompt:
          "Kamu menulis let x = vec![1, 2, 3].iter().map(|n| n * 2); tanpa memakai x lebih lanjut. Apa yang terjadi?",
        xp: 0,
        options: [
          "Belum ada elemen yang diproses; x adalah iterator lazy yang baru akan bekerja saat dikonsumsi",
          "Semua elemen langsung dikalikan dua dan disimpan dalam Vec",
          "Program gagal compile karena map tidak boleh dipakai tanpa collect",
          "map langsung mencetak hasil ke layar",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. map hanya membungkus iterator dengan cara transformasi; tidak ada item yang diproses sampai ada consumer.",
          "map tidak membuat Vec dengan sendirinya; hasilnya iterator baru, dan Vec baru terbentuk lewat collect.",
          "Kode itu valid secara sintaks; paling banter compiler memberi peringatan karena x tidak dipakai.",
          "map tidak mencetak apa pun; ia hanya menghasilkan nilai saat di-next.",
        ],
        explanation:
          "Iterator adapter bersifat lazy. x hanyalah nilai iterator baru; pemrosesan baru terjadi saat x dikonsumsi dengan collect, for, sum, next, dan sejenisnya.",
      },
      {
        id: "m11-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: closure FnMut memodifikasi tangkapan",
        prompt: "Apa keluaran program ini?",
        xp: 10,
        language: "rust",
        code: `fn main() {
    let mut batas = 10;
    let mut tambah = |x: i32| {
        batas += 1;
        x + batas
    };
    println!("{}", tambah(5));
    println!("{}", tambah(5));
    println!("{}", batas);
}`,
        requireReason: true,
        options: [
          "16 lalu 17 lalu 12",
          "15 lalu 15 lalu 10",
          "16 lalu 16 lalu 11",
          "Gagal compile karena closure tidak boleh mengubah batas",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Panggilan pertama menaikkan batas menjadi 11 lalu 5 + 11 = 16; panggilan kedua batas menjadi 12 lalu 5 + 12 = 17; terakhir batas bernilai 12.",
          "batas bertambah satu sebelum penjumlahan, dan perubahannya menetap antar panggilan.",
          "Setiap panggilan menaikkan batas satu, jadi hasilnya 16 lalu 17.",
          "Closure boleh meminjam variabel luar secara mutable asalkan closure dan variabelnya sama-sama dapat diubah; ini FnMut.",
        ],
        explanation:
          "tambah adalah closure FnMut yang meminjam batas secara mutable. Setiap panggilan menaikkan batas lebih dulu, sehingga hasilnya 16, 17, dan nilai akhir batas 12. Setelah panggilan terakhir, pinjaman berakhir dan batas bisa dicetak.",
      },
      {
        id: "m11-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Siapa yang memiliki koleksi setelah into_iter?",
        prompt:
          "Setelah baris let total: i32 = angka.into_iter().sum(); dijalankan, apa yang terjadi bila baris berikutnya adalah println!(\"{:?}\", angka);?",
        xp: 12,
        options: [
          "Gagal compile karena angka sudah dipindahkan oleh into_iter",
          "Mencetak angka seperti biasa karena into_iter hanya meminjam",
          "Mencetak vektor kosong",
          "Panic saat program berjalan",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. into_iter mengambil kepemilikan koleksi; angka tidak bisa dipakai lagi setelahnya.",
          "into_iter memindahkan kepemilikan; yang meminjam adalah iter.",
          "Isi vektor bukan dikosongkan; variabelnya sudah tidak valid untuk dipakai.",
          "Ini kesalahan saat kompilasi (borrow of moved value), bukan panic runtime.",
        ],
        explanation:
          "into_iter(self) mengambil koleksi sepenuhnya dan menghasilkan item T. Setelah panggilan itu, angka sudah dipindahkan; gunakan .iter() bila ingin tetap memiliki koleksi setelah menjumlahkan.",
      },
      {
        id: "m11-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: menyaring nama barang mahal",
        prompt:
          "Lengkapi fungsi nama_mahal(barang: &[(String, i32)], batas: i32) -> Vec<String>. Fungsi harus mengembalikan nama barang yang harganya STRICTLY lebih besar dari batas, dengan urutan sama seperti input, menggunakan iter/filter/map/collect. Untuk harga yang sama dengan batas, barang tidak disertakan.",
        xp: 15,
        starterCode: `fn nama_mahal(barang: &[(String, i32)], batas: i32) -> Vec<String> {
    // TODO: gunakan barang.iter() dengan filter dan map lalu collect
    Vec::new()
}`,
        publicExamples: [
          'nama_mahal(&[("Kopi".into(), 25_000), ("Teh".into(), 8_000), ("Kue".into(), 15_000)], 10_000) == vec!["Kopi", "Kue"]',
          'nama_mahal(&[], 100) == Vec::<String>::new()',
          'nama_mahal(&[("Pas".into(), 100)], 100) kosong karena harga sama dengan batas',
        ],
        hiddenTests: `fn data() -> Vec<(String, i32)> {
    vec![
        (String::from("Kopi"), 25_000),
        (String::from("Teh"), 8_000),
        (String::from("Kue"), 15_000),
        (String::from("Air"), 5_000),
    ]
}

#[test]
fn case_1() {
    let barang = data();
    assert_eq!(nama_mahal(&barang, 10_000), vec![String::from("Kopi"), String::from("Kue")]);
}

#[test]
fn case_2() {
    let kosong: Vec<(String, i32)> = Vec::new();
    assert_eq!(nama_mahal(&kosong, 0), Vec::<String>::new());
}

#[test]
fn case_3() {
    let barang = data();
    assert_eq!(nama_mahal(&barang, 25_000), Vec::<String>::new());
    assert_eq!(nama_mahal(&barang, 24_999), vec![String::from("Kopi")]);
}

#[test]
fn case_4() {
    let barang = data();
    assert_eq!(nama_mahal(&barang, 0).len(), 4);
    assert_eq!(nama_mahal(&barang, 8_000), vec![String::from("Kopi"), String::from("Kue")]);
    assert_eq!(nama_mahal(&barang, 4_000).len(), 4);
    assert_eq!(barang.len(), 4); // input tidak boleh ikut dipindahkan
}`,
        hints: [
          "Mulai dengan barang.iter(); setiap item bertipe &(String, i32).",
          "predikat filter menerima &&(String, i32) sehingga bisa ditulis .filter(|item| item.1 > batas).",
          "Di map, kembalikan salinan nama: .map(|item| item.0.clone()), lalu .collect().",
        ],
        workedSolution: `fn nama_mahal(barang: &[(String, i32)], batas: i32) -> Vec<String> {
    barang
        .iter()
        .filter(|item| item.1 > batas)
        .map(|item| item.0.clone())
        .collect()
}`,
      },
      {
        id: "m11-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Memilih adapter yang tepat",
        prompt:
          "Kamu ingin mengetahui apakah ada setidaknya satu transaksi bernilai di atas 1.000.000 tanpa perlu mengumpulkan semua transaksi yang cocok. Adapter mana yang paling tepat?",
        xp: 12,
        options: ["map", "filter lalu collect", "any", "fold"],
        correctIndex: 2,
        optionFeedback: [
          "map mengubah setiap item, bukan menguji keberadaan; ia tetap perlu dikonsumsi.",
          "Bisa, tetapi membuat Vec perantara padahal kamu hanya butuh nilai true/false.",
          "Tepat. any berhenti pada item pertama yang memenuhi kondisi dan mengembalikan bool.",
          "fold bisa dipakai untuk hal ini, tetapi lebih berbelit dibanding any yang menyatakan maksud secara langsung.",
        ],
        explanation:
          "any menguji apakah ada item yang memenuhi predikat, berhenti lebih awal saat menemukan yang pertama, dan mengembalikan bool.",
      },
      {
        id: "m11-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: pipeline nilai dengan iterator",
        prompt:
          "Lengkapi dua fungsi. jumlah_lulus(nilai: &[u32], kkm: u32) -> u32 mengembalikan jumlah semua nilai yang lebih besar atau sama dengan kkm (0 bila tidak ada). posisi_pertama_di_atas(nilai: &[u32], batas: u32) -> Option<usize> mengembalikan indeks (0-based) nilai pertama yang STRICTLY lebih besar dari batas, atau None bila tidak ada. Gunakan iterator (filter/map/sum, position atau find) dan jangan mengubah signature.",
        xp: 30,
        starterCode: `fn jumlah_lulus(nilai: &[u32], kkm: u32) -> u32 {
    // TODO: jumlahkan nilai yang >= kkm
    0
}

fn posisi_pertama_di_atas(nilai: &[u32], batas: u32) -> Option<usize> {
    // TODO: kembalikan indeks pertama dengan nilai > batas
    None
}`,
        publicExamples: [
          "jumlah_lulus(&[60, 70, 80], 70) == 150",
          "jumlah_lulus(&[50, 40], 70) == 0",
          "posisi_pertama_di_atas(&[60, 71, 90], 70) == Some(1)",
          "posisi_pertama_di_atas(&[70, 70], 70) == None",
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(jumlah_lulus(&[60, 70, 80], 70), 150);
}

#[test]
fn case_2() {
    assert_eq!(jumlah_lulus(&[], 70), 0);
    assert_eq!(jumlah_lulus(&[50, 40, 10], 70), 0);
}

#[test]
fn case_3() {
    assert_eq!(jumlah_lulus(&[70, 70, 70], 70), 210);
    assert_eq!(jumlah_lulus(&[100], 100), 100);
}

#[test]
fn case_4() {
    assert_eq!(posisi_pertama_di_atas(&[60, 71, 90], 70), Some(1));
    assert_eq!(posisi_pertama_di_atas(&[71, 90], 70), Some(0));
}

#[test]
fn case_5() {
    assert_eq!(posisi_pertama_di_atas(&[], 0), None);
    assert_eq!(posisi_pertama_di_atas(&[70, 70], 70), None);
    assert_eq!(posisi_pertama_di_atas(&[69, 70, 71], 70), Some(2));
}`,
        hints: [
          "jumlah_lulus: nilai.iter().copied().filter(|n| *n >= kkm).sum() — copied() mengubah &u32 menjadi u32.",
          "posisi_pertama_di_atas: nilai.iter().position(|n| *n > batas) mengembalikan Option<usize>.",
          "Perbedaan >= dan > penting: kkm masih dihitung lulus, sedangkan batas pada posisi harus benar-benar dilewati.",
        ],
        workedSolution: `fn jumlah_lulus(nilai: &[u32], kkm: u32) -> u32 {
    nilai.iter().copied().filter(|n| *n >= kkm).sum()
}

fn posisi_pertama_di_atas(nilai: &[u32], batas: u32) -> Option<usize> {
    nilai.iter().position(|n| *n > batas)
}`,
      },
      {
        id: "m11-make-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: dari loop ke iterator dan trade-off-nya",
        prompt:
          "Perhatikan loop berikut: let mut genap = Vec::new(); for n in &angka { if n % 2 == 0 { genap.push(*n); } }. Tuliskan bentuk iterator yang setara dan jelaskan langkahnya. Lalu jelaskan kapan kamu justru mempertahankan loop, dan apa yang dimaksud iterator bersifat lazy.",
        xp: 20,
        minLength: 60,
        placeholder: "Tuliskan versi iterator dari loop tersebut, penjelasan langkahnya, dan trade-off loop vs iterator...",
        checklist: [
          "Menuliskan bentuk iterator yang setara, misalnya angka.iter().copied().filter(|n| n % 2 == 0).collect::<Vec<i32>>()",
          "Menjelaskan bahwa iter meminjam koleksi sehingga angka tetap bisa dipakai setelahnya",
          "Menjelaskan sifat lazy: filter/map tidak berjalan sampai collect atau consumer lain dipanggil",
          "Menyebut alasan mempertahankan loop, misalnya efek samping, state kompleks, early exit bercabang, atau keterbacaan",
          "Tidak mengklaim iterator selalu lebih cepat atau selalu lebih baik daripada loop",
        ],
        sampleAnswer:
          "Bentuk iteratornya: angka.iter().copied().filter(|n| n % 2 == 0).collect::<Vec<i32>>(). iter() meminjam angka sebagai &i32 sehingga koleksi asli tetap dimiliki; copied() menyalin setiap nilai menjadi i32 agar predikat lebih sederhana; filter mempertahankan yang genap; collect mengumpulkan hasilnya menjadi Vec<i32> baru. Iterator bersifat lazy: filter hanya menyiapkan cara memilih item, dan baru benar-benar memeriksa elemen ketika collect meminta item satu per satu. Saya tetap memakai loop bila di dalamnya ada beberapa efek samping, state yang saling bergantung, atau early exit bercabang yang lebih jelas dibaca sebagai loop. Iterator bagus saat operasinya berupa satu alur transformasi; keduanya bukan soal mana yang selalu lebih cepat.",
      },
      {
        id: "m11-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Rantai adapter dan konsumsi",
        prompt: "Apa keluaran program ini?",
        xp: 30,
        language: "rust",
        code: `fn main() {
    let angka = vec![1, 2, 3, 4, 5, 6];
    let hasil: Vec<i32> = angka
        .iter()
        .copied()
        .filter(|n| n % 2 == 0)
        .map(|n| n * n)
        .take(2)
        .collect();
    println!("{:?}", hasil);
    println!("{}", angka.len());
}`,
        requireReason: true,
        options: [
          "[4, 16] lalu 6",
          "[4, 16, 36] lalu 6",
          "[4, 16] lalu 0",
          "Gagal compile karena iter() tidak bisa dirantai dengan copied()",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Angka genap adalah 2, 4, 6; dikuadratkan menjadi 4, 16, 36; take(2) mengambil dua pertama; angka tetap dimiliki dengan panjang 6.",
          "take(2) membatasi hasil menjadi dua item, sehingga 36 tidak disertakan.",
          "iter() hanya meminjam angka; panjangnya tetap 6.",
          "iter() menghasilkan &i32 dan copied() mengubahnya menjadi i32; rantai ini valid.",
        ],
        explanation:
          "iter() meminjam koleksi, copied() menyalin item, filter menyisakan 2, 4, 6, map mengkuadratkan menjadi 4, 16, 36, dan take(2) mengambil dua pertama. collect menghasilkan [4, 16]; angka tetap dimiliki sehingga len() adalah 6.",
      },
      {
        id: "m11-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Memilih loop atau iterator",
        prompt: "Pernyataan mana yang PALING tepat tentang loop dan iterator di Rust?",
        xp: 30,
        options: [
          "Loop selalu lebih cepat daripada iterator sehingga sebaiknya selalu dipakai",
          "Iterator adapter bersifat lazy dan baru bekerja saat dikonsumsi; iterator unggul untuk alur transformasi yang jelas, sedangkan loop bisa lebih jelas untuk efek samping atau state kompleks",
          "Rantai iterator selalu lebih baik daripada loop dalam segala situasi",
          "into_iter selalu meminjam koleksi sehingga koleksi tetap bisa dipakai setelahnya",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Klaim 'selalu lebih cepat' tidak benar; keduanya biasanya setara setelah optimisasi.",
          "Tepat. Pilih bentuk yang paling menyatakan maksud; iterator lazy dan dikonsumsi oleh consumer.",
          "Rantai yang dipaksakan bisa mengaburkan efek samping dan menyulitkan pembaca.",
          "into_iter mengambil kepemilikan koleksi; yang meminjam adalah iter dan iter_mut.",
        ],
        explanation:
          "Iterator dan loop umumnya setara secara performa. Iterator menang untuk pipeline transformasi yang ringkas; loop menang saat alurnya punya banyak cabang, efek samping, atau state yang perlu dilacak. Ingat bahwa adapter iterator lazy dan baru berjalan saat dikonsumsi.",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan satu potongan kode yang kamu ubah dari loop menjadi iterator (atau sebaliknya) dan mengapa bentuk itu lebih jelas. Jelaskan juga perbedaan iter, iter_mut, dan into_iter berdasarkan siapa yang memiliki item, serta kapan closure perlu memakai move.",
      placeholder: "Tuliskan pengalaman mengubah loop/iterator, perbedaan iterasi ownership, dan alasan move...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m11.closure",
        label: "Closure dan capture",
        activity: {
          id: "review-m11-closure",
          kind: "quiz",
          stage: "review",
          title: "Review · Closure FnMut",
          prompt: "Sebuah closure memodifikasi variabel hitungan dari luar dirinya. Trait callable mana yang paling tepat menggambarkannya?",
          xp: 6,
          options: ["Fn", "FnMut", "FnOnce", "Copy"],
          optionFeedback: [
            "Fn hanya untuk callable yang tidak mengubah tangkapannya.",
            "Tepat. FnMut bisa dipanggil berulang kali dan boleh mengubah lingkungan yang ditangkap secara mutable.",
            "FnOnce berarti closure mengonsumsi setidaknya satu nilai tangkapan dan hanya bisa dipanggil sekali; mengubah variabel tidak harus mengonsumsi.",
            "Copy bukan trait callable; ia menggambarkan tipe yang bisa disalin bit per bit.",
          ],
          correctIndex: 1,
          explanation:
            "Closure yang memodifikasi variabel tangkapan meminjamnya secara mutable, sehingga mengimplementasikan FnMut (dan juga FnOnce).",
        },
      },
      {
        conceptId: "m11.iterator-lazy",
        label: "Iterator lazy",
        activity: {
          id: "review-m11-lazy",
          kind: "quiz",
          stage: "review",
          title: "Review · Lazy evaluation",
          prompt: "Apa yang membuat sebuah pipeline iterator seperti vec.iter().map(f).filter(g) benar-benar mulai memproses elemen?",
          xp: 6,
          options: [
            "Pemanggilan map, karena map langsung menjalankan seluruh pipeline",
            "Konsumsi oleh consumer seperti collect, sum, for, find, atau next",
            "Pembuatan Vec asal, karena iterator langsung berjalan saat koleksi dibuat",
            "Tidak ada; iterator di Rust selalu memproses semua elemen di awal",
          ],
          optionFeedback: [
            "map hanya membungkus iterator; tanpa consumer tidak ada item yang diproses.",
            "Tepat. Adapter bersifat lazy; consumer meminta item lewat next() dan barulah adapter bekerja.",
            "Membuat Vec tidak menjalankan pipeline iterator yang belum ada.",
            "Iterator justru memproses item sesuai permintaan, bukan di awal.",
          ],
          correctIndex: 1,
          explanation:
            "Adapter iterator hanya menyimpan cara transformasi. Saat consumer seperti collect atau next meminta item, barulah adapter menarik item dari sumbernya satu per satu.",
        },
      },
    ],
  }),
];
