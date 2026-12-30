import { lessonSchema, type Lesson } from "../../schema";

export const m12Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m12-engineering-praktik",
    moduleId: "M12",
    version: 1,
    order: 1,
    title: "Standar Penjaga: Debugging, Testing, dan Git",
    subtitle: "Debugging loop, membaca diagnostics, unit/integration/doc test, cargo fmt/clippy, dan Git dasar",
    estimatedMinutes: 55,
    objectives: [
      { id: "m12.debug", text: "Membedakan compile error, warning, runtime failure, dan logic bug serta menerapkan debugging loop." },
      { id: "m12.diagnostics", text: "Membaca diagnostics Rust: primary message, span, note, help, dan error code." },
      { id: "m12.tests", text: "Menulis unit test, integration test sederhana, dan doc test; memakai cargo test, cargo fmt, dan cargo clippy." },
      { id: "m12.git-review", text: "Menggunakan Git dasar untuk melacak perubahan dan menerapkan checklist review serta refactoring." },
    ],
    prerequisites: ["m8.question", "m9.module-tree", "m11.adapters"],
    story: {
      arcTitle: "The Guardian's Standard",
      panels: [
        {
          id: "m12-p1",
          title: "Ruang Interogasi",
          visual: "guardian",
          caption:
            "Di balik ruang sidang, Penjaga menemukan sebuah lonceng yang berbunyi sumbang. Ia tidak menebak-nebak. Ia membunyikannya lagi dengan cara sama, mencatat kapan suara aneh muncul, lalu mengurung satu bagian mekanisme untuk diperiksa.",
          alt: "Ilustrasi penjaga di bengkel bercahaya sedang membongkar lonceng di atas meja.",
          dialogue: [
            {
              speaker: "Penjaga",
              text: "Bug tidak diusir dengan tebakan. Reproduksi, isolasi, hipotesis, ubah satu hal, uji ulang. Ulangi sampai perilakunya bisa dijelaskan.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Kalau compiler sudah bilang error, apa yang perlu diisolasi?",
              side: "right",
            },
            {
              speaker: "Penjaga",
              text: "Baca error pertama, perbaiki, ulangi. Banyak error lain hanyalah bayangan dari error pertama.",
              side: "left",
            },
          ],
        },
        {
          id: "m12-p2",
          title: "Segel dan Catatan Perubahan",
          visual: "scroll",
          caption:
            "Setiap perbaikan dicap pada sebuah segel uji yang bisa diulang kapan saja, lalu dicatat dalam buku besar bernomor urut. Buku itu memungkinkan siapa pun melihat apa yang berubah, kapan, dan mengapa.",
          alt: "Ilustrasi segel lilin bercahaya dan buku besar terbuka dengan catatan berurutan.",
          dialogue: [
            {
              speaker: "Penjaga",
              text: "Tes adalah segel: ia tidak membuktikan tidak ada bug, tetapi mencegah bug yang sama kembali. Commit Git adalah catatan perubahan yang bisa ditinjau dan dikembalikan.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Jadi tes yang lulus bukan jaminan program benar?",
              side: "right",
            },
            {
              speaker: "Penjaga",
              text: "Ia hanya membuktikan perilaku yang kamu uji pada input yang kamu uji. Karena itu pikirkan kasus batas dan tulis ulang tes saat kebutuhan berubah.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Empat jenis masalah dan debugging loop",
          paragraphs: [
            "Tidak semua masalah sama. Compile error membuat kode tidak bisa menjadi program — misalnya tipe tidak cocok atau ownership dilanggar. Warning adalah peringatan saat kompilasi: kode tetap jalan, tetapi ada sesuatu yang mencurigakan seperti variabel tidak terpakai atau Result yang diabaikan. Runtime failure adalah program yang panic atau berhenti saat berjalan, misalnya indeks di luar batas. Logic bug adalah yang paling berbahaya: program berhasil dikompilasi dan berjalan tanpa panic, tetapi hasilnya salah untuk beberapa input.",
            "Debugging loop adalah kebiasaan sistematis: (1) reproduksi — temukan langkah terkecil yang menunjukkan masalah; (2) isolasi — sempitkan ke fungsi atau baris yang terlibat; (3) hipotesis — nyatakan dugaan penyebab yang bisa diuji; (4) ubah satu hal — jangan mengubah lima hal sekaligus; (5) uji ulang — pastikan perbaikan benar dan tidak merusak yang lain. Catat apa yang sudah dicoba agar tidak berputar di tempat.",
          ],
          code: {
            language: "rust",
            source: `// Bug logika halus: batas tidak konsisten.
// Spesifikasi: jumlahkan nilai yang >= ambang.
fn total_layak(nilai: &[i32], ambang: i32) -> i32 {
    let mut total = 0;
    for n in nilai {
        if *n > ambang {   // BUG: seharusnya >=
            total += n;
        }
    }
    total
}

fn main() {
    // Reproduksi dalam satu baris: ambang tepat tidak dihitung.
    println!("{}", total_layak(&[10, 20, 30], 20)); // 30, padahal 50
    // Setelah diperbaiki menjadi >=, hasilnya 50.
    // Tes regresi: assert_eq!(total_layak(&[10, 20, 30], 20), 50);
}`,
            caption: "Urutan proses: perbaiki compile error dulu, tangani warning dengan sadar, lalu kejar logic bug dengan tes.",
          },
        },
        {
          heading: "Membaca diagnostics Rust",
          paragraphs: [
            "Diagnostic Rust punya struktur yang konsisten. Baris pertama memuat tingkat (error atau warning), kode seperti E0308, dan ringkasan masalah. Di bawahnya ada span: potongan kode dengan tanda ^^^ yang menunjuk lokasi utama, sering disertai label yang menjelaskan apa yang diharapkan dan apa yang ditemukan. Bagian help atau note memberi saran perbaikan atau konteks tambahan seperti 'value moved here'.",
            "Kebiasaan yang efektif: baca error paling atas lebih dulu, pahami kalimatnya, lihat span utama, lalu coba saran help sebelum mengubah banyak hal. Untuk warning, jangan langsung menekan dengan allow: pahami dulu apakah itu menandakan bug (misalnya variabel penting yang tidak dipakai atau Result yang diabaikan). Jalankan cargo check berulang kali setelah tiap perbaikan kecil.",
          ],
          code: {
            language: "text",
            source: `error[E0308]: mismatched types
 --> src/main.rs:3:22
  |
3 |     let umur: u32 = "17";
  |               ---   ^^^^ expected \`u32\`, found \`&str\`
  |               |
  |               expected due to this
  |
help: parse the string into the expected type
  |
3 |     let umur: u32 = "17".parse().unwrap();
  |                       ++++++++++++++++`,
            caption: "Struktur diagnostic: tingkat + kode, span, label expected/found, dan saran help.",
          },
          callout: {
            tone: "tip",
            title: "Perbaiki error pertama dulu",
            body: "Satu kesalahan tipe atau kurung kurawal yang hilang bisa memunculkan banyak error turunan. Perbaiki yang paling atas, jalankan ulang cargo check, lalu lihat error berikutnya.",
          },
        },
        {
          heading: "Unit test, integration test, dan doc test",
          paragraphs: [
            "Tes di Rust adalah fungsi biasa dengan atribut #[test]. Di dalamnya kamu memakai assert!, assert_eq!, assert_ne!, dan #[should_panic] untuk memeriksa perilaku. Unit test diletakkan di module #[cfg(test)] di file yang sama dengan kode yang diuji sehingga bisa mengakses item privat; module itu hanya dikompilasi saat cargo test, bukan saat build biasa.",
            "Integration test berada di folder tests/ di akar package. Setiap file di sana adalah crate terpisah yang memakai library crate lewat antarmuka publiknya, sehingga cocok untuk menguji bagaimana bagian-bagian bekerja bersama dari sudut pandang pengguna. Doc test adalah contoh kode di komentar /// yang dijalankan cargo test; ia memastikan dokumentasi tetap benar. Perintah pendukung: cargo test menjalankan semua tes, cargo test nama_tes menyaring berdasarkan nama, cargo fmt merapikan format, dan cargo clippy -- -D warnings menjadikan lint sebagai error.",
          ],
          code: {
            language: "rust",
            source: `pub fn bagi_aman(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 {
        return Err(String::from("tidak bisa membagi dengan nol"));
    }
    Ok(a / b)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn membagi_bilangan_biasa() {
        assert_eq!(bagi_aman(10, 2), Ok(5));
    }

    #[test]
    fn pembagi_nol_menghasilkan_error() {
        assert_eq!(bagi_aman(10, 0), Err(String::from("tidak bisa membagi dengan nol")));
    }

    #[test]
    fn bilangan_negatif_ikut_terbagi() {
        assert_eq!(bagi_aman(-9, 3), Ok(-3));
        assert_ne!(bagi_aman(9, 3), Ok(-3));
    }
}

fn main() {
    println!("{:?}", bagi_aman(10, 2)); // Ok(5)
}`,
            caption: "Unit test berada di modul #[cfg(test)] dan dapat memanggil kode privat lewat use super::*.",
          },
        },
        {
          heading: "Git dasar dan code review",
          paragraphs: [
            "Git mencatat riwayat perubahan proyek. Alur dasarnya: git status melihat file yang berubah, git diff melihat isi perubahan sebelum di-commit, git add <file> memilih perubahan yang masuk ke commit berikutnya, git commit -m \"pesan\" menyimpan snapshot, dan git log melihat riwayat. Branch memungkinkan kamu mengerjakan fitur tanpa mengganggu garis utama: git switch -c fitur/nama, lalu git switch main dan git merge fitur/nama setelah selesai. Commit yang baik kecil dan fokus pada satu perubahan yang bisa dijelaskan.",
            "Code review adalah memeriksa perubahan sebelum dianggap selesai. Checklist praktis: apakah nama menjelaskan maksud? apakah ada kasus batas yang belum diuji (kosong, nol, negatif, batas atas)? apakah ada clone atau alokasi yang tidak perlu? apakah error ditangani atau di-unwrap tanpa alasan? apakah ada tes yang gagal bila logika dirusak? saat refactoring, jaga tes tetap hijau dan ubah dalam langkah kecil. git diff adalah alat review pertama sebelum commit.",
          ],
          code: {
            language: "bash",
            source: `git status
git diff
git add src/lib.rs tests/bagi.rs
git commit -m "Tambah validasi pembagi nol pada bagi_aman"
git log --oneline -5

# branch untuk fitur
git switch -c fitur/laporan
# ... kerjakan dan commit ...
git switch main
git merge fitur/laporan`,
            caption: "Alur Git harian: status, diff, add, commit, log, dan branch sederhana.",
          },
          callout: {
            tone: "warning",
            title: "Tes lulus bukan bukti bebas bug",
            body: "Tes hanya memeriksa perilaku yang kamu tuliskan pada input yang kamu pilih. Spesifikasi yang salah, kasus batas yang tidak diuji, atau integrasi antar-bagian tetap bisa rusak meski semua tes hijau. Karena itu review kode dan pemikiran tentang kasus batas tetap wajib.",
          },
        },
      ],
      glossary: [
        { term: "Compile error", definition: "Kesalahan yang membuat kode tidak bisa dikompilasi menjadi program." },
        { term: "Warning", definition: "Peringatan compiler bahwa ada kode mencurigakan; program tetap bisa dibuat." },
        { term: "Runtime failure", definition: "Kegagalan saat program berjalan, misalnya panic karena indeks di luar batas." },
        { term: "Logic bug", definition: "Program berjalan tanpa panic tetapi menghasilkan perilaku atau nilai yang salah." },
        { term: "Debugging loop", definition: "Siklus reproduce, isolate, hypothesize, change one thing, retest." },
        { term: "Diagnostic", definition: "Pesan terstruktur dari compiler berisi tingkat, kode, span, label, dan help." },
        { term: "Span", definition: "Lokasi di kode sumber yang ditunjuk diagnostic, sering ditandai ^^^." },
        { term: "Error code", definition: "Kode seperti E0308 yang merujuk penjelasan detail di dokumentasi compiler." },
        { term: "Unit test", definition: "Tes di modul #[cfg(test)] pada file yang sama untuk menguji fungsi atau module secara terisolasi." },
        { term: "Integration test", definition: "Tes di folder tests/ yang menggunakan library crate lewat API publiknya." },
        { term: "Doc test", definition: "Contoh kode di komentar dokumentasi yang dijalankan oleh cargo test." },
        { term: "Assertion", definition: "Pernyataan pemeriksaan seperti assert!, assert_eq!, assert_ne! yang membuat tes gagal bila salah." },
        { term: "cargo test", definition: "Perintah untuk mengompilasi dan menjalankan unit test, integration test, dan doc test." },
        { term: "cargo fmt", definition: "Perintah untuk memformat kode sesuai gaya standar Rust." },
        { term: "cargo clippy", definition: "Linter Rust yang memberi saran perbaikan idiomatik dan potensi bug." },
        { term: "Test regresi", definition: "Tes yang ditambahkan setelah bug diperbaiki agar bug yang sama tidak kembali." },
        { term: "Commit", definition: "Snapshot perubahan yang tercatat di Git beserta pesan penjelasnya." },
        { term: "git diff", definition: "Perintah untuk melihat perbedaan perubahan sebelum di-stage atau di-commit." },
      ],
    },
    workedExample: {
      title: "Bug hunt: persentase kelulusan",
      problem:
        "Fungsi persentase_lulus(nilai: &[u32], kkm: u32) -> Option<u32> seharusnya mengembalikan persentase bulat nilai yang >= kkm, atau None bila daftar kosong. Versi awal ditulis terburu-buru: memakai > bukan >=, dan mengembalikan Some(0) untuk daftar kosong. Kael menulis tes lebih dulu, melihat kegagalannya, lalu memperbaiki satu hal demi satu hal.",
      steps: [
        {
          subgoal: "Tulis tes yang mengungkap bug sebelum mengubah kode",
          explanation:
            "Tes kasus normal, kasus batas (nilai tepat sama dengan kkm), dan kasus invalid/kosong. Tes batas dan tes kosong sengaja dibuat gagal oleh implementasi awal.",
          code: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn kasus_normal() {
        assert_eq!(persentase_lulus(&[60, 70, 80, 90], 70), Some(75));
    }

    #[test]
    fn kasus_batas_nilai_sama_dengan_kkm_dihitung() {
        assert_eq!(persentase_lulus(&[70, 70], 70), Some(100));
    }

    #[test]
    fn kasus_kosong_menghasilkan_none() {
        assert_eq!(persentase_lulus(&[], 70), None);
    }

    #[test]
    fn tidak_ada_yang_lulus() {
        assert_eq!(persentase_lulus(&[10, 20], 70), Some(0));
    }
}`,
        },
        {
          subgoal: "Isolasi bug dan ubah satu hal",
          explanation:
            "Dua tes gagal: kasus_batas (karena >) dan kasus_kosong (karena len() = 0 dan fungsi mengembalikan Some(0) sebelum membagi). Perbaikan pertama: ganti > menjadi >=. Perbaikan kedua: kembalikan None bila slice kosong sebelum menghitung. Fungsi pembantu hitung_lulus dipisah agar mudah diuji dan dibaca.",
          code: `fn hitung_lulus(nilai: &[u32], kkm: u32) -> usize {
    nilai.iter().filter(|n| **n >= kkm).count()
}

fn persentase_lulus(nilai: &[u32], kkm: u32) -> Option<u32> {
    if nilai.is_empty() {
        return None;
    }
    let lulus = hitung_lulus(nilai, kkm);
    Some((lulus as u32 * 100) / nilai.len() as u32)
}`,
        },
        {
          subgoal: "Verifikasi ulang, rapikan, dan cek dengan clippy",
          explanation:
            "Semua tes kini hijau. Kael menjalankan cargo fmt dan cargo clippy -- -D warnings, lalu menambahkan tes regresi untuk bug yang baru diperbaiki. Ia juga mencatat di pesan commit mengapa tes batas dan kasus kosong ditambahkan.",
          code: `fn main() {
    println!("{:?}", persentase_lulus(&[60, 70, 80, 90], 70)); // Some(75)
    println!("{:?}", persentase_lulus(&[70, 70], 70));         // Some(100)
    println!("{:?}", persentase_lulus(&[], 70));               // None
}

// Di terminal:
// cargo fmt
// cargo test
// cargo clippy -- -D warnings
// git add src/main.rs
// git commit -m "Perbaiki hitung lulus: >=, kasus kosong, tes regresi"`,
        },
      ],
      pitfall: {
        title: "Mengubah tiga hal sebelum menjalankan ulang tes",
        explanation:
          "Jika kamu mengganti operator, menambah early return, dan mengubah tanda fungsi sekaligus, lalu tes tetap gagal, kamu tidak tahu perubahan mana yang salah. Ubah satu hal, jalankan tes, catat hasilnya. Kecepatan debugging datang dari langkah kecil yang terverifikasi, bukan dari menebak banyak sekaligus.",
      },
    },
    activities: [
      {
        id: "m12-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: apa itu logic bug?",
        prompt: "Manakah yang paling tepat menggambarkan logic bug?",
        xp: 0,
        options: [
          "Program berhasil dikompilasi dan berjalan tanpa panic, tetapi memberikan hasil yang salah untuk sebagian input",
          "Program gagal dikompilasi karena tipe tidak cocok",
          "Program panic saat mengakses indeks di luar array",
          "Compiler mengeluarkan peringatan variabel tidak terpakai",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Logic bug lolos dari compiler dan tidak selalu memicu panic; hanya tes dan penalaran yang menangkapnya.",
          "Itu compile error.",
          "Itu runtime failure.",
          "Itu warning, bukan logic bug.",
        ],
        explanation:
          "Logic bug adalah kesalahan perilaku: program valid secara sintaks dan tipe, berjalan tanpa panic, tetapi hasilnya tidak sesuai spesifikasi.",
      },
      {
        id: "m12-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: runtime failure pada slice kosong",
        prompt: "Apa yang terjadi saat program ini dijalankan?",
        xp: 10,
        language: "rust",
        code: `fn ratakan(nilai: &[i32]) -> i32 {
    let mut total = 0;
    for i in 0..nilai.len() {
        total += nilai[i];
    }
    total / nilai.len() as i32
}

fn main() {
    let kosong: Vec<i32> = Vec::new();
    println!("{}", ratakan(&kosong));
}`,
        requireReason: true,
        options: [
          "Mencetak 0",
          "Panic saat program berjalan karena pembagian dengan nol (nilai.len() adalah 0)",
          "Gagal compile karena Vec tidak bisa dipinjam sebagai slice",
          "Mencetak NaN",
        ],
        correctIndex: 1,
        optionFeedback: [
          "total bernilai 0, tetapi total / 0 tetap pembagian dengan nol, bukan 0.",
          "Tepat. Program lolos kompilasi, tetapi di runtime pembagian integer dengan nol memicu panic (attempt to divide by zero).",
          "&Vec<i32> otomatis di-deref menjadi &[i32] saat dipanggil; kode ini valid secara tipe.",
          "NaN hanya muncul pada floating point 0.0/0.0; di sini integer division dan Rust panic.",
        ],
        explanation:
          "Ini runtime failure, bukan compile error. Loop tidak berjalan untuk slice kosong, total tetap 0, lalu total / 0 panic. Perbaikannya: kembalikan Option<i32> dan periksa nilai.is_empty().",
      },
      {
        id: "m12-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Membaca diagnostik borrow of moved value",
        prompt: `Perhatikan diagnostik ini:

error[E0382]: borrow of moved value: \`nama\`
 --> src/main.rs:5:20
  |
3 |     let dipegang = ambil(nama);
  |                           ---- value moved here
...
5 |     println!("{}", nama);
  |                    ^^^^ value borrowed here after move

Apa arti diagnostik ini dan perbaikan mana yang paling tepat?`,
        xp: 12,
        options: [
          "nama dipindahkan ke fungsi ambil pada baris 3 sehingga tidak bisa dipakai lagi; jika ambil hanya membaca, ubah parameternya menjadi &str dan panggil ambil(&nama)",
          "nama dihapus oleh compiler karena tidak diberi pub",
          "Fungsi println! rusak dan harus diganti dengan format!",
          "Program panic karena nama kosong saat dijalankan",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Span 'value moved here' menunjukkan kepemilikan berpindah ke ambil; meminjamkan dengan &nama atau mengembalikan nilai adalah perbaikan yang sesuai.",
          "pub mengatur visibilitas antar-module, bukan penyebab error ini.",
          "println! tidak bersalah; ia hanya titik di mana nama dipakai setelah dipindahkan.",
          "Ini compile error (E0382), program tidak pernah berjalan.",
        ],
        explanation:
          "E0382 terjadi saat nilai dipindahkan (move) lalu masih dipakai. Jika fungsi tidak butuh kepemilikan, ubah signature menjadi fn ambil(nama: &str) dan panggil ambil(&nama); jika fungsi memang harus memiliki, jangan pakai nama setelahnya atau clone bila dua pemilik benar-benar diperlukan.",
      },
      {
        id: "m12-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: perbaiki bug batas pada hitung_lulus",
        prompt:
          "Fungsi hitung_lulus(nilai: &[u32], kkm: u32) -> usize seharusnya menghitung banyak nilai yang lebih besar atau sama dengan kkm, dan mengembalikan 0 untuk slice kosong. Versi sekarang punya dua bug: melewati elemen pertama (dan panic pada slice kosong) serta memakai > alih-alih >=. Perbaiki fungsi sehingga semua kasus benar, termasuk slice kosong dan nilai yang tepat sama dengan kkm.",
        xp: 15,
        starterCode: `fn hitung_lulus(nilai: &[u32], kkm: u32) -> usize {
    let mut jumlah = 0;
    for n in &nilai[1..] {
        if *n > kkm {
            jumlah += 1;
        }
    }
    jumlah
}`,
        publicExamples: [
          "hitung_lulus(&[60, 70, 50], 60) == 2",
          "hitung_lulus(&[], 60) == 0",
          "hitung_lulus(&[60], 60) == 1",
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(hitung_lulus(&[60, 70, 50], 60), 2);
}

#[test]
fn case_2() {
    assert_eq!(hitung_lulus(&[], 60), 0);
}

#[test]
fn case_3() {
    assert_eq!(hitung_lulus(&[60], 60), 1);
    assert_eq!(hitung_lulus(&[59], 60), 0);
}

#[test]
fn case_4() {
    assert_eq!(hitung_lulus(&[100, 100, 100], 100), 3);
    assert_eq!(hitung_lulus(&[70, 70, 70], 70), 3);
    assert_eq!(hitung_lulus(&[69, 70, 71], 70), 2);
}

#[test]
fn case_5() {
    assert_eq!(hitung_lulus(&[0, 1, 2], 1), 2);
    assert_eq!(hitung_lulus(&[u32::MAX], u32::MAX), 1);
    assert_eq!(hitung_lulus(&[u32::MAX], 0), 1);
}`,
        hints: [
          "Iterasi seluruh slice tanpa melewati elemen pertama: for n in nilai { ... }.",
          "Ganti kondisi menjadi *n >= kkm agar nilai yang tepat sama dengan kkm dihitung.",
          "Dengan perbaikan itu, slice kosong otomatis menghasilkan 0 tanpa panic.",
        ],
        workedSolution: `fn hitung_lulus(nilai: &[u32], kkm: u32) -> usize {
    let mut jumlah = 0;
    for n in nilai {
        if *n >= kkm {
            jumlah += 1;
        }
    }
    jumlah
}`,
      },
      {
        id: "m12-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Perintah quality gate sebelum commit",
        prompt:
          "Sebelum membuat commit, kamu ingin merapikan format kode dan menjalankan lint Rust dengan ketat sehingga setiap peringatan clippy dianggap gagal. Pasangan perintah yang tepat adalah...",
        xp: 12,
        options: [
          "cargo fmt dan cargo clippy -- -D warnings",
          "cargo build dan cargo run",
          "cargo doc dan cargo new",
          "cargo fmt dan cargo update",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. cargo fmt memformat kode, dan cargo clippy -- -D warnings memperlakukan semua warning clippy sebagai error.",
          "cargo build hanya mengompilasi dan cargo run menjalankan program; keduanya tidak memformat atau melint.",
          "cargo doc membangun dokumentasi dan cargo new membuat package baru.",
          "cargo update memperbarui dependency di Cargo.lock, bukan lint.",
        ],
        explanation:
          "cargo fmt merapikan format sesuai standar; cargo clippy -- -D warnings menjalankan linter dan mengubah peringatan menjadi kegagalan. Keduanya adalah quality gate umum sebelum commit.",
      },
      {
        id: "m12-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: jumlahkan nilai unik yang valid",
        prompt:
          "Fungsi jumlah_unik_valid(data: &[i32]) -> i32 seharusnya menjumlahkan setiap nilai positif (>= 1) tepat satu kali meskipun nilai itu muncul berulang, dan mengabaikan nol serta nilai negatif. Versi sekarang masih salah: ia menjumlahkan semua elemen. Perbaiki fungsi sehingga memenuhi spesifikasi. Jangan mengubah signature.",
        xp: 30,
        starterCode: `fn jumlah_unik_valid(data: &[i32]) -> i32 {
    // Versi salah: menjumlahkan semua elemen.
    data.iter().sum()
}`,
        publicExamples: [
          "jumlah_unik_valid(&[5, 3, 5, -2, 0, 3]) == 8",
          "jumlah_unik_valid(&[]) == 0",
          "jumlah_unik_valid(&[-1, -2, 0]) == 0",
          "jumlah_unik_valid(&[7]) == 7",
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(jumlah_unik_valid(&[5, 3, 5, -2, 0, 3]), 8);
}

#[test]
fn case_2() {
    assert_eq!(jumlah_unik_valid(&[]), 0);
    assert_eq!(jumlah_unik_valid(&[-1, -2, 0]), 0);
}

#[test]
fn case_3() {
    assert_eq!(jumlah_unik_valid(&[7]), 7);
    assert_eq!(jumlah_unik_valid(&[1, 1, 1, 1]), 1);
    assert_eq!(jumlah_unik_valid(&[0, 0, 0]), 0);
}

#[test]
fn case_4() {
    assert_eq!(jumlah_unik_valid(&[1, 2, 3, 2, 1, 4]), 10);
    assert_eq!(jumlah_unik_valid(&[4, -4, 4, -4, 9]), 13);
}

#[test]
fn case_5() {
    assert_eq!(jumlah_unik_valid(&[100, 100, 1, 1, 2, 2]), 103);
}`,
        hints: [
          "Saring dulu nilai yang positif; gunakan Vec<i32> terlihat untuk mencatat nilai yang sudah dijumlahkan.",
          "Untuk setiap &n dalam data: jika n > 0 dan !terlihat.contains(&n), dorong n ke terlihat dan tambahkan ke total.",
          "Alternatifnya gunakan HashSet, tetapi Vec dengan contains sudah cukup untuk latihan ini.",
        ],
        workedSolution: `fn jumlah_unik_valid(data: &[i32]) -> i32 {
    let mut terlihat: Vec<i32> = Vec::new();
    let mut total = 0;
    for &n in data {
        if n > 0 && !terlihat.contains(&n) {
            terlihat.push(n);
            total += n;
        }
    }
    total
}`,
      },
      {
        id: "m12-make-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: debugging log dan batas bukti tes",
        prompt:
          "Tuliskan debugging log singkat untuk bug pada hitung_lulus (melewati elemen pertama dan memakai > alih-alih >=): sebutkan langkah reproduce, isolasi, hipotesis, perubahan satu hal, dan retest. Lalu jelaskan tes regresi yang kamu tambahkan, dan satu hal yang TIDAK dibuktikan oleh tes yang lulus.",
        xp: 20,
        minLength: 60,
        placeholder: "Tuliskan langkah debugging, tes regresi, dan batas bukti dari tes...",
        checklist: [
          "Menyebut langkah reproduksi dengan input konkret yang menunjukkan bug",
          "Menyebut isolasi ke fungsi/baris yang terlibat",
          "Menyatakan hipotesis dan perubahan satu hal pada satu waktu (mis. ganti > menjadi >= lebih dulu)",
          "Menyebut tes regresi untuk kasus batas kkm dan slice kosong",
          "Menyatakan bahwa tes yang lulus hanya membuktikan perilaku yang diuji pada input yang diuji, bukan bebas bug menyeluruh",
        ],
        sampleAnswer:
          "Saya mulai dengan mereproduksi bug memakai hitung_lulus(&[60, 70, 50], 60): hasilnya 1 padahal seharusnya 2, dan hitung_lulus(&[], 60) malah panic. Saya mengisolasi masalah ke fungsi hitung_lulus dan melihat dua penyebab: loop dimulai dari &nilai[1..] sehingga elemen pertama terlewat dan slice kosong panic, lalu kondisi *n > kkm tidak menghitung nilai yang sama dengan kkm. Hipotesis saya: mengganti loop menjadi for n in nilai dan operator menjadi >= akan memperbaiki keduanya. Saya mengubah satu hal dulu (operator >=), menguji ulang, lalu memperbaiki rentang loop, dan menguji ulang lagi. Saya menambahkan tes regresi untuk nilai tepat sama dengan kkm, slice kosong, dan slice satu elemen. Tes yang lulus tetap tidak membuktikan program bebas bug: ia hanya membuktikan perilaku yang saya tulis pada input yang saya pilih; input lain, spesifikasi yang keliru, atau integrasi dengan kode lain masih bisa bermasalah.",
      },
      {
        id: "m12-mastery-1",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Batas bukti tes",
        prompt:
          "Semua unit test dan integration test lulus di mesinmu. Pernyataan mana yang PALING tepat?",
        xp: 30,
        options: [
          "Program pasti bebas bug karena semua tes lulus",
          "Tes membuktikan perilaku yang diuji pada input yang dipilih; kasus batas yang belum diuji, spesifikasi yang salah, dan masalah integrasi masih mungkin terjadi",
          "Integration test tidak diperlukan bila unit test sudah lulus semua",
          "Lulus tes berarti tidak perlu code review atau clippy",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Tes hanya mencakup skenario yang ditulis; ia tidak membuktikan ketiadaan bug di semua kemungkinan input.",
          "Tepat. Tes adalah bukti terbatas; pikirkan kasus batas, tinjau perubahan, dan pertanyakan spesifikasi.",
          "Unit test menguji bagian terisolasi; integration test memeriksa kerja sama antar-bagian lewat API publik.",
          "Review manusia dan lint menangkap hal berbeda: keterbacaan, desain, dan pola berisiko.",
        ],
        explanation:
          "Tes yang lulus adalah bukti terbatas untuk perilaku yang diuji. Ia mencegah regresi dan mendokumentasikan perilaku, tetapi bukan jaminan bebas bug; kombinasi tes, review, lint, dan penalaran tentang kasus batas tetap diperlukan.",
      },
      {
        id: "m12-mastery-2",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Pembulatan integer dan logic bug",
        prompt: "Apa keluaran program ini dan jenis masalah apa yang ditunjukkannya?",
        xp: 30,
        language: "rust",
        code: `fn rata_rata(a: i32, b: i32) -> i32 {
    (a + b) / 2
}

fn main() {
    let data = [2, 3, 4, 5];
    let mut total = 0;
    for n in data {
        total += n;
    }
    println!("{}", total / data.len() as i32);
    println!("{}", rata_rata(1, 2));
}`,
        requireReason: true,
        options: [
          "Mencetak 3 lalu 1 — bukan panic maupun compile error, tetapi pembagian integer dapat menjadi logic bug",
          "Mencetak 3.5 lalu 1.5 karena pembagian menghasilkan floating point",
          "Panic saat program berjalan karena pembagian tidak menghasilkan bilangan bulat",
          "Gagal compile karena rata_rata tidak mengembalikan f64",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. 14 / 4 = 3 dan 3 / 2 = 1 karena pembagian integer memotong bagian pecahan; secara tipe valid dan tidak panic, tetapi bisa salah menurut kebutuhan.",
          "total dan data.len() bertipe integer; pembagian integer tidak menghasilkan pecahan.",
          "Pembagian integer tidak panic di sini; hasilnya dipotong ke bawah.",
          "Fungsi mengembalikan i32 dan itu sesuai signature-nya; tidak ada error tipe.",
        ],
        explanation:
          "Program berjalan tanpa panic dan mencetak 3 lalu 1. Pembagian integer membuang sisa, sehingga rata-rata 3,5 menjadi 3 dan 1,5 menjadi 1. Jika spesifikasi meminta pecahan, ini logic bug yang tidak akan ditangkap compiler; gunakan f64 dan tes dengan nilai yang menghasilkan pecahan.",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan satu bug yang pernah kamu perbaiki (atau bug hitung_lulus) dengan mengikuti debugging loop. Tuliskan bagaimana kamu mereproduksi dan mengisolasi bug, hipotesis yang kamu uji, tes regresi yang ditambahkan, dan mengapa menjalankan cargo fmt, clippy, dan tes tetap bukan jaminan program bebas bug.",
      placeholder: "Tuliskan langkah debugging, tes regresi, dan alasan mengapa tes tidak membuktikan segalanya...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m12.debug",
        label: "Debugging loop",
        activity: {
          id: "review-m12-debugging",
          kind: "quiz",
          stage: "review",
          title: "Review · Urutan debugging",
          prompt: "Dalam debugging loop, apa langkah yang tepat setelah merumuskan hipotesis?",
          xp: 6,
          options: [
            "Mengubah semua bagian yang mencurigakan sekaligus agar cepat selesai",
            "Mengubah satu hal yang menguji hipotesis lalu menguji ulang",
            "Menambahkan allow(warnings) agar compiler diam",
            "Menghapus tes yang gagal",
          ],
          optionFeedback: [
            "Mengubah banyak hal sekaligus membuatmu tidak tahu mana yang memperbaiki atau merusak.",
            "Tepat. Satu perubahan yang menguji hipotesis lalu retest memberi informasi yang jelas.",
            "Menyembunyikan peringatan tidak memperbaiki penyebab bug.",
            "Menghapus tes yang gagal menghilangkan bukti masalah, bukan menyelesaikannya.",
          ],
          correctIndex: 1,
          explanation:
            "Debugging loop: reproduce, isolate, hypothesize, change one thing, retest. Perubahan satu hal pada satu waktu membuat hasil pengujian bisa ditafsirkan.",
        },
      },
      {
        conceptId: "m12.tests",
        label: "Unit test dan cargo",
        activity: {
          id: "review-m12-tests",
          kind: "quiz",
          stage: "review",
          title: "Review · Menempatkan unit test",
          prompt: "Di mana unit test Rust biasanya diletakkan agar dapat mengakses item privat dari kode yang diuji?",
          xp: 6,
          options: [
            "Di folder tests/ pada akar package",
            "Di module #[cfg(test)] dalam file yang sama dengan kode yang diuji",
            "Di file Cargo.toml bagian [tests]",
            "Di komentar dokumentasi dengan awalan ///",
          ],
          optionFeedback: [
            "Folder tests/ berisi integration test yang hanya bisa mengakses API publik library crate.",
            "Tepat. Module #[cfg(test)] adalah anak module sehingga bisa mengakses item privat lewat use super::* dan tidak ikut dikompilasi saat build biasa.",
            "Cargo.toml tidak berisi kode tes.",
            "Komentar /// adalah doc test; berguna untuk dokumentasi tetapi bukan unit test yang mengakses privat secara langsung.",
          ],
          correctIndex: 1,
          explanation:
            "Unit test diletakkan di module #[cfg(test)] di file yang sama. Karena module anak dapat melihat item privat induknya, unit test bisa menguji detail internal.",
        },
      },
    ],
  }),
];
