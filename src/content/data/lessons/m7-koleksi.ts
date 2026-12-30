import { lessonSchema, type Lesson } from "../../schema";

export const m7Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m7-koleksi-vec-hashmap",
    moduleId: "M7",
    version: 1,
    order: 1,
    title: "Ruang Penyimpanan: Vec, String, dan HashMap",
    subtitle: "Koleksi dinamis, teks UTF-8, pencarian dengan kunci, dan iterasi yang sadar ownership",
    estimatedMinutes: 55,
    objectives: [
      { id: "m7.vec", text: "Menggunakan Vec<T> untuk menambah, membaca, mengubah, dan menghapus elemen." },
      { id: "m7.utf8", text: "Membedakan String dan &str serta menjelaskan mengapa indeks String tidak setara indeks array." },
      { id: "m7.hashmap", text: "Menyimpan dan memperbarui pasangan kunci-nilai dengan HashMap." },
      { id: "m7.iteration", text: "Mengiterasi koleksi dengan iter, iter_mut, dan into_iter sesuai kebutuhan ownership." },
    ],
    prerequisites: ["m6.struct", "m6.enum-match", "m5.owner-scope"],
    story: {
      arcTitle: "The Infinite Inventory",
      panels: [
        {
          id: "m7-p1",
          title: "Gudang Tak Berdinding",
          visual: "treasury",
          caption:
            "Kael membuka pintu gudang perbendaharaan. Rak-raknya bisa memanjang sendiri saat barang ditambahkan, tetapi setiap barang tetap punya pemilik yang jelas. Menambah barang saat seseorang sedang memegang daftar rak adalah pantangan.",
          alt: "Ilustrasi gudang perbendaharaan dengan rak kayu memanjang dan peti-peti bercahaya.",
          dialogue: [
            {
              speaker: "Bendahara",
              text: "Vec adalah rak yang bisa tumbuh. Saat ia butuh ruang lebih besar, ia pindah ke lokasi baru di memori — semua pegangan lama ke rak lama menjadi tidak berlaku.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Jadi aku tidak boleh memegang isi rak sambil meminta rak itu pindah?",
              side: "right",
            },
            {
              speaker: "Bendahara",
              text: "Tepat. Itulah yang dijaga borrow checker.",
              side: "left",
            },
          ],
        },
        {
          id: "m7-p2",
          title: "Kartu Indeks Ajaib",
          visual: "map",
          caption:
            "Di ruangan sebelah, tumpukan kartu indeks menyimpan nilai berdasarkan kunci. Tidak ada urutan tetap — yang penting kuncinya unik dan bisa dicari dengan cepat.",
          alt: "Ilustrasi lemari kartu indeks bercahaya dengan nama kunci dan angka jumlah.",
          dialogue: [
            {
              speaker: "Pustakawan",
              text: "Untuk mencari jumlah 'ramuan', aku tidak memeriksa rak satu per satu. Aku lihat kartu berlabel 'ramuan'.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Vec<T>: array yang bisa tumbuh",
          paragraphs: [
            "Vec<T> menyimpan banyak nilai bertipe sama secara berurutan di heap. Berbeda dengan array [T; N] yang panjangnya tetap dan diketahui compiler, Vec bisa bertambah dan menyusut saat program berjalan. Makro vec![...] adalah cara ringkas membuatnya.",
            "Ada dua cara membaca elemen: dengan tanda kurung siku v[i], yang akan panic bila indeks di luar jangkauan, atau dengan method get(i) yang mengembalikan Option<&T> — Some bila ada, None bila tidak. Method push menambah elemen di belakang, pop membuang elemen terakhir, remove(index) menghapus posisi tertentu sambil menggeser sisanya, dan len mengembalikan jumlah elemen.",
          ],
          code: {
            language: "rust",
            source: `fn main() {
    let mut stok: Vec<String> = Vec::new();
    stok.push(String::from("pedang"));
    stok.push(String::from("perisai"));
    stok.push(String::from("ramuan"));

    println!("{} item", stok.len());          // 3 item
    println!("{}", stok[0]);                   // pedang
    println!("{:?}", stok.get(10));           // None — tanpa panic

    let terakhir = stok.pop();                 // Option<String>
    println!("{:?}", terakhir);               // Some("ramuan")
    stok.remove(0);                            // hapus "pedang", "perisai" bergeser
    println!("{:?}", stok);                   // ["perisai"]
}`,
            caption: "Vec::new, push, pop, remove, len, serta akses aman lewat get.",
          },
        },
        {
          heading: "String, &str, dan UTF-8",
          paragraphs: [
            "String adalah teks yang dimiliki (owned), bisa tumbuh, dan disimpan di heap. &str adalah slice pandangan ke data teks milik pihak lain. String selalu valid UTF-8: satu karakter logis (char) bisa memakan 1 sampai 4 byte. Karena itu len() pada String menghitung byte, bukan jumlah karakter.",
            "Rust sengaja tidak mengizinkan teks[i] untuk mengambil karakter ke-i, karena indeks byte tidak selalu berada di batas karakter UTF-8. Untuk membaca per karakter gunakan .chars(); untuk mengiris teks gunakan rentang byte yang dijamin di batas karakter, atau lebih aman .chars().take(n) / .get(..) bila ragu.",
          ],
          code: {
            language: "rust",
            source: `fn main() {
    let s = String::from("héllo");
    println!("byte: {}", s.len());              // 6 — é memakan 2 byte
    println!("char: {}", s.chars().count());    // 5

    let kepiting = "🦀 Rust";
    println!("byte: {}", kepiting.len());       // 9 — 🦀 memakan 4 byte
    println!("char: {}", kepiting.chars().count()); // 6
    println!("karakter pertama: {}", kepiting.chars().next().unwrap()); // 🦀

    for (i, c) in "ya".chars().enumerate() {
        println!("{}: {}", i, c);
    }
}`,
            caption: "len() menghitung byte; chars() menghitung karakter logis.",
          },
          callout: {
            tone: "warning",
            title: "Jangan potong teks di tengah karakter",
            body: "Menulis &s[0..1] untuk \"é\" akan panic saat program berjalan karena indeks 1 berada di tengah karakter dua-byte. Gunakan &s[0..2] hanya jika kamu yakin batasnya, atau bekerja dengan chars() dan &str::get.",
          },
        },
        {
          heading: "HashMap<K, V>: mencari lewat kunci",
          paragraphs: [
            "HashMap<K, V> menyimpan pasangan kunci dan nilai. Kunci harus unik; insert dengan kunci yang sudah ada akan menimpa nilai lama. Untuk kunci dan nilai yang umum seperti String dan integer, HashMap siap dipakai tanpa pengaturan tambahan. Penting: HashMap tidak menjaga urutan apa pun; urutan iterasi bisa berubah antar eksekusi.",
            "Pola paling berguna adalah entry API: peta.entry(kunci).or_insert(0) mengembalikan referensi mutable ke nilai yang sudah ada, atau menyisipkan nilai default lebih dulu. Dengan itu penghitungan dan akumulasi menjadi satu langkah tanpa pencarian ganda.",
          ],
          code: {
            language: "rust",
            source: `use std::collections::HashMap;

fn main() {
    let mut stok: HashMap<String, u32> = HashMap::new();
    stok.insert(String::from("ramuan"), 3);
    stok.insert(String::from("pedang"), 1);
    stok.insert(String::from("ramuan"), 5); // menimpa nilai lama

    println!("{:?}", stok.get("ramuan"));   // Some(5)
    println!("{:?}", stok.get("perisai"));  // None

    // entry API: tambah 2 ramuan, atau sisipkan kunci baru
    *stok.entry(String::from("ramuan")).or_insert(0) += 2;
    *stok.entry(String::from("perisai")).or_insert(0) += 1;
    println!("ramuan: {}", stok["ramuan"]); // 7

    // menghitung frekuensi kata
    let mut hitung: HashMap<&str, u32> = HashMap::new();
    for kata in "rust itu seru dan rust itu aman".split_whitespace() {
        *hitung.entry(kata).or_insert(0) += 1;
    }
    println!("rust muncul {} kali", hitung["rust"]); // 2
}`,
            caption: "insert menimpa kunci yang sama; entry(...).or_insert(...) menyisipkan bila belum ada.",
          },
        },
        {
          heading: "iter, iter_mut, into_iter: siapa memiliki item?",
          paragraphs: [
            "Ketiga cara mengiterasi koleksi berbeda dalam kepemilikan. .iter() meminjam setiap elemen sebagai &T sehingga kamu hanya bisa membaca. .iter_mut() meminjam secara mutable sebagai &mut T sehingga kamu bisa mengubah elemen di tempat. .into_iter() (atau for item in koleksi) mengambil kepemilikan koleksi dan menghasilkan T; koleksi aslinya tidak bisa dipakai lagi.",
            "Karena alasan borrowing, kamu tidak bisa menambah elemen ke Vec sambil memegang referensi ke elemennya. push mungkin mengalokasikan ulang buffer dan memindahkan semua elemen ke alamat baru, sehingga referensi lama akan menggantung. Compiler menolak kombinasi ini dengan E0502.",
          ],
          code: {
            language: "rust",
            source: `fn main() {
    let mut angka = vec![10, 20, 30];

    // iter(): item bertipe &i32
    for n in angka.iter() {
        print!("{} ", n);           // 10 20 30
    }
    println!();

    // iter_mut(): item bertipe &mut i32
    for n in angka.iter_mut() {
        *n += 1;                    // dereference untuk mengubah nilainya
    }
    println!("{:?}", angka);        // [11, 21, 31]

    // into_iter(): mengambil kepemilikan Vec
    let total: i32 = angka.into_iter().sum();
    println!("total: {}", total);   // 63
    // println!("{:?}", angka);     // error: nilai sudah dipindahkan
}`,
            caption: "iter meminjam, iter_mut meminjam untuk mengubah, into_iter memindahkan kepemilikan.",
          },
          callout: {
            tone: "note",
            title: "Pesan compiler adalah petunjuk",
            body: "Jika kamu melihat E0502 (cannot borrow as mutable because it is also borrowed as immutable) saat menambah ke koleksi, periksa apakah ada referensi ke elemen yang masih dipakai. Selesaikan dulu pemakaian referensi itu, baru ubah koleksinya.",
          },
        },
      ],
      glossary: [
        { term: "Vec<T>", definition: "Koleksi berurutan bertipe T yang bisa tumbuh dan menyusut." },
        { term: "push", definition: "Menambahkan elemen di akhir Vec." },
        { term: "get", definition: "Membaca elemen dengan aman; mengembalikan Option<&T>." },
        { term: "String", definition: "Teks UTF-8 milik sendiri yang bisa tumbuh, disimpan di heap." },
        { term: "&str", definition: "Slice teks UTF-8 yang meminjam data milik pihak lain." },
        { term: "UTF-8", definition: "Pengodean teks di mana satu karakter memakai 1–4 byte." },
        { term: "char", definition: "Satu karakter Unicode logis, ditulis dengan kutip tunggal." },
        { term: "chars()", definition: "Iterator atas karakter logis sebuah teks." },
        { term: "HashMap<K, V>", definition: "Koleksi pasangan kunci unik dan nilai dengan pencarian cepat." },
        { term: "entry API", definition: "Cara mengakses slot kunci untuk disisipkan bila belum ada atau diubah bila sudah ada." },
        { term: "iter()", definition: "Iterasi yang meminjam elemen sebagai &T." },
        { term: "iter_mut()", definition: "Iterasi yang meminjam elemen sebagai &mut T." },
        { term: "into_iter()", definition: "Iterasi yang mengambil kepemilikan koleksi dan menghasilkan T." },
        { term: "Reallocation", definition: "Pemindahan buffer Vec ke alamat memori baru saat kapasitas habis." },
      ],
    },
    workedExample: {
      title: "Mencatat inventaris dengan Vec dan HashMap",
      problem:
        "Kael perlu menyimpan daftar nama item unik di Vec dan jumlah tiap item di HashMap. Ia ingin menambah item, menaikkan jumlahnya, mencari jumlah yang belum ada tanpa panic, dan menghapus item.",
      steps: [
        {
          subgoal: "Tentukan dua struktur dengan peran berbeda",
          explanation:
            "Vec<String> menyimpan daftar nama sesuai urutan penambahan; HashMap<String, u32> menyimpan jumlah berdasarkan nama. Keduanya perlu mutable.",
          code: `use std::collections::HashMap;

fn main() {
    let mut daftar: Vec<String> = Vec::new();
    let mut jumlah: HashMap<String, u32> = HashMap::new();

    // tambah item
    daftar.push(String::from("ramuan"));
    *jumlah.entry(String::from("ramuan")).or_insert(0) += 2;

    daftar.push(String::from("pedang"));
    *jumlah.entry(String::from("pedang")).or_insert(0) += 1;
}`,
        },
        {
          subgoal: "Ubah jumlah dan cari dengan aman",
          explanation:
            "Menaikkan jumlah memakai entry API agar kunci baru otomatis dibuat. Mencari jumlah yang mungkin belum ada memakai get sehingga menghasilkan None, bukan panic.",
          code: `    *jumlah.entry(String::from("ramuan")).or_insert(0) += 3;
    println!("ramuan: {}", jumlah["ramuan"]);       // 5
    println!("perisai: {:?}", jumlah.get("perisai")); // None`,
        },
        {
          subgoal: "Hapus item dan cetak ringkasan",
          explanation:
            "Mencari posisi nama di Vec memakai iter().position(...). Bila ketemu, remove(pos) menghapusnya dari Vec dan jumlah.remove(...) menghapus kuncinya dari HashMap. Iterasi terakhir memakai &daftar dan get agar tidak memindahkan kepemilikan.",
          code: `    if let Some(pos) = daftar.iter().position(|nama| nama == "pedang") {
        daftar.remove(pos);
        jumlah.remove("pedang");
    }

    for nama in &daftar {
        let n = jumlah.get(nama).copied().unwrap_or(0);
        println!("- {} x{}", nama, n); // - ramuan x5
    }
}`,
        },
      ],
      pitfall: {
        title: "Menambah ke Vec sambil memegang elemennya",
        explanation:
          "Kode seperti let pertama = &daftar[0]; daftar.push(String::from(\"x\")); println!(\"{}\", pertama); ditolak compiler (E0502) karena push bisa mengalokasikan ulang buffer dan membuat pertama menggantung. Selesaikan pemakaian pertama lebih dulu, atau salin nilainya (.clone()) bila memang perlu bertahan.",
      },
    },
    activities: [
      {
        id: "m7-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: Vec atau array?",
        prompt: "Kapan Vec<T> lebih tepat dipakai daripada array [T; N]?",
        xp: 0,
        options: [
          "Saat jumlah elemen bisa berubah selama program berjalan",
          "Saat kita butuh tipe yang tidak bisa diubah sama sekali",
          "Saat data harus disimpan di stack dan panjangnya diketahui saat kompilasi",
          "Saat kita ingin menyimpan banyak tipe berbeda dalam satu koleksi",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Vec menyimpan data di heap dan ukurannya bisa bertambah atau menyusut.",
          "Array justru panjangnya tetap; keduanya bisa immutable atau mutable sesuai binding.",
          "Itu ciri array [T; N] dengan panjang tetap, bukan Vec.",
          "Vec<T> menyimpan elemen bertipe sama. Untuk tipe berbeda perlu enum sebagai tipe elemennya.",
        ],
        explanation:
          "Vec<T> adalah koleksi dinamis berukuran variabel. Array [T; N] panjangnya tetap dan diketahui saat kompilasi.",
      },
      {
        id: "m7-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: memegang elemen sambil push",
        prompt: "Apa yang terjadi saat program ini dikompilasi dan dijalankan?",
        xp: 10,
        language: "rust",
        code: `fn main() {
    let mut angka = vec![1, 2, 3];
    let pertama = &angka[0];
    angka.push(4);
    println!("{}", pertama);
}`,
        requireReason: true,
        options: [
          "Mencetak 1",
          "Gagal compile: angka dipinjam immutable oleh pertama saat push meminta pinjaman mutable",
          "Panic saat program berjalan karena indeks 0 tidak ada",
          "Mencetak 4",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Kode tidak pernah berjalan karena ditolak compiler.",
          "Tepat. pertama adalah referensi ke elemen Vec; push butuh &mut angka dan bisa memindahkan buffer, sehingga pinjaman immutable masih aktif (E0502).",
          "Tidak ada panic; masalahnya terjadi saat kompilasi.",
          "push tidak mengubah apa yang ditunjuk pertama, dan kode ini tidak lolos kompilasi.",
        ],
        explanation:
          "pertama meminjam angka secara immutable dan masih dipakai di println! setelah push. Karena push membutuhkan mutable borrow, compiler menolaknya. Pindahkan println! pertama sebelum push atau pakai nilai salinan.",
      },
      {
        id: "m7-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Byte atau karakter?",
        prompt:
          'Untuk let s = String::from("héllo");, apa keluaran dari println!("{} {}", s.len(), s.chars().count());?',
        xp: 12,
        options: ["5 5", "6 5", "5 6", "6 6"],
        correctIndex: 1,
        optionFeedback: [
          "s.len() menghitung byte; huruf é memakan 2 byte dalam UTF-8, jadi bukan 5.",
          "Tepat. Byte: h(1) + é(2) + l(1) + l(1) + o(1) = 6; karakter logis ada 5.",
          "Angka pertama adalah jumlah byte (6), bukan jumlah karakter.",
          "chars().count() menghitung karakter logis, yaitu 5.",
        ],
        explanation:
          "String selalu UTF-8. len() mengembalikan panjang dalam byte (6), sedangkan chars().count() menghitung karakter logis (5).",
      },
      {
        id: "m7-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: menghitung frekuensi kata",
        prompt:
          "Lengkapi fungsi hitung_kata(teks: &str) -> HashMap<String, usize> yang menghitung berapa kali setiap kata muncul di teks. Kata dipisahkan whitespace (split_whitespace), dan perbandingan peka huruf besar-kecil: \"Rust\" dan \"rust\" dihitung terpisah.",
        xp: 15,
        starterCode: `use std::collections::HashMap;

fn hitung_kata(teks: &str) -> HashMap<String, usize> {
    let peta = HashMap::new();
    // TODO: hitung kemunculan setiap kata dengan entry API
    peta
}`,
        publicExamples: [
          'hitung_kata("rust itu seru rust").get("rust") == Some(&2)',
          'hitung_kata("").len() == 0',
          'hitung_kata("Rust rust") berisi "Rust" -> 1 dan "rust" -> 1',
        ],
        hiddenTests: `#[test]
fn case_1() {
    let peta = hitung_kata("rust itu seru rust");
    assert_eq!(peta.get("rust"), Some(&2));
    assert_eq!(peta.get("itu"), Some(&1));
    assert_eq!(peta.get("seru"), Some(&1));
    assert_eq!(peta.len(), 3);
}

#[test]
fn case_2() {
    let peta = hitung_kata("");
    assert_eq!(peta.len(), 0);
}

#[test]
fn case_3() {
    let peta = hitung_kata("a a a b");
    assert_eq!(peta.get("a"), Some(&3));
    assert_eq!(peta.get("b"), Some(&1));
}

#[test]
fn case_4() {
    let peta = hitung_kata("Rust rust");
    assert_eq!(peta.get("Rust"), Some(&1));
    assert_eq!(peta.get("rust"), Some(&1));
    assert_eq!(peta.len(), 2);
}

#[test]
fn case_5() {
    let peta = hitung_kata("satu   dua\\nsatu");
    assert_eq!(peta.get("satu"), Some(&2));
    assert_eq!(peta.get("dua"), Some(&1));
}`,
        hints: [
          "Gunakan teks.split_whitespace() untuk mengiterasi kata; spasi berlebih dan baris baru otomatis terlewati.",
          "Setiap kata bertipe &str. HashMap<String, usize> membutuhkan String, jadi ubah dengan kata.to_string().",
          "Di dalam loop tulis: *peta.entry(kata.to_string()).or_insert(0) += 1; dan jadikan peta mutable (let mut peta).",
        ],
        workedSolution: `use std::collections::HashMap;

fn hitung_kata(teks: &str) -> HashMap<String, usize> {
    let mut peta = HashMap::new();
    for kata in teks.split_whitespace() {
        *peta.entry(kata.to_string()).or_insert(0) += 1;
    }
    peta
}`,
      },
      {
        id: "m7-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Membaca elemen tanpa panic",
        prompt:
          "Kamu punya let stok = vec![\"pedang\", \"perisai\"]; dan ingin membaca elemen indeks 5 tanpa membuat program panic bila indeks itu tidak ada. Pemanggilan mana yang tepat?",
        xp: 12,
        options: ["stok[5]", "stok.get(5)", "stok.push(5)", "stok.remove(5)"],
        correctIndex: 1,
        optionFeedback: [
          "stok[5] panic saat program berjalan karena indeks di luar jangkauan.",
          "Tepat. get(5) mengembalikan Option<&T>: None bila tidak ada, tanpa panic.",
          "push menambah elemen, bukan membaca.",
          "remove(5) juga panic untuk indeks yang tidak ada dan malah mencoba menghapus.",
        ],
        explanation:
          "get mengembalikan Option sehingga ketiadaan elemen ditangani secara eksplisit. Operator [] memerlukan indeks yang valid dan panic bila tidak.",
      },
      {
        id: "m7-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: tambah dan hapus item Vec",
        prompt:
          "Lengkapi dua fungsi untuk mengelola Vec<String> daftar item. tambah_item menambahkan item di akhir daftar. hapus_item menghapus kemunculan pertama item bila ada dan mengembalikan true; bila tidak ada, daftar tidak berubah dan mengembalikan false. Jangan mengubah signature fungsi.",
        xp: 30,
        starterCode: `fn tambah_item(daftar: &mut Vec<String>, item: &str) {
    // TODO: tambahkan item ke daftar
}

fn hapus_item(daftar: &mut Vec<String>, item: &str) -> bool {
    // TODO: cari posisi item, hapus bila ada, kembalikan apakah terhapus
    false
}`,
        publicExamples: [
          'tambah_item(&mut daftar, "pedang") membuat daftar berisi ["pedang"]',
          'hapus_item(&mut ["ramuan", "pedang"], "pedang") == true dan daftar menjadi ["ramuan"]',
          'hapus_item(&mut ["ramuan"], "perisai") == false dan daftar tidak berubah',
        ],
        hiddenTests: `#[test]
fn case_1() {
    let mut daftar: Vec<String> = Vec::new();
    tambah_item(&mut daftar, "pedang");
    assert_eq!(daftar, vec![String::from("pedang")]);
}

#[test]
fn case_2() {
    let mut daftar = vec![String::from("ramuan"), String::from("pedang")];
    assert_eq!(hapus_item(&mut daftar, "pedang"), true);
    assert_eq!(daftar, vec![String::from("ramuan")]);
}

#[test]
fn case_3() {
    let mut daftar = vec![String::from("ramuan")];
    assert_eq!(hapus_item(&mut daftar, "perisai"), false);
    assert_eq!(daftar, vec![String::from("ramuan")]);
}

#[test]
fn case_4() {
    let mut daftar: Vec<String> = Vec::new();
    tambah_item(&mut daftar, "ramuan");
    tambah_item(&mut daftar, "ramuan");
    tambah_item(&mut daftar, "pedang");
    assert_eq!(daftar.len(), 3);
    assert_eq!(hapus_item(&mut daftar, "ramuan"), true);
    assert_eq!(daftar, vec![String::from("ramuan"), String::from("pedang")]);
    assert_eq!(hapus_item(&mut daftar, "ramuan"), true);
    assert_eq!(daftar, vec![String::from("pedang")]);
    assert_eq!(hapus_item(&mut daftar, "ramuan"), false);
}`,
        hints: [
          "Untuk menambah: daftar.push(item.to_string()) — item bertipe &str, sedangkan Vec menyimpan String.",
          "Untuk mencari posisi tanpa meminjam daftar secara permanen: daftar.iter().position(|x| x.as_str() == item).",
          "Jika position mengembalikan Some(pos), panggil daftar.remove(pos) lalu return true; selain itu return false.",
        ],
        workedSolution: `fn tambah_item(daftar: &mut Vec<String>, item: &str) {
    daftar.push(item.to_string());
}

fn hapus_item(daftar: &mut Vec<String>, item: &str) -> bool {
    if let Some(pos) = daftar.iter().position(|x| x.as_str() == item) {
        daftar.remove(pos);
        true
    } else {
        false
    }
}`,
      },
      {
        id: "m7-make-1",
        kind: "quiz",
        stage: "make",
        title: "Memilih struktur untuk inventaris",
        prompt:
          "Sebuah aplikasi inventaris perlu mencari jumlah stok berdasarkan nama item sebanyak ribuan kali, dan nama item selalu unik. Struktur mana yang paling tepat untuk jumlah stok?",
        xp: 15,
        options: [
          "Vec<(String, u32)> lalu memeriksa semua elemen setiap kali mencari",
          "HashMap<String, u32> dengan nama item sebagai kunci",
          "Array [u32; 10] karena stok selalu kecil",
          "String yang menggabungkan semua nama dan jumlah",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Bisa, tetapi pencarian linear menjadi lambat saat data banyak dan rawan duplikat nama.",
          "Tepat. Nama item unik cocok menjadi kunci; pencarian dan pembaruan rata-rata O(1).",
          "Array tidak menyimpan nama item; hanya angka tanpa kaitan ke nama.",
          "Menggabungkan semuanya menjadi String membuat data sulit diperbarui dan divalidasi.",
        ],
        explanation:
          "HashMap menyimpan pasangan nama item dan jumlah dengan kunci unik, sehingga pencarian dan pembaruan cepat. Vec lebih tepat bila urutan atau pengurutan index penting.",
      },
      {
        id: "m7-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · iter_mut dan dereference",
        prompt: "Apa keluaran program ini?",
        xp: 30,
        language: "rust",
        code: `fn main() {
    let mut angka = vec![1, 2, 3];
    for n in angka.iter_mut() {
        *n *= 10;
    }
    angka.push(40);
    println!("{:?}", angka);
}`,
        requireReason: true,
        options: [
          "[1, 2, 3, 40]",
          "[10, 20, 30, 40]",
          "[10, 20, 30]",
          "Gagal compile karena push tidak boleh dilakukan setelah iter_mut",
        ],
        correctIndex: 1,
        optionFeedback: [
          "iter_mut memberi akses mutable; *n *= 10 benar-benar mengubah isi Vec.",
          "Tepat. Loop mengubah tiap elemen menjadi 10, 20, 30; setelah loop berakhir pinjaman selesai sehingga push(40) boleh.",
          "push(40) menambah elemen keempat.",
          "Pinjaman iter_mut berakhir setelah loop selesai, jadi push sesudahnya sah.",
        ],
        explanation:
          "iter_mut menghasilkan &mut i32. Dereference *n mengubah nilai di dalam Vec menjadi 10, 20, 30. Setelah loop selesai, pinjaman mutable berakhir sehingga push(40) diizinkan. Hasil: [10, 20, 30, 40].",
      },
      {
        id: "m7-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · String, &str, dan indeks",
        prompt: "Pernyataan mana yang PALING tepat tentang String dan &str di Rust?",
        xp: 30,
        options: [
          "String adalah array karakter, sehingga teks[0] selalu mengembalikan karakter pertama",
          "String memiliki data teks UTF-8 yang bisa tumbuh; &str meminjam teks tersebut; indeks byte teks[i] tidak disediakan karena batas karakter UTF-8 bervariasi",
          "&str adalah String yang disimpan di stack tanpa perbedaan lain",
          "String hanya bisa berisi huruf ASCII, sedangkan &str mendukung Unicode",
        ],
        correctIndex: 1,
        optionFeedback: [
          "String bukan array char, dan teks[0] tidak valid untuk String.",
          "Tepat. String memiliki buffer UTF-8; &str adalah pandangan pinjaman; mengindeks per byte tidak aman untuk karakter multi-byte.",
          "&str bukan sekadar String di stack; ia slice yang meminjam data di tempat lain dan tidak memiliki buffer.",
          "Keduanya sama-sama UTF-8 dan mendukung Unicode.",
        ],
        explanation:
          "String memiliki data teks UTF-8 yang dapat tumbuh, &str meminjam sebagian atau seluruh teks, dan karena satu karakter bisa 1–4 byte, Rust tidak menyediakan teks[i] untuk mengakses karakter ke-i.",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan bagaimana kamu memilih antara Vec, HashMap, String, dan &str saat membangun inventaris. Jelaskan juga mengapa menambah elemen ke Vec saat masih memegang referensi ke elemennya ditolak compiler.",
      placeholder: "Tuliskan pilihan struktur data dan alasan ownership-nya...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m7.vec",
        label: "Vec: akses aman",
        activity: {
          id: "review-m7-vec",
          kind: "quiz",
          stage: "review",
          title: "Review · Vec::get",
          prompt: "Apa yang dikembalikan oleh vec.get(3) bila Vec hanya memiliki dua elemen?",
          xp: 6,
          options: ["Panic", "None", "0", "Elemen terakhir"],
          optionFeedback: [
            "get tidak panic; operator [] yang panic untuk indeks di luar jangkauan.",
            "Tepat. get mengembalikan Option: None bila indeks tidak ada.",
            "get tidak mengembalikan angka nol; ia mengembalikan Option<&T>.",
            "get tidak mengambil elemen terakhir; ia membaca indeks yang diminta.",
          ],
          correctIndex: 1,
          explanation: "Vec::get mengembalikan Option<&T> — Some(&nilai) bila ada, None bila indeks di luar jangkauan.",
        },
      },
      {
        conceptId: "m7.hashmap",
        label: "HashMap dan urutan",
        activity: {
          id: "review-m7-hashmap",
          kind: "quiz",
          stage: "review",
          title: "Review · Entry API",
          prompt: "Apa fungsi peta.entry(kunci).or_insert(0)?",
          xp: 6,
          options: [
            "Mengembalikan referensi ke nilai kunci; bila belum ada, menyisipkan 0 lebih dulu",
            "Menghapus kunci dari peta",
            "Mengurutkan peta berdasarkan kunci",
            "Mengembalikan error bila kunci sudah ada",
          ],
          optionFeedback: [
            "Tepat. or_insert menyisipkan default hanya jika kunci belum ada, lalu mengembalikan &mut nilai.",
            "entry tidak menghapus; gunakan remove untuk itu.",
            "HashMap tidak menjaga urutan dan entry tidak mengurutkan apa pun.",
            "entry justru menangani kunci yang sudah ada dengan mulus, tanpa error.",
          ],
          correctIndex: 0,
          explanation:
            "entry(kunci) memasuki slot kunci; or_insert(0) menyisipkan nilai default bila slot kosong dan mengembalikan referensi mutable ke nilainya.",
        },
      },
    ],
  }),
];
