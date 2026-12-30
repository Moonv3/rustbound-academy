import { lessonSchema, type Lesson } from "../../schema";

export const m10Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m10-generics-trait-lifetime",
    moduleId: "M10",
    version: 1,
    order: 1,
    title: "Sihir Universal: Generics, Trait, dan Lifetime",
    subtitle: "Generalisasi kode tanpa kehilangan jaminan tipe, kontrak perilaku, dan hubungan masa hidup referensi",
    estimatedMinutes: 55,
    objectives: [
      { id: "m10.generic", text: "Menulis generic function dan struct sederhana serta menjelaskan batas generalisasinya." },
      { id: "m10.trait", text: "Mendefinisikan trait dan mengimplementasikannya untuk beberapa tipe." },
      { id: "m10.bounds", text: "Menggunakan trait bound dan impl Trait serta membedakan static vs dynamic dispatch secara konsep." },
      { id: "m10.lifetime", text: "Membaca lifetime annotation dan menulis annotation sederhana setelah memahami elision." },
    ],
    prerequisites: ["m6.impl", "m7.vec", "m9.module-tree"],
    story: {
      arcTitle: "Universal Spellcraft",
      panels: [
        {
          id: "m10-p1",
          title: "Cetakan Serbaguna",
          visual: "spark",
          caption:
            "Di puncak menara, seorang penyihir menuang logam ke cetakan yang sama untuk menghasilkan kunci, lonceng, dan gear. Bentuknya berbeda, tetapi lubang dan cara memegangnya sama. Cetakan itu tidak peduli isinya, selama ia bisa memenuhi syarat yang diminta.",
          alt: "Ilustrasi bengkel penyihir dengan cetakan bercahaya dan berbagai benda logam di sekitarnya.",
          dialogue: [
            {
              speaker: "Penyihir Tua",
              text: "Generics adalah cetakan. Kamu menulis algoritma sekali untuk tipe T apa pun, dan compiler membuat versi khususnya untuk setiap tipe yang kamu pakai.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Berarti T boleh apa saja tanpa batas?",
              side: "right",
            },
            {
              speaker: "Penyihir Tua",
              text: "Tidak. Jika kamu ingin membandingkan dua T, kamu harus menyatakan syaratnya: T harus bisa dibandingkan. Itulah trait bound.",
              side: "left",
            },
          ],
        },
        {
          id: "m10-p2",
          title: "Kontrak Perilaku dan Benang Takdir",
          visual: "scroll",
          caption:
            "Di dinding tergantung gulungan kontrak: setiap benda yang mengaku 'bisa diringkas' wajib punya method ringkas. Di sudut lain, untaian benang takdir menghubungkan setiap referensi dengan pemilik datanya — benang tidak memperpanjang hidup, ia hanya menunjukkan siapa yang terikat pada siapa.",
          alt: "Ilustrasi gulungan kontrak bercahaya dan untaian benang emas yang menghubungkan beberapa kristal.",
          dialogue: [
            {
              speaker: "Penyihir Tua",
              text: "Trait adalah kontrak kemampuan, bukan warisan keluarga. Satu tipe bisa menandatangani banyak kontrak sekaligus.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Dan benang-benang ini?",
              side: "right",
            },
            {
              speaker: "Penyihir Tua",
              text: "Lifetime annotation. Ia tidak membuat data hidup lebih lama; ia memberitahu compiler bagaimana masa hidup beberapa referensi saling terkait.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Mengapa abstraksi? Dari duplikasi ke generic",
          paragraphs: [
            "Tanpa abstraksi, fungsi yang sama ditulis ulang untuk setiap tipe: satu versi untuk i32, satu untuk f64, satu untuk String. Duplikasi seperti ini berarti setiap perbaikan bug harus diterapkan berkali-kali dan mudah terlewat. Generic memungkinkan kamu menulis algoritma sekali dengan parameter tipe, misalnya T, sementara compiler tetap memeriksa tipe dengan ketat — berbeda dari bahasa dinamis yang menerima apa saja lalu gagal saat program berjalan.",
            "Kuncinya adalah batas generalisasi. Generic function hanya boleh memakai operasi yang tersedia untuk semua tipe yang mungkin masuk. Jika ingin menjumlahkan, kamu perlu trait seperti Add atau std::ops; jika ingin membandingkan, perlu PartialOrd; jika hanya memindahkan atau menyimpan nilai, T tanpa bound sudah cukup. Generic struct juga umum, misalnya struct Titik<T> { x: T, y: T } atau pembungkus Option<T> dan Result<T, E> yang sudah kamu pakai sejak M8.",
          ],
          code: {
            language: "rust",
            source: `fn terbesar<T: PartialOrd>(a: T, b: T) -> T {
    if a >= b { a } else { b }
}

struct Tumpukan<T> {
    item: Vec<T>,
}

impl<T> Tumpukan<T> {
    fn baru() -> Tumpukan<T> {
        Tumpukan { item: Vec::new() }
    }

    fn dorong(&mut self, nilai: T) {
        self.item.push(nilai);
    }

    fn ambil(&mut self) -> Option<T> {
        self.item.pop()
    }

    fn kosong(&self) -> bool {
        self.item.is_empty()
    }
}

fn main() {
    println!("{}", terbesar(3, 9));            // 9
    println!("{}", terbesar('a', 'z'));         // z

    let mut t = Tumpukan::baru();
    t.dorong(String::from("pertama"));
    t.dorong(String::from("kedua"));
    println!("{}", t.kosong());                  // false
    println!("{:?}", t.ambil());                 // Some("kedua")
}`,
            caption: "Satu fungsi terbesar untuk semua tipe yang bisa dibandingkan; satu Tumpukan<T> untuk tipe apa pun.",
          },
          callout: {
            tone: "note",
            title: "Generic bukan berarti 'apa saja tanpa aturan'",
            body: "Di dalam fungsi generic, kamu hanya bisa melakukan apa yang dijamin oleh trait bound. Inilah yang membuat generic aman: kesalahan tipe tetap tertangkap saat kompilasi, bukan saat program berjalan.",
          },
        },
        {
          heading: "Trait: kontrak perilaku, bukan warisan",
          paragraphs: [
            "Trait mendefinisikan sekumpulan method yang bisa dimiliki sebuah tipe. Trait bisa berisi signature method tanpa isi, atau method dengan implementasi default yang memakai method lain. Setelah trait didefinisikan, tipe mana pun bisa mengimplementasikannya dengan impl NamaTrait for NamaTipe. Satu tipe boleh mengimplementasikan banyak trait, dan trait bisa diimplementasikan untuk tipe yang sudah ada selama salah satunya lokal (aturan orphan).",
            "Trait berbeda dari class inheritance: trait tidak membentuk hierarki 'adalah' dan tidak membawa data field. Trait adalah kemampuan — 'bisa diringkas', 'bisa ditampilkan', 'bisa dibandingkan'. Method default mengurangi duplikasi: tipe yang mengimplementasikan tetap bisa menimpanya bila perlu.",
          ],
          code: {
            language: "rust",
            source: `trait Ringkasan {
    fn ringkas(&self) -> String;

    // method default: memakai method lain yang wajib diimplementasikan
    fn pengumuman(&self) -> String {
        format!("[Ringkasan] {}", self.ringkas())
    }
}

struct Artikel {
    judul: String,
    kata: u32,
}

struct Tugas {
    nama: String,
    selesai: bool,
}

impl Ringkasan for Artikel {
    fn ringkas(&self) -> String {
        format!("{} ({} kata)", self.judul, self.kata)
    }
}

impl Ringkasan for Tugas {
    fn ringkas(&self) -> String {
        let status = if self.selesai { "selesai" } else { "aktif" };
        format!("{} [{}]", self.nama, status)
    }
}

fn main() {
    let a = Artikel { judul: String::from("Hukum Pinjam"), kata: 900 };
    let t = Tugas { nama: String::from("Rapikan gudang"), selesai: false };
    println!("{}", a.pengumuman()); // [Ringkasan] Hukum Pinjam (900 kata)
    println!("{}", t.pengumuman()); // [Ringkasan] Rapikan gudang [aktif]
}`,
            caption: "Dua tipe berbeda memenuhi kontrak Ringkasan; method default pengumuman dipakai bersama.",
          },
        },
        {
          heading: "Trait bound, impl Trait, dan static vs dynamic dispatch",
          paragraphs: [
            "Agar fungsi generic bisa memanggil method trait, tipe parameternya harus dibatasi dengan trait bound: fn cetak<T: Ringkasan>(item: &T) atau beberapa bound dengan tanda + seperti T: Ringkasan + Clone. Untuk batasan yang panjang, gunakan where clause. Sintaks impl Trait di posisi parameter, fn cetak(item: &impl Ringkasan), adalah gula untuk generic dengan satu bound. Di posisi return, impl Trait berarti 'fungsi mengembalikan satu tipe konkret yang mengimplementasikan trait ini, tetapi pemanggil tidak perlu tahu namanya'.",
            "Ada dua cara memakai trait sebagai tipe. Pertama, generic/bound (static dispatch): compiler membuat salinan khusus fungsi untuk setiap tipe konkret — monomorphization — sehingga pemanggilan method bisa di-inline dan cepat, tetapi ukuran kode bertambah. Kedua, trait object seperti &dyn Ringkasan atau Box<dyn Ringkasan> (dynamic dispatch): satu fungsi menangani semua tipe yang mengimplementasikan trait lewat tabel method (vtable) saat program berjalan; lebih fleksibel untuk kumpulan tipe berbeda, dengan sedikit biaya tidak langsung. Trait object hanya bisa dipakai untuk trait yang aman dijadikan objek (method-nya tidak memakai Self return atau generic).",
          ],
          code: {
            language: "rust",
            source: `trait Suara {
    fn suara(&self) -> String;
}

struct Anjing;
struct Kucing;
struct Bebek;

impl Suara for Anjing {
    fn suara(&self) -> String { String::from("guk") }
}
impl Suara for Kucing {
    fn suara(&self) -> String { String::from("meong") }
}
impl Suara for Bebek {
    fn suara(&self) -> String { String::from("kwek") }
}

// Static dispatch: satu versi fungsi per tipe yang dipakai.
fn sapa<T: Suara>(hewan: &T) -> String {
    format!("Halo, {}", hewan.suara())
}

// impl Trait: bentuk ringkas generic pada parameter.
fn suara_dua(hewan: &impl Suara) -> String {
    format!("{} {}", hewan.suara(), hewan.suara())
}

// Dynamic dispatch: satu Vec berisi tipe berbeda asalkan satu trait.
fn konser(hewan: &[Box<dyn Suara>]) -> String {
    hewan.iter().map(|h| h.suara()).collect::<Vec<_>>().join(", ")
}

fn main() {
    println!("{}", sapa(&Anjing));          // Halo, guk
    println!("{}", suara_dua(&Kucing));     // meong meong

    let panggung: Vec<Box<dyn Suara>> = vec![
        Box::new(Anjing),
        Box::new(Kucing),
        Box::new(Bebek),
    ];
    println!("{}", konser(&panggung));      // guk, meong, kwek
}`,
            caption: "Generic dan impl Trait memakai static dispatch; Box<dyn Suara> memungkinkan koleksi tipe berbeda lewat dynamic dispatch.",
          },
        },
        {
          heading: "Lifetime: menunjukkan hubungan, bukan memperpanjang hidup",
          paragraphs: [
            "Setiap referensi punya lifetime: rentang waktu di mana referensi itu valid. Sering kali compiler bisa menyimpulkan lifetime tanpa kamu tulis. Aturan elision: setiap parameter referensi mendapat lifetime sendiri; jika hanya ada satu parameter referensi, lifetime itu dipakai untuk output; jika ada parameter &self atau &mut self, lifetime self dipakai untuk output. Karena itu fn panjang(teks: &str) -> usize atau fn nama(&self) -> &str tidak membutuhkan annotation.",
            "Masalah muncul saat output adalah referensi dan ada beberapa input referensi: compiler tidak tahu referensi mana yang dipinjam hasilnya. fn terpanjang(a: &str, b: &str) -> &str ditolak sampai kamu menulis fn terpanjang<'a>(a: &'a str, b: &'a str) -> &'a str. Artinya: kedua input dan output terikat pada lifetime 'a, dan hasilnya hanya boleh dipakai selama kedua input masih hidup (lebih tepatnya, 'a adalah irisan masa hidup keduanya). Annotation tidak memperpanjang hidup data apa pun; ia hanya mendeskripsikan hubungan yang sudah ada sehingga compiler bisa menolak pemakaian yang menggantung. Struct juga bisa menyimpan referensi dengan parameter lifetime, misalnya struct Kutipan<'a> { teks: &'a str }.",
          ],
          code: {
            language: "rust",
            source: `// Tanpa annotation, compiler tidak tahu output meminjam dari a atau b.
fn terpanjang<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

// Lifetime pada struct: Kutipan tidak boleh hidup lebih lama dari teks yang dipinjamnya.
#[derive(Debug)]
struct Kutipan<'a> {
    teks: &'a str,
}

impl<'a> Kutipan<'a> {
    fn baru(teks: &'a str) -> Kutipan<'a> {
        Kutipan { teks }
    }

    fn panjang(&self) -> usize {
        self.teks.len()
    }
}

fn main() {
    let a = String::from("Kael");
    let b = String::from("Lyraa");
    let pilihan = terpanjang(&a, &b);
    println!("{}", pilihan); // Lyraa

    let q = Kutipan::baru("belajar lifetime");
    println!("{} {}", q.teks, q.panjang()); // belajar lifetime 16
}`,
            caption: "Annotation menyatakan bahwa output terikat pada masa hidup input; struct menyimpan referensi dengan lifetime 'a.",
          },
          callout: {
            tone: "warning",
            title: "Lifetime annotation tidak membuat data hidup lebih lama",
            body: "Menulis 'a tidak menambah umur variabel. Jika kamu mencoba mengembalikan referensi ke variabel lokal dari sebuah fungsi, compiler tetap menolaknya karena tidak ada lifetime input yang bisa dihubungkan. Annotation hanya menggambarkan kontrak, bukan memperpanjang nyawa.",
          },
        },
      ],
      glossary: [
        { term: "Generic", definition: "Kode yang ditulis dengan parameter tipe sehingga bisa dipakai untuk banyak tipe." },
        { term: "Parameter tipe (T)", definition: "Placeholder tipe pada fungsi, struct, enum, atau impl yang diisi tipe konkret saat dipakai." },
        { term: "Trait", definition: "Kontrak perilaku berisi method yang harus (atau bisa) disediakan tipe pengimplementasinya." },
        { term: "impl Trait", definition: "Gula untuk parameter generic berbound, atau tipe konkret tak bernama pada posisi return." },
        { term: "Trait bound", definition: "Batasan T: Trait yang menyatakan method trait tersebut tersedia untuk T." },
        { term: "where clause", definition: "Cara menulis trait bound di luar daftar parameter, berguna untuk bound yang panjang." },
        { term: "Method default", definition: "Implementasi method di dalam trait yang bisa dipakai bersama atau ditimpa tipe pengimplementasi." },
        { term: "Orphan rule", definition: "Aturan yang membatasi implementasi trait: trait atau tipe harus lokal terhadap crate." },
        { term: "Static dispatch", definition: "Pemilihan implementasi saat kompilasi lewat monomorphization." },
        { term: "Dynamic dispatch", definition: "Pemilihan implementasi saat program berjalan melalui vtable pada trait object." },
        { term: "Trait object (dyn Trait)", definition: "Nilai yang membawa tipe konkret apa pun yang mengimplementasikan trait, dipakai lewat &dyn atau Box<dyn>." },
        { term: "Monomorphization", definition: "Proses compiler membuat salinan khusus generic untuk setiap tipe konkret yang dipakai." },
        { term: "Lifetime", definition: "Rentang waktu sebuah referensi valid; ditandai dengan 'a dan sejenisnya." },
        { term: "Elision", definition: "Aturan yang membuat compiler dapat menyimpulkan lifetime tanpa annotation eksplisit." },
      ],
    },
    workedExample: {
      title: "Satu laporan untuk banyak jenis data",
      problem:
        "Kael punya Artikel, Tugas, dan Pengumuman yang semuanya perlu dicetak dalam laporan. Ia juga ingin fungsi pemilih label yang mengembalikan potongan teks dari salah satu kandidat. Ia menulis satu trait Ringkasan, satu fungsi generic untuk mencetak daftar, dan satu fungsi dengan lifetime eksplisit.",
      steps: [
        {
          subgoal: "Definisikan kontrak perilaku",
          explanation:
            "Trait Ringkasan mewajibkan method ringkas dan menyediakan default cetak. Tiga tipe mengimplementasikannya dengan caranya sendiri.",
          code: `trait Ringkasan {
    fn ringkas(&self) -> String;

    fn cetak(&self) {
        println!("- {}", self.ringkas());
    }
}

struct Artikel {
    judul: String,
    kata: u32,
}

struct Tugas {
    nama: String,
    selesai: bool,
}

struct Pengumuman {
    isi: String,
}

impl Ringkasan for Artikel {
    fn ringkas(&self) -> String {
        format!("Artikel: {} ({} kata)", self.judul, self.kata)
    }
}

impl Ringkasan for Tugas {
    fn ringkas(&self) -> String {
        format!("Tugas: {} [{}]", self.nama, if self.selesai { "selesai" } else { "aktif" })
    }
}

impl Ringkasan for Pengumuman {
    fn ringkas(&self) -> String {
        format!("Pengumuman: {}", self.isi)
    }
}`,
        },
        {
          subgoal: "Tulis fungsi generic dengan trait bound",
          explanation:
            "cetak_semua<T: Ringkasan> bekerja untuk slice tipe apa pun yang memenuhi kontrak. cetak_semua_heterogen memakai dyn Ringkasan untuk daftar yang mencampur beberapa tipe dalam satu Vec.",
          code: `fn cetak_semua<T: Ringkasan>(daftar: &[T]) {
    for item in daftar {
        item.cetak();
    }
}

fn cetak_semua_heterogen(daftar: &[Box<dyn Ringkasan>]) {
    for item in daftar {
        item.cetak();
    }
}`,
        },
        {
          subgoal: "Tambahkan fungsi dengan lifetime eksplisit",
          explanation:
            "label_terpanjang mengembalikan referensi ke salah satu input, sehingga kedua input dan output harus diberi lifetime 'a yang sama. Hasilnya tidak boleh dipakai melewati masa hidup kedua input.",
          code: `fn label_terpanjang<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    let artikel = vec![
        Artikel { judul: String::from("Ownership"), kata: 700 },
        Artikel { judul: String::from("Trait"), kata: 1200 },
    ];
    cetak_semua(&artikel);

    let campuran: Vec<Box<dyn Ringkasan>> = vec![
        Box::new(Tugas { nama: String::from("Baca bab 10"), selesai: false }),
        Box::new(Pengumuman { isi: String::from("Ujian praktik Jumat") }),
    ];
    cetak_semua_heterogen(&campuran);

    let a = String::from("kael");
    let b = String::from("lyraa");
    println!("label: {}", label_terpanjang(&a, &b)); // label: lyraa
}`,
        },
      ],
      pitfall: {
        title: "'a pada struct bukan 'simpan apa saja selamanya'",
        explanation:
          "Struct Kutipan<'a> tidak bisa hidup lebih lama dari teks yang dipinjamnya. Jika kamu mencoba mengembalikan Kutipan yang menunjuk ke String lokal di dalam fungsi, compiler menolaknya. Solusinya bukan menambah 'static sembarangan, melainkan memiliki datanya (String) atau memastikan pemanggil yang menyediakan data berumur cukup panjang.",
      },
    },
    activities: [
      {
        id: "m10-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: mengapa generics?",
        prompt: "Masalah utama apa yang diselesaikan oleh generic function?",
        xp: 0,
        options: [
          "Menghindari menulis fungsi yang sama berulang kali untuk banyak tipe, sambil tetap mempertahankan pemeriksaan tipe saat kompilasi",
          "Membuat program berjalan lebih cepat tanpa memeriksa tipe",
          "Memungkinkan satu variabel menyimpan nilai bertipe apa pun secara bebas",
          "Menghapus kebutuhan menulis trait",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Generic menghilangkan duplikasi dan compiler tetap memeriksa tipe serta membuat versi khusus untuk tiap tipe.",
          "Generic bisa dioptimalkan lewat monomorphization, tetapi tujuan utamanya bukan sekadar kecepatan dan tipe tetap diperiksa.",
          "Satu variabel tetap punya satu tipe konkret; generic adalah parameter tipe pada definisi fungsi/struct.",
          "Trait justru sering dipakai bersama generic sebagai bound.",
        ],
        explanation:
          "Generic memungkinkan satu definisi bekerja untuk banyak tipe tanpa mengorbankan keamanan tipe. Compiler memeriksa dan membuat versi khusus untuk tipe konkret yang dipakai.",
      },
      {
        id: "m10-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: generic dengan dua bound",
        prompt: "Apa keluaran program ini?",
        xp: 10,
        language: "rust",
        code: `fn tampil_terbesar<T: PartialOrd + std::fmt::Display>(a: T, b: T) -> String {
    if a >= b {
        format!("{}", a)
    } else {
        format!("{}", b)
    }
}

fn main() {
    println!("{}", tampil_terbesar(3, 7));
    println!("{}", tampil_terbesar('z', 'a'));
}`,
        requireReason: true,
        options: [
          "7 lalu z",
          "3 lalu a",
          "7 lalu 122",
          "Gagal compile karena T tidak boleh berupa char",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. 7 >= 3 sehingga tercetak 7; 'z' >= 'a' sehingga tercetak z.",
          "Fungsi memilih nilai yang lebih besar atau sama, bukan yang pertama.",
          "Display untuk char mencetak karakternya (z), bukan nilai numeriknya.",
          "char mengimplementasikan PartialOrd dan Display, jadi char memenuhi kedua bound.",
        ],
        explanation:
          "T diikat oleh PartialOrd (untuk >=) dan Display (untuk format \"{}\"). Baik i32 maupun char memenuhi keduanya, sehingga program mencetak 7 lalu z.",
      },
      {
        id: "m10-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Mengapa butuh lifetime annotation?",
        prompt:
          "Fungsi fn terpanjang(a: &str, b: &str) -> &str ditolak compiler, padahal semua parameter dan hasilnya sama-sama &str. Apa penjelasan yang paling tepat?",
        xp: 12,
        options: [
          "Compiler butuh tahu apakah hasil meminjam dari a atau b, sehingga kamu harus menyatakan hubungan lifetime-nya; annotation tidak memperpanjang hidup data",
          "Rust tidak mengizinkan fungsi mengembalikan referensi sama sekali",
          "Kamu perlu mengganti &str menjadi String agar fungsi bisa dikembalikan",
          "Compiler akan menyimpulkan hasilnya selalu berumur 'static bila ditambah keyword static",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Dengan dua input referensi, aturan elision tidak bisa memilih satu lifetime untuk output, jadi hubungannya harus ditulis: fn terpanjang<'a>(a: &'a str, b: &'a str) -> &'a str.",
          "Rust mengizinkan pengembalian referensi bila masa hidupnya terjamin oleh input atau 'static.",
          "Mengembalikan String adalah alternatif yang memiliki data, tetapi bukan satu-satunya cara; referensi tetap bisa dikembalikan dengan lifetime yang benar.",
          "Kata kunci static tidak memperbaiki hubungan dua input; data lokal tetap tidak boleh diklaim 'static.",
        ],
        explanation:
          "Dengan dua parameter referensi, compiler tidak bisa menebak referensi mana yang dipinjam output. Parameter lifetime 'a menyatakan bahwa output sah selama kedua input masih hidup. Annotation hanya mendeskripsikan hubungan, tidak memperpanjang hidup data.",
      },
      {
        id: "m10-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: trait Ringkasan untuk Buku dan Film",
        prompt:
          "Lengkapi implementasi trait Ringkasan untuk Buku dan Film. Buku harus mengembalikan format \"<judul> (<halaman> hlm)\" dan Film \"<judul> (<menit> mnt)\". Jangan mengubah trait maupun definisi struct.",
        xp: 15,
        starterCode: `trait Ringkasan {
    fn ringkas(&self) -> String;
}

struct Buku {
    judul: String,
    halaman: u32,
}

struct Film {
    judul: String,
    menit: u32,
}

impl Ringkasan for Buku {
    fn ringkas(&self) -> String {
        // TODO: "<judul> (<halaman> hlm)"
        String::new()
    }
}

impl Ringkasan for Film {
    fn ringkas(&self) -> String {
        // TODO: "<judul> (<menit> mnt)"
        String::new()
    }
}`,
        publicExamples: [
          'Buku { judul: String::from("Rustbound"), halaman: 120 }.ringkas() == "Rustbound (120 hlm)"',
          'Film { judul: String::from("Ownership"), menit: 95 }.ringkas() == "Ownership (95 mnt)"',
        ],
        hiddenTests: `#[test]
fn case_1() {
    let b = Buku { judul: String::from("Rustbound"), halaman: 120 };
    assert_eq!(b.ringkas(), "Rustbound (120 hlm)");
}

#[test]
fn case_2() {
    let f = Film { judul: String::from("Ownership"), menit: 95 };
    assert_eq!(f.ringkas(), "Ownership (95 mnt)");
}

#[test]
fn case_3() {
    let b = Buku { judul: String::from(""), halaman: 0 };
    assert_eq!(b.ringkas(), " (0 hlm)");
    let f = Film { judul: String::from("A B"), menit: 7 };
    assert_eq!(f.ringkas(), "A B (7 mnt)");
}

#[test]
fn case_4() {
    fn cetak<T: Ringkasan>(x: &T) -> String {
        format!("[{}]", x.ringkas())
    }
    let b = Buku { judul: String::from("Hukum Pinjam"), halaman: 999 };
    let f = Film { judul: String::from("Malam"), menit: 1 };
    assert_eq!(cetak(&b), "[Hukum Pinjam (999 hlm)]");
    assert_eq!(cetak(&f), "[Malam (1 mnt)]");
}`,
        hints: [
          "Di dalam method trait, self bertipe &Self sehingga field bisa diakses lewat self.judul dan self.halaman.",
          "Gunakan format!(\"{} ({} hlm)\", self.judul, self.halaman) untuk Buku dan format!(\"{} ({} mnt)\", self.judul, self.menit) untuk Film.",
        ],
        workedSolution: `trait Ringkasan {
    fn ringkas(&self) -> String;
}

struct Buku {
    judul: String,
    halaman: u32,
}

struct Film {
    judul: String,
    menit: u32,
}

impl Ringkasan for Buku {
    fn ringkas(&self) -> String {
        format!("{} ({} hlm)", self.judul, self.halaman)
    }
}

impl Ringkasan for Film {
    fn ringkas(&self) -> String {
        format!("{} ({} mnt)", self.judul, self.menit)
    }
}`,
      },
      {
        id: "m10-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Arti trait bound",
        prompt:
          "Fungsi fn total_ringkasan<T: Ringkasan>(daftar: &[T]) -> usize ditulis dengan bound T: Ringkasan. Apa artinya?",
        xp: 12,
        options: [
          "Fungsi hanya menerima tipe T yang mengimplementasikan Ringkasan, dan di dalamnya method trait Ringkasan boleh dipanggil pada nilai T",
          "Semua tipe otomatis boleh masuk asalkan punya method bernama sama",
          "T harus berupa struct, bukan enum atau tipe primitif",
          "Fungsi mengembalikan trait Ringkasan, bukan usize",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Bound membatasi tipe yang diterima sekaligus memberi tahu compiler method trait mana yang tersedia.",
          "Rust memeriksa implementasi trait secara nominal, bukan sekadar kesamaan nama method.",
          "Tipe apa pun boleh selama mengimplementasikan Ringkasan, termasuk enum atau tipe primitif (jika trait lokal atau diizinkan aturan orphan).",
          "Nilai kembaliannya usize; bound hanya mengatur tipe parameter.",
        ],
        explanation:
          "Trait bound T: Ringkasan berarti fungsi hanya bisa dipakai dengan tipe yang mengimplementasikan Ringkasan, dan di dalam fungsi method trait tersebut tersedia untuk dipanggil.",
      },
      {
        id: "m10-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: trait, lifetime, dan generic",
        prompt:
          "Lengkapi fungsi nama_terpanjang. Fungsi ini menerima dua referensi bertipe T (yang mengimplementasikan trait Bernama) dan mengembalikan &str milik salah satu objek: nama yang lebih panjang; bila panjangnya sama, kembalikan nama dari a. Signature dengan lifetime 'a tidak boleh diubah, dan hasil harus meminjam dari salah satu input (bukan String baru).",
        xp: 30,
        starterCode: `trait Bernama {
    fn nama(&self) -> &str;
}

struct Pahlawan {
    nama: String,
}

impl Bernama for Pahlawan {
    fn nama(&self) -> &str {
        &self.nama
    }
}

fn nama_terpanjang<'a, T: Bernama>(a: &'a T, b: &'a T) -> &'a str {
    // TODO: bandingkan panjang nama dan kembalikan yang lebih panjang (a bila sama)
    ""
}`,
        publicExamples: [
          'nama_terpanjang(&Pahlawan { nama: "Kael".into() }, &Pahlawan { nama: "Lyraa".into() }) == "Lyraa"',
          'nama_terpanjang(&Pahlawan { nama: "Kael".into() }, &Pahlawan { nama: "Zack".into() }) == "Kael"',
        ],
        hiddenTests: `#[test]
fn case_1() {
    let a = Pahlawan { nama: String::from("Kael") };
    let b = Pahlawan { nama: String::from("Lyraa") };
    assert_eq!(nama_terpanjang(&a, &b), "Lyraa");
}

#[test]
fn case_2() {
    let a = Pahlawan { nama: String::from("Kael") };
    let b = Pahlawan { nama: String::from("Zack") };
    assert_eq!(nama_terpanjang(&a, &b), "Kael");
}

#[test]
fn case_3() {
    let a = Pahlawan { nama: String::from("") };
    let b = Pahlawan { nama: String::from("") };
    assert_eq!(nama_terpanjang(&a, &b), "");
    let c = Pahlawan { nama: String::from("Panjang Sekali") };
    assert_eq!(nama_terpanjang(&a, &c), "Panjang Sekali");
    assert_eq!(nama_terpanjang(&c, &a), "Panjang Sekali");
}

#[test]
fn case_4() {
    struct Lain {
        label: String,
    }
    impl Bernama for Lain {
        fn nama(&self) -> &str {
            &self.label
        }
    }
    let a = Lain { label: String::from("pertama") };
    let b = Lain { label: String::from("kedua") };
    assert_eq!(nama_terpanjang(&a, &b), "pertama");
}

#[test]
fn case_5() {
    let hasil = {
        let a = Pahlawan { nama: String::from("aaa") };
        let b = Pahlawan { nama: String::from("bbbb") };
        nama_terpanjang(&a, &b).to_string()
    };
    assert_eq!(hasil, "bbbb");
}`,
        hints: [
          "Panggil a.nama() dan b.nama(); keduanya mengembalikan &str yang masa hidupnya terikat pada &'a T.",
          "Bandingkan dengan .len(): if a.nama().len() >= b.nama().len() { a.nama() } else { b.nama() }.",
          "Karena kedua cabang mengembalikan &'a str dari a atau b, keduanya cocok dengan tipe kembalian &'a str.",
        ],
        workedSolution: `trait Bernama {
    fn nama(&self) -> &str;
}

struct Pahlawan {
    nama: String,
}

impl Bernama for Pahlawan {
    fn nama(&self) -> &str {
        &self.nama
    }
}

fn nama_terpanjang<'a, T: Bernama>(a: &'a T, b: &'a T) -> &'a str {
    let na = a.nama();
    let nb = b.nama();
    if na.len() >= nb.len() {
        na
    } else {
        nb
    }
}`,
      },
      {
        id: "m10-make-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: lifetime annotation dan batasnya",
        prompt:
          "Jelaskan dengan bahasamu sendiri: (1) apa yang dijamin oleh fn terpanjang<'a>(a: &'a str, b: &'a str) -> &'a str; (2) mengapa menambah annotation lifetime tidak membuat data hidup lebih lama; (3) kapan kamu memilih static dispatch (generic) dan kapan dynamic dispatch (dyn Trait).",
        xp: 20,
        minLength: 60,
        placeholder: "Tuliskan penjelasanmu tentang lifetime, elision, dan pilihan dispatch...",
        checklist: [
          "Menyatakan bahwa 'a menghubungkan masa hidup input dan output: output valid selama kedua input valid",
          "Menyebut annotation hanya mendeskripsikan hubungan, tidak memperpanjang hidup data",
          "Menyebut compiler menolak referensi menggantung meski ada annotation",
          "Membedakan static dispatch (satu versi per tipe saat kompilasi, cepat) dan dynamic dispatch (satu kode untuk banyak tipe lewat vtable, fleksibel)",
          "Menyebut contoh kapan dynamic dispatch diperlukan, misalnya Vec berisi tipe berbeda dengan trait sama",
        ],
        sampleAnswer:
          "fn terpanjang<'a>(a: &'a str, b: &'a str) -> &'a str berarti kedua input dan output terikat pada lifetime 'a: hasilnya hanya boleh dipakai selama kedua input masih hidup, sehingga pemanggil tidak bisa menyimpan hasil melewati data yang dipinjamnya. Annotation ini tidak memperpanjang hidup data; ia hanya menjelaskan hubungan yang sudah ada kepada compiler, dan compiler tetap menolak referensi yang menggantung. Untuk pemilihan dispatch, generic dan impl Trait memakai static dispatch: compiler membuat versi fungsi khusus untuk setiap tipe konkret sehingga pemanggilan cepat, cocok untuk kumpulan bertipe sama seperti slice. Dynamic dispatch lewat &dyn Trait atau Box<dyn Trait> memakai satu fungsi dengan vtable, sehingga bisa menyimpan tipe berbeda dalam satu Vec bila memang perlu.",
      },
      {
        id: "m10-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Trait, bound, dan method",
        prompt: "Apa keluaran program ini?",
        xp: 30,
        language: "rust",
        code: `trait Suara {
    fn suara(&self) -> String;

    fn ulang(&self) -> String {
        format!("{}-{}", self.suara(), self.suara())
    }
}

struct Anjing;
struct Kucing;

impl Suara for Anjing {
    fn suara(&self) -> String {
        String::from("guk")
    }
}

impl Suara for Kucing {
    fn suara(&self) -> String {
        String::from("meong")
    }
}

fn nyanyikan<T: Suara>(hewan: &T) -> String {
    format!("{}!", hewan.ulang())
}

fn main() {
    println!("{}", nyanyikan(&Anjing));
    println!("{}", nyanyikan(&Kucing));
}`,
        requireReason: true,
        options: [
          "guk-guk!\nmeong-meong!",
          "guk!\nmeong!",
          "Gagal compile karena Kucing tidak mendefinisikan ulang",
          "Gagal compile karena method default tidak bisa dipanggil lewat generic",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Kedua tipe memakai method default ulang yang memanggil suara() masing-masing, lalu nyanyikan menambahkan tanda seru.",
          "ulang memanggil suara() dua kali dan menggabungkannya dengan tanda hubung.",
          "Method default ulang sudah tersedia bagi semua tipe yang mengimplementasikan Suara; menimpanya opsional.",
          "Method default bisa dipanggil seperti method trait lainnya, termasuk di dalam fungsi generic berbound Suara.",
        ],
        explanation:
          "Anjing dan Kucing hanya mengimplementasikan suara(); method default ulang diwarisi dari trait dan memanggil suara() pada self. nyanyikan(&Anjing) menghasilkan guk-guk!, dan Kucing menghasilkan meong-meong!.",
      },
      {
        id: "m10-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Elision dan makna lifetime",
        prompt:
          "Fungsi fn label(teks: &str) -> &str lolos dikompilasi tanpa annotation lifetime. Mengapa, dan apa arti lifetime output-nya?",
        xp: 30,
        options: [
          "Karena aturan elision: dengan satu parameter referensi, lifetime parameter itu diberikan ke output, sehingga label meminjam dari teks",
          "Karena Rust mengubah output menjadi String secara otomatis",
          "Karena output selalu memiliki lifetime 'static",
          "Karena compiler memilih lifetime terpanjang yang mungkin agar tidak pernah gagal",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Elision memberi setiap input referensi lifetime sendiri; bila hanya ada satu, lifetime itu dipakai untuk output.",
          "Tidak ada konversi ke String; output tetap referensi yang meminjam teks.",
          "Output tidak 'static; ia hanya valid selama teks masih dipinjam dan hidup.",
          "Rust tidak memilih lifetime terpanjang; aturan elision bersifat mekanis dan terbatas.",
        ],
        explanation:
          "Aturan elision: satu parameter referensi berarti lifetime input diberikan ke output. Jadi fn label(teks: &str) -> &str setara dengan fn label<'a>(teks: &'a str) -> &'a str — output meminjam teks.",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan satu duplikasi kode yang berhasil kamu hindari dengan generic atau trait, dan jelaskan arti 'a pada fungsi yang kamu tulis. Menurutmu, kapan trait object (dyn Trait) lebih tepat daripada generic, dan apa trade-off-nya?",
      placeholder: "Tuliskan contoh abstraksi, penjelasan lifetime, dan pertimbangan dispatch...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m10.trait",
        label: "Trait dan bound",
        activity: {
          id: "review-m10-trait",
          kind: "quiz",
          stage: "review",
          title: "Review · Trait bound",
          prompt: "Apa yang ditambahkan oleh bound T: Ringkasan pada fn cetak<T>(item: &T)?",
          xp: 6,
          options: [
            "Hanya tipe yang mengimplementasikan Ringkasan yang diterima, dan method Ringkasan tersedia untuk item di dalam fungsi",
            "Semua tipe diterima, dan Rust memeriksa method saat program berjalan",
            "T diubah menjadi String",
            "Fungsi mengembalikan Ringkasan",
          ],
          optionFeedback: [
            "Tepat. Bound membatasi tipe sekaligus menyingkap method trait kepada compiler.",
            "Rust tidak memeriksa method secara dinamis pada generic; tipe harus memenuhi bound saat kompilasi.",
            "T tidak diubah; tipe konkret tetap dipakai dan compiler membuat versi khusus fungsi.",
            "Bound pada parameter tidak mengubah tipe kembalian.",
          ],
          correctIndex: 0,
          explanation:
            "Trait bound bekerja seperti kontrak: hanya tipe yang memenuhinya boleh masuk, dan di dalam fungsi method trait tersebut dapat dipanggil dengan aman.",
        },
      },
      {
        conceptId: "m10.lifetime",
        label: "Lifetime annotation",
        activity: {
          id: "review-m10-lifetime",
          kind: "quiz",
          stage: "review",
          title: "Review · Arti 'a",
          prompt: "Apa yang sebenarnya dilakukan oleh menambah lifetime annotation 'a pada fungsi?",
          xp: 6,
          options: [
            "Memperpanjang masa hidup variabel lokal agar bisa dikembalikan",
            "Mendeskripsikan hubungan masa hidup antar-referensi sehingga compiler bisa memeriksa pemakaiannya",
            "Membuat referensi otomatis memiliki data sendiri",
            "Mengubah referensi menjadi 'static",
          ],
          optionFeedback: [
            "Tidak; referensi ke variabel lokal tetap tidak bisa dikembalikan.",
            "Tepat. Lifetime annotation adalah deskripsi kontrak untuk borrow checker, bukan perubahan runtime.",
            "Referensi tetap meminjam; untuk memiliki data gunakan tipe seperti String atau Vec.",
            "Hanya referensi ke data yang memang hidup sepanjang program yang bisa 'static; annotation tidak mengubahnya.",
          ],
          correctIndex: 1,
          explanation:
            "Lifetime annotation menjelaskan bagaimana referensi input dan output saling terkait. Compiler memakai informasi itu untuk menolak pemakaian yang menggantung; annotation tidak memperpanjang hidup data.",
        },
        },
    ],
  }),
];
