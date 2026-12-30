import { lessonSchema, type Lesson } from "../../schema";

export const m13Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m13-cli-capstone",
    moduleId: "M13",
    version: 1,
    order: 1,
    title: "Ekspedisi Guild: Membangun Aplikasi CLI Nyata",
    subtitle: "Argumen command line, stdin/stdout/stderr, file I/O, arsitektur berlapis, error boundary, test, dan README",
    estimatedMinutes: 70,
    objectives: [
      { id: "m13.args-io", text: "Menerima argumen command line dan input pengguna serta membedakan stdout, stderr, dan exit code." },
      { id: "m13.fs", text: "Membaca dan menulis file dengan std::fs serta menangani error I/O tanpa panic." },
      { id: "m13.architecture", text: "Memisahkan domain, logic, interface, dan storage sehingga logic dapat diuji tanpa I/O." },
      { id: "m13.capstone", text: "Menyusun CLI persisten dengan validasi, error boundary, test, dan README yang lengkap." },
    ],
    prerequisites: ["m8.question", "m9.module-tree", "m12.tests"],
    story: {
      arcTitle: "The Guild Expedition",
      panels: [
        {
          id: "m13-p1",
          title: "Gerbang Ekspedisi",
          visual: "expedition",
          caption:
            "Kael berdiri di depan gerbang Guild dengan tas berisi catatan. Penjaga gerbang menyerahkan sebuah buku tugas: sebuah aplikasi yang bisa dijalankan dari terminal, menerima perintah, menyimpan data ke berkas, dan memberi pesan yang jelas saat pengguna salah ketik.",
          alt: "Ilustrasi gerbang guild bercahaya dengan penjelajah bertas dan papan perintah di dinding.",
          dialogue: [
            {
              speaker: "Penjaga Guild",
              text: "Pengguna tidak melihat kode di dalam kepalamu. Mereka hanya melihat argumen yang mereka ketik, keluaran di layar, dan berkas yang tersimpan.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Jadi semua logika tidak boleh menumpuk di main?",
              side: "right",
            },
            {
              speaker: "Penjaga Guild",
              text: "Tepat. main adalah pintu masuk. Di dalamnya ada lapisan yang masing-masing punya satu tugas dan bisa diuji.",
              side: "left",
            },
          ],
        },
        {
          id: "m13-p2",
          title: "Batas Aman",
          visual: "lighthouse",
          caption:
            "Di ujung ekspedisi, mercusuar kecil menyala. Ketika badai membuat berkas tidak bisa ditulis atau perintah tidak dikenal, lampu tetap tenang: pesan galat pergi ke aliran yang benar, kode keluar memberi tahu bahwa ada yang gagal, dan data pengguna tidak rusak setengah jalan.",
          alt: "Ilustrasi mercusuar kecil menyala dengan jalan setapak menuju benteng penyimpanan.",
          dialogue: [
            {
              speaker: "Penjaga Guild",
              text: "Error boundary berarti main menangkap semua kegagalan di satu tempat, mencetak pesan ramah ke stderr, lalu keluar dengan kode non-zero.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Argumen, stdin, stdout, stderr, dan exit code",
          paragraphs: [
            "Program CLI menerima input lewat argumen yang diketik setelah nama program (std::env::args()) dan lewat stdin (misalnya dari keyboard atau pipa). Argumen pertama dari args() adalah nama program; gunakan .skip(1) untuk mengambil argumen pengguna. Saat meminta input interaktif, cetak prompt ke stdout lalu panggil flush() sebelum read_line, karena prompt tanpa baris baru bisa tertahan di buffer.",
            "Gunakan stdout untuk data dan hasil normal, stderr untuk pesan diagnostik dan error (eprintln!). Dengan pemisahan ini, pengguna bisa mengalihkan stdout ke berkas atau program lain tanpa ikut membawa pesan error. Kode keluar (exit code) memberi tahu skrip apakah program berhasil: 0 untuk sukses, non-zero untuk gagal, misalnya std::process::exit(2) untuk penggunaan yang salah. Program yang gagal tetapi keluar dengan kode 0 akan menyesatkan otomasi.",
          ],
          code: {
            language: "rust",
            source: `use std::io::{self, Write};

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.is_empty() {
        eprintln!("Pemakaian: catatan tambah <teks>");
        std::process::exit(2);
    }

    println!("perintah utama: {}", args[0]);

    let mut masukan = String::new();
    print!("Masukkan nama: ");
    io::stdout().flush().expect("gagal menulis ke stdout");
    let dibaca = io::stdin().read_line(&mut masukan);
    if let Err(galat) = dibaca {
        eprintln!("Gagal membaca input: {}", galat);
        std::process::exit(1);
    }
    println!("Halo, {}", masukan.trim());
}`,
            caption: "Argumen lewat env::args, input lewat stdin, error ke stderr, dan exit code non-zero saat gagal.",
          },
        },
        {
          heading: "Membaca dan menulis file dengan jujur",
          paragraphs: [
            "std::fs::read_to_string(path) mengembalikan Result<String, io::Error>; fs::write(path, isi) mengembalikan Result<(), io::Error>. Keduanya harus ditangani. Ada tiga pola umum: Err dengan kind io::ErrorKind::NotFound berarti berkas belum ada — sering kali itu wajar untuk data awal, jadi kembalikan daftar kosong; error lain diteruskan ke pemanggil; dan saat menulis, keberhasilan harus dipastikan lewat Ok, bukan diasumsikan karena program tidak crash. I/O yang mengabaikan Result seperti let _ = fs::write(...) bisa melaporkan sukses palsu saat disk penuh atau izin ditolak.",
            "Gunakan Path dan PathBuf untuk menyusun lokasi berkas, bukan penggabungan string. fs::create_dir_all(path.parent()) berguna bila data disimpan di dalam direktori yang belum ada. Tulis ke berkas sementara lalu rename bila kamu ingin mengurangi risiko data setengah tertulis saat proses terhenti di tengah; untuk latihan ini fs::write sudah cukup asalkan error selalu diperiksa.",
          ],
          code: {
            language: "rust",
            source: `use std::fs;
use std::io;
use std::path::Path;

/// Memuat baris catatan. Berkas yang belum ada dianggap daftar kosong.
fn muat_catatan(path: &Path) -> Result<Vec<String>, io::Error> {
    match fs::read_to_string(path) {
        Ok(isi) => Ok(isi.lines().map(|b| b.to_string()).collect()),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(Vec::new()),
        Err(e) => Err(e),
    }
}

/// Menyimpan catatan; pemanggil wajib menangani Err.
fn simpan_catatan(path: &Path, baris: &[String]) -> Result<(), io::Error> {
    if let Some(induk) = path.parent() {
        if !induk.as_os_str().is_empty() {
            fs::create_dir_all(induk)?;
        }
    }
    fs::write(path, baris.join("\\n"))
}

fn main() {
    let path = Path::new("data/catatan.txt");
    let mut baris = muat_catatan(path).unwrap_or_else(|e| {
        eprintln!("Gagal membaca data: {}", e);
        std::process::exit(1);
    });
    baris.push(String::from("contoh catatan"));
    if let Err(e) = simpan_catatan(path, &baris) {
        eprintln!("Gagal menyimpan data: {}", e);
        std::process::exit(1);
    }
    println!("{} catatan tersimpan di {}", baris.len(), path.display());
}`,
            caption: "NotFound ditangani sebagai data kosong; error lain dan kegagalan menulis dilaporkan.",
          },
          callout: {
            tone: "warning",
            title: "Menulis berkas bukan operasi yang pasti berhasil",
            body: "Disk bisa penuh, direktori bisa tidak dapat ditulis, atau path bisa salah. Selalu periksa Result dari fs::write dan laporkan kegagalan dengan exit code non-zero. Jangan menampilkan 'berhasil disimpan' sebelum Ok diterima.",
          },
        },
        {
          heading: "Arsitektur: domain, logic, interface, storage",
          paragraphs: [
            "Aplikasi yang sehat memisahkan empat tanggung jawab. Domain (model) berisi tipe data dan aturan yang melekat padanya, misalnya struct Catatan dan enum Perintah. Logic berisi fungsi murni yang mengubah data berdasarkan perintah — menerima data dan parameter, mengembalikan hasil atau error, tanpa membaca stdin atau menulis berkas. Interface (main/CLI) membaca argumen, memanggil logic, mencetak keluaran, dan menentukan exit code. Storage menangani pembacaan dan penulisan berkas.",
            "Keuntungan pemisahan ini langsung terasa saat menguji: fungsi logic bisa diuji dengan data di memori tanpa menyentuh filesystem, dan bisa dipakai ulang oleh antarmuka lain (misalnya web atau GUI) tanpa menulis ulang aturan bisnis. Kesalahan klasik pemula adalah menaruh semuanya di main: parsing argumen, validasi, perhitungan, baca/tulis berkas, dan pencetakan bercampur sehingga tidak ada bagian yang bisa diuji tanpa menjalankan seluruh program.",
          ],
          code: {
            language: "rust",
            source: `// domain: tipe data dan arti perintah
#[derive(Debug, PartialEq)]
pub enum Perintah {
    Tambah(String),
    Daftar,
    Selesai(usize),
}

// logic: fungsi murni, tanpa I/O
pub fn parse_perintah(args: &[String]) -> Result<Perintah, String> {
    match args.first().map(String::as_str) {
        Some("tambah") => {
            let teks = args[1..].join(" ");
            if teks.trim().is_empty() {
                Err(String::from("teks catatan tidak boleh kosong"))
            } else {
                Ok(Perintah::Tambah(teks.trim().to_string()))
            }
        }
        Some("daftar") => Ok(Perintah::Daftar),
        Some("selesai") => {
            let nomor = args
                .get(1)
                .ok_or(String::from("nomor catatan wajib diisi"))?
                .parse::<usize>()
                .map_err(|_| String::from("nomor harus bilangan bulat"))?;
            if nomor == 0 {
                return Err(String::from("nomor dimulai dari 1"));
            }
            Ok(Perintah::Selesai(nomor))
        }
        Some(lain) => Err(format!("perintah tidak dikenal: {}", lain)),
        None => Err(String::from("perintah wajib diisi: tambah | daftar | selesai")),
    }
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match parse_perintah(&args) {
        Ok(p) => println!("{:?}", p),
        Err(pesan) => eprintln!("Galat: {}", pesan),
    }
}`,
            caption: "parse_perintah adalah fungsi murni yang bisa diuji tanpa terminal atau berkas.",
          },
        },
        {
          heading: "Error boundary, validasi, dan alur aplikasi",
          paragraphs: [
            "Error boundary adalah satu titik di lapisan terluar yang menangkap semua kegagalan yang diteruskan dari dalam. Pola umum: fungsi jalankan() -> Result<(), String> mengurus seluruh alur, dan main hanya memanggilnya; bila Err, main mencetak pesan ke stderr lalu keluar dengan kode 1. Di dalam, operator ? meneruskan error dengan rapi. Dengan begitu pesan untuk pengguna konsisten dan kode logic tetap bersih dari pencetakan.",
            "Alur aplikasi CLI yang dapat diandalkan mengikuti langkah: parse (argumen menjadi perintah) → validasi (perintah dan data masuk akal) → muat (baca storage) → execute (ubah data di memori) → persist (simpan bila berhasil) → report (cetak hasil ke stdout). Validasi dilakukan sebelum mengubah data sehingga kegagalan tidak meninggalkan state setengah jadi.",
          ],
          code: {
            language: "rust",
            source: `fn jalankan() -> Result<(), String> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let perintah = parse_perintah(&args)?; // parse + validasi argumen
    match perintah {
        Perintah::Tambah(teks) => {
            println!("akan menambah: {}", teks);
            // muat -> execute -> persist -> report
        }
        Perintah::Daftar => println!("(daftar catatan)"),
        Perintah::Selesai(nomor) => println!("akan menandai selesai: {}", nomor),
    }
    Ok(())
}

fn main() {
    if let Err(pesan) = jalankan() {
        eprintln!("Galat: {}", pesan);
        std::process::exit(1);
    }
}`,
            caption: "Semua error dari dalam diteruskan ke main; main menjadi satu-satunya tempat mencetak galat dan menentukan exit code.",
          },
        },
        {
          heading: "README dan acceptance criteria",
          paragraphs: [
            "README adalah antarmuka kedua aplikasimu. README yang berguna untuk CLI memuat: satu paragraf tentang apa yang dilakukan aplikasi, cara build dan menjalankan (termasuk versi Rust), daftar perintah dengan contoh nyata beserta keluaran yang diharapkan, lokasi dan format penyimpanan data, cara menjalankan tes, serta batasan yang diketahui. Pembaca harus bisa membangun ulang dan memakai aplikasi hanya dari README.",
            "Sebelum menyatakan capstone selesai, uji terhadap acceptance criteria yang bisa diamati: perintah valid menghasilkan keluaran dan exit code 0; perintah tidak valid memberi pesan di stderr dan exit code non-zero; data tetap ada setelah program ditutup dan dijalankan lagi; input kosong atau aneh tidak membuat program panic; logic inti tercakup tes yang berjalan dengan cargo test. Tulis kriteria ini di README dan centang satu per satu.",
          ],
          code: {
            language: "text",
            source: `# Catatan Guild

CLI pencatat tugas sederhana yang menyimpan data ke catatan.txt.

## Menjalankan
cargo run -- tambah beli perlengkapan
cargo run -- daftar
cargo run -- selesai 1

## Penyimpanan
Data disimpan satu catatan per baris di catatan.txt dengan awalan [ ] atau [x].

## Tes
cargo test

## Batasan
- Satu berkas data di direktori kerja saat ini.
- Tidak ada perintah hapus pada versi ini.`,
            caption: "README minimum yang memungkinkan orang lain membangun ulang dan memakai CLI.",
          },
        },
      ],
      glossary: [
        { term: "CLI", definition: "Command-line interface: program yang dikendalikan lewat argumen dan input teks di terminal." },
        { term: "env::args()", definition: "Iterator argumen command line; elemen pertama adalah nama program." },
        { term: "stdin", definition: "Aliran input standar, misalnya ketikan pengguna atau data dari pipa." },
        { term: "stdout", definition: "Aliran output standar untuk data dan hasil normal." },
        { term: "stderr", definition: "Aliran error standar untuk pesan diagnostik; tidak ikut saat stdout dialihkan." },
        { term: "Exit code", definition: "Kode yang dikembalikan program ke sistem; 0 berarti sukses, non-zero berarti gagal." },
        { term: "std::fs", definition: "Module standar untuk operasi filesystem seperti read_to_string, write, create_dir_all." },
        { term: "io::Error", definition: "Tipe error untuk operasi I/O; punya method kind() untuk memeriksa jenis error." },
        { term: "ErrorKind::NotFound", definition: "Jenis io::Error saat berkas atau direktori tidak ditemukan." },
        { term: "Path / PathBuf", definition: "Tipe untuk merepresentasikan lokasi berkas secara aman lintas platform." },
        { term: "Error boundary", definition: "Titik terluar yang menangkap error dari dalam dan mengubahnya menjadi pesan serta exit code yang konsisten." },
        { term: "Domain model", definition: "Tipe data dan aturan inti yang mewakili masalah aplikasi, misalnya Perintah dan Catatan." },
        { term: "Pure logic", definition: "Fungsi yang hanya bergantung pada parameter dan tidak melakukan I/O; mudah diuji." },
        { term: "Storage layer", definition: "Lapisan yang bertanggung jawab membaca dan menulis data persisten." },
        { term: "Acceptance criteria", definition: "Daftar perilaku yang bisa diamati yang harus dipenuhi sebelum pekerjaan dianggap selesai." },
      ],
    },
    workedExample: {
      title: "Aplikasi catatan CLI persisten",
      problem:
        "Kael membangun aplikasi catatan bernama Catatan Guild dengan tiga perintah: tambah <teks>, daftar, dan selesai <nomor>. Data disimpan di catatan.txt. Ia memisahkan domain, logic, storage, dan interface, lalu menguji logic tanpa menyentuh berkas.",
      steps: [
        {
          subgoal: "Definisikan domain dan parser perintah",
          explanation:
            "Perintah adalah enum tertutup sehingga perintah tak dikenal tertolak saat parsing. parse_perintah adalah fungsi murni: ia hanya membaca slice argumen dan mengembalikan Perintah atau pesan error yang ramah.",
          code: `#[derive(Debug, PartialEq)]
enum Perintah {
    Tambah(String),
    Daftar,
    Selesai(usize),
}

fn parse_perintah(args: &[String]) -> Result<Perintah, String> {
    match args.first().map(String::as_str) {
        Some("tambah") => {
            let teks = args[1..].join(" ");
            if teks.trim().is_empty() {
                Err(String::from("teks catatan tidak boleh kosong"))
            } else {
                Ok(Perintah::Tambah(teks.trim().to_string()))
            }
        }
        Some("daftar") => Ok(Perintah::Daftar),
        Some("selesai") => {
            let nomor = args
                .get(1)
                .ok_or(String::from("nomor catatan wajib diisi"))?
                .parse::<usize>()
                .map_err(|_| String::from("nomor harus bilangan bulat"))?;
            if nomor == 0 {
                return Err(String::from("nomor dimulai dari 1"));
            }
            Ok(Perintah::Selesai(nomor))
        }
        Some(lain) => Err(format!("perintah tidak dikenal: {}", lain)),
        None => Err(String::from("perintah wajib diisi: tambah | daftar | selesai")),
    }
}`,
        },
        {
          subgoal: "Tulis logic murni untuk catatan",
          explanation:
            "Catatan dan fungsi tambah, tandai_selesai, serta format_daftar tidak tahu apa-apa tentang berkas atau terminal. tandai_selesai memakai checked_sub dan get_mut sehingga nomor 0 atau nomor yang terlalu besar menghasilkan Err, bukan panic.",
          code: `#[derive(Debug, Clone, PartialEq)]
struct Catatan {
    teks: String,
    selesai: bool,
}

fn tambah(daftar: &mut Vec<Catatan>, teks: String) -> usize {
    daftar.push(Catatan { teks, selesai: false });
    daftar.len()
}

fn tandai_selesai(daftar: &mut [Catatan], nomor: usize) -> Result<(), String> {
    let indeks = nomor
        .checked_sub(1)
        .ok_or(String::from("nomor dimulai dari 1"))?;
    let catatan = daftar
        .get_mut(indeks)
        .ok_or(format!("catatan nomor {} tidak ada", nomor))?;
    catatan.selesai = true;
    Ok(())
}

fn format_daftar(daftar: &[Catatan]) -> String {
    if daftar.is_empty() {
        return String::from("(belum ada catatan)");
    }
    daftar
        .iter()
        .enumerate()
        .map(|(i, c)| {
            let tanda = if c.selesai { "x" } else { " " };
            format!("{}. [{}] {}", i + 1, tanda, c.teks)
        })
        .collect::<Vec<_>>()
        .join("\\n")
}`,
        },
        {
          subgoal: "Tambahkan storage dan error boundary",
          explanation:
            "muat mengubah NotFound menjadi daftar kosong dan meneruskan error lain. simpan memeriksa parent direktori lalu menulis; kegagalan dikembalikan sebagai Err. jalankan merangkai parse → muat → execute → persist → report, dan main menjadi satu-satunya tempat mencetak galat serta menentukan exit code.",
          code: `use std::fs;
use std::path::Path;

fn muat(path: &Path) -> Result<Vec<Catatan>, String> {
    let isi = match fs::read_to_string(path) {
        Ok(isi) => isi,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
        Err(e) => return Err(format!("gagal membaca {}: {}", path.display(), e)),
    };
    Ok(isi
        .lines()
        .filter(|baris| !baris.trim().is_empty())
        .map(|baris| {
            let selesai = baris.starts_with("[x] ");
            let teks = baris
                .trim_start_matches("[x] ")
                .trim_start_matches("[ ] ")
                .to_string();
            Catatan { teks, selesai }
        })
        .collect())
}

fn simpan(path: &Path, daftar: &[Catatan]) -> Result<(), String> {
    let isi: Vec<String> = daftar
        .iter()
        .map(|c| format!("{} {}", if c.selesai { "[x]" } else { "[ ]" }, c.teks))
        .collect();
    fs::write(path, isi.join("\\n")).map_err(|e| format!("gagal menulis {}: {}", path.display(), e))
}

fn jalankan() -> Result<(), String> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let perintah = parse_perintah(&args)?;
    let path = Path::new("catatan.txt");
    let mut daftar = muat(path)?;
    match perintah {
        Perintah::Tambah(teks) => {
            let nomor = tambah(&mut daftar, teks);
            simpan(path, &daftar)?;
            println!("Catatan #{} tersimpan. (total {} catatan)", nomor, daftar.len());
        }
        Perintah::Daftar => println!("{}", format_daftar(&daftar)),
        Perintah::Selesai(nomor) => {
            tandai_selesai(&mut daftar, nomor)?;
            simpan(path, &daftar)?;
            println!("Catatan #{} ditandai selesai.", nomor);
        }
    }
    Ok(())
}

fn main() {
    if let Err(pesan) = jalankan() {
        eprintln!("Galat: {}", pesan);
        std::process::exit(1);
    }
}`,
        },
        {
          subgoal: "Uji logic tanpa I/O dan tulis README",
          explanation:
            "Tes berikut berjalan di memori: tidak membuat berkas dan tidak memanggil terminal. Setelah cargo test, cargo fmt, dan cargo clippy -- -D warnings bersih, Kael mencoba alur nyata: tambah dua catatan, daftar, selesai 1, daftar lagi, lalu menutup dan menjalankan ulang untuk memastikan data bertahan.",
          code: `#[cfg(test)]
mod tests {
    use super::*;

    fn args(daftar: &[&str]) -> Vec<String> {
        daftar.iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn parse_tambah_menggabungkan_kata() {
        assert_eq!(
            parse_perintah(&args(&["tambah", "beli", "susu"])),
            Ok(Perintah::Tambah(String::from("beli susu")))
        );
    }

    #[test]
    fn parse_menolak_nomor_nol() {
        assert!(parse_perintah(&args(&["selesai", "0"])).is_err());
    }

    #[test]
    fn tandai_selesai_dan_format() {
        let mut daftar = vec![
            Catatan { teks: String::from("beli susu"), selesai: false },
            Catatan { teks: String::from("baca buku"), selesai: false },
        ];
        assert!(tandai_selesai(&mut daftar, 2).is_ok());
        assert_eq!(format_daftar(&daftar), "1. [ ] beli susu\\n2. [x] baca buku");
        assert!(tandai_selesai(&mut daftar, 9).is_err());
        assert_eq!(format_daftar(&[]), "(belum ada catatan)");
    }
}`,
        },
      ],
      pitfall: {
        title: "Melaporkan sukses sebelum fs::write mengembalikan Ok",
        explanation:
          "Menulis println!(\"tersimpan\") sebelum memeriksa Result dari fs::write berarti pengguna diberi tahu datanya aman padahal penulisan bisa gagal. Selalu ? atau tangani Result lebih dulu, baru cetak pesan sukses.",
      },
    },
    activities: [
      {
        id: "m13-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: ke mana pesan error ditulis?",
        prompt:
          "Sebuah program CLI gagal membaca berkas data. Ke mana pesan kesalahan sebaiknya ditulis dan dengan exit code apa program berhenti?",
        xp: 0,
        options: [
          "Ke stderr (eprintln!) dan berhenti dengan exit code non-zero",
          "Ke stdout (println!) dan berhenti dengan exit code 0",
          "Ke stdout dan tidak perlu keluar; program lanjut dengan data kosong diam-diam",
          "Tidak perlu pesan; cukup panic dengan unwrap",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. stderr menjaga stdout tetap bersih untuk data, dan exit code non-zero memberi tahu skrip bahwa operasi gagal.",
          "Menulis error ke stdout mengotori data yang mungkin dialihkan ke pipa atau berkas, dan exit code 0 menyatakan sukses.",
          "Melanjutkan diam-diam dengan data kosong bisa menimpa data pengguna tanpa peringatan.",
          "Panic menampilkan pesan internal yang tidak ramah dan tidak memberi kendali atas format error atau exit code.",
        ],
        explanation:
          "Pesan diagnostik ditulis ke stderr, sedangkan data normal ke stdout. Program yang gagal keluar dengan exit code non-zero agar pemanggil tahu ada yang salah.",
      },
      {
        id: "m13-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: program CLI tanpa argumen",
        prompt:
          "Jika program di bawah dijalankan tanpa argumen (cargo run --), apa yang terjadi?",
        xp: 10,
        language: "rust",
        code: `fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match args.as_slice() {
        [perintah, nama] if perintah == "sapa" => println!("Halo, {}!", nama),
        _ => eprintln!("Pemakaian: sapa <nama>"),
    }
}`,
        requireReason: true,
        options: [
          "Pesan \"Pemakaian: sapa <nama>\" tercetak ke stderr, stdout kosong, dan program berakhir dengan exit code 0",
          "Pesan \"Pemakaian: sapa <nama>\" tercetak ke stdout dan program berakhir dengan exit code 1",
          "Program panic karena args kosong",
          "Program gagal dikompilasi karena pola _ tidak menangani String",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. args kosong cocok dengan arm _ yang memakai eprintln!, lalu main selesai normal sehingga exit code 0.",
          "eprintln! menulis ke stderr, bukan stdout; dan karena tidak ada process::exit atau panic, exit code-nya 0.",
          "args.as_slice() pada Vec kosong aman; pola _ menanganinya tanpa panic.",
          "Pola slice pada &[String] valid dan _ menangani semua kemungkinan lain.",
        ],
        explanation:
          "Tanpa argumen, args.as_slice() adalah slice kosong sehingga cocok dengan arm _. eprintln! menulis ke stderr dan karena main selesai normal, exit code 0 — sebuah kelemahan desain: penggunaan yang salah sebaiknya diikuti std::process::exit(2).",
      },
      {
        id: "m13-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Menulis berkas tanpa memeriksa Result",
        prompt:
          "Sebuah fungsi menjalankan let _ = std::fs::write(path, isi); lalu langsung mencetak \"Data tersimpan!\". Apa masalah utama dari pola ini?",
        xp: 12,
        options: [
          "Kegagalan penulisan (izin ditolak, disk penuh, path salah) diabaikan sehingga program melaporkan sukses padahal data tidak tersimpan",
          "fs::write selalu panic sehingga let _ tidak ada gunanya",
          "fs::write tidak boleh dipakai untuk data teks",
          "Tidak ada masalah; selama program tidak crash, penulisan pasti berhasil",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. let _ membuang Result; kegagalan tidak terdeteksi dan pengguna ditipu oleh pesan sukses.",
          "fs::write mengembalikan Result, bukan panic, justru agar kegagalan bisa ditangani.",
          "fs::write menerima data byte, termasuk teks; ia sah dipakai untuk teks.",
          "Tidak crash hanya berarti tidak panic; penulisan tetap bisa gagal dan Result-nya berisi Err.",
        ],
        explanation:
          "fs::write mengembalikan Result. Mengabaikannya dengan let _ berarti kegagalan I/O tidak pernah dilaporkan. Periksa Result dan hanya cetak pesan sukses setelah Ok diterima.",
      },
      {
        id: "m13-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: parse perintah CLI",
        prompt:
          "Lengkapi fungsi parse_perintah(args: &[String]) -> Result<Perintah, String>. Aturan: args kosong → Err; \"daftar\" → Ok(Perintah::Daftar); \"tambah\" diikuti minimal satu kata → Ok(Perintah::Tambah(kata-kata digabung dengan satu spasi, sudah di-trim)); \"tambah\" tanpa teks → Err; \"selesai\" diikuti satu bilangan bulat positif (>= 1) → Ok(Perintah::Selesai(nomor)); nomor 0, bukan angka, atau tidak ada → Err; perintah lain → Err. Pesan error bebas asalkan berupa Err. Jangan mengubah enum Perintah.",
        xp: 15,
        starterCode: `#[derive(Debug, PartialEq)]
enum Perintah {
    Tambah(String),
    Daftar,
    Selesai(usize),
}

fn parse_perintah(args: &[String]) -> Result<Perintah, String> {
    // TODO: cocokkan args.first() lalu tangani tiap perintah
    Err(String::from("belum diimplementasikan"))
}`,
        publicExamples: [
          'parse_perintah(&["tambah".into(), "beli".into(), "susu".into()]) == Ok(Perintah::Tambah("beli susu".into()))',
          'parse_perintah(&["daftar".into()]) == Ok(Perintah::Daftar)',
          'parse_perintah(&["selesai".into(), "2".into()]) == Ok(Perintah::Selesai(2))',
          'parse_perintah(&["selesai".into(), "0".into()]) adalah Err',
        ],
        hiddenTests: `fn args(v: &[&str]) -> Vec<String> {
    v.iter().map(|s| s.to_string()).collect()
}

#[test]
fn case_1() {
    assert_eq!(
        parse_perintah(&args(&["tambah", "beli", "susu"])),
        Ok(Perintah::Tambah(String::from("beli susu")))
    );
    assert_eq!(
        parse_perintah(&args(&["tambah", "  satu  "])),
        Ok(Perintah::Tambah(String::from("satu")))
    );
}

#[test]
fn case_2() {
    assert_eq!(parse_perintah(&args(&["daftar"])), Ok(Perintah::Daftar));
    assert_eq!(parse_perintah(&args(&["selesai", "1"])), Ok(Perintah::Selesai(1)));
    assert_eq!(parse_perintah(&args(&["selesai", "250"])), Ok(Perintah::Selesai(250)));
}

#[test]
fn case_3() {
    assert!(parse_perintah(&args(&[])).is_err());
    assert!(parse_perintah(&args(&["tambah"])).is_err());
    assert!(parse_perintah(&args(&["tambah", "   "])).is_err());
    assert!(parse_perintah(&args(&["tambah", "", ""])).is_err());
}

#[test]
fn case_4() {
    assert!(parse_perintah(&args(&["selesai"])).is_err());
    assert!(parse_perintah(&args(&["selesai", "0"])).is_err());
    assert!(parse_perintah(&args(&["selesai", "abc"])).is_err());
    assert!(parse_perintah(&args(&["selesai", "-1"])).is_err());
    assert!(parse_perintah(&args(&["selesai", "2", "ekstra"])).is_err());
}

#[test]
fn case_5() {
    assert!(parse_perintah(&args(&["hapus", "1"])).is_err());
    assert!(parse_perintah(&args(&[""])).is_err());
    assert!(parse_perintah(&args(&["DAFTAR"])).is_err());
}`,
        hints: [
          "Cocokkan args.first().map(String::as_str) dengan Some(\"tambah\"), Some(\"daftar\"), Some(\"selesai\"), Some(lain), dan None.",
          "Untuk tambah: let teks = args[1..].join(\" \"); bila teks.trim().is_empty() kembalikan Err, selain itu Ok(Perintah::Tambah(teks.trim().to_string())).",
          "Untuk selesai: pastikan args.len() == 2, parse args[1] sebagai usize dengan map_err, lalu tolak nilai 0.",
        ],
        workedSolution: `#[derive(Debug, PartialEq)]
enum Perintah {
    Tambah(String),
    Daftar,
    Selesai(usize),
}

fn parse_perintah(args: &[String]) -> Result<Perintah, String> {
    match args.first().map(String::as_str) {
        Some("tambah") => {
            let teks = args[1..].join(" ");
            let bersih = teks.trim();
            if bersih.is_empty() {
                Err(String::from("teks catatan tidak boleh kosong"))
            } else {
                Ok(Perintah::Tambah(bersih.to_string()))
            }
        }
        Some("daftar") => Ok(Perintah::Daftar),
        Some("selesai") => {
            if args.len() != 2 {
                return Err(String::from("pemakaian: selesai <nomor>"));
            }
            let nomor = args[1]
                .parse::<usize>()
                .map_err(|_| String::from("nomor harus bilangan bulat"))?;
            if nomor == 0 {
                return Err(String::from("nomor dimulai dari 1"));
            }
            Ok(Perintah::Selesai(nomor))
        }
        Some(lain) => Err(format!("perintah tidak dikenal: {}", lain)),
        None => Err(String::from("perintah wajib diisi: tambah | daftar | selesai")),
    }
}`,
      },
      {
        id: "m13-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Mengapa logic dipisah dari I/O?",
        prompt:
          "Mengapa fungsi tandai_selesai(daftar: &mut [Catatan], nomor: usize) sebaiknya tidak membaca atau menulis berkas sendiri?",
        xp: 12,
        options: [
          "Agar logic bisa diuji dengan data di memori tanpa filesystem dan bisa dipakai ulang oleh antarmuka lain; membaca/menulis berkas adalah tugas lapisan storage",
          "Karena Rust melarang fungsi yang menerima &mut slice untuk menyentuh berkas",
          "Agar fungsi tidak perlu mengembalikan Result",
          "Karena membaca berkas selalu lebih lambat daripada menulis berkas",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Fungsi murni terhadap data mudah diuji, deterministik, dan tidak terikat pada satu media penyimpanan atau antarmuka.",
          "Tidak ada larangan seperti itu; ini keputusan desain, bukan aturan bahasa.",
          "Fungsi tetap mengembalikan Result untuk error domain seperti nomor di luar jangkauan.",
          "Kecepatan bukan alasan utamanya; pemisahan tanggung jawab dan kemudahan pengujianlah yang utama.",
        ],
        explanation:
          "Logic yang hanya bergantung pada parameter dapat diuji tanpa menyiapkan berkas atau terminal, dan tidak perlu diubah bila format penyimpanan atau antarmuka berganti.",
      },
      {
        id: "m13-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: logic catatan lengkap",
        prompt:
          "Lengkapi dua fungsi murni untuk aplikasi catatan. tandai_selesai(daftar: &mut [Catatan], nomor: usize) -> Result<(), String>: nomor 1-based; bila nomor 0 kembalikan Err; bila nomor melebihi panjang daftar kembalikan Err tanpa mengubah daftar; bila valid tandai catatan ke-(nomor-1) sebagai selesai dan kembalikan Ok. format_daftar(daftar: &[Catatan]) -> String: daftar kosong menjadi \"(belum ada catatan)\"; selain itu satu baris per catatan dengan format \"<nomor>. [x] <teks>\" bila selesai atau \"<nomor>. [ ] <teks>\" bila belum, dipisahkan \"\\n\" (nomor mulai dari 1).",
        xp: 30,
        starterCode: `#[derive(Debug, Clone, PartialEq)]
struct Catatan {
    teks: String,
    selesai: bool,
}

fn tandai_selesai(daftar: &mut [Catatan], nomor: usize) -> Result<(), String> {
    // TODO: validasi nomor, ubah catatan yang sesuai menjadi selesai
    Ok(())
}

fn format_daftar(daftar: &[Catatan]) -> String {
    // TODO: format daftar atau kembalikan "(belum ada catatan)" bila kosong
    String::new()
}`,
        publicExamples: [
          'tandai_selesai(&mut daftar, 2) menjadikan catatan kedua selesai dan mengembalikan Ok(())',
          'tandai_selesai(&mut daftar, 0) dan tandai_selesai(&mut daftar, 99) mengembalikan Err tanpa mengubah daftar',
          'format_daftar(&[]) == "(belum ada catatan)"',
          'format_daftar(&[belum, selesai]) == "1. [ ] beli susu\\n2. [x] baca buku"',
        ],
        hiddenTests: `fn contoh() -> Vec<Catatan> {
    vec![
        Catatan { teks: String::from("beli susu"), selesai: false },
        Catatan { teks: String::from("baca buku"), selesai: false },
        Catatan { teks: String::from("rapikan meja"), selesai: true },
    ]
}

#[test]
fn case_1() {
    let mut daftar = contoh();
    assert_eq!(tandai_selesai(&mut daftar, 2), Ok(()));
    assert_eq!(daftar[0].selesai, false);
    assert_eq!(daftar[1].selesai, true);
    assert_eq!(daftar[2].selesai, true);
    assert_eq!(daftar[1].teks, "baca buku");
}

#[test]
fn case_2() {
    let mut daftar = contoh();
    assert!(tandai_selesai(&mut daftar, 0).is_err());
    assert!(tandai_selesai(&mut daftar, 4).is_err());
    assert!(tandai_selesai(&mut daftar, 99).is_err());
    assert_eq!(daftar, contoh());
}

#[test]
fn case_3() {
    let mut kosong: Vec<Catatan> = Vec::new();
    assert!(tandai_selesai(&mut kosong, 1).is_err());
    assert_eq!(format_daftar(&[]), "(belum ada catatan)");
}

#[test]
fn case_4() {
    let daftar = contoh();
    assert_eq!(
        format_daftar(&daftar),
        "1. [ ] beli susu\\n2. [ ] baca buku\\n3. [x] rapikan meja"
    );
}

#[test]
fn case_5() {
    let mut daftar = contoh();
    assert_eq!(tandai_selesai(&mut daftar, 1), Ok(()));
    assert_eq!(tandai_selesai(&mut daftar, 1), Ok(()));
    assert_eq!(
        format_daftar(&daftar),
        "1. [x] beli susu\\n2. [ ] baca buku\\n3. [x] rapikan meja"
    );
}`,
        hints: [
          "Untuk nomor 1-based: let indeks = nomor.checked_sub(1).ok_or(String::from(\"nomor dimulai dari 1\"))?; lalu daftar.get_mut(indeks).ok_or(...)?.selesai = true; Ok(()).",
          "format_daftar: bila daftar.is_empty() kembalikan \"(belum ada catatan)\".to_string().",
          "Gunakan daftar.iter().enumerate().map(|(i, c)| format!(\"{}. [{}] {}\", i + 1, if c.selesai { \"x\" } else { \" \" }, c.teks)).collect::<Vec<_>>().join(\"\\n\").",
        ],
        workedSolution: `#[derive(Debug, Clone, PartialEq)]
struct Catatan {
    teks: String,
    selesai: bool,
}

fn tandai_selesai(daftar: &mut [Catatan], nomor: usize) -> Result<(), String> {
    let indeks = nomor
        .checked_sub(1)
        .ok_or(String::from("nomor dimulai dari 1"))?;
    let catatan = daftar
        .get_mut(indeks)
        .ok_or(format!("catatan nomor {} tidak ada", nomor))?;
    catatan.selesai = true;
    Ok(())
}

fn format_daftar(daftar: &[Catatan]) -> String {
    if daftar.is_empty() {
        return String::from("(belum ada catatan)");
    }
    daftar
        .iter()
        .enumerate()
        .map(|(i, c)| {
            let tanda = if c.selesai { "x" } else { " " };
            format!("{}. [{}] {}", i + 1, tanda, c.teks)
        })
        .collect::<Vec<_>>()
        .join("\\n")
}`,
      },
      {
        id: "m13-make-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: rencana arsitektur dan pengujian CLI",
        prompt:
          "Rancang sebuah CLI sederhana (misalnya pencatat tugas, pengeluaran, atau inventaris) dan jelaskan: (1) perintah yang didukung dan bagaimana argumen di-parse menjadi enum; (2) pemisahan domain, logic, storage, dan interface; (3) satu validasi dan satu pesan error yang ramah; (4) bagaimana kamu menguji logic tanpa menyentuh berkas; (5) kriteria penerimaan yang bisa diamati untuk menyatakan CLI berfungsi.",
        xp: 20,
        minLength: 70,
        placeholder: "Tuliskan rancangan CLI-mu: perintah, lapisan, validasi, error boundary, pengujian, dan acceptance criteria...",
        checklist: [
          "Menyebut perintah yang didukung dan enum/parse argumen yang menolak perintah tidak dikenal",
          "Memisahkan domain, logic murni, storage (std::fs), dan interface (main/args/println/eprintln)",
          "Menyebut minimal satu validasi dan pesan error yang ramah pengguna",
          "Menjelaskan pengujian logic di memori tanpa filesystem dan penanganan error I/O",
          "Menyebut kriteria penerimaan yang bisa diamati, termasuk exit code dan persistensi data",
        ],
        sampleAnswer:
          "Saya merancang CLI pencatat pengeluaran dengan perintah tambah <jumlah> <kategori>, daftar, dan total. Argumen di-parse menjadi enum Perintah; perintah tak dikenal atau jumlah yang bukan angka positif menghasilkan Err dengan pesan seperti \"jumlah harus bilangan bulat positif\". Domain berisi struct Pengeluaran, logic berisi fungsi murni tambah_pengeluaran, total_per_kategori, dan format_laporan, storage menangani baca/tulis berkas pengeluaran.csv dengan menangani NotFound sebagai data kosong, sedangkan main merangkai parse → muat → execute → simpan → laporkan dan menjadi error boundary yang mencetak galat ke stderr lalu keluar dengan kode 1. Logic diuji dengan data di memori: tambah lalu total, kategori kosong, dan format laporan, tanpa membuat berkas. Kriteria penerimaan: perintah valid keluar dengan kode 0 dan mencetak hasil; perintah tidak valid mencetak pesan di stderr dan keluar non-zero; data tetap ada setelah program dijalankan ulang; input aneh tidak menyebabkan panic; cargo test, cargo fmt, dan cargo clippy bersih.",
      },
      {
        id: "m13-mastery-1",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Exit code dan error boundary",
        prompt:
          "Program CLI gagal menulis berkas data karena direktori tidak dapat ditulis. Program mencetak pesan galat yang ramah ke stderr lalu berhenti dengan exit code 1. Mengapa perilaku ini penting?",
        xp: 30,
        options: [
          "Karena skrip dan alat lain dapat mendeteksi kegagalan dari exit code non-zero, pengguna mendapat pesan yang jelas, dan stdout tetap bersih untuk data",
          "Karena Rust mewajibkan setiap program mencetak ke stderr sebelum berhenti",
          "Karena exit code 1 membuat data otomatis tersimpan di lokasi lain",
          "Karena program yang keluar dengan kode 0 pasti selalu benar",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Exit code non-zero adalah kontrak dengan pemanggil; stderr memisahkan diagnostik dari data; pesan ramah membantu pengguna memperbaiki masalah.",
          "Tidak ada kewajiban bahasa seperti itu; ini praktik antarmuka CLI yang baik.",
          "Exit code tidak memindahkan data; ia hanya melaporkan status keluar.",
          "Exit code 0 hanya berarti program selesai tanpa melaporkan kegagalan; bisa saja ada bug logika.",
        ],
        explanation:
          "Error boundary yang konsisten — pesan ke stderr dan exit code non-zero — membuat kegagalan terlihat oleh pengguna maupun otomasi, tanpa mengotori stdout yang mungkin dipakai sebagai data.",
      },
      {
        id: "m13-mastery-2",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Pola slice dan parsing argumen",
        prompt: "Apa keluaran program ini?",
        xp: 30,
        language: "rust",
        code: `#[derive(Debug)]
enum Perintah {
    Tambah(String),
    Selesai(usize),
}

fn parse(args: &[&str]) -> Result<Perintah, String> {
    match args {
        ["tambah", sisa @ ..] if !sisa.is_empty() => Ok(Perintah::Tambah(sisa.join(" "))),
        ["selesai", nomor] => nomor
            .parse::<usize>()
            .map(Perintah::Selesai)
            .map_err(|_| String::from("nomor tidak valid")),
        _ => Err(String::from("perintah tidak valid")),
    }
}

fn main() {
    println!("{:?}", parse(&["tambah", "beli", "susu"]));
    println!("{:?}", parse(&["selesai", "x"]));
    println!("{:?}", parse(&["selesai", "3", "lagi"]));
}`,
        requireReason: true,
        options: [
          "Ok(Tambah(\"beli susu\"))\nErr(\"nomor tidak valid\")\nErr(\"perintah tidak valid\")",
          "Ok(Tambah(\"tambah beli susu\"))\nErr(\"nomor tidak valid\")\nOk(Selesai(3))",
          "Err(\"perintah tidak valid\")\nErr(\"nomor tidak valid\")\nErr(\"perintah tidak valid\")",
          "Gagal compile karena sisa @ .. tidak boleh dipakai di slice pattern",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Slice pattern [\"tambah\", sisa @ ..] mengikat sisa = [\"beli\", \"susu\"]; \"selesai\" dengan \"x\" gagal di-parse; tiga argumen tidak cocok dengan [\"selesai\", nomor] sehingga jatuh ke _.",
          "sisa hanya berisi argumen setelah \"tambah\", jadi hasilnya \"beli susu\"; dan tiga argumen tidak cocok dengan pola dua elemen.",
          "Argumen tambah dengan sisa tidak kosong cocok dengan arm pertama, dan tetap satu argumen.",
          "Binding @ .. pada slice pattern valid di Rust modern; ia mengikat sisa slice.",
        ],
        explanation:
          "Slice pattern mencocokkan bentuk slice: [\"tambah\", sisa @ ..] cocok bila elemen pertama \"tambah\" dan sisa adalah slice argumen berikutnya, lalu join(\" \") menggabungkannya. Hasilnya Ok(Tambah(\"beli susu\")); \"x\" gagal di-parse menjadi Err(\"nomor tidak valid\"); tiga argumen tidak cocok dengan pola dua elemen sehingga Err(\"perintah tidak valid\").",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan rencana atau hasil capstone CLI-mu: data model apa yang kamu pakai, bagaimana kamu memisahkan logic dari I/O, bagaimana error boundary bekerja, dan tes apa yang membuktikan logic inti benar. Sebutkan juga satu hal yang sengaja kamu tunda atau batasi pada versi pertama.",
      placeholder: "Tuliskan model data, arsitektur, penanganan error, pengujian, dan batasan capstone-mu...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m13.args-io",
        label: "stdout, stderr, dan exit code",
        activity: {
          id: "review-m13-args",
          kind: "quiz",
          stage: "review",
          title: "Review · stdout atau stderr?",
          prompt: "Program CLI berhasil memproses data dan mencetak hasilnya, lalu menemui peringatan yang tidak menghentikan proses. Ke mana peringatan itu sebaiknya ditulis?",
          xp: 6,
          options: [
            "Ke stdout bersama hasil, karena semuanya keluaran program",
            "Ke stderr agar stdout tetap berisi data bersih yang bisa dialihkan ke pipa atau berkas",
            "Tidak perlu ditulis sama sekali",
            "Ke berkas terpisah dan program harus panic",
          ],
          optionFeedback: [
            "Mencampur peringatan ke stdout bisa merusak data yang diproses pemanggil lain.",
            "Tepat. stderr untuk diagnostik termasuk peringatan; stdout untuk hasil normal.",
            "Peringatan yang tidak terlihat membuat pengguna tidak tahu ada potensi masalah.",
            "Peringatan bukan alasan untuk panic atau membuat berkas tak terduga.",
          ],
          correctIndex: 1,
          explanation:
            "stdout membawa data dan hasil normal; stderr membawa pesan diagnostik seperti error dan peringatan. Pemisahan ini penting saat stdout dialihkan ke berkas atau program lain.",
        },
      },
      {
        conceptId: "m13.architecture",
        label: "Pemisahan lapisan",
        activity: {
          id: "review-m13-arsitektur",
          kind: "quiz",
          stage: "review",
          title: "Review · Logic murni",
          prompt: "Manakah yang merupakan contoh fungsi logic murni untuk CLI catatan?",
          xp: 6,
          options: [
            "fn simpan_ke_berkas(path: &Path, daftar: &[Catatan]) -> Result<(), String> yang memanggil fs::write",
            "fn format_daftar(daftar: &[Catatan]) -> String yang hanya membaca slice dan mengembalikan teks",
            "fn main() yang membaca std::env::args() dan mencetak hasil",
            "fn baca_input() yang memanggil io::stdin().read_line",
          ],
          optionFeedback: [
            "Itu fungsi storage karena menyentuh filesystem.",
            "Tepat. Ia hanya bergantung pada parameter, tidak melakukan I/O, dan hasilnya deterministik sehingga mudah diuji.",
            "main adalah lapisan interface yang mengurus argumen dan pencetakan.",
            "Membaca stdin adalah I/O, bukan logic murni.",
          ],
          correctIndex: 1,
          explanation:
            "Fungsi logic murni hanya bergantung pada parameter dan tidak melakukan I/O. Dengan memisahkannya dari storage dan interface, fungsi itu bisa diuji dengan data di memori dan dipakai ulang.",
        },
      },
    ],
  }),
];
