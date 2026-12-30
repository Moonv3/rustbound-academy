import { lessonSchema, type Lesson } from "../../schema";

export const m8Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m8-option-result",
    moduleId: "M8",
    version: 1,
    order: 1,
    title: "Penjaga Kegagalan: Option, Result, dan ?",
    subtitle: "Membedakan panic dan error yang bisa dipulihkan, mempropagasi kegagalan dengan jujur",
    estimatedMinutes: 55,
    objectives: [
      { id: "m8.option", text: "Menggunakan Option<T> untuk nilai yang mungkin tidak ada." },
      { id: "m8.result", text: "Menggunakan Result<T, E> untuk operasi yang dapat gagal dan membedakan panic dari error yang dapat dipulihkan." },
      { id: "m8.question", text: "Mempropagasi error dengan operator ? dan memberi pesan error yang ramah." },
      { id: "m8.no-unwrap", text: "Menghindari unwrap/expect pada input eksternal tanpa alasan yang jelas." },
    ],
    prerequisites: ["m6.enum-match", "m7.vec", "m4.functions"],
    story: {
      arcTitle: "The Error Guardian",
      panels: [
        {
          id: "m8-p1",
          title: "Mercusuar Penjaga Galat",
          visual: "lighthouse",
          caption:
            "Di tebing berkabut berdiri mercusuar tua. Penjaganya tidak pernah berkata 'pasti aman'. Untuk setiap pintu ia menyiapkan dua label: BERHASIL atau GAGAL BESERTA ALASANNYA, sehingga kapal selalu tahu ke mana harus berlabuh.",
          alt: "Ilustrasi mercusuar bercahaya di tebing dengan kapal-kapal kecil menunggu sinyal.",
          dialogue: [
            {
              speaker: "Penjaga Galat",
              text: "Ketika sesuatu bisa gagal karena dunia luar — input salah, berkas hilang — jangan berteriak lalu jatuh. Kembalikan kegagalan itu sebagai nilai.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Berteriak maksudnya panic!?",
              side: "right",
            },
            {
              speaker: "Penjaga Galat",
              text: "Ya. Panic untuk hal yang seharusnya mustahil terjadi. Result untuk hal yang wajar terjadi dan harus ditangani.",
              side: "left",
            },
          ],
        },
        {
          id: "m8-p2",
          title: "Lonceng Tanda Tanya",
          visual: "guardian",
          caption:
            "Sebuah lonceng berbentuk tanda tanya tergantung di tangga. Saat penjaga muda menemui jalan buntu, ia membunyikannya: urusan diteruskan ke penjaga di lantai atas, bukan dihilangkan.",
          alt: "Ilustrasi lonceng tanda tanya bercahaya di tangga batu mercusuar.",
          dialogue: [
            {
              speaker: "Kael",
              text: "Lonceng ini meneruskan masalah ke pemanggil?",
              side: "right",
            },
            {
              speaker: "Penjaga Galat",
              text: "Tepat. Tanda tanya tidak menghapus error. Ia mengembalikannya lebih awal agar ditangani di tempat yang lebih tahu caranya.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Panic vs error yang bisa dipulihkan",
          paragraphs: [
            "Panic adalah kegagalan yang tidak bisa dilanjutkan: program menghentikan eksekusi saat itu juga (kecuali ada yang menangkapnya). panic! dipakai untuk bug atau pelanggaran invariant — hal yang seharusnya tidak pernah terjadi bila kode ditulis benar, misalnya indeks array yang jelas di luar batas karena logika salah.",
            "Sebaliknya, banyak kegagalan adalah bagian normal dari dunia nyata: pengguna mengetik huruf di kolom angka, berkas tidak ditemukan, koneksi putus. Untuk kasus seperti ini Rust memakai nilai Result<T, E> yang memaksa pemanggil memutuskan apa yang harus dilakukan. Program tidak berhenti mendadak; kegagalan menjadi data yang bisa dilaporkan dengan ramah.",
          ],
          code: {
            language: "rust",
            source: `fn main() {
    // Ini kegagalan yang wajar: pengguna bisa salah ketik.
    let masukan = "delapan";
    match masukan.parse::<i32>() {
        Ok(angka) => println!("angka: {}", angka),
        Err(_) => println!("Masukkan bilangan bulat yang valid, ya."),
    }

    // Ini bug pemrogram: indeks 99 pada array 3 elemen.
    // let data = [1, 2, 3];
    // println!("{}", data[99]); // panic saat program berjalan

    // panic! eksplisit untuk invariant yang dilanggar.
    // if data.is_empty() { panic!("data tidak boleh kosong di titik ini"); }
}`,
            caption: "parse mengembalikan Result dan ditangani; panic disiapkan untuk bug/invariant.",
          },
        },
        {
          heading: "Option<T>: mungkin ada, mungkin tidak",
          paragraphs: [
            "Option<T> punya dua varian: Some(nilai) bila nilai ada, dan None bila tidak ada. Ia dipakai ketika ketiadaan adalah hal yang wajar dan bukan error: mencari kunci di HashMap, mencari elemen Vec dengan get, atau mencari karakter dengan chars().next().",
            "Kamu bisa membongkar Option dengan match atau if let. Untuk operasi umum tersedia method: unwrap_or(nilai_cadangan) mengambil isi atau memakai cadangan, map(f) mengubah isi Some tanpa menyentuh None, dan is_some()/is_none() untuk memeriksa. unwrap() dan expect() mengambil isi tetapi panic saat None — hindari pada data dari luar.",
          ],
          code: {
            language: "rust",
            source: `use std::collections::HashMap;

fn main() {
    let stok = vec!["pedang", "perisai"];
    let ketiga = stok.get(2); // Option<&&str>
    println!("{:?}", ketiga); // None

    match ketiga {
        Some(nama) => println!("ada {}", nama),
        None => println!("tidak ada item di indeks itu"),
    }

    let pilihan = ketiga.unwrap_or(&"tidak tersedia");
    println!("{}", pilihan); // tidak tersedia

    let mut harga: HashMap<&str, u32> = HashMap::new();
    harga.insert("pedang", 100);
    let harga_pedang = harga.get("pedang").map(|h| h * 2);
    println!("{:?}", harga_pedang); // Some(200)
    println!("{}", harga.get("kapak").copied().unwrap_or(0)); // 0
}`,
            caption: "Option ditangani dengan match, unwrap_or, atau map tanpa panic.",
          },
        },
        {
          heading: "Result<T, E>: berhasil atau gagal dengan alasan",
          paragraphs: [
            "Result<T, E> punya dua varian: Ok(nilai) untuk keberhasilan dan Err(error) untuk kegagalan. Berbeda dari Option, varian Err membawa informasi tentang apa yang salah. Tipe error bisa berupa tipe standar seperti std::num::ParseIntError, atau tipe buatanmu sendiri — sering berupa enum — agar pemanggil bisa membedakan jenis kegagalan.",
            "Saat memanggil fungsi yang mengembalikan Result, kamu harus menanganinya: match untuk bercabang, atau method seperti map_err untuk menerjemahkan error, unwrap_or_else untuk cadangan, dan is_ok/is_err untuk pemeriksaan. Kamu tidak bisa diam-diam mengabaikan Result tanpa peringatan dari compiler.",
          ],
          code: {
            language: "rust",
            source: `#[derive(Debug, PartialEq)]
enum GalatNilai {
    Kosong,
    BukanAngka,
    TerlaluBesar,
}

fn parse_nilai(teks: &str) -> Result<i32, GalatNilai> {
    let bersih = teks.trim();
    if bersih.is_empty() {
        return Err(GalatNilai::Kosong);
    }
    let angka = bersih.parse::<i32>().map_err(|_| GalatNilai::BukanAngka)?;
    if angka > 100 {
        return Err(GalatNilai::TerlaluBesar);
    }
    Ok(angka)
}

fn main() {
    for masukan in ["42", "", "abc", "500"] {
        match parse_nilai(masukan) {
            Ok(n) => println!("{} -> ok {}", masukan, n),
            Err(GalatNilai::Kosong) => println!("{} -> kosong", masukan),
            Err(GalatNilai::BukanAngka) => println!("{} -> bukan angka", masukan),
            Err(GalatNilai::TerlaluBesar) => println!("{} -> terlalu besar", masukan),
        }
    }
}`,
            caption: "Enum error khusus membuat setiap jenis kegagalan bisa dibedakan dan diberi pesan ramah.",
          },
        },
        {
          heading: "Operator ?: teruskan kegagalan ke pemanggil",
          paragraphs: [
            "Menulis match di setiap langkah cepat melelahkan. Operator ? dipasang setelah ekspresi Result (atau Option). Jika nilainya Ok(v), ekspresi menghasilkan v dan program lanjut. Jika Err(e), fungsi langsung berhenti dan mengembalikan Err(e) kepada pemanggil — error tidak dihilangkan, hanya diteruskan. Pada fungsi yang mengembalikan Option, ? juga bekerja untuk Option: None langsung dikembalikan.",
            "Agar ? bisa dipakai, tipe error fungsi pemanggil harus cocok atau bisa dikonversi lewat trait From. Untuk mengubah Option menjadi Result sebelum memakai ?, gunakan ok_or(alasan_error). Ingat: fungsi yang memakai ? pada Result harus memiliki return type Result (atau yang kompatibel).",
          ],
          code: {
            language: "rust",
            source: `fn parse_ketat(teks: &str) -> Result<i32, String> {
    let n = teks.trim().parse::<i32>().map_err(|_| String::from("bukan angka"))?;
    Ok(n)
}

fn jumlahkan_dua(a: &str, b: &str) -> Result<i32, String> {
    let x = parse_ketat(a)?; // jika Err, langsung kembali ke pemanggil
    let y = parse_ketat(b)?;
    Ok(x + y)
}

fn cari_awal(teks: &str) -> Option<char> {
    let huruf = teks.chars().next()?; // None langsung dikembalikan
    Some(huruf.to_ascii_uppercase())
}

fn main() {
    println!("{:?}", jumlahkan_dua("20", "22"));   // Ok(42)
    println!("{:?}", jumlahkan_dua("20", "x"));    // Err("bukan angka")
    println!("{:?}", cari_awal("rust"));           // Some('R')
    println!("{:?}", cari_awal(""));               // None
}`,
            caption: "? mengembalikan Err/None lebih awal; alur sukses tetap lurus.",
          },
          callout: {
            tone: "warning",
            title: "? tidak menangani error, ia memindahkannya",
            body: "Error yang diteruskan dengan ? tetap harus ditangani di suatu tempat — biasanya di main atau batas aplikasi (mis. fungsi handler) yang mengubahnya menjadi pesan untuk pengguna. Jika tidak pernah ada yang menangani, kegagalan hanya berpindah tempat.",
          },
        },
        {
          heading: "Kapan boleh memakai unwrap?",
          paragraphs: [
            "unwrap() dan expect(pesan) mengambil nilai dari Some/Ok dan panic bila None/Err. Keduanya bukan dosa, tetapi harus punya alasan yang jelas: misalnya nilai yang dijamin ada oleh langkah sebelumnya, atau prototipe/tes. Pada input eksternal (argumen pengguna, isi berkas, respons jaringan), unwrap mengubah kesalahan pengguna menjadi crash program.",
            "Kebiasaan yang baik: gunakan match/if let untuk bercabang, unwrap_or/unwrap_or_else untuk nilai cadangan, atau ? untuk meneruskan error ke lapisan yang lebih tahu cara melaporkannya. expect dengan pesan yang jelas lebih baik daripada unwrap karena setidaknya menjelaskan invariant yang diyakini penulis.",
          ],
          code: {
            language: "rust",
            source: `fn rata_rata(angka: &[i32]) -> Option<f64> {
    if angka.is_empty() {
        return None;
    }
    let total: i32 = angka.iter().sum();
    Some(total as f64 / angka.len() as f64)
}

fn main() {
    // Baik: ketiadaan data ditangani sebagai Option.
    match rata_rata(&[10, 20, 30]) {
        Some(r) => println!("rata-rata: {:.2}", r),
        None => println!("data kosong, rata-rata tidak terdefinisi"),
    }
    match rata_rata(&[]) {
        Some(r) => println!("rata-rata: {:.2}", r),
        None => println!("data kosong, rata-rata tidak terdefinisi"),
    }

    // Boleh: kita yakin ada karena baru saja memeriksa.
    let data = vec![4, 8];
    if !data.is_empty() {
        let terakhir = data.last().expect("data sudah dipastikan tidak kosong");
        println!("terakhir: {}", terakhir);
    }
}`,
            caption: "Nilai cadangan dan Option membuat ketiadaan data eksplisit; expect hanya untuk invariant yang jelas.",
          },
        },
      ],
      glossary: [
        { term: "panic", definition: "Kegagalan tak terpulihkan yang menghentikan eksekusi saat itu juga." },
        { term: "Recoverable error", definition: "Kegagalan yang wajar terjadi dan bisa ditangani, direpresentasikan dengan Result." },
        { term: "Option<T>", definition: "Enum dengan varian Some(T) dan None untuk nilai yang mungkin tidak ada." },
        { term: "Some / None", definition: "Varian Option: ada nilai, atau tidak ada nilai." },
        { term: "Result<T, E>", definition: "Enum dengan varian Ok(T) dan Err(E) untuk operasi yang dapat gagal." },
        { term: "Ok / Err", definition: "Varian Result: berhasil dengan nilai, atau gagal dengan error." },
        { term: "unwrap()", definition: "Mengambil nilai dari Some/Ok dan panic bila None/Err." },
        { term: "unwrap_or", definition: "Mengambil nilai atau memakai nilai cadangan bila None/Err tidak dipakai untuk Result." },
        { term: "map_err", definition: "Mengubah tipe atau isi error di dalam Result tanpa mengubah nilai Ok." },
        { term: "Operator ?", definition: "Meneruskan Err atau None lebih awal dari fungsi, atau menghasilkan nilai di dalam Ok/Some." },
        { term: "ok_or", definition: "Mengubah Option menjadi Result dengan menentukan error bila None." },
        { term: "Custom error enum", definition: "Enum buatan sendiri yang mewakili macam-macam kegagalan." },
      ],
    },
    workedExample: {
      title: "Validator angka yang tidak panic",
      problem:
        "Kael menerima input pengguna sebagai teks dan harus mengubahnya menjadi bilangan bulat 1 sampai 100. Input kosong, bukan angka, atau di luar rentang harus menghasilkan pesan berbeda tanpa membuat program panic.",
      steps: [
        {
          subgoal: "Tentukan kontrak fungsi",
          explanation:
            "Fungsi mengembalikan Result<u32, String>: Ok berisi angka yang valid, Err berisi alasan kegagalan yang ramah pengguna. Tidak ada unwrap karena input berasal dari luar.",
          code: `fn parse_rentang(teks: &str) -> Result<u32, String> {
    let bersih = teks.trim();
    if bersih.is_empty() {
        return Err(String::from("Masukan tidak boleh kosong."));
    }
    let angka: u32 = bersih
        .parse()
        .map_err(|_| String::from("Masukkan bilangan bulat positif tanpa tanda."))?;
    if angka < 1 || angka > 100 {
        return Err(String::from("Angka harus antara 1 dan 100."));
    }
    Ok(angka)
}`,
        },
        {
          subgoal: "Telusuri jalur gagal dan sukses",
          explanation:
            "Kosong langsung Err. \"abc\" gagal di parse dan map_err mengubah ParseIntError menjadi String, lalu ? mengembalikan Err itu. \"-5\" juga gagal parse ke u32. \"250\" lolos parse tetapi ditolak pemeriksaan rentang. \"75\" menjadi Ok(75).",
          code: `fn main() {
    for masukan in ["75", "  42 ", "", "abc", "-5", "250"] {
        match parse_rentang(masukan) {
            Ok(n) => println!("{:?} -> diterima: {}", masukan, n),
            Err(pesan) => println!("{:?} -> ditolak: {}", masukan, pesan),
        }
    }
}`,
        },
        {
          subgoal: "Teruskan error dengan ? di pemanggil",
          explanation:
            "Fungsi yang lebih tinggi bisa memakai ? untuk meneruskan Err tanpa menyalin pesan. Di lapisan terluar (main), error akhirnya dicetak ke pengguna.",
          code: `fn ubah_dua_kali(teks: &str) -> Result<u32, String> {
    let n = parse_rentang(teks)?;
    Ok(n * 2)
}

fn main() {
    println!("{:?}", ubah_dua_kali("30")); // Ok(60)
    println!("{:?}", ubah_dua_kali("0"));  // Err("Angka harus antara 1 dan 100.")
}`,
        },
      ],
      pitfall: {
        title: "unwrap pada input eksternal",
        explanation:
          "Jika parse_rentang ditulis dengan teks.trim().parse::<u32>().unwrap(), satu salah ketik pengguna akan membuat seluruh program panic. Simpan unwrap untuk nilai yang memang dijamin oleh logika di baris sebelumnya, dan gunakan expect dengan pesan yang menjelaskan invariant bila kamu memerlukannya.",
      },
    },
    activities: [
      {
        id: "m8-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: Option atau Result?",
        prompt: "Menurutmu, apa perbedaan utama antara Option<T> dan Result<T, E>?",
        xp: 0,
        options: [
          "Option untuk nilai yang mungkin tidak ada; Result untuk operasi yang bisa berhasil atau gagal dengan alasan error",
          "Option untuk fungsi, Result untuk variabel",
          "Keduanya sama; Result hanya nama lain Option",
          "Option selalu panic, Result tidak pernah gagal",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Option menjawab 'ada atau tidak ada'; Result menjawab 'berhasil atau gagal, dan mengapa'.",
          "Keduanya adalah tipe enum yang bisa muncul di mana saja, bukan pembeda fungsi/variabel.",
          "Result membawa tipe error E, sedangkan Option tidak; keduanya berbeda.",
          "Option tidak panic dengan sendirinya; panic terjadi bila kamu memanggil unwrap pada None/Err.",
        ],
        explanation:
          "Option<T> adalah Some(T) atau None untuk ketiadaan yang wajar. Result<T, E> adalah Ok(T) atau Err(E) untuk operasi yang bisa gagal beserta alasannya.",
      },
      {
        id: "m8-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: pembagian aman dengan Option",
        prompt: "Apa keluaran program ini?",
        xp: 10,
        language: "rust",
        code: `fn bagi(a: i32, b: i32) -> Option<i32> {
    if b == 0 {
        None
    } else {
        Some(a / b)
    }
}

fn main() {
    println!("{:?}", bagi(10, 2));
    println!("{:?}", bagi(10, 0));
    println!("{}", bagi(9, 3).unwrap_or(0));
}`,
        requireReason: true,
        options: [
          "Some(5)\nNone\n3",
          "5\n0\n3",
          "Some(5)\nSome(0)\n3",
          "Gagal compile karena fungsi mengembalikan Option",
        ],
        optionFeedback: [
          "Tepat. 10/2 = 5 menjadi Some(5); pembagian nol menghasilkan None; 9/3 = Some(3) lalu unwrap_or mengambil 3.",
          "Debug {:?} pada Option mencetak Some(5), bukan 5.",
          "Pembagian oleh nol tidak menghasilkan Some(0); kode mengembalikan None.",
          "Fungsi valid; mengembalikan Option adalah cara aman menandai kemungkinan ketiadaan hasil.",
        ],
        correctIndex: 0,
        explanation:
          "bagi(10, 2) menghasilkan Some(5); bagi(10, 0) menghasilkan None; bagi(9, 3) menghasilkan Some(3) yang dibuka oleh unwrap_or menjadi 3.",
      },
      {
        id: "m8-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Apa yang dilakukan operator ??",
        prompt:
          "Di dalam fungsi yang mengembalikan Result<i32, String>, baris let n = teks.parse::<i32>().map_err(|_| String::from(\"bukan angka\"))?; dijalankan. Apa yang terjadi bila parse gagal?",
        xp: 12,
        options: [
          "Error dihapus dan n bernilai 0",
          "Fungsi langsung berhenti dan mengembalikan Err(\"bukan angka\") kepada pemanggil",
          "Program panic saat itu juga",
          "Error dicetak otomatis ke layar lalu eksekusi lanjut dengan n = 0",
        ],
        correctIndex: 1,
        optionFeedback: [
          "? tidak pernah mengganti error dengan nilai default; itu tugas unwrap_or.",
          "Tepat. map_err mengubah error menjadi String, lalu ? mengembalikan Err itu lebih awal dari fungsi.",
          "? tidak panic; ia mengembalikan Err sebagai nilai.",
          "? tidak mencetak apa pun; ia hanya meneruskan error ke pemanggil.",
        ],
        explanation:
          "Operator ? membongkar Ok menjadi nilai, atau mengembalikan Err ke pemanggil lebih awal. Di sini error diubah dulu oleh map_err menjadi String agar cocok dengan tipe error fungsi.",
      },
      {
        id: "m8-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: parse_umur tanpa panic",
        prompt:
          "Lengkapi fungsi parse_umur(teks: &str) -> Result<u32, String>. Aturan: buang spasi di awal/akhir; jika kosong kembalikan Err(\"kosong\"); jika gagal di-parse sebagai u32 kembalikan Err(\"bukan angka\"); selain itu Ok(angka). Jangan memakai unwrap.",
        xp: 15,
        starterCode: `fn parse_umur(teks: &str) -> Result<u32, String> {
    // TODO: trim, periksa kosong, parse, petakan error
    Err(String::from("belum diimplementasikan"))
}`,
        publicExamples: [
          'parse_umur("17") == Ok(17)',
          'parse_umur(" 42 ") == Ok(42)',
          'parse_umur("") == Err("kosong")',
          'parse_umur("abc") == Err("bukan angka")',
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(parse_umur("17"), Ok(17));
}

#[test]
fn case_2() {
    assert_eq!(parse_umur("  42  "), Ok(42));
}

#[test]
fn case_3() {
    assert_eq!(parse_umur(""), Err(String::from("kosong")));
    assert_eq!(parse_umur("    "), Err(String::from("kosong")));
}

#[test]
fn case_4() {
    assert_eq!(parse_umur("abc"), Err(String::from("bukan angka")));
    assert_eq!(parse_umur("-5"), Err(String::from("bukan angka")));
    assert_eq!(parse_umur("3.5"), Err(String::from("bukan angka")));
}

#[test]
fn case_5() {
    assert_eq!(parse_umur("0"), Ok(0));
    assert_eq!(parse_umur("99999"), Ok(99999));
}`,
        hints: [
          "Simpan hasil trim: let bersih = teks.trim(); lalu periksa bersih.is_empty().",
          "parse::<u32>() mengembalikan Result<u32, ParseIntError>. Gunakan .map_err(|_| String::from(\"bukan angka\")) untuk menyamakan tipe error.",
          "Setelah parse berhasil, bungkus dalam Ok(...). Jangan pakai unwrap.",
          "Struktur: if bersih.is_empty() { return Err(String::from(\"kosong\")); } let angka = bersih.parse::<u32>().map_err(|_| String::from(\"bukan angka\"))?; Ok(angka)",
        ],
        workedSolution: `fn parse_umur(teks: &str) -> Result<u32, String> {
    let bersih = teks.trim();
    if bersih.is_empty() {
        return Err(String::from("kosong"));
    }
    let angka = bersih
        .parse::<u32>()
        .map_err(|_| String::from("bukan angka"))?;
    Ok(angka)
}`,
      },
      {
        id: "m8-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Memilih Option atau Result",
        prompt:
          "Fungsi cari_skor(nama: &str) -> ... mencari skor pemain di papan skor. Pemain yang belum terdaftar adalah hal normal, bukan kegagalan sistem. Tipe kembalian mana yang paling tepat?",
        xp: 12,
        options: [
          "Result<i32, String> karena pemain yang tidak ada adalah error",
          "Option<i32> karena jawabannya 'mungkin ada, mungkin tidak'",
          "i32 dengan nilai -1 untuk pemain yang tidak ada",
          "String berisi angka atau kosong",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Result cocok bila ketiadaan butuh alasan error khusus; di sini ketiadaan adalah hal normal, Option lebih sederhana dan jujur.",
          "Tepat. Option<i32>: Some(skor) bila terdaftar, None bila belum. Pemanggil wajib menangani keduanya.",
          "Nilai sentinel -1 bisa tertukar dengan skor sungguhan dan tidak memaksa pemanggil memeriksa.",
          "String membuat skor harus di-parse ulang dan tetap tidak eksplisit.",
        ],
        explanation:
          "Option<i32> mengekspresikan 'mungkin ada skor, mungkin tidak' tanpa membuat pemanggil menebak-nebak nilai sentinel.",
      },
      {
        id: "m8-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: validasi transaksi",
        prompt:
          "Lengkapi fungsi validasi_transaksi(jumlah: i32) -> Result<i32, String>. Jika jumlah <= 0 kembalikan Err(\"jumlah harus positif\"); jika jumlah > 1_000_000 kembalikan Err(\"melebihi batas\"); selain itu Ok(jumlah). Fungsi tidak boleh panic untuk input apa pun.",
        xp: 30,
        starterCode: `fn validasi_transaksi(jumlah: i32) -> Result<i32, String> {
    // TODO: tolak jumlah <= 0 dan jumlah > 1_000_000
    Ok(0)
}`,
        publicExamples: [
          "validasi_transaksi(50_000) == Ok(50_000)",
          'validasi_transaksi(0) == Err("jumlah harus positif")',
          'validasi_transaksi(2_000_000) == Err("melebihi batas")',
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(validasi_transaksi(50_000), Ok(50_000));
    assert_eq!(validasi_transaksi(1), Ok(1));
}

#[test]
fn case_2() {
    assert_eq!(validasi_transaksi(1_000_000), Ok(1_000_000));
}

#[test]
fn case_3() {
    assert_eq!(validasi_transaksi(0), Err(String::from("jumlah harus positif")));
    assert_eq!(validasi_transaksi(-10), Err(String::from("jumlah harus positif")));
    assert_eq!(validasi_transaksi(i32::MIN), Err(String::from("jumlah harus positif")));
}

#[test]
fn case_4() {
    assert_eq!(validasi_transaksi(1_000_001), Err(String::from("melebihi batas")));
    assert_eq!(validasi_transaksi(i32::MAX), Err(String::from("melebihi batas")));
}`,
        hints: [
          "Periksa kondisi paling awal lebih dulu dengan if dan return Err(String::from(...)) .",
          "Gunakan batas yang inklusif: 1_000_000 masih boleh (Ok), 1_000_001 ditolak.",
          "Urutan pemeriksaan: jumlah <= 0 dulu, lalu jumlah > 1_000_000, terakhir Ok(jumlah).",
        ],
        workedSolution: `fn validasi_transaksi(jumlah: i32) -> Result<i32, String> {
    if jumlah <= 0 {
        return Err(String::from("jumlah harus positif"));
    }
    if jumlah > 1_000_000 {
        return Err(String::from("melebihi batas"));
    }
    Ok(jumlah)
}`,
      },
      {
        id: "m8-make-1",
        kind: "quiz",
        stage: "make",
        title: "Menangani input eksternal",
        prompt:
          "Sebuah fungsi membaca jumlah barang dari input pengguna sebagai &str dan harus mengembalikan hasilnya ke pemanggil. Mana pendekatan yang paling aman?",
        xp: 15,
        options: [
          "teks.parse::<u32>().unwrap() agar kode singkat",
          "Mengembalikan Result<u32, String> dan memetakan error parse menjadi pesan yang ramah",
          "let n: u32 = teks.parse().unwrap_or(0); lalu memakai 0 sebagai jumlah barang",
          "Mengabaikan hasil parse dan memakai teks.len() sebagai jumlah",
        ],
        correctIndex: 1,
        optionFeedback: [
          "unwrap membuat program panic saat pengguna salah ketik.",
          "Tepat. Result memaksa pemanggil menangani input salah dan error membawa alasan yang bisa ditampilkan.",
          "Tidak panic, tetapi diam-diam mengubah input salah menjadi 0 barang — kesalahan logika yang tersembunyi.",
          "Panjang teks bukan jumlah barang; ini sekadar menebak.",
        ],
        explanation:
          "Input eksternal harus dianggap tidak tepercaya. Result<u32, String> dengan map_err menjaga program tetap berjalan dan memberi umpan balik yang jelas.",
      },
      {
        id: "m8-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · ? dengan enum error khusus",
        prompt: "Apa keluaran program ini?",
        xp: 30,
        language: "rust",
        code: `#[derive(Debug, PartialEq)]
enum Galat {
    Kosong,
    Format,
}

fn parse_ketat(teks: &str) -> Result<i32, Galat> {
    if teks.is_empty() {
        return Err(Galat::Kosong);
    }
    teks.parse::<i32>().map_err(|_| Galat::Format)
}

fn ganda(teks: &str) -> Result<i32, Galat> {
    let n = parse_ketat(teks)?;
    Ok(n * 2)
}

fn main() {
    println!("{:?}", ganda("21"));
    println!("{:?}", ganda(""));
    println!("{:?}", ganda("abc"));
}`,
        requireReason: true,
        options: [
          "Ok(42)\nErr(Kosong)\nErr(Format)",
          "42\n0\n0",
          "Ok(42)\nErr(Kosong)\nErr(Kosong)",
          "Gagal compile karena ? tidak bisa dipakai dengan enum khusus",
        ],
        optionFeedback: [
          "Tepat. \"21\" di-parse menjadi 21 lalu dikali dua; string kosong menghasilkan Err(Kosong) yang diteruskan ?; \"abc\" menghasilkan Err(Format).",
          "Debug {:?} pada Result mencetak Ok(42) dan Err(...), bukan angka polos.",
          "\"abc\" tidak kosong; parse gagal dan map_err menghasilkan Galat::Format.",
          "? bekerja dengan Result apa pun, termasuk yang tipe error-nya enum buatan sendiri.",
        ],
        correctIndex: 0,
        explanation:
          "ganda(\"21\"): parse_ketat memberi Ok(21), ? menghasilkan 21, lalu Ok(42). ganda(\"\"): parse_ketat memberi Err(Kosong), ? mengembalikannya lebih awal. ganda(\"abc\"): parse gagal, map_err menghasilkan Galat::Format, ? mengembalikannya.",
      },
      {
        id: "m8-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Panic dan Result",
        prompt: "Pernyataan mana yang PALING tepat tentang panic dan Result?",
        xp: 30,
        options: [
          "Semua panic adalah kesalahan programmer dan semua kegagalan harus memakai Result",
          "Result dipakai untuk kegagalan yang wajar ditangani (mis. input tidak valid); panic untuk bug atau invariant yang dilanggar; keduanya punya tempat, dan ? hanya meneruskan error bukan menghilangkannya",
          "Result membuat error hilang sehingga program tidak pernah gagal",
          "Semua fungsi harus mengembalikan Result agar aman",
        ],
        correctIndex: 1,
        optionFeedback: [
          "Tidak semua panic salah: menandai invariant yang dilanggar dengan panic adalah praktik yang wajar.",
          "Tepat. Pilih alat sesuai sifat kegagalan; ? memindahkan tanggung jawab penanganan ke pemanggil, bukan menghapus error.",
          "Result membuat kegagalan terlihat dan wajib ditangani; kegagalan tetap ada sebagai nilai Err.",
          "Fungsi sederhana seperti penjumlahan tidak perlu Result; Result dipakai saat kegagalan memang mungkin dan perlu ditangani.",
        ],
        explanation:
          "Panic untuk bug/invariant yang tidak seharusnya terjadi; Result untuk kegagalan yang wajar dan dapat dipulihkan. Operator ? meneruskan Err/None ke pemanggil sehingga penanganan terjadi di lapisan yang tepat.",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan satu kasus di pelajaran ini di mana kamu mengubah kegagalan menjadi nilai (Option/Result) alih-alih membiarkan program panic. Jelaskan kapan panic justru lebih tepat, dan apa yang sebenarnya dilakukan operator ? terhadap error.",
      placeholder: "Tuliskan contoh, alasan memilih Option/Result, dan penjelasan tentang ?...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m8.option",
        label: "Option dan unwrap_or",
        activity: {
          id: "review-m8-option",
          kind: "quiz",
          stage: "review",
          title: "Review · Option",
          prompt: "Apa hasil dari Some(5).unwrap_or(0) dan None::<i32>.unwrap_or(0)?",
          xp: 6,
          options: ["5 dan 0", "0 dan 0", "Some(5) dan None", "Panic dan 0"],
          optionFeedback: [
            "Tepat. unwrap_or mengambil nilai dari Some, atau memakai cadangan saat None.",
            "Some(5) berisi 5, jadi hasilnya 5, bukan 0.",
            "unwrap_or membuka Option menjadi nilai biasa, bukan mengembalikan Option.",
            "unwrap_or tidak panic; unwrap yang panic pada None.",
          ],
          correctIndex: 0,
          explanation: "unwrap_or(cadangan) mengembalikan isi Some atau cadangan bila None, tanpa panic.",
        },
      },
      {
        conceptId: "m8.result",
        label: "Operator ?",
        activity: {
          id: "review-m8-result",
          kind: "quiz",
          stage: "review",
          title: "Review · Operator ?",
          prompt: "Di dalam fungsi yang mengembalikan Result, apa yang dilakukan operator ? pada sebuah Result?",
          xp: 6,
          options: [
            "Menghapus error dan melanjutkan dengan nilai 0",
            "Mengembalikan nilai Ok untuk melanjutkan alur, atau mengembalikan Err lebih awal dari fungsi",
            "Selalu membuat program panic bila terjadi Err",
            "Mengubah Result menjadi Option",
          ],
          optionFeedback: [
            "? tidak menghapus error; error diteruskan ke pemanggil.",
            "Tepat. Ok(v) menghasilkan v; Err(e) membuat fungsi langsung mengembalikan Err(e).",
            "? tidak panic; panic terjadi bila memanggil unwrap/expect pada Err.",
            "? tidak mengubah tipe Result menjadi Option.",
          ],
          correctIndex: 1,
          explanation:
            "Operator ? adalah singkatan dari match: Ok(v) => v, Err(e) => return Err(e). Alur sukses tetap lurus, kegagalan diteruskan ke pemanggil.",
        },
      },
    ],
  }),
];
