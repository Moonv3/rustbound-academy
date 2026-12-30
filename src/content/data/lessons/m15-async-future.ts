import { lessonSchema, type Lesson } from "../../schema";

export const m15Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m15-async-future",
    moduleId: "M15",
    version: 1,
    order: 1,
    title: "Batas Async: Future, await, dan Runtime",
    subtitle: "Pengayaan: I/O-bound vs CPU-bound, Future lazy, async/await, executor, serta timeout dan cancellation",
    estimatedMinutes: 60,
    objectives: [
      { id: "m15.io-bound", text: "Membedakan workload I/O-bound dan CPU-bound serta memilih async hanya saat tepat." },
      { id: "m15.future", text: "Menjelaskan Future sebagai nilai yang merepresentasikan hasil di masa depan dan sifat lazy-nya." },
      { id: "m15.async-await", text: "Menggunakan async fn, .await, dan executor sederhana; menjelaskan mengapa async membutuhkan runtime." },
      { id: "m15.timeout-cancel", text: "Membaca struktur error, timeout, dan cancellation dasar pada async serta risiko menahan guard lintas await." },
    ],
    prerequisites: ["m14.thread-channel", "m8.question", "m11.closure"],
    story: {
      arcTitle: "The Realm of Futures",
      panels: [
        {
          id: "m15-p1",
          title: "Ruang Tunggu",
          visual: "portal",
          caption:
            "Di balik portal biru, Kael memasuki ruang di mana waktu terasa berbeda. Ratusan lentera tergantung dalam keadaan 'belum menyala'. Seorang pelayan berjalan dari lentera ke lentera, menyalakan yang sudah siap, dan meninggalkan yang masih menunggu tanpa berdiri diam di depannya.",
          alt: "Ilustrasi ruang dengan portal biru dan ratusan lentera tergantung yang sebagian menyala.",
          dialogue: [
            {
              speaker: "Pengurus Waktu",
              text: "Future adalah lentera yang belum menyala. Ia sudah ada, tetapi tidak melakukan apa pun sampai seseorang memeriksanya: 'sudah siap atau belum?'",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Dan yang berkeliling memeriksa itu...",
              side: "right",
            },
            {
              speaker: "Pengurus Waktu",
              text: "Executor atau runtime. Rust memberimu bahasa untuk menulis future, tetapi tidak memaksakan satu runtime. Kamu memilihnya, misalnya Tokio atau runtime lain, seperti crate eksternal.",
              side: "left",
            },
          ],
        },
        {
          id: "m15-p2",
          title: "Lonceng Batas Waktu",
          visual: "lighthouse",
          caption:
            "Di sudut ruang, sebuah lonceng kecil bisa membatalkan satu lentera yang terlalu lama menunggu. Karena future hanyalah resep yang dijalankan executor, membatalkannya cukup dengan berhenti mem-poll-nya — tidak ada thread yang perlu dibunuh paksa.",
          alt: "Ilustrasi lonceng waktu bercahaya di samping lentera yang meredup.",
          dialogue: [
            {
              speaker: "Pengurus Waktu",
              text: "Saat sebuah future di-drop, ia dibatalkan di titik await berikutnya. Itu bersih, tetapi berarti kode setelah await yang belum tercapai tidak akan berjalan — jangan menaruh pembersihan penting di sana tanpa penjaga Drop.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "I/O-bound, CPU-bound, concurrency, dan parallelism",
          paragraphs: [
            "Workload I/O-bound menghabiskan sebagian besar waktunya menunggu: menunggu respons jaringan, membaca berkas, menunggu basis data, atau menunggu pengguna. Workload CPU-bound menghabiskan waktu dengan komputasi: enkripsi, pengodean video, pengurutan data besar, perhitungan matematis. Perbedaan ini menentukan alat yang tepat.",
            "Concurrency adalah kemampuan mengurus banyak tugas dalam periode yang sama; parallelism adalah benar-benar menjalankan banyak komputasi pada saat yang sama di beberapa inti. Async Rust adalah alat concurrency untuk workload I/O-bound: satu atau beberapa thread menjalankan banyak task, dan saat satu task menunggu I/O, executor menjalankan task lain. Untuk kerja CPU-bound, async tidak mempercepat apa pun — yang kamu butuhkan adalah parallelism dengan thread (M14) atau pemrosesan batch. Async bukan nama lain multithreading dan bukan jaminan program lebih cepat; ia menambah kompleksitas, jadi pakai saat ada banyak operasi menunggu yang bisa tumpang tindih."
          ],
          code: {
            language: "text",
            source: `I/O-bound  : menunggu jaringan, berkas, database, timer  -> async bisa efisien (banyak task menunggu)
CPU-bound  : komputasi berat, enkripsi, kompresi, sorting   -> thread/paralelisme atau optimasi algoritma
Satu task  : hanya satu operasi menunggu                     -> kode blocking sederhana sering lebih jelas`,
            caption: "Pilih async untuk banyak operasi yang menunggu, bukan untuk komputasi berat.",
          },
        },
        {
          heading: "Future: nilai yang belum selesai",
          paragraphs: [
            "Future adalah trait dengan satu method inti: poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output>. Poll hanya punya dua kemungkinan: Ready(nilai) bila hasil sudah tersedia, atau Pending bila belum dan task perlu dipanggil lagi nanti. Future tidak 'berjalan di latar belakang' dengan sendirinya; ia adalah state machine pasif yang maju hanya saat di-poll.",
            "Karena future bisa belum selesai, ia perlu cara memberi tahu executor kapan layak di-poll lagi. Itulah Waker di dalam Context: saat mengembalikan Pending, future menyimpan salinan waker dan memanggil wake() ketika sumber dayanya siap (misalnya data jaringan tiba). Pin menandai bahwa future tertentu tidak boleh dipindahkan di memori karena bisa menyimpan referensi ke datanya sendiri; untuk pemakaian sehari-hari kamu tidak perlu mem-pin manual — async fn dan Box::pin mengurusnya.",
          ],
          code: {
            language: "rust",
            source: `use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll};

// Future paling sederhana: langsung siap saat di-poll.
struct Siap(u32);

impl Future for Siap {
    type Output = u32;

    fn poll(self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<u32> {
        Poll::Ready(self.0)
    }
}

fn main() {
    let f = Siap(7);
    println!("future dibuat; belum ada yang dijalankan");

    // Memanggil poll butuh Pin<&mut> dan Context.
    // Letakkan di Pin agar tidak berpindah alamat memori.
    let mut f = std::pin::pin!(f);
    let waker = std::task::Waker::noop();
    let mut cx = Context::from_waker(waker);
    match f.as_mut().poll(&mut cx) {
        Poll::Ready(nilai) => println!("siap: {}", nilai), // siap: 7
        Poll::Pending => println!("belum siap"),
    }
}`,
            caption: "Future adalah trait dengan method poll yang mengembalikan Ready atau Pending.",
          },
        },
        {
          heading: "async fn, .await, dan mengapa butuh runtime",
          paragraphs: [
            "Kata kunci async pada fn membuat fungsi mengembalikan future alih-alih menjalankannya langsung. Memanggil async fn hanya membuat nilai future; tubuh fungsi belum dieksekusi sama sekali sampai future itu di-poll. Di dalam async fn atau blok async, kamu bisa memakai .await pada future lain: .await berarti 'poll future ini; bila Pending, kembalikan kendali ke pemanggil sampai task ini dijadwalkan lagi'. Compiler mengubah async fn menjadi state machine yang menyimpan variabel lokal yang masih hidup di antara titik await.",
            "Rust standard library menyediakan trait Future, sintaks async/await, dan beberapa future dasar, tetapi tidak menyertakan executor. Executor (runtime) adalah program yang memiliki antrean task, memanggil poll, mendaftarkan waker, mengatur timer dan I/O, serta menjalankan banyak task di satu atau beberapa thread. Di ekosistem nyata, runtime populer adalah Tokio, smol, atau async-std; masing-masing adalah crate eksternal yang ditambahkan ke Cargo.toml. Tanpa runtime, kode async tidak berjalan. Untuk memahami mekanismenya di lab ini, kita menulis executor mainan block_on yang melakukan poll berulang sampai Ready; ia cukup untuk future yang tidak butuh menunggu I/O sungguhan, tetapi bukan runtime produksi."
          ],
          code: {
            language: "rust",
            source: `use std::future::Future;
use std::task::{Context, Poll, Waker};

// Executor minimal: poll terus sampai future siap.
// Runtime produksi (mis. Tokio) jauh lebih canggih: antrean task, timer, I/O, work-stealing.
fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = std::pin::pin!(future);
    let waker = Waker::noop();
    let mut cx = Context::from_waker(waker);
    loop {
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(nilai) => return nilai,
            Poll::Pending => { /* terus poll; di runtime nyata, tunggu sampai waker dipanggil */ }
        }
    }
}

async fn luas_persegi(sisi: u32) -> u32 {
    println!("menghitung luas sisi {}", sisi);
    sisi * sisi
}

async fn laporan() -> String {
    let a = luas_persegi(3).await;
    let b = luas_persegi(4).await;
    format!("total: {}", a + b)
}

fn main() {
    let future = laporan();
    println!("future dibuat (belum ada yang tercetak)");
    println!("{}", block_on(future));
}`,
            caption: "async fn menghasilkan future; .await menunggu future lain di dalamnya; block_on adalah executor minimal.",
          },
        },
        {
          heading: "Error handling, timeout, dan cancellation",
          paragraphs: [
            "Di dalam async fn kamu bisa memakai Result dan operator ? seperti biasa; hasilnya future yang mengembalikan Result<Output, E>. Pola umum di aplikasi nyata: fungsi-fungsi async mengembalikan Result, kesalahan diteruskan dengan ?, dan penanganan akhirnya terjadi di batas atas (misalnya handler atau main).",
            "Timeout dan cancellation muncul karena future bisa dihentikan. Runtime menyediakan alat seperti timeout(durasi, future) yang membungkus future menjadi Result: bila future selesai sebelum batas waktu, Ok(hasil); bila lewat, Err(timeout) dan future asli di-drop. Di ecosystem nyata ada juga select!/race! untuk menunggu beberapa future mana yang selesai lebih dulu, lalu membatalkan sisanya. Karena pembatalan terjadi dengan men-drop future, tidak ada thread yang perlu dihentikan paksa — tetapi cleanup yang diletakkan setelah .await tidak akan berjalan bila future dibatalkan sebelum titik itu. Gunakan blok atau tipe yang membersihkan diri lewat Drop untuk resource penting. Sebagai pengenalan: future yang akan dikirim ke task spawn di runtime multi-thread harus Send + 'static; menahan guard yang bukan Send (seperti RefCell borrow atau MutexGuard) melewati titik .await bisa membuat future tidak Send dan ditolak compiler."
          ],
          code: {
            language: "rust",
            source: `use std::future::Future;
use std::task::{Context, Poll, Waker};

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = std::pin::pin!(future);
    let waker = Waker::noop();
    let mut cx = Context::from_waker(waker);
    loop {
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(nilai) => return nilai,
            Poll::Pending => {}
        }
    }
}

async fn parse_async(teks: &str) -> Result<u32, String> {
    let bersih = teks.trim();
    if bersih.is_empty() {
        return Err(String::from("kosong"));
    }
    bersih
        .parse::<u32>()
        .map_err(|_| String::from("bukan angka"))
}

async fn jumlah_async(a: &str, b: &str) -> Result<u32, String> {
    let x = parse_async(a).await?;
    let y = parse_async(b).await?;
    Ok(x + y)
}

fn main() {
    println!("{:?}", block_on(parse_async(" 42 ")));     // Ok(42)
    println!("{:?}", block_on(parse_async("")));         // Err("kosong")
    println!("{:?}", block_on(jumlah_async("20", "22"))); // Ok(42)
    println!("{:?}", block_on(jumlah_async("20", "x")));  // Err("bukan angka")

    // Bentuk konseptual timeout di runtime nyata (bukan dari std):
    // match timeout(Duration::from_secs(5), jumlah_async("20", "22")).await {
    //     Ok(Ok(total)) => println!("total: {}", total),
    //     Ok(Err(pesan)) => eprintln!("gagal: {}", pesan),
    //     Err(_) => eprintln!("waktu habis"),
    // }
}`,
            caption: "Result dan ? bekerja di async fn; timeout membungkus future menjadi Result dan membatalkan future asli bila lewat waktu.",
          },
          callout: {
            tone: "warning",
            title: "Jangan menahan guard lintas .await",
            body: "MutexGuard, RefCell borrow, atau Rc yang dipegang melewati titik .await membuat future tidak Send (di runtime multi-thread) dan berisiko deadlock. Selesaikan pemakaian guard dalam blok kecil sebelum .await berikutnya.",
          },
        },
      ],
      glossary: [
        { term: "I/O-bound", definition: "Workload yang sebagian besar waktunya dihabiskan menunggu operasi I/O." },
        { term: "CPU-bound", definition: "Workload yang sebagian besar waktunya dihabiskan untuk komputasi." },
        { term: "Concurrency", definition: "Mengurus banyak tugas dalam periode waktu yang sama, belum tentu berjalan serentak." },
        { term: "Parallelism", definition: "Menjalankan banyak komputasi pada saat yang sama, biasanya di beberapa inti." },
        { term: "Future", definition: "Trait untuk nilai yang mungkin belum selesai; method intinya poll." },
        { term: "poll", definition: "Method future yang mencoba memajukan pekerjaan dan mengembalikan Poll::Ready atau Poll::Pending." },
        { term: "Poll", definition: "Enum dengan varian Ready(T) dan Pending." },
        { term: "Waker", definition: "Penanda yang dipakai future untuk membangunkan executor saat hasilnya siap." },
        { term: "Pin", definition: "Jaminan bahwa nilai tidak dipindahkan di memori; dibutuhkan untuk future yang mereferensikan datanya sendiri." },
        { term: "async fn", definition: "Fungsi yang mengembalikan future; tubuhnya baru berjalan saat future di-poll." },
        { term: "await", definition: "Operator yang menunggu future selesai tanpa memblokir thread; bila Pending, kendali kembali ke executor." },
        { term: "Executor / runtime", definition: "Pihak yang menjadwalkan dan mem-poll future, serta menyediakan timer dan I/O; tidak disertakan di std." },
        { term: "block_on", definition: "Executor sederhana yang menjalankan satu future sampai selesai dengan poll berulang." },
        { term: "Cancellation", definition: "Menghentikan future dengan men-drop-nya; kode setelah await yang belum tercapai tidak dijalankan." },
        { term: "Timeout", definition: "Pembungkus future yang menghasilkan error bila future belum selesai dalam batas waktu." },
        { term: "Send bound", definition: "Syarat future harus Send agar bisa dikirim ke task di runtime multi-thread." },
      ],
    },
    workedExample: {
      title: "Dua operasi async dan executor minimal",
      problem:
        "Kael ingin membuktikan bahwa async fn tidak berjalan saat dipanggil, dan bahwa .await menjalankan future langkah demi langkah. Karena std tidak menyediakan executor, ia menulis block_on sederhana dan sebuah future buatan yang Pending satu kali sebelum siap.",
      steps: [
        {
          subgoal: "Tulis future yang butuh dua kali poll",
          explanation:
            "Membuat TungguDuaPoll mencetak nama tugas, tetapi belum menyelesaikan apa pun. Pada poll pertama ia mengembalikan Pending dan memanggil wake_by_ref agar executor tahu kapan harus poll lagi. Pada poll kedua ia mengembalikan Ready dengan hasilnya.",
          code: `use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll};

struct TungguDuaPoll {
    nama: &'static str,
    sisa_pending: u8,
}

impl TungguDuaPoll {
    fn baru(nama: &'static str) -> Self {
        println!("[{}] dibuat (belum mulai)", nama);
        TungguDuaPoll { nama, sisa_pending: 1 }
    }
}

impl Future for TungguDuaPoll {
    type Output = String;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<String> {
        if self.sisa_pending > 0 {
            self.sisa_pending -= 1;
            println!("[{}] masih menunggu...", self.nama);
            cx.waker().wake_by_ref();
            Poll::Pending
        } else {
            println!("[{}] siap", self.nama);
            Poll::Ready(format!("hasil {}", self.nama))
        }
    }
}`,
        },
        {
          subgoal: "Tulis executor block_on sederhana",
          explanation:
            "block_on mem-pin future, membuat waker no-op, lalu mem-poll sampai Ready. Untuk latihan, executor ini langsung poll lagi setelah Pending. Runtime produksi tidak sibuk menunggu seperti ini: ia menidurkan thread dan dibangunkan oleh waker ketika I/O atau timer siap.",
          code: `fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = std::pin::pin!(future);
    let waker = std::task::Waker::noop();
    let mut cx = Context::from_waker(waker);
    loop {
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(nilai) => return nilai,
            Poll::Pending => { /* runtime nyata menunggu waker */ }
        }
    }
}`,
        },
        {
          subgoal: "Susun dua tugas dalam satu async block",
          explanation:
            "Tugas A dan B di-await berurutan di dalam satu async block. Perhatikan urutan keluaran: future belum berjalan sampai block_on dipanggil; pembuatan TungguDuaPoll baru terjadi saat baris await-nya tercapai. Di runtime nyata dengan join!, dua tugas I/O bisa di-poll bergantian pada satu thread sehingga saling tumpang tindih; di sini kita fokus pada mekanisme poll dan await.",
          code: `fn main() {
    let future = async {
        let a = TungguDuaPoll::baru("tugas A").await;
        let b = TungguDuaPoll::baru("tugas B").await;
        format!("{} + {}", a, b)
    };

    println!("sebelum block_on: future belum berjalan");
    let hasil = block_on(future);
    println!("{}", hasil);
    println!("sesudah block_on");

    // Keluaran:
    // sebelum block_on: future belum berjalan
    // [tugas A] dibuat (belum mulai)
    // [tugas A] masih menunggu...
    // [tugas A] siap
    // [tugas B] dibuat (belum mulai)
    // [tugas B] masih menunggu...
    // [tugas B] siap
    // hasil tugas A + hasil tugas B
    // sesudah block_on
}`,
        },
      ],
      pitfall: {
        title: "Mengira async fn berjalan saat dipanggil",
        explanation:
          "Menulis let f = ambil_data(); tidak mengirim permintaan apa pun dan tidak mencetak apa pun. Tubuh async fn baru berjalan ketika f di-await atau di-poll executor. Jika kamu lupa meng-await atau menjalankannya lewat runtime, tidak ada yang terjadi (dan compiler biasanya memperingatkan future yang tidak dipakai).",
      },
    },
    activities: [
      {
        id: "m15-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: kapan async berguna?",
        prompt: "Jenis workload mana yang paling diuntungkan oleh async?",
        xp: 0,
        options: [
          "Server yang menangani ribuan koneksi yang sebagian besar waktunya menunggu data jaringan",
          "Program yang mengodekan video berjam-jam menggunakan CPU",
          "Menghitung bilangan Fibonacci besar berulang kali",
          "Mengurutkan array besar di memori",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Koneksi yang menunggu I/O adalah workload I/O-bound; async memungkinkan banyak task menunggu tanpa satu thread per koneksi.",
          "Pengodean video adalah CPU-bound; paralelisme thread atau GPU lebih tepat, async tidak mempercepat komputasi.",
          "Perhitungan Fibonacci adalah kerja CPU murni; async tidak membantu dan hanya menambah overhead.",
          "Mengurutkan di memori adalah kerja CPU dan memori; async tidak relevan.",
        ],
        explanation:
          "Async Rust dirancang untuk workload I/O-bound dengan banyak operasi menunggu. Untuk kerja CPU-bound, gunakan paralelisme atau optimasi algoritma.",
      },
      {
        id: "m15-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: async fn tidak berjalan saat dipanggil",
        prompt: "Apa keluaran program ini?",
        xp: 10,
        language: "rust",
        code: `use std::future::Future;
use std::task::{Context, Poll, Waker};

async fn kerja(nama: &str) -> String {
    println!("mulai {}", nama);
    format!("selesai {}", nama)
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = std::pin::pin!(future);
    let waker = Waker::noop();
    let mut cx = Context::from_waker(waker);
    loop {
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(nilai) => return nilai,
            Poll::Pending => {}
        }
    }
}

fn main() {
    let future = kerja("A");
    println!("future dibuat");
    println!("{}", block_on(future));
}`,
        requireReason: true,
        options: [
          "future dibuat\nmulai A\nselesai A",
          "mulai A\nfuture dibuat\nselesai A",
          "future dibuat\nselesai A",
          "Gagal compile karena kerja tidak dipanggil dengan .await di main",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Memanggil kerja(\\\"A\\\") hanya membuat future tanpa mencetak 'mulai A'; block_on baru menjalankan tubuhnya, menghasilkan 'mulai A' lalu 'selesai A'.",
          "Tubuh kerja tidak berjalan saat future dibuat, jadi 'mulai A' tidak mungkin mendahului 'future dibuat'.",
          "format! di dalam kerja selalu dieksekusi saat future di-poll; 'mulai A' juga tercetak.",
          "Future bisa dijalankan lewat block_on tanpa .await; .await hanya cara menunggu future di dalam konteks async.",
        ],
        explanation:
          "async fn bersifat lazy: pemanggilan menghasilkan future tanpa menjalankan isinya. 'future dibuat' tercetak lebih dulu, lalu block_on mem-poll future sehingga 'mulai A' muncul dan hasil 'selesai A' dicetak.",
      },
      {
        id: "m15-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Mengapa std tidak cukup untuk menjalankan async?",
        prompt:
          "Kamu menulis async fn halo() { println!(\"halo\"); } lalu memanggil halo(); di main tanpa executor. Apa yang terjadi dan mengapa?",
        xp: 12,
        options: [
          "Tidak ada yang tercetak; halo() hanya mengembalikan future dan std tidak menyertakan executor untuk mem-poll-nya",
          "Program gagal compile karena main tidak boleh memanggil async fn",
          "Program mencetak halo lalu langsung selesai",
          "Program panic karena async fn tanpa .await dianggap error runtime",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Memanggil async fn membuat future; tanpa ada yang mem-poll (executor/.await), tubuhnya tidak berjalan. std hanya menyediakan trait dan sintaksnya, bukan runtime.",
          "Memanggil async fn dari main sah secara sintaks; hasilnya future yang bisa disimpan atau diteruskan.",
          "Tubuh async fn tidak dieksekusi hanya karena future-nya dibuat.",
          "Tidak ada panic; paling banter compiler mengeluarkan peringatan bahwa future tidak dipakai.",
        ],
        explanation:
          "Rust std mendefinisikan trait Future dan sintaks async/await, tetapi tidak menyediakan executor. Tanpa block_on atau runtime seperti Tokio yang mem-poll future, kode di dalam async fn tidak pernah berjalan.",
      },
      {
        id: "m15-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: parse_async dengan Result",
        prompt:
          "Lengkapi async fn parse_async(teks: &str) -> Result<u32, String>. Aturan: buang spasi awal/akhir; jika kosong kembalikan Err(\"kosong\"); jika gagal di-parse sebagai u32 kembalikan Err(\"bukan angka\"); selain itu Ok(angka). Jangan mengubah block_on yang sudah tersedia; hidden test akan memanggil block_on(parse_async(...)).",
        xp: 15,
        starterCode: `use std::future::Future;
use std::task::{Context, Poll, Waker};

async fn parse_async(teks: &str) -> Result<u32, String> {
    // TODO: trim, periksa kosong, parse sebagai u32, petakan error
    Err(String::from("belum diimplementasikan"))
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = std::pin::pin!(future);
    let waker = Waker::noop();
    let mut cx = Context::from_waker(waker);
    loop {
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(nilai) => return nilai,
            Poll::Pending => {}
        }
    }
}`,
        publicExamples: [
          'block_on(parse_async("42")) == Ok(42)',
          'block_on(parse_async(" 7 ")) == Ok(7)',
          'block_on(parse_async("")) == Err("kosong")',
          'block_on(parse_async("abc")) == Err("bukan angka")',
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(block_on(parse_async("42")), Ok(42));
    assert_eq!(block_on(parse_async("0")), Ok(0));
}

#[test]
fn case_2() {
    assert_eq!(block_on(parse_async("  7  ")), Ok(7));
    assert_eq!(block_on(parse_async("4294967295")), Ok(u32::MAX));
}

#[test]
fn case_3() {
    assert_eq!(block_on(parse_async("")), Err(String::from("kosong")));
    assert_eq!(block_on(parse_async("    ")), Err(String::from("kosong")));
}

#[test]
fn case_4() {
    assert_eq!(block_on(parse_async("abc")), Err(String::from("bukan angka")));
    assert_eq!(block_on(parse_async("-1")), Err(String::from("bukan angka")));
    assert_eq!(block_on(parse_async("3.5")), Err(String::from("bukan angka")));
    assert_eq!(block_on(parse_async("4294967296")), Err(String::from("bukan angka")));
}

#[test]
fn case_5() {
    let hasil = block_on(parse_async("10"));
    assert_eq!(hasil, Ok(10));
    assert_eq!(block_on(parse_async("  \\t 99 \\n ")), Ok(99));
}`,
        hints: [
          "logika sama seperti parse_umur di M8: let bersih = teks.trim(); if bersih.is_empty() { return Err(String::from(\"kosong\")); }",
          "let angka = bersih.parse::<u32>().map_err(|_| String::from(\"bukan angka\"))?; lalu Ok(angka).",
          "Karena fungsi ini langsung mengembalikan hasil, async fn akan siap pada poll pertama; block_on yang sudah disediakan cukup untuk menjalankannya.",
        ],
        workedSolution: `use std::future::Future;
use std::task::{Context, Poll, Waker};

async fn parse_async(teks: &str) -> Result<u32, String> {
    let bersih = teks.trim();
    if bersih.is_empty() {
        return Err(String::from("kosong"));
    }
    let angka = bersih
        .parse::<u32>()
        .map_err(|_| String::from("bukan angka"))?;
    Ok(angka)
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = std::pin::pin!(future);
    let waker = Waker::noop();
    let mut cx = Context::from_waker(waker);
    loop {
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(nilai) => return nilai,
            Poll::Pending => {}
        }
    }
}`,
      },
      {
        id: "m15-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Peran executor atau runtime",
        prompt: "Mengapa kode async Rust membutuhkan executor atau runtime untuk benar-benar berjalan?",
        xp: 12,
        options: [
          "Karena async fn hanya menghasilkan future pasif; executor yang memanggil poll, mengatur penjadwalan, membangunkan task lewat waker, dan menyediakan timer serta I/O",
          "Karena compiler Rust tidak bisa mengompilasi async fn tanpa crate eksternal",
          "Karena executor diperlukan hanya untuk mengubah kode async menjadi thread OS",
          "Karena tanpa runtime, future akan otomatis berjalan di thread terpisah",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Sintaks async dan trait Future ada di std, tetapi menjalankannya butuh pihak yang mem-poll dan mengelola penjadwalan serta sumber daya.",
          "async fn dikompilasi oleh compiler biasa; yang tidak ada di std adalah executor-nya, bukan kemampuan kompilasinya.",
          "Executor tidak harus membuat thread OS per task; banyak runtime menjalankan ribuan task di sedikit thread.",
          "Future tidak berjalan otomatis di thread mana pun tanpa ada yang mem-poll-nya.",
        ],
        explanation:
          "Future adalah state machine pasif. Executor/runtime yang memanggil poll, mengelola antrean task dan waker, serta menyediakan timer/I/O. Tokio dan runtime lain adalah crate eksternal; std tidak menyertakannya.",
      },
      {
        id: "m15-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: menjumlahkan dua input async",
        prompt:
          "Lengkapi dua fungsi async. parse_async(teks: &str) -> Result<u32, String>: trim; jika kosong Err(\"kosong\"); jika gagal di-parse sebagai u32 Err(\"bukan angka\"); selain itu Ok(angka). jumlah_dua_async(a: &str, b: &str) -> Result<u32, String>: gunakan parse_async(a).await? dan parse_async(b).await?, lalu kembalikan Ok(jumlah keduanya). Jangan mengubah block_on.",
        xp: 30,
        starterCode: `use std::future::Future;
use std::task::{Context, Poll, Waker};

async fn parse_async(teks: &str) -> Result<u32, String> {
    // TODO: trim -> kosong -> parse u32
    Err(String::from("belum diimplementasikan"))
}

async fn jumlah_dua_async(a: &str, b: &str) -> Result<u32, String> {
    // TODO: panggil parse_async untuk a dan b dengan .await?, lalu Ok(x + y)
    Err(String::from("belum diimplementasikan"))
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = std::pin::pin!(future);
    let waker = Waker::noop();
    let mut cx = Context::from_waker(waker);
    loop {
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(nilai) => return nilai,
            Poll::Pending => {}
        }
    }
}`,
        publicExamples: [
          'block_on(jumlah_dua_async("20", "22")) == Ok(42)',
          'block_on(jumlah_dua_async(" 5 ", "7")) == Ok(12)',
          'block_on(jumlah_dua_async("", "5")) == Err("kosong")',
          'block_on(jumlah_dua_async("20", "x")) == Err("bukan angka")',
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(block_on(parse_async(" 42 ")), Ok(42));
    assert_eq!(block_on(parse_async("0")), Ok(0));
}

#[test]
fn case_2() {
    assert_eq!(block_on(parse_async("")), Err(String::from("kosong")));
    assert_eq!(block_on(parse_async("   ")), Err(String::from("kosong")));
    assert_eq!(block_on(parse_async("abc")), Err(String::from("bukan angka")));
    assert_eq!(block_on(parse_async("-5")), Err(String::from("bukan angka")));
}

#[test]
fn case_3() {
    assert_eq!(block_on(jumlah_dua_async("20", "22")), Ok(42));
    assert_eq!(block_on(jumlah_dua_async(" 5 ", "7")), Ok(12));
    assert_eq!(block_on(jumlah_dua_async("0", "0")), Ok(0));
}

#[test]
fn case_4() {
    assert_eq!(block_on(jumlah_dua_async("", "5")), Err(String::from("kosong")));
    assert_eq!(block_on(jumlah_dua_async("5", "")), Err(String::from("kosong")));
    assert_eq!(block_on(jumlah_dua_async("20", "x")), Err(String::from("bukan angka")));
    assert_eq!(block_on(jumlah_dua_async("x", "20")), Err(String::from("bukan angka")));
}

#[test]
fn case_5() {
    assert_eq!(block_on(jumlah_dua_async("1000", "234")), Ok(1234));
    assert_eq!(block_on(jumlah_dua_async("abc", "")), Err(String::from("bukan angka")));
}`,
        hints: [
          "parse_async sama seperti parse_umur di M8: trim, cek kosong, parse::<u32>() dengan map_err, lalu Ok.",
          "Di jumlah_dua_async, tulis: let x = parse_async(a).await?; let y = parse_async(b).await?; Ok(x + y).",
          "Operator ? pada Result di dalam async fn langsung mengembalikan Err dari future; tidak perlu menulis match manual.",
        ],
        workedSolution: `use std::future::Future;
use std::task::{Context, Poll, Waker};

async fn parse_async(teks: &str) -> Result<u32, String> {
    let bersih = teks.trim();
    if bersih.is_empty() {
        return Err(String::from("kosong"));
    }
    let angka = bersih
        .parse::<u32>()
        .map_err(|_| String::from("bukan angka"))?;
    Ok(angka)
}

async fn jumlah_dua_async(a: &str, b: &str) -> Result<u32, String> {
    let x = parse_async(a).await?;
    let y = parse_async(b).await?;
    Ok(x + y)
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = std::pin::pin!(future);
    let waker = Waker::noop();
    let mut cx = Context::from_waker(waker);
    loop {
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(nilai) => return nilai,
            Poll::Pending => {}
        }
    }
}`,
      },
      {
        id: "m15-make-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: kapan async tidak diperlukan",
        prompt:
          "Jelaskan dengan bahasamu sendiri: (1) perbedaan workload I/O-bound dan CPU-bound serta kapan async tidak diperlukan; (2) mengapa memanggil async fn tidak langsung menjalankannya dan apa peran executor/runtime; (3) satu risiko menahan guard (seperti MutexGuard atau RefCell borrow) melewati titik .await, dan bagaimana pembatalan (cancellation) bekerja ketika future di-drop.",
        xp: 20,
        minLength: 70,
        placeholder: "Tuliskan penjelasanmu tentang I/O-bound vs CPU-bound, lazy future dan runtime, serta guard lintas await dan cancellation...",
        checklist: [
          "Membedakan I/O-bound (banyak menunggu) dan CPU-bound (komputasi berat), serta menyebut async tidak mempercepat CPU-bound",
          "Menyebut memanggil async fn hanya membuat future; tubuhnya baru berjalan saat di-poll executor atau di-await",
          "Menyebut std tidak menyediakan executor; runtime seperti Tokio adalah crate eksternal yang mem-poll, menjadwalkan, dan menyediakan timer/I/O",
          "Menyebut risiko menahan guard lintas await: future bisa tidak Send atau memicu deadlock/RefCell panic",
          "Menjelaskan cancellation terjadi dengan men-drop future, sehingga kode setelah await yang belum tercapai tidak berjalan",
        ],
        sampleAnswer:
          "Workload I/O-bound menghabiskan waktu menunggu jaringan, berkas, atau database, sehingga async berguna karena satu thread bisa melayani banyak task yang sedang menunggu. Workload CPU-bound menghabiskan waktu berkomputasi; async tidak mempercepatnya, jadi untuk itu lebih tepat thread paralel atau optimasi algoritma, dan untuk satu operasi tunggal kode blocking biasa lebih sederhana. Memanggil async fn tidak menjalankannya karena hasilnya hanyalah future, yaitu state machine pasif; tubuh fungsi baru berjalan ketika executor memanggil poll pada future itu, dan .await menyerahkan kendali saat future mengembalikan Pending. Std tidak menyertakan executor; runtime seperti Tokio adalah crate eksternal yang mem-poll task, mengelola waker, dan menyediakan timer serta I/O. Menahan MutexGuard atau RefCell borrow melewati .await berisiko: guard membuat future tidak Send sehingga tidak bisa di-spawn di runtime multi-thread, dan menahan kunci saat menunggu bisa memicu deadlock; selesaikan pemakaian guard dalam blok sebelum await. Pembatalan terjadi ketika future di-drop, misalnya oleh timeout; kode setelah await yang belum tercapai tidak dijalankan, jadi pembersihan penting harus mengandalkan Drop.",
      },
      {
        id: "m15-mastery-1",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Urutan eksekusi future",
        prompt: "Apa keluaran program ini?",
        xp: 30,
        language: "rust",
        code: `use std::future::Future;
use std::task::{Context, Poll, Waker};

async fn catat(label: &str) -> String {
    println!("mulai {}", label);
    format!("[{}]", label)
}

async fn alur() -> String {
    let a = catat("satu").await;
    println!("setelah satu");
    let b = catat("dua").await;
    format!("{}{}", a, b)
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = std::pin::pin!(future);
    let waker = Waker::noop();
    let mut cx = Context::from_waker(waker);
    loop {
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(nilai) => return nilai,
            Poll::Pending => {}
        }
    }
}

fn main() {
    let f = alur();
    println!("sebelum block_on");
    println!("{}", block_on(f));
    println!("sesudah block_on");
}`,
        requireReason: true,
        options: [
          "sebelum block_on\nmulai satu\nsetelah satu\nmulai dua\n[satu][dua]\nsesudah block_on",
          "mulai satu\nmulai dua\nsebelum block_on\n[satu][dua]\nsesudah block_on",
          "sebelum block_on\nmulai satu\nmulai dua\nsetelah satu\n[satu][dua]\nsesudah block_on",
          "sebelum block_on\n[satu][dua]\nsesudah block_on",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. alur() belum berjalan saat f dibuat; block_on menjalankannya berurutan: mulai satu, setelah satu, mulai dua, lalu hasil gabungan dicetak, terakhir sesudah block_on.",
          "Tubuh alur tidak berjalan sebelum block_on, dan await bersifat berurutan di dalam satu alur.",
          "setelah satu dicetak setelah catat(\\\"satu\\\").await selesai, sebelum catat(\\\"dua\\\") dimulai.",
          "Setiap catat mencetak 'mulai ...' saat dijalankan; keluaran itu tidak bisa hilang.",
        ],
        explanation:
          "Future bersifat lazy: f = alur() belum menjalankan apa pun. Saat block_on mem-poll, alur berjalan berurutan sampai await pertama: catat(\"satu\") mencetak 'mulai satu' dan langsung siap, lalu 'setelah satu' dicetak, kemudian catat(\"dua\") mencetak 'mulai dua', dan hasil akhir '[satu][dua]' dicetak sebelum 'sesudah block_on'.",
      },
      {
        id: "m15-mastery-2",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Async vs thread",
        prompt: "Pernyataan mana yang PALING tepat tentang async Rust?",
        xp: 30,
        options: [
          "async fn menghasilkan future lazy yang harus di-poll executor; cocok untuk banyak task I/O-bound, bukan otomatis lebih cepat untuk CPU-bound, dan bukan nama lain multithreading",
          "async fn langsung berjalan di thread baru saat dipanggil, sehingga selalu lebih cepat daripada thread biasa",
          "Async adalah nama lain multithreading: setiap .await membuat thread OS baru",
          "Semua program Rust sebaiknya memakai async karena tanpa async program tidak bisa menangani I/O",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Async adalah concurrency untuk I/O-bound dengan future lazy yang dijalankan executor; untuk CPU-bound ia bukan percepatan, dan .await tidak membuat thread OS.",
          "Async fn tidak berjalan saat dipanggil dan tidak selalu lebih cepat; untuk kerja CPU ia bisa lebih lambat karena overhead.",
          ".await menyerahkan kendali ke executor pada thread yang sama, bukan membuat thread OS.",
          "Program blocking biasa tetap bisa menangani I/O; async hanya salah satu alat yang tepat untuk skenario tertentu.",
        ],
        explanation:
          "Async Rust memberi sintaks untuk menulis future dan concurrency kooperatif. Future bersifat lazy dan dijalankan executor; ini efisien untuk banyak task I/O-bound, tetapi tidak mempercepat kerja CPU-bound dan tidak identik dengan multithreading.",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan bagaimana kamu akan menjelaskan async kepada teman yang baru belajar Rust: apa itu Future, mengapa async fn tidak berjalan saat dipanggil, dan apa peran runtime. Lalu sebutkan satu contoh pekerjaan di mana kamu justru akan memilih thread biasa atau kode blocking, beserta alasannya.",
      placeholder: "Tuliskan penjelasanmu tentang Future, runtime, dan kapan async tidak dipilih...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m15.future",
        label: "Future dan poll",
        activity: {
          id: "review-m15-future",
          kind: "quiz",
          stage: "review",
          title: "Review · Lazy future",
          prompt: "Apa yang terjadi ketika sebuah async fn dipanggil tanpa di-await atau dijalankan executor?",
          xp: 6,
          options: [
            "Tubuh fungsi berjalan sampai await pertama lalu berhenti",
            "Tidak ada kode di dalam fungsi yang berjalan; nilai yang dikembalikan hanyalah future yang belum di-poll",
            "Fungsi langsung berjalan di thread baru",
            "Compiler otomatis membuat executor dan menjalankannya",
          ],
          optionFeedback: [
            "Bahkan kode sebelum await pertama tidak berjalan; semuanya baru dieksekusi saat future di-poll.",
            "Tepat. Future bersifat lazy; tanpa poll dari executor atau .await, isi async fn belum dijalankan.",
            "Async tidak membuat thread baru dengan sendirinya.",
            "Rust tidak membuat executor otomatis; runtime harus disediakan atau dipilih dari crate eksternal.",
          ],
          correctIndex: 1,
          explanation:
            "Memanggil async fn hanya membuat future. Tubuh fungsi baru berjalan saat ada executor yang mem-poll future tersebut.",
        },
      },
      {
        conceptId: "m15.io-bound",
        label: "Kapan async tidak diperlukan",
        activity: {
          id: "review-m15-io-bound",
          kind: "quiz",
          stage: "review",
          title: "Review · Memilih async atau thread",
          prompt: "Sebuah program perlu memproses 200 gambar dengan filter kompresi berat. Pendekatan mana yang paling tepat?",
          xp: 6,
          options: [
            "Async dengan satu task per gambar karena async selalu lebih cepat",
            "Paralelisme dengan thread atau pemrosesan batch, karena pekerjaan ini CPU-bound dan async tidak mempercepat komputasi",
            "Menghapus semua loop dan menggantinya dengan .await",
            "Tidak mungkin diproses di Rust tanpa runtime async",
          ],
          optionFeedback: [
            "Async tidak mempercepat kerja CPU; task per gambar tetap harus menghabiskan CPU yang sama.",
            "Tepat. Kompresi gambar adalah CPU-bound; paralelisme di beberapa inti atau batch processing adalah alat yang sesuai.",
            ".await hanya titik menunggu; ia tidak melakukan kompresi dan tidak mempercepat CPU.",
            "Rust bisa memproses gambar dengan thread biasa atau bahkan satu thread; async bukan syarat.",
          ],
          correctIndex: 1,
          explanation:
            "Async membantu saat banyak tugas menunggu I/O. Untuk komputasi berat seperti kompresi gambar, gunakan paralelisme (thread) atau optimasi algoritma; async tidak memberi percepatan.",
        },
      },
    ],
  }),
];
