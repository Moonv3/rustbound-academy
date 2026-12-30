import { lessonSchema, type Lesson } from "../../schema";

export const m9Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m9-modul-dan-crate",
    moduleId: "M9",
    version: 1,
    order: 1,
    title: "Menyusun Kerajaan: Module, Crate, dan Dependency",
    subtitle: "Package, crate, module tree, privasi, Cargo.lock, menilai dependency, dan rustdoc",
    estimatedMinutes: 50,
    objectives: [
      { id: "m9.package-crate", text: "Membedakan package, crate, dan module." },
      { id: "m9.module-tree", text: "Mengorganisasi module dengan mod, pub, use, dan aturan privacy." },
      { id: "m9.dependency", text: "Menambahkan dependency di Cargo.toml, memahami Cargo.lock, dan menilai crate secara kritis." },
      { id: "m9.docs", text: "Menulis dokumentasi rustdoc yang berguna untuk module dan function." },
    ],
    prerequisites: ["m8.result", "m6.impl", "m7.hashmap"],
    story: {
      arcTitle: "Organizing the Realm",
      panels: [
        {
          id: "m9-p1",
          title: "Peta Kerajaan",
          visual: "map",
          caption:
            "Kael menerima peta besar kerajaan yang terbagi menjadi distrik, jalan, dan gerbang. Setiap distrik menyimpan urusannya sendiri; hanya gerbang yang ditandai 'terbuka' yang boleh dilalui pendatang.",
          alt: "Ilustrasi peta kerajaan bercahaya dengan distrik-distrik dan gerbang bertanda.",
          dialogue: [
            {
              speaker: "Arsitek Agung",
              text: "Module adalah distrik. Ia mengelompokkan barang yang berkaitan dan menyembunyikan yang bersifat internal. pub adalah gerbang yang sengaja kamu buka.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Kalau begitu semua yang tidak diberi pub bersifat pribadi?",
              side: "right",
            },
            {
              speaker: "Arsitek Agung",
              text: "Ya. Dan module yang terlalu besar dengan semua gerbang terbuka sama saja dengan tidak punya batas.",
              side: "left",
            },
          ],
        },
        {
          id: "m9-p2",
          title: "Kontainer dan Kompilasi",
          visual: "architect",
          caption:
            "Di pelataran kastel, kuli-kuli mengemas kode ke dalam peti. Satu peti berisi banyak laci (module), dan peti itulah yang diangkut compiler sebagai satu kesatuan.",
          alt: "Ilustrasi peti kayu besar berisi laci-laci berlabel di depan bengkel arsitek.",
          dialogue: [
            {
              speaker: "Kurir Cargo",
              text: "Package adalah kontainer yang kamu kelola di Cargo.toml. Ia bisa berisi satu library crate, satu binary crate, atau keduanya.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Jadi crate adalah unit yang benar-benar dikompilasi, dan module hanya pembagian di dalamnya?",
              side: "right",
            },
            {
              speaker: "Kurir Cargo",
              text: "Tepat. Dan Cargo.lock mencatat versi persis setiap peti pinjaman agar bangunanmu tidak berubah diam-diam.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Package, crate, dan module: tiga hal berbeda",
          paragraphs: [
            "Package adalah proyek yang dikelola Cargo, ditandai oleh Cargo.toml. Satu package bisa berisi lebih dari satu crate: paling banyak satu library crate (src/lib.rs) dan satu atau lebih binary crate (src/main.rs, src/bin/*.rs). Crate adalah unit kompilasi yang dilihat compiler; setiap crate punya crate root sendiri.",
            "Module adalah pembagian ruang nama di dalam sebuah crate. Module bisa bersarang dan menentukan apa yang terlihat oleh kode lain lewat aturan privasi. Jadi menambah module tidak menambah crate: semuanya tetap dikompilasi bersama crate yang sama. Saat kamu membutuhkan batas yang lebih tegas — misalnya library yang dipakai proyek lain — barulah kamu membuat crate terpisah.",
          ],
          code: {
            language: "rust",
            source: `// Satu file bisa berisi beberapa module inline.
mod model {
    pub struct Misi {
        pub judul: String,
    }
}

mod logika {
    use super::model::Misi;

    pub fn sapa(misi: &Misi) -> String {
        format!("Misi: {}", misi.judul)
    }
}

fn main() {
    let m = model::Misi { judul: String::from("Jelajahi Peta") };
    println!("{}", logika::sapa(&m)); // Misi: Jelajahi Peta
}`,
            caption: "Dua module inline di dalam satu crate; keduanya dikompilasi bersama.",
          },
        },
        {
          heading: "Module tree, pub, use, dan privasi",
          paragraphs: [
            "Module membentuk pohon. Path menunjuk ke item di pohon itu: crate::path::untuk::item dari akar crate, super:: untuk naik satu tingkat ke module induk, dan self:: untuk module saat ini. Kata kunci use hanya membuat nama pendek di ruang lingkup penulisan — ia tidak mengubah hak akses dan tidak mengekspor apa pun.",
            "Aturan privasi Rust sederhana: item tanpa pub hanya terlihat oleh module tempat ia didefinisikan beserta seluruh turunannya. Anak module selalu bisa melihat item module induknya, tetapi induk tidak bisa melihat isi anak yang privat. Field struct mengikuti aturan yang sama satu per satu: struct pub dengan field privat tetap tidak bisa dibangun atau dibaca field-nya dari luar module. Gunakan pub(crate) bila sesuatu hanya boleh dipakai di dalam crate yang sama, dan pub use untuk mengekspor ulang item dari module lain sebagai bagian dari antarmuka resmi.",
          ],
          code: {
            language: "rust",
            source: `mod kas {
    pub struct Dompet {
        saldo: i64, // privat: hanya bisa diubah lewat method
    }

    impl Dompet {
        pub fn baru(saldo_awal: i64) -> Dompet {
            Dompet { saldo: saldo_awal }
        }

        pub fn saldo(&self) -> i64 {
            self.saldo
        }

        pub fn setor(&mut self, jumlah: i64) -> Result<(), String> {
            if jumlah <= 0 {
                return Err(String::from("jumlah harus positif"));
            }
            self.saldo += jumlah;
            Ok(())
        }
    }

    fn validasi_internal(jumlah: i64) -> bool {
        jumlah > 0 && jumlah <= 1_000_000
    }

    pub fn setor_terbatas(dompet: &mut Dompet, jumlah: i64) -> Result<(), String> {
        if !validasi_internal(jumlah) {
            return Err(String::from("jumlah di luar batas"));
        }
        dompet.setor(jumlah)
    }
}

fn main() {
    let mut d = kas::Dompet::baru(10_000);
    kas::setor_terbatas(&mut d, 5_000).unwrap();
    println!("saldo: {}", d.saldo()); // saldo: 15000
    // d.saldo = 999; // error: field saldo privat
}`,
            caption: "Field saldo dan fungsi validasi_internal bersifat privat; yang publik adalah antarmuka yang aman.",
          },
          callout: {
            tone: "note",
            title: "use tidak sama dengan pub use",
            body: "use hanya menghemat penulisan di file tempat use itu ditulis. Bila module lain seharusnya bisa mengimpor item lewat module-mu, gunakan pub use; bila itu tidak perlu, biarkan use tetap privat.",
          },
        },
        {
          heading: "File-based module dan struktur proyek",
          paragraphs: [
            "Module tidak harus ditulis inline. Menulis mod kas; di src/main.rs (atau lib.rs) membuat compiler mencari src/kas.rs atau src/kas/mod.rs. Untuk submodule, file src/kas/validasi.rs diumumkan dengan mod validasi; di dalam src/kas.rs. Ini memungkinkan tiap bagian aplikasi tinggal di file sendiri sesuai tanggung jawabnya: model data, logika bisnis, penyimpanan, dan antarmuka.",
            "Pisahkan kode berdasarkan alasan perubahan, bukan sekadar jumlah baris. Contoh susunan yang lazim untuk aplikasi kecil: main.rs (merangkai semuanya dan menangani error di batas atas), model.rs (struct dan enum domain), logika.rs (fungsi murni yang bisa diuji tanpa I/O), dan storage.rs (membaca/menulis file). Aturan privasi menjaga agar detail seperti format file tidak bocor ke logika.",
          ],
          code: {
            language: "text",
            source: `src/
├── main.rs        // mod model; mod logika; mod storage;
├── model.rs       // struct Misi { ... }
├── logika.rs      // pub fn selesaikan(...)
├── storage.rs     // pub fn muat(...), pub fn simpan(...)
└── kas.rs         // mod validasi; (submodule di kas/validasi.rs)`,
            caption: "Satu module per file; deklarasikan dengan mod di induknya.",
          },
        },
        {
          heading: "Dependency, Cargo.lock, dan menilai crate",
          paragraphs: [
            "Dependency eksternal ditulis di bagian [dependencies] pada Cargo.toml. Version requirement seperti \"1\" berarti kompatibel dengan rilis 1.x terbaru (bukan persis 1.0.0), sedangkan \"=1.2.3\" mengunci persis. Saat pertama kali build, Cargo memilih versi konkret yang memenuhi syarat dan mencatatnya di Cargo.lock beserta seluruh dependency transitif. Untuk binary crate, Cargo.lock sebaiknya di-commit agar build di mesin lain memakai versi yang sama persis; untuk library, lock biasanya diabaikan oleh pengguna.",
            "Tidak semua crate layak dipakai. Sebelum menambah dependency, periksa: apakah std sudah cukup? kapan terakhir dirilis? berapa maintainer aktif? bagaimana lisensinya cocok dengan proyekmu? berapa banyak dependency transitif yang ikut masuk? apakah ada laporan kerentanan? Satu crate kecil yang tidak terawat bisa membawa puluhan crate lain ke dalam bangunanmu. Untuk kebutuhan sepele, menulis 30 baris sendiri sering lebih aman dan lebih mudah dipahami.",
          ],
          code: {
            language: "toml",
            source: `[package]
name = "catatan-misi"
version = "0.1.0"
edition = "2024"

[dependencies]
# kompatibel dengan rilis 1.x terbaru; versi persis dicatat di Cargo.lock
serde = { version = "1", features = ["derive"] }`,
            caption: "Cargo.toml menyatakan kebutuhan; Cargo.lock mencatat versi persis yang dipakai.",
          },
          callout: {
            tone: "warning",
            title: "Dependency bukan solusi otomatis",
            body: "Setiap crate eksternal adalah kode orang lain yang ikut kamu pelihara. Jika butuh satu fungsi kecil, pertimbangkan menulisnya sendiri dengan std sebelum menambah dependency yang tidak terawat atau bertentangan lisensinya.",
          },
        },
        {
          heading: "Dokumentasi dengan rustdoc",
          paragraphs: [
            "Komentar dokumentasi ditulis dengan /// di atas item (function, struct, module) dan //! di awal file untuk mendokumentasikan module itu sendiri. Perbedaannya dengan // biasa: rustdoc mengumpulkan /// menjadi halaman HTML saat kamu menjalankan cargo doc --open, dan blok kode di dalamnya ikut dijalankan sebagai doc test oleh cargo test.",
            "Dokumentasi yang berguna menjelaskan kontrak: apa yang dilakukan fungsi, apa arti parameter, apa yang dikembalikan, dan kondisi error. Contoh kode di doc comment harus bisa dikompilasi dan dijalankan; itulah sebabnya doc test sangat berharga — dokumentasi yang salah akan gagal sebagai tes.",
          ],
          code: {
            language: "rust",
            source: `/// Menghitung rata-rata dari sekumpulan nilai.
///
/// Mengembalikan \`None\` bila \`nilai\` kosong, sehingga pemanggil
/// tidak perlu khawatir pembagian dengan nol.
///
/// # Contoh
///
/// \`\`\`
/// let hasil = rata_rata(&[10, 20, 30]);
/// assert_eq!(hasil, Some(20.0));
/// assert_eq!(rata_rata(&[]), None);
/// \`\`\`
pub fn rata_rata(nilai: &[i32]) -> Option<f64> {
    if nilai.is_empty() {
        return None;
    }
    let total: i32 = nilai.iter().sum();
    Some(total as f64 / nilai.len() as f64)
}

fn main() {
    println!("{:?}", rata_rata(&[10, 20, 30])); // Some(20.0)
}`,
            caption: "/// mendokumentasikan item; blok contoh di dalamnya menjadi doc test.",
          },
        },
      ],
      glossary: [
        { term: "Package", definition: "Proyek yang dikelola Cargo, ditandai Cargo.toml; berisi satu atau lebih crate." },
        { term: "Crate", definition: "Unit kompilasi yang dilihat compiler; bisa berupa library atau binary." },
        { term: "Module", definition: "Pembagian ruang nama di dalam crate untuk mengelompokkan kode dan mengatur privasi." },
        { term: "Crate root", definition: "File akar sebuah crate: src/lib.rs untuk library atau src/main.rs untuk binary." },
        { term: "mod", definition: "Kata kunci untuk mendefinisikan module inline atau mengumumkan module dari file." },
        { term: "pub", definition: "Menandai item agar terlihat di luar module-nya; tanpa pub item bersifat privat." },
        { term: "pub(crate)", definition: "Membuka item untuk seluruh crate tetapi tidak untuk crate lain." },
        { term: "use", definition: "Membuat nama pendek di ruang lingkup file; tidak mengubah visibilitas." },
        { term: "pub use", definition: "Mengekspor ulang item agar menjadi bagian antarmuka publik module." },
        { term: "super / self / crate", definition: "Awalan path: naik satu module, module saat ini, atau akar crate." },
        { term: "Cargo.toml", definition: "Manifest package: nama, versi, edition, dependency, dan konfigurasi build." },
        { term: "Cargo.lock", definition: "Catatan versi persis semua dependency yang dipakai saat build." },
        { term: "Dependency transitif", definition: "Crate lain yang dibutuhkan oleh dependency yang kamu tambahkan." },
        { term: "rustdoc", definition: "Alat dokumentasi Rust; mengumpulkan komentar /// dan //! menjadi halaman HTML dan doc test." },
        { term: "Doc test", definition: "Contoh kode dalam komentar dokumentasi yang dijalankan oleh cargo test." },
      ],
    },
    workedExample: {
      title: "Memecah program menjadi model, logika, dan main",
      problem:
        "Program satu file yang mencampur data, perhitungan, dan pencetakan mulai sulit diuji dan dirawat. Kael memecahnya menjadi module model, logika, dan main sehingga logika bisa dipakai ulang dan diuji tanpa mencetak apa pun.",
      steps: [
        {
          subgoal: "Tentukan data model dan buka seperlunya",
          explanation:
            "Struct Misi memakai field privat dengan konstruktor dan getter. Dengan begitu nilai tidak bisa diubah sembarangan dari luar module setelah dibuat.",
          code: `mod model {
    pub struct Misi {
        judul: String,
        hadiah: u32,
    }

    impl Misi {
        pub fn baru(judul: &str, hadiah: u32) -> Misi {
            Misi { judul: judul.to_string(), hadiah }
        }

        pub fn judul(&self) -> &str {
            &self.judul
        }

        pub fn hadiah(&self) -> u32 {
            self.hadiah
        }
    }
}`,
        },
        {
          subgoal: "Pisahkan logika murni lewat use",
          explanation:
            "Module logika memakai super::model::Misi untuk mengambil tipe dari module induk. Fungsi total_hadiah tidak melakukan I/O sehingga mudah diuji; ia hanya meminjam data.",
          code: `mod logika {
    use super::model::Misi;

    pub fn total_hadiah(daftar: &[Misi]) -> u32 {
        daftar.iter().map(|m| m.hadiah()).sum()
    }

    pub fn laporan(daftar: &[Misi]) -> String {
        let nama: Vec<&str> = daftar.iter().map(|m| m.judul()).collect();
        format!("{} misi, total hadiah {} koin", daftar.len(), total_hadiah(daftar))
    }
}`,
        },
        {
          subgoal: "Rangkai di main dan uji logikanya",
          explanation:
            "main menjadi lapisan tipis yang menyusun data dan menampilkan hasil. Tes diletakkan di module terpisah dengan akses ke logika, sehingga logika bisa diverifikasi tanpa menjalankan I/O atau mencetak apa pun.",
          code: `fn main() {
    let daftar = vec![
        model::Misi::baru("Jelajahi Kerajaan", 50),
        model::Misi::baru("Pulihkan Peta", 30),
    ];
    println!("{}", logika::laporan(&daftar));
    // 2 misi, total hadiah 80 koin
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn total_hadiah_menjumlahkan_semua_misi() {
        let daftar = vec![
            model::Misi::baru("A", 10),
            model::Misi::baru("B", 25),
        ];
        assert_eq!(logika::total_hadiah(&daftar), 35);
    }

    #[test]
    fn daftar_kosong_menghasilkan_nol() {
        assert_eq!(logika::total_hadiah(&[]), 0);
    }
}`,
        },
      ],
      pitfall: {
        title: "Membuat semua pub karena 'biar gampang diakses'",
        explanation:
          "Jika field Misi dibuat pub, kode lain bisa mengubah hadiah seenaknya dan invariant (misalnya hadiah tidak boleh nol) tidak lagi terjaga. Buka hanya apa yang perlu; mulai dari privat dan buka seperlunya saat ada kebutuhan nyata.",
      },
    },
    activities: [
      {
        id: "m9-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: crate atau module?",
        prompt: "Menurutmu, apa perbedaan crate dan module di Rust?",
        xp: 0,
        options: [
          "Crate adalah unit kompilasi yang dilihat compiler; module adalah pembagian ruang nama di dalam crate",
          "Crate adalah folder, module adalah file di dalamnya",
          "Keduanya sama; crate hanya nama lain module di Cargo",
          "Module adalah library eksternal, crate adalah file main.rs",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Crate dikompilasi sebagai satu kesatuan; module mengorganisasi kode di dalamnya.",
          "Folder bisa berisi banyak crate (satu package), dan satu crate bisa terdiri dari banyak file module.",
          "Crate dan module adalah konsep berbeda: satu crate berisi pohon module.",
          "Library eksternal adalah crate lain; crate sendiri bisa berupa binary atau library dengan banyak module.",
        ],
        explanation:
          "Crate adalah unit kompilasi; module adalah ruang nama di dalam crate yang mengatur organisasi dan privasi kode.",
      },
      {
        id: "m9-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: module privat di dalam module publik",
        prompt: "Apa keluaran program ini?",
        xp: 10,
        language: "rust",
        code: `mod kerajaan {
    mod dalam {
        pub fn rahasia() -> &'static str {
            "harta"
        }
    }

    pub fn buka() -> &'static str {
        dalam::rahasia()
    }
}

fn main() {
    println!("{}", kerajaan::buka());
}`,
        requireReason: true,
        options: [
          "Mencetak harta",
          "Gagal compile karena modul dalam bersifat privat",
          "Gagal compile karena fungsi rahasia privat",
          "Mencetak string kosong",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. kerajaan::buka boleh memanggil dalam::rahasia karena berada di module induk; main hanya memanggil buka yang publik.",
          "Modul dalam privat terhadap dunia luar, tetapi module induk kerajaan tetap bisa mengakses anaknya.",
          "rahasia ditandai pub sehingga terlihat oleh kerajaan; main tidak memanggilnya langsung.",
          "Tidak ada yang kosong; rahasia mengembalikan \\\"harta\\\" dan buka meneruskannya.",
        ],
        explanation:
          "Privasi berlaku ke luar: module induk selalu bisa melihat item anaknya, termasuk module anak yang privat. main hanya mengakses kerajaan::buka yang publik.",
      },
      {
        id: "m9-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "use atau pub use?",
        prompt:
          "Module ui menuliskan pub use crate::model::Misi; di dalamnya. Apa efek pernyataan itu bagi module lain?",
        xp: 12,
        options: [
          "Module lain bisa mengimpor Misi lewat path ui::Misi karena pub use mengekspor ulang",
          "Tidak ada efek; use selalu privat sehingga Misi tetap tidak bisa diakses lewat ui",
          "Module lain otomatis bisa mengakses semua isi module model",
          "Misi dipindahkan ke dalam module ui dan tidak lagi bisa diakses dari model",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. pub use menjadikan item sebagai bagian antarmuka publik module ui.",
          "use biasa bersifat privat; pub use sengaja mengekspornya ulang.",
          "Hanya item yang disebut dalam pub use yang diekspor ulang, bukan seluruh module model.",
          "pub use tidak memindahkan definisi; ia hanya membuat jalan pintas publik.",
        ],
        explanation:
          "pub use mengekspor ulang item sehingga module lain bisa memakai path ui::Misi. Ini berguna untuk merapikan antarmuka: detail module internal tetap privat, tetapi tipe penting tersedia di satu tempat.",
      },
      {
        id: "m9-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: antarmuka publik module kas",
        prompt:
          "Lengkapi fungsi setor dan tarik di dalam module kas. Fungsi privat validasi sudah tersedia. Aturan: setor menolak jumlah <= 0 dengan Err(\"jumlah harus positif\"), selain itu Ok(saldo + jumlah). tarik menolak jumlah <= 0 dengan Err(\"jumlah harus positif\"), menolak jumlah > saldo dengan Err(\"saldo tidak cukup\"), selain itu Ok(saldo - jumlah). Jangan mengubah signature maupun membuat validasi menjadi pub.",
        xp: 15,
        starterCode: `mod kas {
    fn validasi(jumlah: i64) -> bool {
        jumlah > 0
    }

    pub fn setor(saldo: i64, jumlah: i64) -> Result<i64, String> {
        // TODO: gunakan validasi(jumlah); kembalikan Ok(saldo + jumlah) bila valid
        Ok(saldo)
    }

    pub fn tarik(saldo: i64, jumlah: i64) -> Result<i64, String> {
        // TODO: gunakan validasi(jumlah); tolak jumlah > saldo; kembalikan Ok(saldo - jumlah)
        Ok(saldo)
    }
}`,
        publicExamples: [
          "kas::setor(100, 50) == Ok(150)",
          "kas::tarik(100, 40) == Ok(60)",
          'kas::tarik(100, 150) == Err("saldo tidak cukup")',
          'kas::setor(100, 0) == Err("jumlah harus positif")',
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(kas::setor(100, 50), Ok(150));
    assert_eq!(kas::setor(0, 1), Ok(1));
}

#[test]
fn case_2() {
    assert_eq!(kas::tarik(100, 40), Ok(60));
    assert_eq!(kas::tarik(100, 100), Ok(0));
}

#[test]
fn case_3() {
    assert_eq!(kas::setor(100, 0), Err(String::from("jumlah harus positif")));
    assert_eq!(kas::setor(100, -5), Err(String::from("jumlah harus positif")));
    assert_eq!(kas::tarik(100, 0), Err(String::from("jumlah harus positif")));
    assert_eq!(kas::tarik(100, -1), Err(String::from("jumlah harus positif")));
}

#[test]
fn case_4() {
    assert_eq!(kas::tarik(100, 101), Err(String::from("saldo tidak cukup")));
    assert_eq!(kas::tarik(0, 1), Err(String::from("saldo tidak cukup")));
}

#[test]
fn case_5() {
    assert_eq!(kas::setor(999_999, 1), Ok(1_000_000));
    assert_eq!(kas::tarik(1_000_000, 999_999), Ok(1));
}`,
        hints: [
          "Di dalam setor dan tarik, panggil validasi(jumlah) langsung karena keduanya berada di module yang sama.",
          "Jika !validasi(jumlah), kembalikan Err(String::from(\"jumlah harus positif\")).",
          "Di tarik, setelah validasi, periksa if jumlah > saldo { return Err(String::from(\"saldo tidak cukup\")); } lalu Ok(saldo - jumlah).",
        ],
        workedSolution: `mod kas {
    fn validasi(jumlah: i64) -> bool {
        jumlah > 0
    }

    pub fn setor(saldo: i64, jumlah: i64) -> Result<i64, String> {
        if !validasi(jumlah) {
            return Err(String::from("jumlah harus positif"));
        }
        Ok(saldo + jumlah)
    }

    pub fn tarik(saldo: i64, jumlah: i64) -> Result<i64, String> {
        if !validasi(jumlah) {
            return Err(String::from("jumlah harus positif"));
        }
        if jumlah > saldo {
            return Err(String::from("saldo tidak cukup"));
        }
        Ok(saldo - jumlah)
    }
}`,
      },
      {
        id: "m9-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Mengapa Cargo.lock penting?",
        prompt:
          "Kamu sedang membangun binary crate (aplikasi CLI). Mengapa Cargo.lock sebaiknya ikut di-commit ke repositori?",
        xp: 12,
        options: [
          "Agar Cargo tidak perlu mengunduh dependency lagi saat build",
          "Agar versi persis setiap dependency, termasuk dependency transitif, terkunci sehingga build di mesin dan waktu lain memakai kombinasi yang sama",
          "Agar ukuran repositori lebih kecil karena dependency tidak disimpan",
          "Karena tanpa Cargo.lock, Cargo.toml tidak bisa dibaca",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Cargo.lock tidak menyimpan kode dependency; Cargo tetap mengunduh bila belum ada di cache.",
          "Tepat. Cargo.lock mencatat versi konkret yang dipilih, sehingga build reprodusibel dan tidak tiba-tiba berubah saat dependency merilis versi baru.",
          "Cargo.lock justru file tambahan di repositori, bukan pengganti dependency.",
          "Cargo.toml selalu bisa dibaca; lock hanya mengunci resolusi versi.",
        ],
        explanation:
          "Cargo.lock mengunci versi persis seluruh dependency (termasuk transitif) yang dipakai saat build. Untuk binary crate, ini membuat build dapat direproduksi; untuk library, lock biasanya tidak dipakai pengguna.",
      },
      {
        id: "m9-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: module model dan logika",
        prompt:
          "Lengkapi fungsi selesaikan dan hitung_selesai di dalam module logika. selesaikan mengubah status tugas menjadi Selesai dan mengembalikan true bila sebelumnya Aktif; bila sudah Selesai, tidak mengubah apa pun dan mengembalikan false. hitung_selesai menghitung banyak tugas berstatus Selesai dalam slice. Jangan mengubah module model maupun signature.",
        xp: 30,
        starterCode: `pub mod model {
    #[derive(Debug, PartialEq, Clone, Copy)]
    pub enum Status {
        Aktif,
        Selesai,
    }

    pub struct Tugas {
        pub nama: String,
        pub status: Status,
    }
}

pub mod logika {
    use super::model::{Status, Tugas};

    pub fn selesaikan(tugas: &mut Tugas) -> bool {
        // TODO: hanya transisi Aktif -> Selesai yang menghasilkan true
        true
    }

    pub fn hitung_selesai(daftar: &[Tugas]) -> usize {
        // TODO: hitung tugas berstatus Selesai
        0
    }
}`,
        publicExamples: [
          "selesaikan(&mut Tugas { nama: \"A\".into(), status: Status::Aktif }) == true dan status menjadi Selesai",
          "selesaikan(&mut Tugas { nama: \"A\".into(), status: Status::Selesai }) == false",
          "hitung_selesai(&daftar_kosong) == 0",
        ],
        hiddenTests: `fn tugas(nama: &str, status: model::Status) -> model::Tugas {
    model::Tugas { nama: String::from(nama), status }
}

#[test]
fn case_1() {
    let mut t = tugas("Jelajahi", model::Status::Aktif);
    assert_eq!(logika::selesaikan(&mut t), true);
    assert_eq!(t.status, model::Status::Selesai);
    assert_eq!(t.nama, "Jelajahi");
}

#[test]
fn case_2() {
    let mut t = tugas("Jelajahi", model::Status::Selesai);
    assert_eq!(logika::selesaikan(&mut t), false);
    assert_eq!(t.status, model::Status::Selesai);
}

#[test]
fn case_3() {
    assert_eq!(logika::hitung_selesai(&[]), 0);
    let daftar = vec![
        tugas("A", model::Status::Aktif),
        tugas("B", model::Status::Selesai),
    ];
    assert_eq!(logika::hitung_selesai(&daftar), 1);
}

#[test]
fn case_4() {
    let daftar = vec![
        tugas("A", model::Status::Selesai),
        tugas("B", model::Status::Selesai),
        tugas("C", model::Status::Aktif),
        tugas("D", model::Status::Selesai),
    ];
    assert_eq!(logika::hitung_selesai(&daftar), 3);
}

#[test]
fn case_5() {
    let mut a = tugas("A", model::Status::Aktif);
    let mut b = tugas("B", model::Status::Aktif);
    assert_eq!(logika::selesaikan(&mut a), true);
    assert_eq!(logika::selesaikan(&mut a), false);
    assert_eq!(logika::selesaikan(&mut b), true);
    let daftar = vec![a, b];
    assert_eq!(logika::hitung_selesai(&daftar), 2);
}`,
        hints: [
          "Pada selesaikan, cocokkan tugas.status dengan match. Varian Selesai berarti sudah selesai sehingga kembalikan false.",
          "Karena Status menurunkan Copy, kamu bisa menulis match tugas.status lalu mengubah tugas.status = Status::Selesai di arm Aktif.",
          "hitung_selesai bisa ditulis sebagai daftar.iter().filter(|t| t.status == Status::Selesai).count(); import Status sudah tersedia di module logika.",
        ],
        workedSolution: `pub mod model {
    #[derive(Debug, PartialEq, Clone, Copy)]
    pub enum Status {
        Aktif,
        Selesai,
    }

    pub struct Tugas {
        pub nama: String,
        pub status: Status,
    }
}

pub mod logika {
    use super::model::{Status, Tugas};

    pub fn selesaikan(tugas: &mut Tugas) -> bool {
        match tugas.status {
            Status::Aktif => {
                tugas.status = Status::Selesai;
                true
            }
            Status::Selesai => false,
        }
    }

    pub fn hitung_selesai(daftar: &[Tugas]) -> usize {
        daftar.iter().filter(|t| t.status == Status::Selesai).count()
    }
}`,
      },
      {
        id: "m9-make-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: batas module dan keputusan dependency",
        prompt:
          "Jelaskan dengan bahasamu sendiri: (1) perbedaan package, crate, dan module; (2) kapan kamu memilih memecah kode ke module baru alih-alih menaruh semuanya di main.rs; (3) dua hal yang kamu periksa sebelum menambah dependency eksternal dan kapan kamu memilih menulis sendiri dengan std.",
        xp: 20,
        minLength: 60,
        placeholder: "Tuliskan penjelasanmu tentang package/crate/module, batas module, dan penilaian dependency...",
        checklist: [
          "Membedakan package (dikelola Cargo, berisi crate), crate (unit kompilasi), dan module (ruang nama di dalam crate)",
          "Menyebut module memisahkan tanggung jawab dan mengatur privasi lewat pub",
          "Menyebut minimal dua kriteria penilaian dependency: maintenance/update terakhir, lisensi, jumlah dependency transitif, atau keamanan",
          "Menyebut kondisi memilih std atau menulis sendiri, misalnya kebutuhan kecil atau crate tidak terawat",
          "Menyebut Cargo.lock atau peran use/pub use dengan tepat",
        ],
        sampleAnswer:
          "Package adalah proyek yang dikelola Cargo dan ditandai Cargo.toml; di dalamnya bisa ada satu library crate dan beberapa binary crate. Crate adalah unit kompilasi yang dilihat compiler, sedangkan module adalah pembagian ruang nama di dalam crate untuk mengelompokkan kode dan mengatur privasi dengan pub. Saya memecah kode ke module baru ketika satu file mulai mencampur tanggung jawab berbeda — misalnya model data, logika murni, penyimpanan file, dan antarmuka — sehingga tiap bagian bisa diuji dan diubah tanpa menyentuh yang lain. Sebelum menambah dependency, saya memeriksa kapan terakhir diperbarui, apakah masih dirawat, lisensinya cocok, dan berapa banyak dependency transitif yang ikut terbawa. Jika kebutuhannya kecil atau crate-nya tidak terawat, saya memilih menulis sendiri dengan std.",
      },
      {
        id: "m9-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Path, use, dan privasi",
        prompt: "Apa keluaran program ini?",
        xp: 30,
        language: "rust",
        code: `mod perpustakaan {
    pub mod katalog {
        pub fn jumlah() -> u32 {
            3
        }
    }

    fn rak_rahasia() -> u32 {
        2
    }

    pub fn lapor() -> String {
        use crate::perpustakaan::katalog::jumlah;
        format!("{} buku", jumlah() + rak_rahasia())
    }
}

fn main() {
    println!("{}", perpustakaan::lapor());
}`,
        requireReason: true,
        options: [
          "5 buku",
          "3 buku",
          "Gagal compile karena rak_rahasia privat",
          "Gagal compile karena use di dalam fungsi tidak diizinkan",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. lapor berada di module perpustakaan sehingga boleh memanggil rak_rahasia; use di dalam fungsi sah dan hanya berlaku di fungsi itu; 3 + 2 = 5.",
          "rak_rahasia tetap bisa dipanggil dari module induknya, jadi hasilnya 3 + 2 = 5.",
          "rak_rahasia privat terhadap main, tetapi lapor adalah bagian dari module perpustakaan dan boleh mengaksesnya.",
          "use boleh ditulis di dalam blok atau fungsi; cakupannya terbatas di blok tersebut.",
        ],
        explanation:
          "lapor dapat memanggil rak_rahasia karena berada di module yang sama, dan use crate::perpustakaan::katalog::jumlah membawa fungsi jumlah ke ruang lingkup lapor. Hasilnya 3 + 2 = 5 buku.",
      },
      {
        id: "m9-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Menilai sebuah crate",
        prompt:
          "Kamu butuh mengacak urutan daftar. Kamu menemukan crate acak yang terakhir diperbarui empat tahun lalu, hanya dirawat satu orang, lisensinya tidak jelas, dan membawa dua belas dependency transitif. Apa keputusan paling bertanggung jawab?",
        xp: 30,
        options: [
          "Langsung menambahkannya karena semua crate di crates.io boleh dipakai",
          "Mencari alternatif yang terawat atau menulis pengacakan sederhana sendiri dengan std, lalu mencatat alasan keputusan itu",
          "Menyalin kode crate tersebut ke proyek tanpa mencantumkan lisensi",
          "Menambahkannya diam-diam dan berharap tidak ada masalah di kemudian hari",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Boleh dipakai bukan berarti layak dipakai; crate tidak terawat dengan lisensi tidak jelas adalah risiko jangka panjang.",
          "Tepat. Kebutuhan ini kecil dan bisa dipenuhi dengan std, sehingga menghindari dependency berisiko adalah pilihan yang wajar dan tetap perlu dicatat alasannya.",
          "Menyalin kode tanpa menghormati lisensi melanggar hak cipta dan tetap mewarisi masalah keamanan.",
          "Menyembunyikan keputusan membuat orang lain tidak bisa meninjau risikonya.",
        ],
        explanation:
          "Dependency adalah komitmen jangka panjang. Untuk kebutuhan kecil, std atau implementasi sendiri sering lebih aman daripada crate yang tidak terawat, lisensinya tidak jelas, dan menarik banyak dependency transitif. Apa pun keputusannya, catat alasannya.",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan bagaimana kamu akan memecah sebuah aplikasi kecil menjadi module dan menetapkan mana yang publik. Sebutkan satu hal yang sengaja kamu buat privat beserta alasannya, dan satu dependency yang kamu pertimbangkan untuk ditolak atau diterima beserta kriteria penilaianmu.",
      placeholder: "Tuliskan struktur module, batas publik/privat, dan pertimbangan dependency-mu...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m9.package-crate",
        label: "Package, crate, dan module",
        activity: {
          id: "review-m9-crate",
          kind: "quiz",
          stage: "review",
          title: "Review · Crate dan module",
          prompt: "Pernyataan mana yang benar tentang crate dan module?",
          xp: 6,
          options: [
            "Satu crate bisa berisi banyak module, dan module tidak menambah unit kompilasi baru",
            "Setiap module adalah crate terpisah yang dikompilasi sendiri",
            "Crate hanya ada di library, bukan di binary",
            "Module selalu berada di file terpisah dan tidak bisa inline",
          ],
          optionFeedback: [
            "Tepat. Crate adalah unit kompilasi; module adalah pembagian ruang nama di dalamnya, baik inline maupun berbasis file.",
            "Module bukan crate; ia tidak dikompilasi terpisah.",
            "Binary crate juga crate dan bisa memiliki pohon module.",
            "Module bisa ditulis inline dengan mod nama { ... } di file yang sama.",
          ],
          correctIndex: 0,
          explanation:
            "Crate adalah unit kompilasi (library atau binary). Di dalamnya terdapat pohon module yang mengatur ruang nama dan privasi.",
        },
      },
      {
        conceptId: "m9.module-tree",
        label: "Privasi dan pub use",
        activity: {
          id: "review-m9-privasi",
          kind: "quiz",
          stage: "review",
          title: "Review · Privasi module",
          prompt: "Item tanpa kata kunci pub di dalam module kas dapat diakses oleh...",
          xp: 6,
          options: [
            "Semua module di crate yang sama",
            "Module kas itu sendiri beserta module turunannya, bukan module induk atau module lain di luar",
            "Semua crate di package yang sama",
            "Tidak ada satu pun, termasuk module kas sendiri",
          ],
          optionFeedback: [
            "Module lain di crate yang sama tidak bisa mengakses item privat module kas.",
            "Tepat. Privasi bersifat 'terlihat ke dalam': module itu sendiri dan anak-anaknya boleh mengakses, pihak luar tidak.",
            "Crate lain tidak bisa mengakses item privat; bahkan crate yang sama pun tidak otomatis.",
            "Module pemilik jelas bisa mengakses itemnya sendiri.",
          ],
          correctIndex: 1,
          explanation:
            "Item privat terlihat oleh module tempat ia didefinisikan dan seluruh turunannya. Module induk pun tidak bisa mengakses item privat anaknya.",
        },
      },
    ],
  }),
];
