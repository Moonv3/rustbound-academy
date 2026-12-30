import { lessonSchema, type Lesson } from "../../schema";

export const m6Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m6-struct-enum",
    moduleId: "M6",
    version: 1,
    order: 1,
    title: "Membentuk Data: Struct, Enum, dan Match",
    subtitle: "Struct, impl, enum berpayload, pattern matching exhaustive, serta if let dan let else",
    estimatedMinutes: 50,
    objectives: [
      { id: "m6.struct", text: "Membuat named-field, tuple, dan unit struct serta mengakses field-nya." },
      { id: "m6.impl", text: "Menulis impl block dengan method (&self, &mut self) dan associated function." },
      { id: "m6.enum-match", text: "Mendefinisikan enum berpayload dan mencocokkannya dengan match yang exhaustive." },
      { id: "m6.if-let", text: "Memilih match, if let, atau let else sesuai kebutuhan." },
    ],
    prerequisites: ["m5.choose-ownership", "m4.functions"],
    story: {
      arcTitle: "The Shape of Existence",
      panels: [
        {
          id: "m6-p1",
          title: "Ruang Pahat Bentuk",
          visual: "architect",
          caption:
            "Di Menara Arsitek, Kael menemukan cetakan-cetakan ajaib. Setiap cetakan punya nama dan lubang berlabel: 'judul', 'tingkat', 'status'. Sebuah nilai baru selalu lahir dengan bentuk yang jelas.",
          alt: "Ilustrasi bengkel arsitek dengan cetakan batu berlabel dan sketsa bangunan bercahaya.",
          dialogue: [
            {
              speaker: "Arsitek Agung",
              text: "Struct adalah cetakan untuk data yang saling terkait. Ia mengelompokkan field bernama menjadi satu tipe.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Jadi seperti formulir dengan kolom-kolom tetap?",
              side: "right",
            },
            {
              speaker: "Arsitek Agung",
              text: "Tepat. Dan enum adalah daftar kemungkinan yang tertutup: sebuah nilai hanya boleh salah satu varian, tidak pernah di luar daftar.",
              side: "left",
            },
          ],
        },
        {
          id: "m6-p2",
          title: "Gerbang Penjaga Varian",
          visual: "guardian",
          caption:
            "Gerbang menolak siapa pun yang tidak memeriksa semua pintu kemungkinan. Bila ada varian enum yang belum ditangani, gerbang tidak mau terbuka — itulah match yang exhaustive.",
          alt: "Ilustrasi gerbang dengan beberapa pintu bercahaya dan seorang penjaga memegang daftar periksa.",
          dialogue: [
            {
              speaker: "Penjaga Varian",
              text: "Sebutkan semua kemungkinan, atau jangan lewat sama sekali. Aku tidak menerima 'mungkin nanti ada yang lain'.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Struct: mengelompokkan data dengan nama",
          paragraphs: [
            "Struct adalah tipe buatan yang menggabungkan beberapa nilai terkait menjadi satu kesatuan. Bentuk paling umum adalah named-field struct: setiap field punya nama dan tipe. Setelah struct didefinisikan, kamu membuat instance dengan menuliskan nilai untuk setiap field.",
            "Selain itu ada tuple struct yang field-nya diakses dengan nomor (0, 1, ...) dan unit struct yang tidak punya field sama sekali. Struct tidak memiliki perilaku dengan sendirinya; perilaku ditambahkan lewat impl block.",
          ],
          code: {
            language: "rust",
            source: `struct Misi {
    judul: String,
    hadiah: u32,
    selesai: bool,
}

struct Poin(i32, i32); // tuple struct
struct Penanda;        // unit struct

fn main() {
    let misi = Misi {
        judul: String::from("Jelajahi Ruang Pahat"),
        hadiah: 50,
        selesai: false,
    };
    println!("{} -> {} koin", misi.judul, misi.hadiah);

    let p = Poin(3, -2);
    println!("({}, {})", p.0, p.1);

    let _tanda = Penanda;
}`,
            caption: "Membuat instance struct membutuhkan nilai untuk semua field.",
          },
        },
        {
          heading: "impl: menambahkan method dan associated function",
          paragraphs: [
            "Method adalah fungsi yang menerima self sebagai parameter pertama. &self meminjam instance untuk membaca, &mut self meminjam untuk mengubah, dan self mengambil kepemilikan. Associated function tidak punya self dan dipanggil lewat nama tipe, misalnya Misi::baru(...); fungsi ini sering dipakai sebagai konstruktor.",
            "Perhatikan bahwa method tetap mengikuti aturan ownership M5: method &self hanya meminjam, sehingga pemanggil tetap memiliki nilainya setelah pemanggilan.",
          ],
          code: {
            language: "rust",
            source: `struct Penghitung {
    nilai: u32,
}

impl Penghitung {
    // associated function: tidak menerima self
    fn baru() -> Penghitung {
        Penghitung { nilai: 0 }
    }

    fn tambah(&mut self, langkah: u32) {
        self.nilai += langkah;
    }

    fn laporan(&self) -> String {
        format!("nilai saat ini: {}", self.nilai)
    }
}

fn main() {
    let mut p = Penghitung::baru();
    p.tambah(5);
    println!("{}", p.laporan()); // nilai saat ini: 5
    println!("{}", p.nilai);     // field tetap bisa diakses selama publik
}`,
            caption: "&mut self untuk mengubah, &self untuk membaca, tanpa self untuk konstruktor.",
          },
          callout: {
            tone: "tip",
            title: "Method &self tidak mengambil kepemilikan",
            body: "Karena laporan(&self) hanya meminjam, p masih bisa dipakai dan diubah setelah laporan() dipanggil.",
          },
        },
        {
          heading: "Enum: satu tipe, banyak kemungkinan",
          paragraphs: [
            "Enum mendefinisikan tipe yang nilainya adalah salah satu dari beberapa varian yang disebutkan. Berbeda dengan string bebas, hanya varian yang terdaftar yang sah. Setiap varian boleh membawa data sendiri (payload), bahkan dengan tipe berbeda-beda. Karena itu enum sangat cocok memodelkan status, perintah, peristiwa, atau hasil operasi.",
            "Untuk melihat data di dalam varian, gunakan match. Setiap arm mencocokkan pola dan bisa mengikat payload ke nama baru. Match adalah ekspresi: ia mengembalikan nilai, jadi bisa dipakai di let, println!, atau sebagai ekspresi terakhir fungsi.",
          ],
          code: {
            language: "rust",
            source: `enum Status {
    Menunggu,
    Berjalan,
    Selesai { catatan: String },
}

enum Perintah {
    Tambah(String),
    Hapus(u32),
    Berhenti,
}

fn label(status: &Status) -> String {
    match status {
        Status::Menunggu => String::from("belum dimulai"),
        Status::Berjalan => String::from("sedang dikerjakan"),
        Status::Selesai { catatan } => format!("selesai: {}", catatan),
    }
}

fn main() {
    let s = Status::Selesai { catatan: String::from("bersih") };
    println!("{}", label(&s));

    let p = Perintah::Hapus(3);
    match p {
        Perintah::Tambah(judul) => println!("tambah {}", judul),
        Perintah::Hapus(nomor) => println!("hapus nomor {}", nomor),
        Perintah::Berhenti => println!("berhenti"),
    }
}`,
            caption: "Varian enum bisa berupa unit, tuple, atau struct; match membongkar payload-nya.",
          },
        },
        {
          heading: "Match harus exhaustive; if let dan let else untuk satu pola",
          paragraphs: [
            "Compiler mewajibkan setiap kemungkinan varian tertangani. Jika kamu menambahkan varian baru ke enum, setiap match yang belum menanganinya akan gagal dikompilasi — itulah pengaman gratis yang tidak diberikan string bebas. Wildcard _ boleh dipakai, tetapi jangan otomatis menjadi pilihan: ia bisa menyembunyikan varian baru di kemudian hari.",
            "Jika kamu hanya tertarik pada satu pola, match satu baris terasa berlebihan. if let menjalankan blok hanya jika polanya cocok; let else membongkar pola atau keluar lebih awal (return, break, continue) saat tidak cocok. let else menjaga alur utama tetap lurus tanpa sarang if.",
          ],
          code: {
            language: "rust",
            source: `enum Respon {
    Sukses(String),
    Gagal(u16),
}

fn main() {
    let r = Respon::Sukses(String::from("data tersimpan"));

    // if let: hanya peduli satu pola
    if let Respon::Sukses(pesan) = &r {
        println!("berhasil: {}", pesan);
    }

    // let else: lanjutkan alur utama, atau keluar lebih awal
    let Respon::Sukses(pesan) = r else {
        println!("bukan sukses");
        return;
    };
    println!("pesan akhir: {}", pesan);
}`,
            caption: "if let untuk satu kemungkinan; let else untuk memastikan pola berlaku sebelum lanjut.",
          },
          callout: {
            tone: "warning",
            title: "Wildcard _ bukan tempat sampah",
            body: "Menulis _ => {} pada match membuat varian baru di masa depan diam-diam diabaikan. Gunakan _ hanya jika kamu benar-benar ingin memperlakukan semua varian lain sama, bukan karena malas menyebutkannya.",
          },
        },
        {
          heading: "Memodelkan misi: enum lebih aman daripada string bebas",
          paragraphs: [
            "Bayangkan status misi disimpan sebagai String: \"pending\", \"aktif\", \"selesai\". Salah ketik \"Pending\" atau \"selessai\" tetap dikompilasi dan baru ketahuan saat program berjalan. Dengan enum Status, kesalahan itu menjadi error kompilasi karena hanya tiga varian yang ada.",
            "Selain itu, match exhaustive memaksa kode penanganan diperbarui ketika alur bisnis berubah. Inilah inti domain modeling: jadikan aturan penting sebagai tipe, bukan sekadar konvensi.",
          ],
          code: {
            language: "rust",
            source: `#[derive(Debug, PartialEq)]
enum StatusMisi {
    Menunggu,
    Aktif,
    Selesai,
}

fn lanjutkan(status: StatusMisi) -> StatusMisi {
    match status {
        StatusMisi::Menunggu => StatusMisi::Aktif,
        StatusMisi::Aktif => StatusMisi::Selesai,
        StatusMisi::Selesai => StatusMisi::Selesai,
    }
}

fn main() {
    let mut status = StatusMisi::Menunggu;
    status = lanjutkan(status);
    println!("{:?}", status); // Aktif
    println!("{:?}", lanjutkan(status)); // Selesai
}`,
            caption: "Transisi status Menunggu → Aktif → Selesai dimodelkan sebagai fungsi total.",
          },
        },
      ],
      glossary: [
        { term: "Struct", definition: "Tipe buatan yang menggabungkan beberapa field menjadi satu nilai." },
        { term: "Field", definition: "Nilai bernama di dalam struct, diakses dengan titik." },
        { term: "Tuple struct", definition: "Struct yang field-nya diakses dengan nomor, bukan nama." },
        { term: "Unit struct", definition: "Struct tanpa field sama sekali." },
        { term: "impl block", definition: "Blok untuk mendefinisikan method dan associated function milik sebuah tipe." },
        { term: "Method", definition: "Fungsi di dalam impl yang menerima self, &self, atau &mut self." },
        { term: "Associated function", definition: "Fungsi di dalam impl yang tidak menerima self; dipanggil lewat nama tipe." },
        { term: "Enum", definition: "Tipe yang nilainya salah satu dari varian yang terdaftar." },
        { term: "Varian", definition: "Salah satu kemungkinan nilai dalam enum." },
        { term: "Payload", definition: "Data yang dibawa sebuah varian enum." },
        { term: "Pattern matching", definition: "Mencocokkan nilai dengan pola dan membongkar isinya, misalnya lewat match." },
        { term: "Exhaustive", definition: "Semua kemungkinan nilai tertangani; match wajib exhaustive." },
        { term: "Wildcard (_)", definition: "Pola yang cocok dengan nilai apa pun; menyembunyikan varian yang belum ditangani." },
        { term: "if let", definition: "Bentuk ringkas untuk menjalankan blok bila satu pola cocok." },
        { term: "let else", definition: "Membongkar pola atau keluar lebih awal bila tidak cocok." },
      ],
    },
    workedExample: {
      title: "Memodelkan mesin status misi",
      problem:
        "Kael diminta membuat model misi dengan struct Mission yang menyimpan judul dan status. Status hanya boleh Menunggu, Aktif, atau Selesai. Tulis fungsi yang memajukan status satu langkah, dan jelaskan apa yang terjadi jika ada varian baru ditambahkan.",
      steps: [
        {
          subgoal: "Definisikan enum dan struct",
          explanation:
            "Status dimodelkan sebagai enum tertutup, bukan String. Mission menggabungkan judul dan status menjadi satu struct.",
          code: `#[derive(Debug, PartialEq, Clone, Copy)]
enum Status {
    Menunggu,
    Aktif,
    Selesai,
}

struct Mission {
    judul: String,
    status: Status,
}`,
        },
        {
          subgoal: "Tambahkan perilaku dengan impl",
          explanation:
            "Method maju(&mut self) meminjam misi secara mutable dan mengubah statusnya. Method laporan(&self) hanya membaca sehingga misi tetap bisa dipakai setelahnya.",
          code: `impl Mission {
    fn baru(judul: &str) -> Mission {
        Mission { judul: judul.to_string(), status: Status::Menunggu }
    }

    fn maju(&mut self) {
        self.status = match self.status {
            Status::Menunggu => Status::Aktif,
            Status::Aktif => Status::Selesai,
            Status::Selesai => Status::Selesai,
        };
    }

    fn laporan(&self) -> String {
        let nama = match self.status {
            Status::Menunggu => "menunggu",
            Status::Aktif => "aktif",
            Status::Selesai => "selesai",
        };
        format!("{}: {}", self.judul, nama)
    }
}`,
        },
        {
          subgoal: "Pakai dan uji alurnya",
          explanation:
            "Memanggil maju() dua kali membawa status dari Menunggu ke Selesai. Jika nanti ada varian Baru ditambahkan, semua match di atas gagal dikompilasi sampai ditangani — tidak ada status liar yang lolos diam-diam.",
          code: `fn main() {
    let mut m = Mission::baru("Jelajahi Ruang Pahat");
    println!("{}", m.laporan()); // Jelajahi Ruang Pahat: menunggu
    m.maju();
    println!("{}", m.laporan()); // Jelajahi Ruang Pahat: aktif
    m.maju();
    println!("{}", m.laporan()); // Jelajahi Ruang Pahat: selesai
}`,
        },
      ],
      pitfall: {
        title: "Enum tanpa Copy tidak bisa di-match langsung dari &mut self",
        explanation:
          "Karena Status diturunkan Clone dan Copy, match self.status menyalin nilai kecil itu dan aman. Tanpa Copy, match self.status di dalam method &mut self akan mencoba memindahkan status keluar dari pinjaman dan ditolak compiler. Pilihannya: turunkan Clone, Copy untuk enum sederhana, atau cocokkan lewat referensi dengan match &self.status.",
      },
    },
    activities: [
      {
        id: "m6-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: apa itu struct?",
        prompt: "Menurutmu, apa fungsi utama struct dalam Rust?",
        xp: 0,
        options: [
          "Menggabungkan beberapa nilai terkait menjadi satu tipe dengan field bernama",
          "Menjalankan kode secara paralel",
          "Menyimpan banyak nilai dengan tipe berbeda dalam satu variabel",
          "Mengubah teks menjadi angka secara otomatis",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Struct mengelompokkan field menjadi satu tipe.",
          "Paralelisme bukan tujuan struct.",
          "Satu variabel struct memang bisa memuat banyak field, tetapi penekanannya adalah field bernama yang saling terkait dan diakses lewat nama.",
          "Konversi teks ke angka adalah operasi parsing, bukan tugas struct.",
        ],
        explanation:
          "Struct menggabungkan beberapa nilai terkait menjadi satu tipe. Setiap field punya nama dan tipe yang ditentukan saat definisi.",
      },
      {
        id: "m6-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: method membaca tanpa memiliki",
        prompt: "Apa yang terjadi saat program ini dikompilasi dan dijalankan?",
        xp: 10,
        language: "rust",
        code: `struct Lencana {
    nama: String,
    poin: u32,
}

impl Lencana {
    fn naik(&mut self, tambahan: u32) {
        self.poin += tambahan;
    }

    fn cetak(&self) -> String {
        format!("{}: {}", self.nama, self.poin)
    }
}

fn main() {
    let mut l = Lencana { nama: String::from("Pemula"), poin: 10 };
    l.naik(5);
    println!("{}", l.cetak());
    l.naik(5);
    println!("{}", l.cetak());
}`,
        requireReason: true,
        options: [
          "Gagal compile karena cetak(&self) mengambil kepemilikan lencana",
          "Mencetak \"Pemula: 15\" lalu \"Pemula: 20\"",
          "Mencetak \"Pemula: 10\" lalu \"Pemula: 10\"",
          "Gagal compile karena naik tidak boleh dipanggil dua kali",
        ],
        correctIndex: 1,
        optionFeedback: [
          "&self hanya meminjam; lencana tetap dimiliki main dan bisa diubah lagi.",
          "Tepat. naik(&mut self) mengubah poin, cetak(&self) hanya membaca. Hasil: Pemula: 15 lalu Pemula: 20.",
          "naik benar-benar mengubah field poin lewat &mut self.",
          "Memanggil naik berkali-kali sepenuhnya sah selama pinjaman tidak tumpang tindih.",
        ],
        explanation:
          "Method dengan &mut self boleh mengubah nilai, sedangkan &self hanya membaca. Keduanya meminjam sehingga lencana tetap dimiliki main dan bisa dipakai bergantian.",
      },
      {
        id: "m6-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Varian yang belum ditangani",
        prompt:
          "Sebuah match mencocokkan enum Perintah yang punya tiga varian, tetapi hanya menuliskan dua arm dan tanpa wildcard _. Apa yang dilakukan compiler?",
        xp: 12,
        options: [
          "Menganggap varian ketiga sebagai tidak pernah terjadi",
          "Gagal kompilasi karena match tidak exhaustive",
          "Menambahkan arm kosong secara otomatis untuk varian ketiga",
          "Mengganti varian ketiga menjadi None saat program berjalan",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Compiler tidak bisa berasumsi varian itu tidak terjadi; nilainya tetap sah.",
          "Tepat. Match wajib exhaustive: semua kemungkinan harus ditangani.",
          "Tidak ada arm otomatis; compiler justru melaporkan varian yang belum ditangani.",
          "Enum tidak berubah menjadi Option; kamu harus menangani variannya sendiri.",
        ],
        explanation:
          "Match harus exhaustive. Bila ada varian yang belum ditangani, kompilasi gagal dengan pesan yang menyebutkan pola yang belum tercakup.",
      },
      {
        id: "m6-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: method ringkasan pada struct Buku",
        prompt:
          "Lengkapi method ringkasan(&self) untuk struct Buku agar mengembalikan String dengan format \"<judul> (<halaman> halaman)\". Contoh: Buku { judul: String::from(\"Rustbound\"), halaman: 120 }.ringkasan() menghasilkan \"Rustbound (120 halaman)\".",
        xp: 15,
        starterCode: `struct Buku {
    judul: String,
    halaman: u32,
}

impl Buku {
    fn ringkasan(&self) -> String {
        // TODO: kembalikan format "<judul> (<halaman> halaman)"
        String::new()
    }
}`,
        publicExamples: [
          'Buku { judul: String::from("Rustbound"), halaman: 120 }.ringkasan() == "Rustbound (120 halaman)"',
          'Buku { judul: String::from(""), halaman: 0 }.ringkasan() == " (0 halaman)"',
        ],
        hiddenTests: `#[test]
fn case_1() {
    let b = Buku { judul: String::from("Rustbound"), halaman: 120 };
    assert_eq!(b.ringkasan(), "Rustbound (120 halaman)");
}

#[test]
fn case_2() {
    let b = Buku { judul: String::from(""), halaman: 0 };
    assert_eq!(b.ringkasan(), " (0 halaman)");
}

#[test]
fn case_3() {
    let b = Buku { judul: String::from("Hukum Ownership"), halaman: 7 };
    assert_eq!(b.ringkasan(), "Hukum Ownership (7 halaman)");
    assert_eq!(b.judul, "Hukum Ownership");
}

#[test]
fn case_4() {
    let b = Buku { judul: String::from("A B"), halaman: 9999 };
    assert_eq!(b.ringkasan(), "A B (9999 halaman)");
}`,
        hints: [
          "Di dalam method &self, field diakses lewat self.judul dan self.halaman.",
          "format!(\"{}\", ...) mengembalikan String; ia bekerja seperti println! tetapi tidak mencetak.",
          "Tulis format!(\"{} ({} halaman)\", self.judul, self.halaman) sebagai ekspresi terakhir.",
        ],
        workedSolution: `struct Buku {
    judul: String,
    halaman: u32,
}

impl Buku {
    fn ringkasan(&self) -> String {
        format!("{} ({} halaman)", self.judul, self.halaman)
    }
}`,
      },
      {
        id: "m6-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Method atau associated function?",
        prompt:
          "Pada impl Misi, fungsi fn baru(judul: &str) -> Misi ditulis tanpa parameter self. Bagaimana cara memanggilnya?",
        xp: 12,
        options: ["misi.baru(\"x\")", "Misi::baru(\"x\")", "baru(misi, \"x\")", "new Misi(\"x\")"],
        correctIndex: 1,
        optionFeedback: [
          "Sintaks titik hanya untuk method yang menerima self.",
          "Tepat. Associated function dipanggil lewat nama tipe dengan ::.",
          "Tidak ada parameter self tersembunyi; ini bukan pemanggilan method.",
          "Rust tidak memakai kata kunci new untuk membuat instance.",
        ],
        explanation:
          "Fungsi di dalam impl tanpa self disebut associated function dan dipanggil dengan Tipe::nama_fungsi(...). Ia sering dipakai sebagai konstruktor.",
      },
      {
        id: "m6-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: enum Bentuk dan luasnya",
        prompt:
          "Lengkapi fungsi luas(bentuk: &Bentuk) dengan match exhaustive. Persegi(s) berluas s * s, PersegiPanjang(p, l) berluas p * l, dan Lingkaran(r) berluas 3.14 * r * r (gunakan 3.14 sebagai pendekatan π). Jangan mengubah definisi enum.",
        xp: 30,
        starterCode: `enum Bentuk {
    Persegi(f64),
    PersegiPanjang(f64, f64),
    Lingkaran(f64),
}

fn luas(bentuk: &Bentuk) -> f64 {
    // TODO: match semua varian dan hitung luasnya
    0.0
}`,
        publicExamples: [
          "luas(&Bentuk::Persegi(4.0)) == 16.0",
          "luas(&Bentuk::PersegiPanjang(2.0, 3.0)) == 6.0",
          "luas(&Bentuk::Lingkaran(1.0)) == 3.14",
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(luas(&Bentuk::Persegi(4.0)), 16.0);
}

#[test]
fn case_2() {
    assert_eq!(luas(&Bentuk::PersegiPanjang(2.0, 3.5)), 7.0);
}

#[test]
fn case_3() {
    assert_eq!(luas(&Bentuk::Lingkaran(1.0)), 3.14);
}

#[test]
fn case_4() {
    assert_eq!(luas(&Bentuk::Lingkaran(10.0)), 314.0);
    assert_eq!(luas(&Bentuk::Persegi(0.5)), 0.25);
}

#[test]
fn case_5() {
    assert_eq!(luas(&Bentuk::PersegiPanjang(0.0, 99.0)), 0.0);
}`,
        hints: [
          "Karena parameter berupa referensi &Bentuk, cocokkan pola dengan &Bentuk::Persegi(s) atau tulis match bentuk { Bentuk::Persegi(s) => ... } (match ergonomics membuat s menjadi &f64).",
          "Setiap varian punya payload berbeda: satu angka, dua angka, atau satu angka lagi.",
          "Contoh arm: Bentuk::Persegi(s) => s * s, dan untuk lingkaran: Bentuk::Lingkaran(r) => 3.14 * r * r.",
          "Pastikan ketiga varian muncul; tidak perlu wildcard _.",
        ],
        workedSolution: `enum Bentuk {
    Persegi(f64),
    PersegiPanjang(f64, f64),
    Lingkaran(f64),
}

fn luas(bentuk: &Bentuk) -> f64 {
    match bentuk {
        Bentuk::Persegi(s) => s * s,
        Bentuk::PersegiPanjang(p, l) => p * l,
        Bentuk::Lingkaran(r) => 3.14 * r * r,
    }
}`,
      },
      {
        id: "m6-make-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: enum vs string bebas",
        prompt:
          "Jelaskan dengan bahasamu sendiri mengapa enum Status lebih aman daripada menyimpan status sebagai String bebas. Sebutkan minimal dua alasan: satu tentang kesalahan yang tertangkap saat kompilasi, satu tentang match exhaustive.",
        xp: 20,
        minLength: 50,
        placeholder: "Tuliskan penjelasanmu tentang enum dan string status...",
        checklist: [
          "Menyebut enum membatasi nilai ke varian yang sah sehingga salah ketik tertangkap saat kompilasi",
          "Menyebut match exhaustive memaksa semua status ditangani dan memberi peringatan saat varian baru ditambahkan",
          "Menyebut string bebas bisa berisi nilai tak terduga yang baru ketahuan saat program berjalan",
          "Memberi contoh misalnya \"Pending\" atau \"selessai\" yang lolos kompilasi bila memakai String",
        ],
        sampleAnswer:
          "Dengan enum Status, hanya varian Menunggu, Aktif, dan Selesai yang sah, sehingga salah ketik seperti \"Aktif \" atau \"selessai\" langsung ditolak compiler. String bebas menerima teks apa pun, jadi kesalahan baru ketahuan saat program berjalan dan match harus selalu punya arm cadangan. Selain itu, match pada enum wajib exhaustive: setiap varian harus ditangani, dan jika suatu saat ada varian Baru ditambahkan, compiler menunjukkan semua match yang perlu diperbarui.",
      },
      {
        id: "m6-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Match dengan payload",
        prompt: "Apa keluaran program ini?",
        xp: 30,
        language: "rust",
        code: `enum Aksi {
    Maju(u32),
    Belok(&'static str),
    Berhenti,
}

fn jalankan(aksi: Aksi) -> String {
    match aksi {
        Aksi::Maju(langkah) => format!("maju {}", langkah),
        Aksi::Belok(arah) => format!("belok {}", arah),
        Aksi::Berhenti => String::from("berhenti"),
    }
}

fn main() {
    println!("{}", jalankan(Aksi::Belok("kiri")));
    println!("{}", jalankan(Aksi::Maju(3)));
}`,
        requireReason: true,
        options: [
          "belok kiri lalu maju 3",
          "maju 3 lalu belok kiri",
          "belok lalu maju",
          "Gagal compile karena match tidak punya wildcard _",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Aksi::Belok(\"kiri\") cocok dengan arm kedua dan menghasilkan \"belok kiri\"; Aksi::Maju(3) menghasilkan \"maju 3\".",
          "Urutan pemanggilan println! adalah Belok lalu Maju.",
          "Payload arah dan langkah ikut dicetak ke dalam String hasil.",
          "Ketiga varian sudah ditangani, jadi match exhaustive tanpa perlu wildcard.",
        ],
        explanation:
          "Match memilih arm sesuai varian dan mengikat payload ke nama baru. Belok(\"kiri\") menjadi \"belok kiri\", Maju(3) menjadi \"maju 3\".",
      },
      {
        id: "m6-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Memilih alat pembongkar pola",
        prompt:
          "Kamu hanya ingin mencetak pesan bila sebuah nilai bertipe enum Respon ternyata varian Sukses(pesan), dan tidak peduli pada varian lain. Bentuk mana yang paling ringkas dan aman?",
        xp: 30,
        options: [
          "Mengubah enum menjadi String agar mudah diperiksa dengan if",
          "if let Respon::Sukses(pesan) = respon { ... }",
          "let Respon::Sukses(pesan) = respon;",
          "respon == \"Sukses\"",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Mengubah ke String justru menghilangkan jaminan enum dan exhaustive matching.",
          "Tepat. if let ringkas untuk satu pola; varian lain diabaikan dengan sengaja.",
          "let tanpa else ditolak karena polanya mungkin tidak cocok; gunakan let else bila ingin keluar lebih awal.",
          "Enum tidak bisa dibandingkan langsung dengan string.",
        ],
        explanation:
          "if let cocok untuk menangani satu kemungkinan tanpa menulis match lengkap. Jika pola wajib berlaku untuk melanjutkan alur, gunakan let else.",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan cara kamu memodelkan misi dengan struct dan enum. Mengapa status sebagai enum lebih aman daripada String bebas, dan kapan kamu akan memilih if let atau let else alih-alih match lengkap?",
      placeholder: "Tuliskan model datamu dan alasan pemilihannya...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m6.struct",
        label: "Struct dan instance",
        activity: {
          id: "review-m6-struct",
          kind: "quiz",
          stage: "review",
          title: "Review · Membuat instance struct",
          prompt: "Diberikan struct Poin { x: i32, y: i32 }, penulisan instance yang benar adalah...",
          xp: 6,
          options: [
            "let p = Poin(1, 2); untuk named-field struct",
            "let p = Poin { x: 1, y: 2 };",
            "let p = new Poin { x: 1, y: 2 };",
            "let p = struct Poin { 1, 2 };",
          ],
          correctIndex: 1,
          optionFeedback: [
            "Poin(1, 2) hanya untuk tuple struct, bukan named-field struct.",
            "Tepat. Named-field struct dibuat dengan nama tipe diikuti kurung kurawal berisi field: nilai.",
            "Rust tidak memakai kata kunci new untuk membuat instance.",
            "Sintaks definisi dan pembuatan instance berbeda; instance tidak memakai kata struct.",
          ],
          explanation: "Instance named-field struct dibuat dengan Poin { x: 1, y: 2 }.",
        },
      },
      {
        conceptId: "m6.enum-match",
        label: "Match exhaustive",
        activity: {
          id: "review-m6-enum-match",
          kind: "quiz",
          stage: "review",
          title: "Review · Mengapa match harus exhaustive?",
          prompt: "Apa keuntungan utama match exhaustive pada enum?",
          xp: 6,
          options: [
            "Program berjalan lebih cepat karena tidak ada pengecekan",
            "Compiler menjamin tidak ada varian yang terlewat, dan varian baru memaksa match diperbarui",
            "Enum otomatis berubah menjadi struct",
            "Semua varian dijalankan bersamaan",
          ],
          correctIndex: 1,
          optionFeedback: [
            "Kecepatan bukan alasan utamanya; ini soal keamanan tipe.",
            "Tepat. Exhaustiveness adalah jaminan saat kompilasi, bukan sekadar konvensi.",
            "Enum dan struct adalah jenis tipe yang berbeda.",
            "match hanya menjalankan satu arm yang cocok, bukan semuanya.",
          ],
          explanation:
            "Karena match wajib menangani semua varian, menambah varian pada enum akan memunculkan error kompilasi di setiap match yang belum memperbaruinya.",
        },
      },
    ],
  }),
];
